const nodemailer = require('nodemailer');

class EmailIntegration {
    constructor() {
        this.enabled = process.env.SMTP_HOST && 
                      process.env.SMTP_USER && 
                      process.env.SMTP_PASS &&
                      process.env.SMTP_HOST !== 'smtp.gmail.com';

        if (this.enabled) {
            this.transporter = nodemailer.createTransporter({
                host: process.env.SMTP_HOST,
                port: parseInt(process.env.SMTP_PORT) || 587,
                secure: false, // true for 465, false for other ports
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
            });
        }
    }

    async sendLeadNotification(leadData) {
        if (!this.enabled) {
            console.log('Email integration disabled - lead notification:', leadData);
            return { success: false, message: 'Email integration not configured' };
        }

        try {
            const subject = `Nova ${leadData.leadType === 'orcamento' ? 'Solicitação de Orçamento' : 'Solicitação de Agendamento'} - WhatsApp Bot`;
            
            const htmlContent = this.generateLeadEmailHTML(leadData);
            const textContent = this.generateLeadEmailText(leadData);

            const mailOptions = {
                from: `"VMLI Assist Bot" <${process.env.SMTP_USER}>`,
                to: 'comercial@vmli.com.br', // Replace with actual commercial team email
                subject: subject,
                text: textContent,
                html: htmlContent
            };

            const result = await this.transporter.sendMail(mailOptions);
            console.log('Lead notification email sent:', result.messageId);
            
            return { success: true, messageId: result.messageId };

        } catch (error) {
            console.error('Error sending lead notification email:', error);
            return { 
                success: false, 
                message: 'Failed to send email notification: ' + error.message 
            };
        }
    }

    async sendWelcomeEmail(leadData) {
        if (!this.enabled || !leadData.email) {
            console.log('Email integration disabled or no email provided');
            return { success: false, message: 'Email integration not configured or no email' };
        }

        try {
            const subject = 'Bem-vindo à VMLI - Sua jornada no aprendizado de idiomas começa aqui!';
            
            const htmlContent = this.generateWelcomeEmailHTML(leadData);
            const textContent = this.generateWelcomeEmailText(leadData);

            const mailOptions = {
                from: `"VMLI Escola de Idiomas" <${process.env.SMTP_USER}>`,
                to: leadData.email,
                subject: subject,
                text: textContent,
                html: htmlContent
            };

            const result = await this.transporter.sendMail(mailOptions);
            console.log('Welcome email sent:', result.messageId);
            
            return { success: true, messageId: result.messageId };

        } catch (error) {
            console.error('Error sending welcome email:', error);
            return { 
                success: false, 
                message: 'Failed to send welcome email: ' + error.message 
            };
        }
    }

