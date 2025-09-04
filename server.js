require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const ConversationHandler = require('./conversation-handler');

const app = express();
const port = process.env.PORT || 3000;

// Initialize conversation handler
const conversationHandler = new ConversationHandler();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static('public'));

// Enable CORS for all routes
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

// Main page endpoint
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Webhook verification (required by WhatsApp)
app.get('/webhook', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    console.log('Webhook verification request:', { mode, token, challenge });

    if (mode === 'subscribe' && token === process.env.WEBHOOK_VERIFY_TOKEN) {
        console.log('Webhook verified successfully');
        res.status(200).send(challenge);
    } else {
        console.log('Webhook verification failed');
        res.status(403).send('Forbidden');
    }
});

// Webhook endpoint to receive messages
app.post('/webhook', async (req, res) => {
    try {
        console.log('Received webhook:', JSON.stringify(req.body, null, 2));

        const body = req.body;

        // Check if it's a WhatsApp message
        if (body.object === 'whatsapp_business_account') {
            const entries = body.entry || [];

            for (const entry of entries) {
                const changes = entry.changes || [];

                for (const change of changes) {
                    if (change.field === 'messages') {
                        const messages = change.value.messages || [];
                        const contacts = change.value.contacts || [];

                        for (const message of messages) {
                            const phoneNumber = message.from;
                            const messageId = message.id;

                            // Skip if it's a message from the business (avoid loops)
                            if (message.from === process.env.WHATSAPP_PHONE_NUMBER_ID) {
                                continue;
                            }

                            console.log(`Processing message from ${phoneNumber}:`, message);

                            // Handle different message types
                            let messageData = {};

                            if (message.type === 'text') {
                                messageData = {
                                    type: 'text',
                                    text: message.text.body
                                };
                            } else if (message.type === 'interactive') {
                                messageData = {
                                    type: 'interactive',
                                    interactive: message.interactive
                                };
                            } else {
                                console.log(`Unsupported message type: ${message.type}`);
                                continue;
                            }

                            // Process the message
                            await conversationHandler.handleMessage(phoneNumber, messageData, messageId);
                        }
                    }
                }
            }
        }

        res.status(200).send('OK');
    } catch (error) {
        console.error('Error processing webhook:', error);
        res.status(500).send('Internal Server Error');
    }
});

// Test endpoint to simulate a message (for development)
app.post('/test-message', async (req, res) => {
    try {
        const { phoneNumber, message } = req.body;

        if (!phoneNumber || !message) {
            return res.status(400).json({ error: 'phoneNumber and message are required' });
        }

        const messageData = {
            type: 'text',
            text: message
        };

        await conversationHandler.handleMessage(phoneNumber, messageData, 'test-' + Date.now());

        res.json({
            success: true,
            message: 'Test message processed',
            phoneNumber,
            messageData
        });
    } catch (error) {
        console.error('Error processing test message:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Analytics endpoint
app.get('/analytics', async (req, res) => {
    try {
        const stats = await conversationHandler.db.getLeadStats();
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('Error getting analytics:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Endpoint to get user conversation history
app.get('/conversation/:phoneNumber', async (req, res) => {
    try {
        const phoneNumber = req.params.phoneNumber;
        
        const conversations = await new Promise((resolve, reject) => {
            conversationHandler.db.db.all(
                'SELECT * FROM conversations WHERE phone_number = ? ORDER BY created_at DESC LIMIT 50',
                [phoneNumber],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });

        res.json({
            success: true,
            phoneNumber,
            conversations
        });
    } catch (error) {
        console.error('Error getting conversation history:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Endpoint to manually send a message (for testing)
app.post('/send-message', async (req, res) => {
    try {
        const { phoneNumber, message } = req.body;

        if (!phoneNumber || !message) {
            return res.status(400).json({ error: 'phoneNumber and message are required' });
        }

        await conversationHandler.whatsapp.sendTextMessage(phoneNumber, message);

        res.json({
            success: true,
            message: 'Message sent successfully',
            phoneNumber,
            messageContent: message
        });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
});

// Cleanup sessions periodically (every hour)
setInterval(() => {
    conversationHandler.cleanupSessions();
}, 60 * 60 * 1000);

// Start server
app.listen(port, '0.0.0.0', () => {
    console.log(`VMLI Assist WhatsApp Bot server running on port ${port}`);
    console.log(`Webhook URL: http://localhost:${port}/webhook`);
    console.log(`Health check: http://localhost:${port}/health`);
    console.log('Bot is ready to receive messages!');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('Shutting down gracefully...');
    conversationHandler.db.close();
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('Shutting down gracefully...');
    conversationHandler.db.close();
    process.exit(0);
});

