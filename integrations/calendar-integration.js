const axios = require('axios');

class CalendarIntegration {
    constructor() {
        // This is a mock implementation for demonstration
        // In a real scenario, you would integrate with Google Calendar, Calendly, or similar
        this.enabled = false; // Set to true when real integration is configured
        this.apiUrl = process.env.CALENDAR_API_URL;
        this.apiKey = process.env.CALENDAR_API_KEY;
    }

    async checkAvailability(date, time) {
        if (!this.enabled) {
            console.log('Calendar integration disabled - checking availability for:', date, time);
            // Mock response - always return available for demo
            return { 
                success: true, 
                available: true, 
                message: 'Horário disponível (simulação)' 
            };
        }

        try {
            const response = await axios.get(`${this.apiUrl}/availability`, {
                params: { date, time },
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            return { 
                success: true, 
                available: response.data.available,
                message: response.data.message 
            };

        } catch (error) {
            console.error('Error checking availability:', error.response?.data || error.message);
            return { 
                success: false, 
                available: false,
                message: 'Erro ao verificar disponibilidade' 
            };
        }
    }

    async scheduleAppointment(appointmentData) {
        if (!this.enabled) {
            console.log('Calendar integration disabled - scheduling appointment:', appointmentData);
            // Mock response for demo
            return { 
                success: true, 
                appointmentId: 'mock-' + Date.now(),
                message: 'Agendamento criado (simulação)',
                confirmationUrl: 'https://calendly.com/vmli/mock-appointment'
            };
        }

        try {
            const payload = {
                title: `Aula Experimental - ${appointmentData.language}`,
                description: `Aula experimental de ${appointmentData.language} para ${appointmentData.name}`,
                student_name: appointmentData.name,
                student_email: appointmentData.email,
                student_phone: appointmentData.phone,
                language: appointmentData.language,
                date: appointmentData.date,
                time: appointmentData.time,
                duration: 50, // minutes
                type: 'experimental_class',
                source: 'whatsapp_bot'
            };

            const response = await axios.post(`${this.apiUrl}/appointments`, payload, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            console.log('Appointment scheduled:', response.data);
            return { 
                success: true, 
                appointmentId: response.data.id,
                message: 'Agendamento criado com sucesso',
                confirmationUrl: response.data.confirmation_url
            };

        } catch (error) {
            console.error('Error scheduling appointment:', error.response?.data || error.message);
            return { 
                success: false, 
                message: 'Erro ao criar agendamento: ' + (error.response?.data?.message || error.message)
            };
        }
    }

    async getAvailableSlots(date, language = null) {
        if (!this.enabled) {
            console.log('Calendar integration disabled - getting available slots for:', date);
            // Mock response with some available slots
            return { 
                success: true, 
                slots: [
                    { time: '09:00', available: true },
                    { time: '10:00', available: true },
                    { time: '14:00', available: false },
                    { time: '15:00', available: true },
                    { time: '16:00', available: true },
                    { time: '19:00', available: true },
                    { time: '20:00', available: true }
                ]
            };
        }

        try {
            const params = { date };
            if (language) params.language = language;

            const response = await axios.get(`${this.apiUrl}/available-slots`, {
                params,
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            return { 
                success: true, 
                slots: response.data.slots
            };

        } catch (error) {
            console.error('Error getting available slots:', error.response?.data || error.message);
            return { 
                success: false, 
                message: 'Erro ao buscar horários disponíveis'
            };
        }
    }

    async cancelAppointment(appointmentId, reason = null) {
        if (!this.enabled) {
            console.log('Calendar integration disabled - canceling appointment:', appointmentId);
            return { 
                success: true, 
                message: 'Agendamento cancelado (simulação)'
            };
        }

        try {
            const payload = { reason };

            const response = await axios.delete(`${this.apiUrl}/appointments/${appointmentId}`, {
                data: payload,
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            console.log('Appointment canceled:', response.data);
            return { 
                success: true, 
                message: 'Agendamento cancelado com sucesso'
            };

        } catch (error) {
            console.error('Error canceling appointment:', error.response?.data || error.message);
            return { 
                success: false, 
                message: 'Erro ao cancelar agendamento'
            };
        }
    }

    async rescheduleAppointment(appointmentId, newDate, newTime) {
        if (!this.enabled) {
            console.log('Calendar integration disabled - rescheduling appointment:', appointmentId);
            return { 
                success: true, 
                message: 'Agendamento reagendado (simulação)'
            };
        }

        try {
            const payload = {
                date: newDate,
                time: newTime
            };

            const response = await axios.put(`${this.apiUrl}/appointments/${appointmentId}`, payload, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            console.log('Appointment rescheduled:', response.data);
            return { 
                success: true, 
                message: 'Agendamento reagendado com sucesso',
                confirmationUrl: response.data.confirmation_url
            };

        } catch (error) {
            console.error('Error rescheduling appointment:', error.response?.data || error.message);
            return { 
                success: false, 
                message: 'Erro ao reagendar'
            };
        }
    }

    // Send appointment reminders
    async sendReminder(appointmentId, reminderType = 'day_before') {
        if (!this.enabled) {
            console.log('Calendar integration disabled - sending reminder:', appointmentId);
            return { success: true, message: 'Lembrete enviado (simulação)' };
        }

        try {
            const response = await axios.post(`${this.apiUrl}/appointments/${appointmentId}/reminders`, {
                type: reminderType
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            return { success: true, message: 'Lembrete enviado' };

        } catch (error) {
            console.error('Error sending reminder:', error.response?.data || error.message);
            return { 
                success: false, 
                message: 'Erro ao enviar lembrete'
            };
        }
    }

    // Get teacher availability for specific language
    async getTeacherAvailability(language, date = null) {
        if (!this.enabled) {
            console.log('Calendar integration disabled - getting teacher availability for:', language);
            return { 
                success: true, 
                teachers: [
                    { name: 'Prof. Ana Silva', available_slots: ['09:00', '10:00', '15:00'] },
                    { name: 'Prof. John Smith', available_slots: ['14:00', '16:00', '19:00'] }
                ]
            };
        }

        try {
            const params = { language };
            if (date) params.date = date;

            const response = await axios.get(`${this.apiUrl}/teachers/availability`, {
                params,
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            return { 
                success: true, 
                teachers: response.data.teachers
            };

        } catch (error) {
            console.error('Error getting teacher availability:', error.response?.data || error.message);
            return { 
                success: false, 
                message: 'Erro ao buscar disponibilidade dos professores'
            };
        }
    }

    // Test calendar integration
    async testConnection() {
        if (!this.enabled) {
            return { success: false, message: 'Calendar integration not configured' };
        }

        try {
            const response = await axios.get(`${this.apiUrl}/health`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 5000
            });

            return { success: true, message: 'Calendar connection successful' };

        } catch (error) {
            console.error('Calendar connection test failed:', error);
            return { 
                success: false, 
                message: 'Calendar connection failed: ' + error.message 
            };
        }
    }

    // Utility method to parse availability text from user
    parseAvailabilityText(availabilityText) {
        // Simple parser for availability text
        // Example: "Segunda 19h, Quarta 20h, Sábado 10h"
        const slots = [];
        const lines = availabilityText.split(/[,\n]/);

        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed) {
                // Extract day and time patterns
                const dayMatch = trimmed.match(/(segunda|terça|quarta|quinta|sexta|sábado|domingo)/i);
                const timeMatch = trimmed.match(/(\d{1,2}):?(\d{0,2})\s*h?/);

                if (dayMatch && timeMatch) {
                    const day = dayMatch[1].toLowerCase();
                    const hour = timeMatch[1];
                    const minute = timeMatch[2] || '00';

                    slots.push({
                        day: day,
                        time: `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`,
                        original: trimmed
                    });
                }
            }
        }

        return slots;
    }
}

module.exports = CalendarIntegration;