    generateLeadEmailHTML(leadData) {
        const leadType = leadData.leadType === 'orcamento' ? 'Orçamento' : 'Agendamento';
        const timestamp = new Date().toLocaleString('pt-BR');

        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Nova Solicitação - VMLI</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #4f46e5;">🎯 Nova Solicitação de ${leadType}</h2>
                
                <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3>📋 Informações do Lead:</h3>
                    <ul style="list-style: none; padding: 0;">
                        <li><strong>👤 Nome:</strong> ${leadData.name || 'Não informado'}</li>
                        <li><strong>📧 E-mail:</strong> ${leadData.email || 'Não informado'}</li>
                        <li><strong>📱 WhatsApp:</strong> ${leadData.phoneNumber}</li>
                        <li><strong>🗣️ Idioma de Interesse:</strong> ${leadData.languageInterest || 'Não informado'}</li>
                        <li><strong>🎯 Objetivo:</strong> ${leadData.objective || 'Não informado'}</li>
                        ${leadData.availability ? `<li><strong>📅 Disponibilidade:</strong> ${leadData.availability}</li>` : ''}
                    </ul>
                </div>

                <div style="background: #e0f2fe; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <p><strong>⏰ Recebido em:</strong> ${timestamp}</p>
                    <p><strong>📱 Origem:</strong> WhatsApp Bot - VMLI Assist</p>
                </div>

                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                    <p style="font-size: 14px; color: #6b7280;">
                        Esta solicitação foi gerada automaticamente pelo chatbot VMLI Assist.
                        Entre em contato com o lead o mais breve possível para maximizar a conversão.
                    </p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    generateLeadEmailText(leadData) {
        const leadType = leadData.leadType === 'orcamento' ? 'Orçamento' : 'Agendamento';
        const timestamp = new Date().toLocaleString('pt-BR');

        return `
Nova Solicitação de ${leadType} - VMLI Assist

Informações do Lead:
- Nome: ${leadData.name || 'Não informado'}
- E-mail: ${leadData.email || 'Não informado'}
- WhatsApp: ${leadData.phoneNumber}
- Idioma de Interesse: ${leadData.languageInterest || 'Não informado'}
- Objetivo: ${leadData.objective || 'Não informado'}
${leadData.availability ? `- Disponibilidade: ${leadData.availability}` : ''}

Recebido em: ${timestamp}
Origem: WhatsApp Bot - VMLI Assist

Esta solicitação foi gerada automaticamente pelo chatbot VMLI Assist.
Entre em contato com o lead o mais breve possível para maximizar a conversão.
        `;
    }

    generateWelcomeEmailHTML(leadData) {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Bem-vindo à VMLI</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #4f46e5;">🎉 Bem-vindo à VMLI!</h1>
                    <p style="font-size: 18px; color: #6b7280;">Sua jornada no aprendizado de idiomas começa aqui</p>
                </div>
                
                <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <p>Olá <strong>${leadData.name}</strong>,</p>
                    
                    <p>Ficamos muito felizes com seu interesse em aprender <strong>${leadData.languageInterest}</strong>!</p>
                    
                    <p>Recebemos sua solicitação e nossa equipe comercial entrará em contato em breve para:</p>
                    <ul>
                        <li>Entender melhor seus objetivos</li>
                        <li>Apresentar nossas metodologias</li>
                        <li>Criar um plano personalizado para você</li>
                        ${leadData.leadType === 'agendamento' ? '<li>Confirmar sua aula experimental</li>' : ''}
                    </ul>
                </div>

                <div style="background: #e0f2fe; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <h3>📞 Nossos Contatos:</h3>
                    <p><strong>WhatsApp:</strong> (11) 99999-9999</p>
                    <p><strong>E-mail:</strong> contato@vmli.com.br</p>
                    <p><strong>Horário de Atendimento:</strong> Segunda a sexta, 8h às 18h</p>
                </div>

                <div style="text-align: center; margin-top: 30px;">
                    <p style="color: #6b7280;">
                        Obrigado por escolher a VMLI!<br>
                        Estamos ansiosos para fazer parte da sua jornada de aprendizado.
                    </p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    generateWelcomeEmailText(leadData) {
        return `
Bem-vindo à VMLI!

Olá ${leadData.name},

Ficamos muito felizes com seu interesse em aprender ${leadData.languageInterest}!

Recebemos sua solicitação e nossa equipe comercial entrará em contato em breve para:
- Entender melhor seus objetivos
- Apresentar nossas metodologias
- Criar um plano personalizado para você
${leadData.leadType === 'agendamento' ? '- Confirmar sua aula experimental' : ''}

Nossos Contatos:
WhatsApp: (11) 99999-9999
E-mail: contato@vmli.com.br
Horário de Atendimento: Segunda a sexta, 8h às 18h

Obrigado por escolher a VMLI!
Estamos ansiosos para fazer parte da sua jornada de aprendizado.
        `;
    }

    // Test email configuration
    async testConnection() {
        if (!this.enabled) {
            return { success: false, message: 'Email integration not configured' };
        }

        try {
            await this.transporter.verify();
            return { success: true, message: 'Email connection successful' };
        } catch (error) {
            console.error('Email connection test failed:', error);
            return { 
                success: false, 
                message: 'Email connection failed: ' + error.message 
            };
        }
    }
}

module.exports = EmailIntegration;

