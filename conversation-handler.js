const WhatsAppClient = require('./whatsapp-client');
const Database = require('./database');
const CRMIntegration = require('./integrations/crm-integration');
const EmailIntegration = require('./integrations/email-integration');
const CalendarIntegration = require('./integrations/calendar-integration');

class ConversationHandler {
    constructor() {
        this.whatsapp = new WhatsAppClient();
        this.db = new Database();
        this.crm = new CRMIntegration();
        this.email = new EmailIntegration();
        this.calendar = new CalendarIntegration();
        this.userSessions = new Map(); // In-memory session storage
    }

    async handleMessage(phoneNumber, message, messageId) {
        try {
            // Mark message as read
            await this.whatsapp.markAsRead(messageId);

            // Get or create user
            let user = await this.db.getUser(phoneNumber);
            if (!user) {
                await this.db.createUser(phoneNumber);
                user = await this.db.getUser(phoneNumber);
            }

            // Log incoming message
            await this.db.logMessage(phoneNumber, 'user', message.text || message.button_reply?.id || message.list_reply?.id);

            // Get user session data
            let session = this.userSessions.get(phoneNumber) || {
                currentFlow: user.current_flow || 'welcome',
                currentStep: user.current_step || 0,
                userState: user.user_state || 'waiting_for_selection',
                userData: {}
            };

            // Process message based on type
            if (message.type === 'text') {
                await this.handleTextMessage(phoneNumber, message.text, session);
            } else if (message.type === 'interactive') {
                if (message.interactive.type === 'button_reply') {
                    await this.handleButtonReply(phoneNumber, message.interactive.button_reply.id, session);
                } else if (message.interactive.type === 'list_reply') {
                    await this.handleListReply(phoneNumber, message.interactive.list_reply.id, session);
                }
            }

            // Update user session in memory and database
            this.userSessions.set(phoneNumber, session);
            await this.db.updateUser(phoneNumber, {
                current_flow: session.currentFlow,
                current_step: session.currentStep,
                user_state: session.userState
            });

        } catch (error) {
            console.error('Error handling message:', error);
            await this.whatsapp.sendTextMessage(phoneNumber, 
                "Desculpe, ocorreu um erro. Por favor, tente novamente ou digite 'menu' para voltar ao início.");
        }
    }

    async handleButtonReply(phoneNumber, buttonId, session) {
        switch (buttonId) {
            case 'orcamento':
                await this.startOrcamentoFlow(phoneNumber, session);
                break;
            case 'agendamento':
                await this.startAgendamentoFlow(phoneNumber, session);
                break;
            case 'faq':
                await this.startFAQFlow(phoneNumber, session);
                break;
            case 'voltar_menu':
                await this.showWelcomeMessage(phoneNumber, session);
                break;
            case 'falar_atendente':
                await this.startAtendenteFlow(phoneNumber, session);
                break;
            default:
                await this.handleUnknownInput(phoneNumber, session);
        }
    }

    async handleListReply(phoneNumber, listId, session) {
        if (listId.startsWith('faq_')) {
            await this.handleFAQSelection(phoneNumber, listId, session);
        } else {
            await this.handleUnknownInput(phoneNumber, session);
        }
    }

    async handleTextMessage(phoneNumber, text, session) {
        const lowerText = text.toLowerCase().trim();

        // Global commands
        if (lowerText === 'menu' || lowerText === 'início' || lowerText === 'inicio') {
            await this.showWelcomeMessage(phoneNumber, session);
            return;
        }

        // Handle based on current flow
        switch (session.currentFlow) {
            case 'welcome':
                await this.handleWelcomeInput(phoneNumber, text, session);
                break;
            case 'orcamento':
                await this.handleOrcamentoInput(phoneNumber, text, session);
                break;
            case 'agendamento':
                await this.handleAgendamentoInput(phoneNumber, text, session);
                break;
            case 'faq':
                await this.handleFAQInput(phoneNumber, text, session);
                break;
            case 'atendente':
                await this.handleAtendenteInput(phoneNumber, text, session);
                break;
            default:
                await this.handleUnknownInput(phoneNumber, session);
        }
    }

