require('dotenv').config();
const ConversationHandler = require('./conversation-handler');

class BotTester {
    constructor() {
        this.conversationHandler = new ConversationHandler();
        this.testPhoneNumber = '5511999999999';
    }

    async runTests() {
        console.log('🚀 Starting VMLI WhatsApp Bot Tests...\n');

        try {
            // Test 1: Welcome flow
            await this.testWelcomeFlow();
            
            // Test 2: Budget flow
            await this.testBudgetFlow();
            
            // Test 3: Scheduling flow
            await this.testSchedulingFlow();
            
            // Test 4: FAQ flow
            await this.testFAQFlow();
            
            // Test 5: Integration tests
            await this.testIntegrations();

            console.log('✅ All tests completed successfully!');
            
        } catch (error) {
            console.error('❌ Test failed:', error);
        } finally {
            // Close database connection
            this.conversationHandler.db.close();
        }
    }

    async testWelcomeFlow() {
        console.log('📋 Testing Welcome Flow...');
        
        const message = {
            type: 'text',
            text: 'Olá'
        };

        await this.conversationHandler.handleMessage(
            this.testPhoneNumber, 
            message, 
            'test-welcome-' + Date.now()
        );

        console.log('✅ Welcome flow test completed\n');
        await this.delay(1000);
    }

    async testBudgetFlow() {
        console.log('💰 Testing Budget Flow...');
        
        // Start budget flow
        const startMessage = {
            type: 'interactive',
            interactive: {
                type: 'button_reply',
                button_reply: { id: 'orcamento' }
            }
        };

        await this.conversationHandler.handleMessage(
            this.testPhoneNumber + '1', // Different number for isolation
            startMessage, 
            'test-budget-start-' + Date.now()
        );

        await this.delay(500);

        // Simulate user inputs
        const inputs = [
            'João Silva Teste',
            'joao.teste@email.com',
            '(11) 99999-8888',
            'Inglês',
            'Carreira profissional'
        ];

        for (let i = 0; i < inputs.length; i++) {
            const message = {
                type: 'text',
                text: inputs[i]
            };

            await this.conversationHandler.handleMessage(
                this.testPhoneNumber + '1',
                message,
                `test-budget-${i}-` + Date.now()
            );

            await this.delay(500);
        }

        console.log('✅ Budget flow test completed\n');
    }

    async testSchedulingFlow() {
        console.log('📅 Testing Scheduling Flow...');
        
        // Start scheduling flow
        const startMessage = {
            type: 'interactive',
            interactive: {
                type: 'button_reply',
                button_reply: { id: 'agendamento' }
            }
        };

        await this.conversationHandler.handleMessage(
            this.testPhoneNumber + '2', // Different number for isolation
            startMessage, 
            'test-schedule-start-' + Date.now()
        );

        await this.delay(500);

        // Simulate user inputs
        const inputs = [
            'Maria Santos Teste',
            'maria.teste@email.com',
            '(11) 99999-7777',
            'Espanhol',
            'Segunda-feira às 19h\nQuarta-feira às 20h\nSábado às 10h'
        ];

        for (let i = 0; i < inputs.length; i++) {
            const message = {
                type: 'text',
                text: inputs[i]
            };

            await this.conversationHandler.handleMessage(
                this.testPhoneNumber + '2',
                message,
                `test-schedule-${i}-` + Date.now()
            );

            await this.delay(500);
        }

        console.log('✅ Scheduling flow test completed\n');
    }

    async testFAQFlow() {
        console.log('❓ Testing FAQ Flow...');
        
        // Start FAQ flow
        const startMessage = {
            type: 'interactive',
            interactive: {
                type: 'button_reply',
                button_reply: { id: 'faq' }
            }
        };

        await this.conversationHandler.handleMessage(
            this.testPhoneNumber + '3', // Different number for isolation
            startMessage, 
            'test-faq-start-' + Date.now()
        );

        await this.delay(500);

        // Test FAQ selection
        const faqMessage = {
            type: 'interactive',
            interactive: {
                type: 'list_reply',
                list_reply: { id: 'faq_precos' }
            }
        };

        await this.conversationHandler.handleMessage(
            this.testPhoneNumber + '3',
            faqMessage,
            'test-faq-prices-' + Date.now()
        );

        await this.delay(500);

        // Test free-form FAQ question
        const questionMessage = {
            type: 'text',
            text: 'Quanto custa um curso de inglês?'
        };

        await this.conversationHandler.handleMessage(
            this.testPhoneNumber + '4',
            questionMessage,
            'test-faq-question-' + Date.now()
        );

        console.log('✅ FAQ flow test completed\n');
    }

    async testIntegrations() {
        console.log('🔗 Testing Integrations...');
        
        // Test CRM integration
        console.log('Testing CRM integration...');
        const crmResult = await this.conversationHandler.crm.testConnection();
        console.log('CRM test result:', crmResult);

        // Test Email integration
        console.log('Testing Email integration...');
        const emailResult = await this.conversationHandler.email.testConnection();
        console.log('Email test result:', emailResult);

        // Test Calendar integration
        console.log('Testing Calendar integration...');
        const calendarResult = await this.conversationHandler.calendar.testConnection();
        console.log('Calendar test result:', calendarResult);

        console.log('✅ Integration tests completed\n');
    }

    async testDatabaseOperations() {
        console.log('🗄️ Testing Database Operations...');
        
        // Test user creation and retrieval
        const testPhone = '5511888888888';
        await this.conversationHandler.db.createUser(testPhone);
        const user = await this.conversationHandler.db.getUser(testPhone);
        console.log('User created:', user);

        // Test lead creation
        const leadData = {
            phoneNumber: testPhone,
            name: 'Test User',
            email: 'test@example.com',
            languageInterest: 'English',
            objective: 'Testing',
            leadType: 'orcamento'
        };

        await this.conversationHandler.db.createLead(leadData);
        console.log('Lead created successfully');

        // Test analytics
        const stats = await this.conversationHandler.db.getLeadStats();
        console.log('Lead stats:', stats);

        console.log('✅ Database tests completed\n');
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Run tests if this file is executed directly
if (require.main === module) {
    const tester = new BotTester();
    tester.runTests().catch(console.error);
}

module.exports = BotTester;

