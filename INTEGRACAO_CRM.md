# Integração com Sistemas Externos - VMLI Assist

## 📋 Visão Geral

Este documento descreve as integrações necessárias para conectar o chatbot VMLI Assist com os sistemas externos da escola.

## 🔗 Integrações Necessárias

### 1. CRM Oktto

**Endpoint:** `POST /api/crm/lead`
**Payload:**
```json
{
  "name": "string",
  "email": "string", 
  "phone": "string",
  "language": "string",
  "objective": "string",
  "source": "whatsapp_bot",
  "conversation_id": "string",
  "lead_score": "number"
}
```

**Resposta:**
```json
{
  "success": true,
  "lead_id": "string",
  "message": "Lead registrado com sucesso"
}
```

### 2. Sistema de Agendamento

**Endpoint:** `POST /api/scheduling/book`
**Payload:**
```json
{
  "student_name": "string",
  "student_email": "string",
  "student_phone": "string",
  "language": "string",
  "availability": "string",
  "lesson_type": "experimental"
}
```

**Resposta:**
```json
{
  "success": true,
  "booking_id": "string",
  "scheduled_date": "datetime",
  "confirmation_email_sent": true
}
```

### 3. Sistema de E-mail Marketing

**Endpoint:** `POST /api/email/send`
**Payload:**
```json
{
  "to": "string",
  "template": "welcome_or_booking_confirmation",
  "data": {
    "name": "string",
    "language": "string",
    "next_steps": "string"
  }
}
```

## 📊 Métricas e Analytics

### Métricas de Performance
- Tempo médio de resposta: < 3 segundos
- Taxa de conclusão de fluxos: > 80%
- Conversão para matrículas: Meta 15%

### Eventos para Tracking
```javascript
// Exemplo de eventos para analytics
analytics.track('flow_started', {
  flow_type: 'orcamento',
  user_id: 'string'
});

analytics.track('flow_completed', {
  flow_type: 'orcamento',
  completion_time: 'number',
  user_id: 'string'
});
```

## 🔒 Segurança e LGPD

### Dados Sensíveis
- Nome, e-mail, telefone
- Histórico de conversas
- Preferências de curso

### Criptografia
- TLS/HTTPS para todas as comunicações
- AES-256 para armazenamento
- Tokens JWT para autenticação

### Consentimento
- Termos de uso obrigatórios
- Política de privacidade visível
- Opção de exclusão de dados

## 📈 Monitoramento

### Logs Necessários
```javascript
// Log de interação
{
  timestamp: "2024-01-01T10:00:00Z",
  user_id: "string",
  action: "message_sent",
  flow: "orcamento",
  step: "email_collection",
  response_time: 1500
}
```

### Alertas
- Tempo de resposta > 5 segundos
- Taxa de erro > 5%
- Falha na integração CRM
- Sistema offline

## 🚀 Implementação

### Fase 1 (MVP - 30 dias)
1. ✅ Interface de teste funcional
2. 🔄 Integração básica com CRM
3. 🔄 Sistema de agendamento simples
4. 🔄 E-mails automáticos

### Fase 2 (60 dias)
1. 🔄 Analytics avançados
2. 🔄 Integração completa
3. 🔄 Relatórios automáticos
4. 🔄 Monitoramento 24/7

### Fase 3 (90 dias)
1. 🔄 Pagamentos online
2. 🔄 Detecção de sentimentos
3. 🔄 Respostas multimídia
4. 🔄 IA avançada

## 📞 Suporte

**SLA de Correção:**
- Falhas críticas: 48 horas
- Ajustes menores: 5 dias úteis
- Atualizações mensais: Revisão de fluxos

**Contatos:**
- Equipe TI: ti@vmli.com
- Marketing: marketing@vmli.com
- Suporte: suporte@vmli.com