    async showWelcomeMessage(phoneNumber, session) {
        session.currentFlow = 'welcome';
        session.currentStep = 0;
        session.userState = 'waiting_for_selection';
        session.userData = {};

        await this.whatsapp.sendWelcomeMessage(phoneNumber);
        await this.db.logMessage(phoneNumber, 'bot', 'Welcome message sent');
    }

    async startOrcamentoFlow(phoneNumber, session) {
        session.currentFlow = 'orcamento';
        session.currentStep = 0;
        session.userState = 'waiting_for_name';
        session.userData = {};

        const message = "Para solicitar um orçamento, preciso de algumas informações.\n\n*Qual é o seu nome completo?*";
        await this.whatsapp.sendTextMessage(phoneNumber, message);
        await this.db.logMessage(phoneNumber, 'bot', 'Started budget flow');
    }

    async handleOrcamentoInput(phoneNumber, text, session) {
        switch (session.userState) {
            case 'waiting_for_name':
                session.userData.name = text;
                session.userState = 'waiting_for_email';
                await this.whatsapp.sendTextMessage(phoneNumber, "*Qual é o seu melhor e-mail para contato?*");
                break;

            case 'waiting_for_email':
                if (this.isValidEmail(text)) {
                    session.userData.email = text;
                    session.userState = 'waiting_for_phone';
                    await this.whatsapp.sendTextMessage(phoneNumber, "*E um número de telefone com DDD?*\n\n_Exemplo: (11) 99999-9999_");
                } else {
                    await this.whatsapp.sendTextMessage(phoneNumber, "Por favor, digite um e-mail válido.\n\n*Exemplo: seuemail@gmail.com*");
                }
                break;

            case 'waiting_for_phone':
                session.userData.phone = text;
                session.userState = 'waiting_for_language';
                await this.whatsapp.sendTextMessage(phoneNumber, "*Qual idioma você tem interesse em aprender?*\n\n_Exemplo: Inglês, Espanhol, Francês, etc._");
                break;

            case 'waiting_for_language':
                session.userData.language = text;
                session.userState = 'waiting_for_objective';
                await this.whatsapp.sendTextMessage(phoneNumber, "*Qual é o seu objetivo de aprendizado?*\n\n_Exemplos: Viagem, Carreira, Fluência, Intercâmbio_");
                break;

            case 'waiting_for_objective':
                session.userData.objective = text;
                await this.completeOrcamentoFlow(phoneNumber, session);
                break;
        }
    }

    async completeOrcamentoFlow(phoneNumber, session) {
        // Save lead to database
        const leadData = {
            phoneNumber: phoneNumber,
            name: session.userData.name,
            email: session.userData.email,
            languageInterest: session.userData.language,
            objective: session.userData.objective,
            leadType: 'orcamento'
        };

        await this.db.createLead(leadData);

        // Integrate with CRM
        try {
            const crmResult = await this.crm.createLead(leadData);
            if (crmResult.success) {
                console.log('Lead created in CRM successfully');
            }
        } catch (error) {
            console.error('CRM integration error:', error);
        }

        // Send email notifications
        try {
            // Send notification to commercial team
            await this.email.sendLeadNotification(leadData);
            
            // Send welcome email to lead
            if (leadData.email) {
                await this.email.sendWelcomeEmail(leadData);
            }
        } catch (error) {
            console.error('Email integration error:', error);
        }

        const completionMessage = `✅ *Perfeito!*\n\nSuas informações foram registradas:\n\n👤 *Nome:* ${session.userData.name}\n📧 *E-mail:* ${session.userData.email}\n🗣️ *Idioma:* ${session.userData.language}\n🎯 *Objetivo:* ${session.userData.objective}\n\nUm de nossos consultores entrará em contato em breve para finalizar seu orçamento personalizado!\n\n*O que gostaria de fazer agora?*`;

        await this.whatsapp.sendCompletionMessage(phoneNumber, completionMessage);
        await this.db.logMessage(phoneNumber, 'bot', 'Budget flow completed');

        // Reset session
        session.currentFlow = 'welcome';
        session.userState = 'waiting_for_selection';
    }

    async startAgendamentoFlow(phoneNumber, session) {
        session.currentFlow = 'agendamento';
        session.currentStep = 0;
        session.userState = 'waiting_for_name';
        session.userData = {};

        const message = "Vamos agendar sua aula experimental! 🎉\n\n*Qual é o seu nome completo?*";
        await this.whatsapp.sendTextMessage(phoneNumber, message);
        await this.db.logMessage(phoneNumber, 'bot', 'Started scheduling flow');
    }

