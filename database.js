const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
    constructor() {
        const dbPath = process.env.DATABASE_PATH || './vmli_bot.db';
        this.db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Error opening database:', err.message);
            } else {
                console.log('Connected to SQLite database');
                this.initTables();
            }
        });
    }

    initTables() {
        // Users table to store user information and conversation state
        this.db.run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                phone_number TEXT UNIQUE NOT NULL,
                name TEXT,
                email TEXT,
                current_flow TEXT DEFAULT 'welcome',
                current_step INTEGER DEFAULT 0,
                user_state TEXT DEFAULT 'waiting_for_selection',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Conversations table to store conversation history
        this.db.run(`
            CREATE TABLE IF NOT EXISTS conversations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                phone_number TEXT NOT NULL,
                message_type TEXT NOT NULL, -- 'user' or 'bot'
                message_content TEXT NOT NULL,
                flow_context TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (phone_number) REFERENCES users (phone_number)
            )
        `);

        // Leads table to store collected lead information
        this.db.run(`
            CREATE TABLE IF NOT EXISTS leads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                phone_number TEXT NOT NULL,
                name TEXT,
                email TEXT,
                language_interest TEXT,
                objective TEXT,
                lead_type TEXT NOT NULL, -- 'orcamento' or 'agendamento'
                availability TEXT, -- for agendamento
                status TEXT DEFAULT 'new',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (phone_number) REFERENCES users (phone_number)
            )
        `);

        // FAQ interactions table
        this.db.run(`
            CREATE TABLE IF NOT EXISTS faq_interactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                phone_number TEXT NOT NULL,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                satisfied BOOLEAN,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (phone_number) REFERENCES users (phone_number)
            )
        `);

        console.log('Database tables initialized');
    }

    // User management methods
    async getUser(phoneNumber) {
        return new Promise((resolve, reject) => {
            this.db.get(
                'SELECT * FROM users WHERE phone_number = ?',
                [phoneNumber],
                (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                }
            );
        });
    }

    async createUser(phoneNumber) {
        return new Promise((resolve, reject) => {
            this.db.run(
                'INSERT OR IGNORE INTO users (phone_number) VALUES (?)',
                [phoneNumber],
                function(err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                }
            );
        });
    }

    async updateUser(phoneNumber, updates) {
        const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = Object.values(updates);
        values.push(phoneNumber);

        return new Promise((resolve, reject) => {
            this.db.run(
                `UPDATE users SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE phone_number = ?`,
                values,
                function(err) {
                    if (err) reject(err);
                    else resolve(this.changes);
                }
            );
        });
    }

    // Conversation logging
    async logMessage(phoneNumber, messageType, content, flowContext = null) {
        return new Promise((resolve, reject) => {
            this.db.run(
                'INSERT INTO conversations (phone_number, message_type, message_content, flow_context) VALUES (?, ?, ?, ?)',
                [phoneNumber, messageType, content, flowContext],
                function(err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                }
            );
        });
    }

    // Lead management
    async createLead(leadData) {
        return new Promise((resolve, reject) => {
            const { phoneNumber, name, email, languageInterest, objective, leadType, availability } = leadData;
            this.db.run(
                'INSERT INTO leads (phone_number, name, email, language_interest, objective, lead_type, availability) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [phoneNumber, name, email, languageInterest, objective, leadType, availability],
                function(err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                }
            );
        });
    }

    // FAQ interactions
    async logFAQInteraction(phoneNumber, question, answer, satisfied = null) {
        return new Promise((resolve, reject) => {
            this.db.run(
                'INSERT INTO faq_interactions (phone_number, question, answer, satisfied) VALUES (?, ?, ?, ?)',
                [phoneNumber, question, answer, satisfied],
                function(err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                }
            );
        });
    }

    // Analytics methods
    async getLeadStats() {
        return new Promise((resolve, reject) => {
            this.db.all(`
                SELECT 
                    lead_type,
                    COUNT(*) as count,
                    DATE(created_at) as date
                FROM leads 
                GROUP BY lead_type, DATE(created_at)
                ORDER BY date DESC
            `, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    close() {
        this.db.close((err) => {
            if (err) {
                console.error('Error closing database:', err.message);
            } else {
                console.log('Database connection closed');
            }
        });
    }
}

module.exports = Database;

