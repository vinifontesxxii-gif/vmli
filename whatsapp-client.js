const axios = require('axios');

class WhatsAppClient {
    constructor() {
        this.token = process.env.WHATSAPP_TOKEN;
        this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
        this.apiUrl = `https://graph.facebook.com/v18.0/${this.phoneNumberId}/messages`;
    }

    async sendMessage(to, message) {
        try {
            const response = await axios.post(this.apiUrl, message, {
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            });
            console.log('Message sent successfully:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error sending message:', error.response?.data || error.message);
            throw error;
        }
    }

    // Send a simple text message
    async sendTextMessage(to, text) {
        const message = {
            messaging_product: "whatsapp",
            to: to,
            type: "text",
            text: {
                body: text
            }
        };
        return this.sendMessage(to, message);
    }

    // Send message with interactive buttons
    async sendButtonMessage(to, bodyText, buttons) {
        const message = {
            messaging_product: "whatsapp",
            to: to,
            type: "interactive",
            interactive: {
                type: "button",
                body: {
                    text: bodyText
                },
                action: {
                    buttons: buttons.map((button, index) => ({
                        type: "reply",
                        reply: {
                            id: button.id || `btn_${index}`,
                            title: button.title.substring(0, 20) // WhatsApp limit
                        }
                    }))
                }
            }
        };
        return this.sendMessage(to, message);
    }

    // Send message with list selection
    async sendListMessage(to, bodyText, buttonText, sections) {
        const message = {
            messaging_product: "whatsapp",
            to: to,
            type: "interactive",
            interactive: {
                type: "list",
                body: {
                    text: bodyText
                },
                action: {
                    button: buttonText,
                    sections: sections
                }
            }
        };
        return this.sendMessage(to, message);
    }

    // Send welcome message with main menu
    async sendWelcomeMessage(to) {
        const buttons = [
            { id: "orcamento", title: "💰 Solicitar Orçamento" },
            { id: "agendamento", title: "📅 Agendar Aula" },
            { id: "faq", title: "❓ FAQ" }
        ];

        const bodyText = "Olá! 👋 Eu sou a VMLI Assist, sua estagiária virtual.\n\nEstou aqui para ajudar você a encontrar o curso ideal e tirar dúvidas sobre nossos serviços.\n\nComo posso ajudar hoje?";

        return this.sendButtonMessage(to, bodyText, buttons);
    }

    // Send FAQ options
    async sendFAQOptions(to) {
        const sections = [{
            title: "Tópicos Disponíveis",
            rows: [
                { id: "faq_cursos", title: "Cursos", description: "Informações sobre nossos cursos" },
                { id: "faq_precos", title: "Preços", description: "Valores e formas de pagamento" },
                { id: "faq_pagamento", title: "Pagamento", description: "Opções de pagamento" },
                { id: "faq_outros", title: "Outros", description: "Outras dúvidas" }
            ]
        }];

        return this.sendListMessage(
            to,
            "Por favor, escolha um tópico ou digite sua pergunta:",
            "Escolher Tópico",
            sections
        );
    }

    // Send completion message with options
    async sendCompletionMessage(to, completionText, showAtendente = true) {
        const buttons = [
            { id: "voltar_menu", title: "🏠 Menu Principal" }
        ];

        if (showAtendente) {
            buttons.push({ id: "falar_atendente", title: "👤 Falar com Atendente" });
        }

        return this.sendButtonMessage(to, completionText, buttons);
    }

    // Send typing indicator (simulate typing)
    async sendTypingIndicator(to) {
        // WhatsApp doesn't have a direct typing indicator API
        // This is a placeholder for future implementation
        console.log(`Simulating typing indicator for ${to}`);
    }

    // Mark message as read
    async markAsRead(messageId) {
        try {
            const response = await axios.post(
                `https://graph.facebook.com/v18.0/${this.phoneNumberId}/messages`,
                {
                    messaging_product: "whatsapp",
                    status: "read",
                    message_id: messageId
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Error marking message as read:', error.response?.data || error.message);
        }
    }
}

module.exports = WhatsAppClient;