    async handleAgendamentoInput(phoneNumber, text, session) {
        switch (session.userState) {
            case 'waiting_for_name':
                session.userData.name = text;
                session.userState = 'waiting_for_email';
                await this.whatsapp.sendTextMessage(phoneNumber, "*Qual é o seu melhor e-mail para contato?*");
                break;

            case 'waiting_for_email':
                if (this.isValidEmail(text)) {
                    session.userData.email = text;
                    session.userState = 'waiting_for_phone';
                    await this.whatsapp.sendTextMessage(phoneNumber, "*E um número de telefone com DDD?*\n\n_Exemplo: (11) 99999-9999_");
                } else {
                    await this.whatsapp.sendTextMessage(phoneNumber, "Por favor, digite um e-mail válido.\n\n*Exemplo: seuemail@gmail.com*");
                }
                break;

            case 'waiting_for_phone':
                session.userData.phone = text;
                session.userState = 'waiting_for_language';
                await this.whatsapp.sendTextMessage(phoneNumber, "*Qual idioma você gostaria de ter a aula experimental?*");
                break;

            case 'waiting_for_language':
                session.userData.language = text;
                session.userState = 'waiting_for_availability';
                await this.whatsapp.sendTextMessage(phoneNumber, "*Por favor, indique 3 opções de datas e horários que você tem disponibilidade.*\n\n_Exemplo:_\n_1. Segunda-feira às 19h_\n_2. Quarta-feira às 20h_\n_3. Sábado às 10h_");
                break;

            case 'waiting_for_availability':
                session.userData.availability = text;
                await this.completeAgendamentoFlow(phoneNumber, session);
                break;
        }
    }

    async completeAgendamentoFlow(phoneNumber, session) {
        // Save lead to database
        const leadData = {
            phoneNumber: phoneNumber,
            name: session.userData.name,
            email: session.userData.email,
            languageInterest: session.userData.language,
            objective: 'Aula experimental',
            leadType: 'agendamento',
            availability: session.userData.availability
        };

        await this.db.createLead(leadData);

        // Integrate with CRM
        try {
            const crmResult = await this.crm.createLead(leadData);
            if (crmResult.success) {
                console.log('Scheduling lead created in CRM successfully');
            }
        } catch (error) {
            console.error('CRM integration error:', error);
        }

        // Try to schedule in calendar system
        try {
            const parsedSlots = this.calendar.parseAvailabilityText(session.userData.availability);
            if (parsedSlots.length > 0) {
                console.log('Parsed availability slots:', parsedSlots);
                // In a real implementation, you would attempt to book the first available slot
            }
        } catch (error) {
            console.error('Calendar integration error:', error);
        }

        // Send email notifications
        try {
            // Send notification to commercial team
            await this.email.sendLeadNotification(leadData);
            
            // Send welcome email to lead
            if (leadData.email) {
                await this.email.sendWelcomeEmail(leadData);
            }
        } catch (error) {
            console.error('Email integration error:', error);
        }

        const completionMessage = `🎉 *Excelente!*\n\nRecebemos suas informações para agendamento:\n\n👤 *Nome:* ${session.userData.name}\n📧 *E-mail:* ${session.userData.email}\n🗣️ *Idioma:* ${session.userData.language}\n📅 *Disponibilidade:*\n${session.userData.availability}\n\nNossa equipe entrará em contato para confirmar a melhor data e horário para sua aula experimental!\n\n*O que gostaria de fazer agora?*`;

        await this.whatsapp.sendCompletionMessage(phoneNumber, completionMessage);
        await this.db.logMessage(phoneNumber, 'bot', 'Scheduling flow completed');

        // Reset session
        session.currentFlow = 'welcome';
        session.userState = 'waiting_for_selection';
    }

    async startFAQFlow(phoneNumber, session) {
        session.currentFlow = 'faq';
        session.userState = 'waiting_for_faq_selection';

        await this.whatsapp.sendFAQOptions(phoneNumber);
        await this.db.logMessage(phoneNumber, 'bot', 'Started FAQ flow');
    }

