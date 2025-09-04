const axios = require('axios');

class CRMIntegration {
    constructor() {
        this.apiUrl = process.env.OKTTO_CRM_API_URL;
        this.apiKey = process.env.OKTTO_API_KEY;
        this.enabled = this.apiUrl && this.apiKey && this.apiUrl !== 'https://api.oktto.com';
    }

    async createLead(leadData) {
        if (!this.enabled) {
            console.log('CRM integration disabled - lead data:', leadData);
            return { success: false, message: 'CRM integration not configured' };
        }

        try {
            const payload = {
                name: leadData.name,
                email: leadData.email,
                phone: leadData.phoneNumber,
                source: 'WhatsApp Bot',
                interest: leadData.languageInterest,
                objective: leadData.objective,
                lead_type: leadData.leadType,
                availability: leadData.availability,
                created_at: new Date().toISOString(),
                custom_fields: {
                    whatsapp_number: leadData.phoneNumber,
                    bot_conversation_id: leadData.conversationId,
                    lead_score: this.calculateLeadScore(leadData)
                }
            };

            const response = await axios.post(`${this.apiUrl}/leads`, payload, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            console.log('Lead created in CRM:', response.data);
            return { success: true, data: response.data };

        } catch (error) {
            console.error('Error creating lead in CRM:', error.response?.data || error.message);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to create lead in CRM' 
            };
        }
    }

    async updateLead(leadId, updateData) {
        if (!this.enabled) {
            console.log('CRM integration disabled - update data:', updateData);
            return { success: false, message: 'CRM integration not configured' };
        }

        try {
            const response = await axios.put(`${this.apiUrl}/leads/${leadId}`, updateData, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            console.log('Lead updated in CRM:', response.data);
            return { success: true, data: response.data };

        } catch (error) {
            console.error('Error updating lead in CRM:', error.response?.data || error.message);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to update lead in CRM' 
            };
        }
    }

    async addNote(leadId, note, noteType = 'bot_interaction') {
        if (!this.enabled) {
            console.log('CRM integration disabled - note:', note);
            return { success: false, message: 'CRM integration not configured' };
        }

        try {
            const payload = {
                lead_id: leadId,
                note: note,
                type: noteType,
                created_by: 'WhatsApp Bot',
                created_at: new Date().toISOString()
            };

            const response = await axios.post(`${this.apiUrl}/leads/${leadId}/notes`, payload, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            console.log('Note added to CRM:', response.data);
            return { success: true, data: response.data };

        } catch (error) {
            console.error('Error adding note to CRM:', error.response?.data || error.message);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to add note to CRM' 
            };
        }
    }

    async searchLead(phoneNumber) {
        if (!this.enabled) {
            console.log('CRM integration disabled - searching for:', phoneNumber);
            return { success: false, message: 'CRM integration not configured' };
        }

        try {
            const response = await axios.get(`${this.apiUrl}/leads/search`, {
                params: { phone: phoneNumber },
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            console.log('Lead search result:', response.data);
            return { success: true, data: response.data };

        } catch (error) {
            console.error('Error searching lead in CRM:', error.response?.data || error.message);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to search lead in CRM' 
            };
        }
    }

    calculateLeadScore(leadData) {
        let score = 50; // Base score

        // Increase score based on completeness
        if (leadData.name) score += 10;
        if (leadData.email) score += 15;
        if (leadData.objective) score += 10;
        if (leadData.languageInterest) score += 10;

        // Increase score for specific objectives
        if (leadData.objective && leadData.objective.toLowerCase().includes('carreira')) {
            score += 15;
        }
        if (leadData.objective && leadData.objective.toLowerCase().includes('fluência')) {
            score += 10;
        }

        // Increase score for scheduling (shows higher intent)
        if (leadData.leadType === 'agendamento') {
            score += 20;
        }

        return Math.min(score, 100); // Cap at 100
    }

    // Test connection to CRM
    async testConnection() {
        if (!this.enabled) {
            return { success: false, message: 'CRM integration not configured' };
        }

        try {
            const response = await axios.get(`${this.apiUrl}/health`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 5000
            });

            return { success: true, message: 'CRM connection successful' };

        } catch (error) {
            console.error('CRM connection test failed:', error.message);
            return { 
                success: false, 
                message: 'CRM connection failed: ' + error.message 
            };
        }
    }
}

module.exports = CRMIntegration;

