// VMLI Assist WhatsApp Bot Test Interface
class WhatsAppTestInterface {
    constructor() {
        this.apiUrl = 'http://localhost:3000';
        this.phoneNumber = '5511999999999';
        this.messageCount = 0;
        this.conversationHistory = [];
        this.isOnline = true;
        this.showTimestamps = true;
        this.autoScroll = true;
        this.typingTimeout = null;
        this.currentFlow = null;
        this.flowData = {};
        this.userData = {}; // Armazena dados do usuário entre fluxos
        this.sessionStartTime = new Date(); // Para métricas de tempo de resposta
        this.lastResponseTime = 0; // Para métricas de performance
        
        this.init();
    }

    init() {
        this.loadSettings();
        this.setupEventListeners();
        this.updateUI();
        this.loadAnalytics();
        this.showWelcomeMessage();
    }

    setupEventListeners() {
        // Enter key in message input
        document.getElementById('message-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Settings modal
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.toggleSettings();
            }
        });
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('vmli-settings') || '{}');
        this.apiUrl = settings.apiUrl || 'http://localhost:3000';
        this.phoneNumber = settings.phoneNumber || '5511999999999';
        this.showTimestamps = settings.showTimestamps !== false;
        this.autoScroll = settings.autoScroll !== false;

        // Update form fields
        document.getElementById('api-url').value = this.apiUrl;
        document.getElementById('phone-number').value = this.phoneNumber;
        document.getElementById('show-timestamps').checked = this.showTimestamps;
        document.getElementById('auto-scroll').checked = this.autoScroll;
    }

    saveSettings() {
        const settings = {
            apiUrl: document.getElementById('api-url').value,
            phoneNumber: document.getElementById('phone-number').value,
            showTimestamps: document.getElementById('show-timestamps').checked,
            autoScroll: document.getElementById('auto-scroll').checked
        };

        localStorage.setItem('vmli-settings', JSON.stringify(settings));
        
        this.apiUrl = settings.apiUrl;
        this.phoneNumber = settings.phoneNumber;
        this.showTimestamps = settings.showTimestamps;
        this.autoScroll = settings.autoScroll;

        this.toggleSettings();
        this.showNotification('Configurações salvas!');
    }

    async sendMessage() {
        const input = document.getElementById('message-input');
        const message = input.value.trim();
        
        if (!message) return;

        // Add user message to chat
        this.addMessage('user', message);
        input.value = '';
        this.messageCount++;

        // Show typing indicator
        this.showTypingIndicator();

        // Simulate bot response based on message content (no API call)
        await this.simulateBotResponse(message);

        this.updateUI();
    }

    async simulateBotResponse(userMessage) {
        const lowerMessage = userMessage.toLowerCase();
        
        // Simulate typing delay
        await this.delay(1000 + Math.random() * 2000);
        this.hideTypingIndicator();

        let botResponse = '';
        let buttons = null;

        // Check if we're in a specific flow
        const currentFlow = this.getCurrentFlow();
        
        // Se o usuário digitar "menu", "agendar" ou "atendente", interrompe qualquer fluxo atual
        if (lowerMessage === 'menu' || lowerMessage === 'início' || lowerMessage === 'inicio') {
            this.resetFlow(); // Interrompe o fluxo atual
            botResponse = "👋 *Bem-vindo ao VMLI Assist!*\n\nSou seu assistente virtual para a escola de idiomas VMLI. Como posso ajudá-lo hoje?\n\nEscolha uma das opções abaixo:";
            buttons = [
                { id: 'orcamento', title: '💰 Solicitar Orçamento' },
                { id: 'agendamento', title: '📅 Agendar Aula Experimental' },
                { id: 'faq', title: '❓ Perguntas Frequentes' },
                { id: 'falar_atendente', title: '👤 Falar com Atendente' }
            ];
        } else if (lowerMessage.includes('agendar') || lowerMessage.includes('aula') || lowerMessage.includes('experimental')) {
            this.resetFlow(); // Interrompe o fluxo atual
            this.setCurrentFlow('agendamento');
            
            // Se já temos dados do usuário, mostra resumo
            if (this.userData.name) {
                botResponse = `📅 *Agendar Aula Experimental*\n\nVejo que já temos algumas informações suas:\n\n👤 *Nome:* ${this.userData.name}`;
                if (this.userData.email) botResponse += `\n📧 *E-mail:* ${this.userData.email}`;
                if (this.userData.phone) botResponse += `\n📱 *Telefone:* ${this.userData.phone}`;
                if (this.userData.language) botResponse += `\n🗣️ *Idioma:* ${this.userData.language}`;
                
                botResponse += `\n\n*Gostaria de usar essas informações ou fornecer novas?*\n\nDigite 'usar' para continuar com os dados salvos ou 'novos' para fornecer informações diferentes.`;
            } else {
                this.setFlowData({ step: 'name' });
                botResponse = "Vamos agendar sua aula experimental! 🎉\n\n*Qual é o seu nome completo?*";
            }
        } else if (lowerMessage.includes('atendente') || lowerMessage.includes('humano') || lowerMessage.includes('pessoa')) {
            this.resetFlow(); // Interrompe o fluxo atual
            botResponse = "👤 *Conectando com nossa equipe...*\n\nPara que eu possa direcionar você para a pessoa certa, por favor me diga qual o motivo do seu contato:\n\n_Exemplo: Dúvida sobre preços, informações sobre curso específico, problema técnico, etc._";
        } else if (currentFlow === 'orcamento') {
            const result = await this.handleOrcamentoFlow(userMessage);
            botResponse = result.response;
            buttons = result.buttons;
        } else if (currentFlow === 'agendamento') {
            const result = await this.handleAgendamentoFlow(userMessage);
            botResponse = result.response;
            buttons = result.buttons;
        } else {
            // Welcome flow
            if (lowerMessage === 'menu' || lowerMessage === 'início' || lowerMessage === 'inicio') {
                botResponse = "👋 *Bem-vindo ao VMLI Assist!*\n\nSou seu assistente virtual para a escola de idiomas VMLI. Como posso ajudá-lo hoje?\n\nEscolha uma das opções abaixo:";
                buttons = [
                    { id: 'orcamento', title: '💰 Solicitar Orçamento' },
                    { id: 'agendamento', title: '📅 Agendar Aula Experimental' },
                    { id: 'faq', title: '❓ Perguntas Frequentes' },
                    { id: 'falar_atendente', title: '👤 Falar com Atendente' }
                ];
            }
            // Budget flow
            else if (lowerMessage.includes('orçamento') || lowerMessage.includes('orcamento') || lowerMessage.includes('preço') || lowerMessage.includes('preco')) {
                this.setCurrentFlow('orcamento');
                
                // Se já temos dados do usuário, mostra resumo
                if (this.userData.name) {
                    botResponse = `💰 *Solicitar Orçamento*\n\nVejo que já temos algumas informações suas:\n\n👤 *Nome:* ${this.userData.name}`;
                    if (this.userData.email) botResponse += `\n📧 *E-mail:* ${this.userData.email}`;
                    if (this.userData.phone) botResponse += `\n📱 *Telefone:* ${this.userData.phone}`;
                    if (this.userData.language) botResponse += `\n🗣️ *Idioma:* ${this.userData.language}`;
                    
                    botResponse += `\n\n*Gostaria de usar essas informações ou fornecer novas?*\n\nDigite 'usar' para continuar com os dados salvos ou 'novos' para fornecer informações diferentes.`;
                } else {
                    this.setFlowData({ step: 'name' });
                    botResponse = "Para solicitar um orçamento, preciso de algumas informações.\n\n*Qual é o seu nome completo?*";
                }
            }
            // FAQ flow
            else if (lowerMessage.includes('dúvida') || lowerMessage.includes('duvida') || lowerMessage.includes('pergunta') || lowerMessage.includes('faq')) {
                botResponse = "Aqui estão as perguntas mais frequentes. Escolha um tópico:";
                buttons = [
                    { id: 'faq_cursos', title: '📚 Cursos Disponíveis' },
                    { id: 'faq_precos', title: '💰 Preços e Valores' },
                    { id: 'faq_pagamento', title: '💳 Formas de Pagamento' },
                    { id: 'faq_outros', title: 'ℹ️ Outras Informações' }
                ];
            }
            // FAQ responses
            else if (lowerMessage.includes('curso') || lowerMessage.includes('aula')) {
                botResponse = "📚 Oferecemos cursos de inglês, espanhol, francês, alemão e italiano. Temos aulas individuais, em grupo e online. Nossos cursos são personalizados conforme seu nível e objetivo.\n\nGostaria de mais detalhes sobre algum curso específico?";
            }
            else if (lowerMessage.includes('preço') || lowerMessage.includes('valor') || lowerMessage.includes('custo')) {
                botResponse = "💰 Nossos preços variam conforme o tipo de curso e modalidade:\n\n• Aulas individuais: a partir de R$ 80/hora\n• Aulas em grupo: a partir de R$ 45/hora\n• Pacotes mensais com desconto disponíveis\n\nEntre em contato para um orçamento personalizado!";
            }
            else if (lowerMessage.includes('pagamento') || lowerMessage.includes('pagar')) {
                botResponse = "💳 Aceitamos:\n• Cartão de crédito (até 12x)\n• Cartão de débito\n• PIX (5% desconto)\n• Transferência bancária\n• Boleto bancário\n\nParcelamento sem juros disponível!";
            }
            // Default response
            else {
                botResponse = "🤔 Não entendi sua mensagem.\n\nDigite *menu* para ver as opções disponíveis ou escolha uma das opções abaixo:";
                buttons = [
                    { id: 'voltar_menu', title: '🏠 Menu Principal' },
                    { id: 'falar_atendente', title: '👤 Falar com Atendente' }
                ];
            }
        }

        this.addMessage('bot', botResponse, buttons);
    }

    addMessage(sender, content, buttons = null) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;

        const time = this.showTimestamps ? this.formatTime(new Date()) : '';
        
        let messageHTML = `
            <div class="message-content">${this.formatMessage(content)}</div>
            ${time ? `<div class="message-time">${time}</div>` : ''}
        `;

        if (buttons && buttons.length > 0) {
            messageHTML += '<div class="message-buttons">';
            buttons.forEach(button => {
                messageHTML += `<button class="message-button" onclick="app.handleButtonClick('${button.id}')">${button.title}</button>`;
            });
            messageHTML += '</div>';
        }

        messageDiv.innerHTML = messageHTML;
        messagesContainer.appendChild(messageDiv);

        // Store in conversation history
        this.conversationHistory.push({
            sender,
            content,
            timestamp: new Date(),
            buttons
        });

        if (this.autoScroll) {
            this.scrollToBottom();
        }
    }

    formatMessage(content) {
        // Convert markdown-like formatting to HTML
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
    }

    formatTime(date) {
        return date.toLocaleTimeString('pt-BR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    async handleButtonClick(buttonId) {
        // Simulate user clicking a button
        let message = '';
        
        switch (buttonId) {
            case 'orcamento':
                message = 'Quero solicitar um orçamento';
                break;
            case 'agendamento':
                message = 'Quero agendar uma aula experimental';
                break;
            case 'faq':
                message = 'Quero ver as perguntas frequentes';
                break;
            case 'falar_atendente':
                message = 'Quero falar com um atendente';
                break;
            case 'voltar_menu':
                message = 'menu';
                break;
            case 'faq_cursos':
                message = 'Quais cursos vocês oferecem?';
                break;
            case 'faq_precos':
                message = 'Quais são os preços?';
                break;
            case 'faq_pagamento':
                message = 'Quais formas de pagamento vocês aceitam?';
                break;
            case 'faq_outros':
                message = 'Outras informações sobre os cursos';
                break;
            default:
                message = buttonId;
        }

        // Add the button click as a user message
        this.addMessage('user', message);
        this.messageCount++;

        // Show typing and simulate response
        this.showTypingIndicator();
        await this.simulateBotResponse(message);
        this.updateUI();
    }

    showTypingIndicator() {
        const messagesContainer = document.getElementById('chat-messages');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot';
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML = `
            <div class="typing-indicator">
                <span>VMLI Assist está digitando</span>
                <div class="typing-dots">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        messagesContainer.appendChild(typingDiv);
        
        if (this.autoScroll) {
            this.scrollToBottom();
        }
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    scrollToBottom() {
        const messagesContainer = document.getElementById('chat-messages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    showWelcomeMessage() {
        setTimeout(() => {
            this.addMessage('bot', "Olá! 👋 Eu sou a VMLI Assist, sua estagiária virtual. Estou aqui para ajudar você a encontrar o curso ideal e tirar dúvidas sobre nossos serviços. Como posso ajudar hoje?", [
                { id: 'orcamento', title: '💰 Solicitar Orçamento' },
                { id: 'agendamento', title: '📅 Agendar Aula Experimental' },
                { id: 'faq', title: '❓ Perguntas Frequentes' },
                { id: 'falar_atendente', title: '👤 Falar com Atendente' }
            ]);
            
            // Adiciona termos de consentimento após 2 segundos
            setTimeout(() => {
                this.addMessage('bot', "ℹ️ *Importante:* Ao continuar, você concorda com nossa política de privacidade e autoriza o tratamento dos seus dados conforme a LGPD. Seus dados serão utilizados apenas para atendimento e não serão compartilhados com terceiros.");
            }, 2000);
        }, 500);
    }

    async loadAnalytics() {
        try {
            const response = await fetch(`${this.apiUrl}/analytics`);
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    document.getElementById('total-leads').textContent = data.data.totalLeads || 0;
                    document.getElementById('total-conversations').textContent = data.data.totalConversations || 0;
                }
            }
        } catch (error) {
            console.log('Analytics not available:', error);
        }
    }

    updateUI() {
        document.getElementById('message-count').textContent = this.messageCount;
        document.getElementById('current-user').textContent = this.phoneNumber;
        
        const statusElement = document.getElementById('connection-status');
        statusElement.textContent = this.isOnline ? 'Online' : 'Offline';
        statusElement.className = `value ${this.isOnline ? 'status-online' : 'status-offline'}`;
    }

    // Flow management methods
    getCurrentFlow() {
        return this.currentFlow;
    }

    setCurrentFlow(flow) {
        this.currentFlow = flow;
    }

    getFlowData() {
        return this.flowData;
    }

    setFlowData(data) {
        this.flowData = { ...this.flowData, ...data };
    }

    resetFlow() {
        this.currentFlow = null;
        this.flowData = {};
        // Não resetamos userData para manter os dados entre fluxos
    }

    async handleOrcamentoFlow(userMessage) {
        const step = this.flowData.step || 'name';
        let response = '';
        let buttons = null;

        // Se o usuário escolheu usar dados existentes
        if (userMessage.toLowerCase() === 'usar' && this.userData.name) {
            // Pula para o próximo passo necessário
            if (!this.userData.objective) {
                this.setFlowData({ step: 'objective' });
                response = "*Qual é o seu objetivo de aprendizado?*\n\n_Exemplos: Viagem, Carreira, Fluência, Intercâmbio_";
            } else {
                // Se já tem tudo, mostra confirmação
                response = `✅ *Perfeito!*\n\nSuas informações foram registradas:\n\n👤 *Nome:* ${this.userData.name}\n📧 *E-mail:* ${this.userData.email}\n📱 *Telefone:* ${this.userData.phone}\n🗣️ *Idioma:* ${this.userData.language}\n🎯 *Objetivo:* ${this.userData.objective}\n\nUm de nossos consultores entrará em contato em breve para finalizar seu orçamento personalizado!\n\n*O que gostaria de fazer agora?*`;
                buttons = [
                    { id: 'voltar_menu', title: '🏠 Menu Principal' },
                    { id: 'agendamento', title: '📅 Agendar Aula Experimental' }
                ];
                this.resetFlow();
            }
            return { response, buttons };
        }

        // Se o usuário escolheu fornecer novos dados
        if (userMessage.toLowerCase() === 'novos') {
            this.userData = {}; // Limpa dados existentes
            this.setFlowData({ step: 'name' });
            response = "*Qual é o seu nome completo?*";
            return { response, buttons };
        }

        switch (step) {
            case 'name':
                this.userData.name = userMessage; // Salva no userData
                this.setFlowData({ step: 'email' });
                
                // Se já temos email, pula para telefone
                if (this.userData.email) {
                    this.setFlowData({ step: 'phone' });
                    response = "*E um número de telefone com DDD?*\n\n_Exemplo: (11) 99999-9999_";
                } else {
                    response = "*Qual é o seu melhor e-mail para contato?*";
                }
                break;

            case 'email':
                if (this.isValidEmail(userMessage)) {
                    this.userData.email = userMessage; // Salva no userData
                    this.setFlowData({ step: 'phone' });
                    response = "*E um número de telefone com DDD?*\n\n_Exemplo: (11) 99999-9999_";
                } else {
                    response = "Por favor, digite um e-mail válido.\n\n*Exemplo: seuemail@gmail.com*";
                }
                break;

            case 'phone':
                this.userData.phone = userMessage; // Salva no userData
                this.setFlowData({ step: 'language' });
                
                // Se já temos idioma, pula para objetivo
                if (this.userData.language) {
                    this.setFlowData({ step: 'objective' });
                    response = "*Qual é o seu objetivo de aprendizado?*\n\n_Exemplos: Viagem, Carreira, Fluência, Intercâmbio_";
                } else {
                    response = "*Qual idioma você tem interesse em aprender?*\n\n_Exemplo: Inglês, Espanhol, Francês, etc._";
                }
                break;

            case 'language':
                this.userData.language = userMessage; // Salva no userData
                this.setFlowData({ step: 'objective' });
                response = "*Qual é o seu objetivo de aprendizado?*\n\n_Exemplos: Viagem, Carreira, Fluência, Intercâmbio_";
                break;

            case 'objective':
                this.userData.objective = userMessage; // Salva no userData
                response = `✅ *Perfeito!*\n\nSuas informações foram registradas:\n\n👤 *Nome:* ${this.userData.name}\n📧 *E-mail:* ${this.userData.email}\n📱 *Telefone:* ${this.userData.phone}\n🗣️ *Idioma:* ${this.userData.language}\n🎯 *Objetivo:* ${userMessage}\n\nUm de nossos consultores entrará em contato em breve para finalizar seu orçamento personalizado!\n\n💡 *Dica:* Enquanto isso, que tal agendar uma aula experimental para conhecer nossa metodologia?\n\n*O que gostaria de fazer agora?*`;
                buttons = [
                    { id: 'voltar_menu', title: '🏠 Menu Principal' },
                    { id: 'agendamento', title: '📅 Agendar Aula Experimental' }
                ];
                this.resetFlow();
                break;
        }

        return { response, buttons };
    }

    async handleAgendamentoFlow(userMessage) {
        const step = this.flowData.step || 'name';
        let response = '';
        let buttons = null;

        // Se o usuário escolheu usar dados existentes
        if (userMessage.toLowerCase() === 'usar' && this.userData.name) {
            // Pula para o próximo passo necessário
            if (!this.userData.availability) {
                this.setFlowData({ step: 'availability' });
                response = "*Por favor, indique 3 opções de datas e horários que você tem disponibilidade.*\n\n_Exemplo:_\n_1. Segunda-feira às 19h_\n_2. Quarta-feira às 20h_\n_3. Sábado às 10h_";
            } else {
                // Se já tem tudo, mostra confirmação
                response = `🎉 *Excelente!*\n\nRecebemos suas informações para agendamento:\n\n👤 *Nome:* ${this.userData.name}\n📧 *E-mail:* ${this.userData.email}\n📱 *Telefone:* ${this.userData.phone}\n🗣️ *Idioma:* ${this.userData.language}\n📅 *Disponibilidade:*\n${this.userData.availability}\n\nNossa equipe entrará em contato para confirmar a melhor data e horário para sua aula experimental!\n\n*O que gostaria de fazer agora?*`;
                buttons = [
                    { id: 'voltar_menu', title: '🏠 Menu Principal' },
                    { id: 'orcamento', title: '💰 Solicitar Orçamento' }
                ];
                this.resetFlow();
            }
            return { response, buttons };
        }

        // Se o usuário escolheu fornecer novos dados
        if (userMessage.toLowerCase() === 'novos') {
            this.userData = {}; // Limpa dados existentes
            this.setFlowData({ step: 'name' });
            response = "*Qual é o seu nome completo?*";
            return { response, buttons };
        }

        switch (step) {
            case 'name':
                this.userData.name = userMessage; // Salva no userData
                this.setFlowData({ step: 'email' });
                
                // Se já temos email, pula para telefone
                if (this.userData.email) {
                    this.setFlowData({ step: 'phone' });
                    response = "*E um número de telefone com DDD?*\n\n_Exemplo: (11) 99999-9999_";
                } else {
                    response = "*Qual é o seu melhor e-mail para contato?*";
                }
                break;

            case 'email':
                if (this.isValidEmail(userMessage)) {
                    this.userData.email = userMessage; // Salva no userData
                    this.setFlowData({ step: 'phone' });
                    response = "*E um número de telefone com DDD?*\n\n_Exemplo: (11) 99999-9999_";
                } else {
                    response = "Por favor, digite um e-mail válido.\n\n*Exemplo: seuemail@gmail.com*";
                }
                break;

            case 'phone':
                this.userData.phone = userMessage; // Salva no userData
                this.setFlowData({ step: 'language' });
                
                // Se já temos idioma, pula para disponibilidade
                if (this.userData.language) {
                    this.setFlowData({ step: 'availability' });
                    response = "*Por favor, indique 3 opções de datas e horários que você tem disponibilidade.*\n\n_Exemplo:_\n_1. Segunda-feira às 19h_\n_2. Quarta-feira às 20h_\n_3. Sábado às 10h_";
                } else {
                    response = "*Qual idioma você gostaria de ter a aula experimental?*";
                }
                break;

            case 'language':
                this.userData.language = userMessage; // Salva no userData
                this.setFlowData({ step: 'availability' });
                response = "*Por favor, indique 3 opções de datas e horários que você tem disponibilidade.*\n\n_Exemplo:_\n_1. Segunda-feira às 19h_\n_2. Quarta-feira às 20h_\n_3. Sábado às 10h_";
                break;

            case 'availability':
                this.userData.availability = userMessage; // Salva no userData
                response = `🎉 *Excelente!*\n\nRecebemos suas informações para agendamento:\n\n👤 *Nome:* ${this.userData.name}\n📧 *E-mail:* ${this.userData.email}\n📱 *Telefone:* ${this.userData.phone}\n🗣️ *Idioma:* ${this.userData.language}\n📅 *Disponibilidade:*\n${userMessage}\n\nNossa equipe entrará em contato para confirmar a melhor data e horário para sua aula experimental!\n\n*O que gostaria de fazer agora?*`;
                buttons = [
                    { id: 'voltar_menu', title: '🏠 Menu Principal' },
                    { id: 'orcamento', title: '💰 Solicitar Orçamento' }
                ];
                this.resetFlow();
                break;
        }

        return { response, buttons };
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Utility functions
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    showNotification(message) {
        // Simple notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #667eea;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            z-index: 1001;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Public methods for HTML onclick handlers
    sendQuickTest(type) {
        let message = '';
        switch (type) {
            case 'menu':
                message = 'menu';
                break;
            case 'orcamento':
                message = 'Quero solicitar um orçamento';
                break;
            case 'agendamento':
                message = 'Quero agendar uma aula experimental';
                break;
            case 'faq':
                message = 'Quero ver as perguntas frequentes';
                break;
        }
        
        document.getElementById('message-input').value = message;
        this.sendMessage();
    }

    resetConversation() {
        if (confirm('Tem certeza que deseja iniciar uma nova conversa?')) {
            document.getElementById('chat-messages').innerHTML = '';
            this.conversationHistory = [];
            this.messageCount = 0;
            this.resetFlow();
            this.userData = {}; // Resetamos os dados do usuário apenas ao resetar conversa
            this.updateUI();
            this.showWelcomeMessage();
        }
    }

    clearChat() {
        if (confirm('Tem certeza que deseja limpar o chat?')) {
            document.getElementById('chat-messages').innerHTML = '';
            this.conversationHistory = [];
            this.messageCount = 0;
            this.resetFlow();
            this.userData = {}; // Resetamos os dados do usuário ao limpar chat
            this.updateUI();
        }
    }

    exportChat() {
        const chatData = {
            phoneNumber: this.phoneNumber,
            timestamp: new Date().toISOString(),
            messages: this.conversationHistory
        };

        const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chat-${this.phoneNumber}-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    toggleSettings() {
        const modal = document.getElementById('settings-modal');
        modal.classList.toggle('show');
    }

    toggleTyping() {
        if (this.typingTimeout) {
            clearTimeout(this.typingTimeout);
            this.hideTypingIndicator();
            this.typingTimeout = null;
        } else {
            this.showTypingIndicator();
            this.typingTimeout = setTimeout(() => {
                this.hideTypingIndicator();
                this.typingTimeout = null;
            }, 3000);
        }
    }

    toggleOnline() {
        this.isOnline = !this.isOnline;
        this.updateUI();
        this.showNotification(this.isOnline ? 'Status: Online' : 'Status: Offline');
    }
}

// Global functions for HTML onclick handlers
function sendMessage() {
    app.sendMessage();
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        app.sendMessage();
    }
}

function sendQuickTest(type) {
    app.sendQuickTest(type);
}

function resetConversation() {
    app.resetConversation();
}

function clearChat() {
    app.clearChat();
}

function exportChat() {
    app.exportChat();
}

function toggleSettings() {
    app.toggleSettings();
}

function saveSettings() {
    app.saveSettings();
}

function toggleTyping() {
    app.toggleTyping();
}

function toggleOnline() {
    app.toggleOnline();
}

// Initialize the application
const app = new WhatsAppTestInterface();