    async handleFAQSelection(phoneNumber, faqId, session) {
        let answer = '';
        let question = '';

        switch (faqId) {
            case 'faq_cursos':
                question = 'Cursos disponíveis';
                answer = "📚 *Nossos Cursos:*\n\n• Inglês (todos os níveis)\n• Espanhol (básico ao avançado)\n• Francês (iniciante ao intermediário)\n• Alemão (básico ao intermediário)\n• Italiano (básico ao avançado)\n\n*Modalidades:*\n• Aulas individuais\n• Aulas em grupo\n• Aulas online\n• Cursos intensivos\n\nTodos os cursos são personalizados conforme seu nível e objetivo!";
                break;

            case 'faq_precos':
                question = 'Preços e valores';
                answer = "💰 *Nossos Preços:*\n\n• Aulas individuais: a partir de R$ 80/hora\n• Aulas em grupo: a partir de R$ 45/hora\n• Pacotes mensais: descontos especiais\n• Cursos intensivos: valores promocionais\n\n*Benefícios:*\n• Material didático incluso\n• Acompanhamento personalizado\n• Certificado de conclusão\n\nEntre em contato para um orçamento personalizado!";
                break;

            case 'faq_pagamento':
                question = 'Formas de pagamento';
                answer = "💳 *Formas de Pagamento:*\n\n• Cartão de crédito (até 12x)\n• Cartão de débito\n• PIX (5% de desconto)\n• Transferência bancária\n• Boleto bancário\n\n*Facilidades:*\n• Parcelamento sem juros\n• Desconto à vista\n• Planos mensais flexíveis";
                break;

            case 'faq_outros':
                question = 'Outras informações';
                answer = "ℹ️ *Informações Gerais:*\n\n• Aulas de 50 minutos\n• Horários flexíveis\n• Professores nativos e qualificados\n• Método comunicativo\n• Suporte pedagógico\n• Aulas de reposição\n\n*Localização:*\nAtendemos presencial e online\n\nTem alguma pergunta específica? Digite sua dúvida!";
                break;

            default:
                answer = "Desculpe, não encontrei informações sobre esse tópico. Por favor, digite sua pergunta ou escolha outro tópico.";
        }

        await this.whatsapp.sendTextMessage(phoneNumber, answer);
        
        // Log FAQ interaction
        await this.db.logFAQInteraction(phoneNumber, question, answer);
        await this.db.logMessage(phoneNumber, 'bot', `FAQ answer: ${faqId}`);

        // Ask if it helped
        setTimeout(async () => {
            const buttons = [
                { id: "faq_ajudou_sim", title: "✅ Sim, ajudou!" },
                { id: "faq_ajudou_nao", title: "❌ Não, preciso de mais" },
                { id: "voltar_menu", title: "🏠 Menu Principal" }
            ];

            await this.whatsapp.sendButtonMessage(phoneNumber, "Isso respondeu à sua pergunta?", buttons);
        }, 2000);
    }

    async handleFAQInput(phoneNumber, text, session) {
        // Handle free-form FAQ questions
        const lowerText = text.toLowerCase();
        let answer = '';

        if (lowerText.includes('curso') || lowerText.includes('aula')) {
            answer = "📚 Oferecemos cursos de inglês, espanhol, francês, alemão e italiano. Temos aulas individuais, em grupo e online. Nossos cursos são personalizados conforme seu nível e objetivo.\n\nGostaria de mais detalhes sobre algum curso específico?";
        } else if (lowerText.includes('preço') || lowerText.includes('valor') || lowerText.includes('custo')) {
            answer = "💰 Nossos preços variam conforme o tipo de curso e modalidade:\n\n• Aulas individuais: a partir de R$ 80/hora\n• Aulas em grupo: a partir de R$ 45/hora\n• Pacotes mensais com desconto disponíveis\n\nEntre em contato para um orçamento personalizado!";
        } else if (lowerText.includes('pagamento') || lowerText.includes('pagar')) {
            answer = "💳 Aceitamos:\n• Cartão de crédito (até 12x)\n• Cartão de débito\n• PIX (5% desconto)\n• Transferência bancária\n• Boleto bancário\n\nParcelamento sem juros disponível!";
        } else if (lowerText.includes('horário') || lowerText.includes('horario')) {
            answer = "⏰ Nossos horários são flexíveis:\n• Segunda a sexta: 7h às 22h\n• Sábados: 8h às 18h\n• Domingos: 8h às 12h\n\nAulas online disponíveis 24h com agendamento!";
        } else {
            answer = "🤔 Não encontrei uma resposta específica para sua pergunta.\n\nGostaria de falar com um de nossos atendentes para esclarecimentos mais detalhados?";
        }

        await this.whatsapp.sendTextMessage(phoneNumber, answer);
        await this.db.logFAQInteraction(phoneNumber, text, answer);

        // Offer to talk to human
        setTimeout(async () => {
            const buttons = [
                { id: "faq_ajudou_sim", title: "✅ Respondeu!" },
                { id: "falar_atendente", title: "👤 Falar com Atendente" },
                { id: "voltar_menu", title: "🏠 Menu Principal" }
            ];

            await this.whatsapp.sendButtonMessage(phoneNumber, "Isso ajudou?", buttons);
        }, 2000);
    }

    async startAtendenteFlow(phoneNumber, session) {
        session.currentFlow = 'atendente';
        session.userState = 'waiting_for_reason';

        const message = "👤 *Conectando com nossa equipe...*\n\nPara que eu possa direcionar você para a pessoa certa, por favor me diga qual o motivo do seu contato:\n\n_Exemplo: Dúvida sobre preços, informações sobre curso específico, problema técnico, etc._";
        
        await this.whatsapp.sendTextMessage(phoneNumber, message);
        await this.db.logMessage(phoneNumber, 'bot', 'Started human handoff flow');
    }

    async handleAtendenteInput(phoneNumber, text, session) {
        session.userData.reason = text;

        const message = `✅ *Solicitação encaminhada!*\n\n*Motivo:* ${text}\n\nSua solicitação foi encaminhada para nossa equipe comercial. Eles entrarão em contato com você em breve!\n\n*Horário de atendimento:*\nSegunda a sexta: 8h às 18h\nSábado: 8h às 12h\n\n*O que gostaria de fazer agora?*`;

        await this.whatsapp.sendCompletionMessage(phoneNumber, message, false);
        await this.db.logMessage(phoneNumber, 'bot', `Human handoff completed: ${text}`);

        // Reset session
        session.currentFlow = 'welcome';
        session.userState = 'waiting_for_selection';
    }

    async handleWelcomeInput(phoneNumber, text, session) {
        // Try to understand user intent from free text
        const lowerText = text.toLowerCase();

        if (lowerText.includes('orçamento') || lowerText.includes('orcamento') || lowerText.includes('preço') || lowerText.includes('preco')) {
            await this.startOrcamentoFlow(phoneNumber, session);
        } else if (lowerText.includes('agendar') || lowerText.includes('aula') || lowerText.includes('experimental')) {
            await this.startAgendamentoFlow(phoneNumber, session);
        } else if (lowerText.includes('dúvida') || lowerText.includes('duvida') || lowerText.includes('pergunta') || lowerText.includes('faq')) {
            await this.startFAQFlow(phoneNumber, session);
        } else if (lowerText.includes('atendente') || lowerText.includes('humano') || lowerText.includes('pessoa')) {
            await this.startAtendenteFlow(phoneNumber, session);
        } else {
            // Show welcome message again with options
            await this.whatsapp.sendTextMessage(phoneNumber, "Não entendi sua solicitação. Vou mostrar as opções disponíveis:");
            setTimeout(() => this.showWelcomeMessage(phoneNumber, session), 1000);
        }
    }

    async handleUnknownInput(phoneNumber, session) {
        const message = "🤔 Não entendi sua mensagem.\n\nDigite *menu* para ver as opções disponíveis ou escolha uma das opções abaixo:";
        
        const buttons = [
            { id: "voltar_menu", title: "🏠 Menu Principal" },
            { id: "falar_atendente", title: "👤 Falar com Atendente" }
        ];

        await this.whatsapp.sendButtonMessage(phoneNumber, message, buttons);
    }

    // Utility methods
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Cleanup old sessions (call periodically)
    cleanupSessions() {
        // Remove sessions older than 24 hours
        const cutoff = Date.now() - (24 * 60 * 60 * 1000);
        for (const [phoneNumber, session] of this.userSessions.entries()) {
            if (session.lastActivity && session.lastActivity < cutoff) {
                this.userSessions.delete(phoneNumber);
            }
        }
    }
}

module.exports = ConversationHandler;

