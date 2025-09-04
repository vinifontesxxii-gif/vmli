# VMLI Assist - WhatsApp Business API Chatbot

## 📋 Visão Geral

O VMLI Assist é um chatbot inteligente desenvolvido para WhatsApp Business API, projetado especificamente para escolas de idiomas. O bot automatiza o atendimento inicial, coleta de leads, agendamentos de aulas experimentais e suporte via FAQ.

## ✨ Funcionalidades Principais

### 🎯 Fluxos de Conversa
- **Solicitação de Orçamento**: Coleta dados completos do prospect (nome, email, telefone, idioma, objetivo)
- **Agendamento de Aulas Experimentais**: Processo completo de agendamento com coleta de disponibilidade
- **FAQ Inteligente**: Respostas automáticas para dúvidas frequentes sobre cursos, preços e pagamentos
- **Encaminhamento Humano**: Transferência inteligente para atendentes quando necessário

### 🔗 Integrações
- **WhatsApp Business API**: Mensagens interativas com botões e listas
- **CRM (Oktto)**: Criação automática de leads e sincronização de dados
- **E-mail**: Notificações automáticas para equipe comercial e boas-vindas para leads
- **Calendário**: Integração para agendamento automático (configurável)
- **Banco de Dados**: SQLite para armazenamento local de conversas e leads

### 📊 Analytics e Relatórios
- Histórico completo de conversas
- Métricas de conversão por fluxo
- Relatórios de leads gerados
- Análise de satisfação do FAQ

## 🚀 Instalação e Configuração

### Pré-requisitos
- Node.js 16+ 
- Conta WhatsApp Business API
- Token de acesso do Meta Business
- Webhook configurado

### 1. Instalação
```bash
# Clone o repositório
git clone <repository-url>
cd vmli-whatsapp-bot

# Instale as dependências
npm install
```

### 2. Configuração de Ambiente
Copie o arquivo `.env.example` para `.env` e configure as variáveis:

```env
# WhatsApp Business API Configuration
WHATSAPP_TOKEN=your_whatsapp_access_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WEBHOOK_VERIFY_TOKEN=your_webhook_verify_token

# Server Configuration
PORT=3000

# Database Configuration
DATABASE_PATH=./vmli_bot.db

# External APIs (Optional)
OKTTO_CRM_API_URL=https://api.oktto.com
OKTTO_API_KEY=your_oktto_api_key

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

## 🚀 Instalação e Configuração

### Pré-requisitos
- Node.js 16+ 
- Conta WhatsApp Business API
- Token de acesso do Meta Business
- Webhook configurado

### 1. Instalação
```bash
# Clone o repositório
git clone <repository-url>
cd vmli-whatsapp-bot

# Instale as dependências
npm install
```

### 2. Configuração de Ambiente
Copie o arquivo `.env.example` para `.env` e configure as variáveis:

```env
# WhatsApp Business API Configuration
WHATSAPP_TOKEN=your_whatsapp_access_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WEBHOOK_VERIFY_TOKEN=your_webhook_verify_token

# Server Configuration
PORT=3000

# Database Configuration
DATABASE_PATH=./vmli_bot.db

# External APIs (Optional)
OKTTO_CRM_API_URL=https://api.oktto.com
OKTTO_API_KEY=your_oktto_api_key

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### 3. Executar o Bot
```bash
# Desenvolvimento
npm run dev

# Produção
npm start

# Testes
npm test
```

### 4. Interface de Teste (Nova!)

Para testar o bot sem precisar da API real do WhatsApp, use a interface gráfica:

```bash
# Inicie o servidor
npm start

# Acesse no navegador
http://localhost:3000
```

A interface oferece:
- **Chat simulado** similar ao WhatsApp
- **Botões interativos** para testar fluxos
- **Testes rápidos** para cenários específicos
- **Exportação** de conversas
- **Analytics** em tempo real

Veja a documentação completa em [INTERFACE_TESTE.md](./INTERFACE_TESTE.md)

## 📱 Como Usar

### Fluxo do Usuário no WhatsApp

1. **Início**: Usuário envia qualquer mensagem
2. **Menu Principal**: Bot apresenta 4 opções principais
3. **Seleção**: Usuário escolhe uma opção via botões
4. **Coleta de Dados**: Bot guia o usuário através do fluxo escolhido
5. **Finalização**: Confirmação e opções de próximos passos

### Comandos Especiais
- `menu` ou `início`: Volta ao menu principal
- Qualquer mensagem inicia o bot se for o primeiro contato

## 🔧 Estrutura do Projeto

```
vmli-whatsapp-bot/
├── server.js                 # Servidor principal Express
├── conversation-handler.js   # Lógica de conversação
├── whatsapp-client.js       # Cliente WhatsApp API
├── database.js              # Gerenciamento do banco de dados
├── integrations/            # Módulos de integração
│   ├── crm-integration.js   # Integração com CRM
│   ├── email-integration.js # Integração de e-mail
│   └── calendar-integration.js # Integração de calendário
├── test-bot.js             # Testes automatizados
├── package.json            # Dependências e scripts
├── .env.example            # Exemplo de configuração
└── README.md               # Esta documentação
```

## 🛠️ API Endpoints

### Webhook Principal
- **POST** `/webhook` - Recebe mensagens do WhatsApp
- **GET** `/webhook` - Verificação do webhook

### Endpoints de Teste e Monitoramento
- **GET** `/` - Status do bot
- **GET** `/health` - Health check
- **POST** `/test-message` - Simular mensagem (desenvolvimento)
- **GET** `/analytics` - Estatísticas de leads
- **GET** `/conversation/:phoneNumber` - Histórico de conversa

### Exemplo de Uso da API de Teste
```bash
curl -X POST http://localhost:3000/test-message \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "5511999999999", "message": "Olá"}'
```

## 🗄️ Banco de Dados

### Tabelas Principais

#### users
- `phone_number`: Número do WhatsApp (chave única)
- `name`: Nome do usuário
- `current_flow`: Fluxo atual da conversa
- `current_step`: Passo atual no fluxo
- `user_state`: Estado da conversa

#### leads
- `phone_number`: Número do WhatsApp
- `name`, `email`: Dados do lead
- `language_interest`: Idioma de interesse
- `objective`: Objetivo do aprendizado
- `lead_type`: 'orcamento' ou 'agendamento'
- `availability`: Disponibilidade (para agendamentos)

#### conversations
- `phone_number`: Número do WhatsApp
- `message_type`: 'user' ou 'bot'
- `message_content`: Conteúdo da mensagem
- `created_at`: Timestamp

## 🔗 Integrações Detalhadas

### CRM (Oktto)
```javascript
// Exemplo de criação de lead
const leadData = {
  phoneNumber: '5511999999999',
  name: 'João Silva',
  email: 'joao@email.com',
  languageInterest: 'Inglês',
  objective: 'Carreira',
  leadType: 'orcamento'
};

await crm.createLead(leadData);
```

### E-mail
- **Notificação para Equipe**: Enviada automaticamente quando um lead é criado
- **Boas-vindas para Lead**: E-mail de confirmação para o prospect
- **Templates HTML**: E-mails formatados profissionalmente

### Calendário
- **Verificação de Disponibilidade**: Consulta horários livres
- **Agendamento Automático**: Criação de compromissos
- **Lembretes**: Notificações automáticas

## 📊 Monitoramento e Analytics

### Métricas Disponíveis
- Total de conversas iniciadas
- Leads gerados por tipo (orçamento/agendamento)
- Taxa de conversão por fluxo
- Interações de FAQ mais comuns
- Tempo médio de resposta

### Logs
O sistema registra automaticamente:
- Todas as mensagens recebidas e enviadas
- Erros de integração
- Tentativas de conexão com APIs externas
- Mudanças de estado das conversas

## 🚀 Deploy em Produção

### Opção 1: Servidor VPS
```bash
# Instalar dependências
npm install --production

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com valores reais

# Usar PM2 para gerenciamento de processo
npm install -g pm2
pm2 start server.js --name "vmli-whatsapp-bot"
pm2 startup
pm2 save
```

### Opção 2: Docker
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Opção 3: Heroku
```bash
# Instalar Heroku CLI
heroku create vmli-whatsapp-bot
heroku config:set WHATSAPP_TOKEN=your_token
heroku config:set WHATSAPP_PHONE_NUMBER_ID=your_id
# ... outras variáveis
git push heroku main
```

## 🔒 Segurança

### Boas Práticas Implementadas
- Validação de webhook com verify token
- Sanitização de inputs do usuário
- Rate limiting (recomendado para produção)
- Logs de segurança
- Validação de formato de e-mail e telefone

### Recomendações Adicionais
- Use HTTPS em produção
- Configure firewall para portas específicas
- Monitore logs de erro regularmente
- Implemente backup automático do banco de dados

## 🐛 Troubleshooting

### Problemas Comuns

#### Bot não responde
1. Verifique se o webhook está configurado corretamente
2. Confirme se o token de acesso está válido
3. Verifique os logs do servidor para erros

#### Mensagens não chegam
1. Confirme se o número está verificado no WhatsApp Business
2. Verifique se há rate limiting ativo
3. Confirme se o webhook está acessível publicamente

#### Integrações falhando
1. Teste as conexões individualmente
2. Verifique as credenciais das APIs
3. Confirme se os endpoints estão acessíveis

### Logs Úteis
```bash
# Ver logs em tempo real
tail -f logs/app.log

# Verificar status do processo
pm2 status

# Ver logs do PM2
pm2 logs vmli-whatsapp-bot
```

## 📈 Próximos Passos e Melhorias

### Funcionalidades Planejadas
- [ ] Integração com sistema de pagamentos
- [ ] Chatbot multilíngue
- [ ] Análise de sentimentos
- [ ] Respostas com mídia (áudio/vídeo)
- [ ] Dashboard web para analytics
- [ ] API para integração com outros sistemas

### Otimizações Técnicas
- [ ] Cache Redis para sessões
- [ ] Banco de dados PostgreSQL
- [ ] Containerização completa
- [ ] CI/CD pipeline
- [ ] Testes automatizados mais abrangentes

## 📞 Suporte

Para dúvidas técnicas ou suporte:
- **E-mail**: suporte@vmli.com.br
- **WhatsApp**: (11) 99999-9999
- **Documentação**: Este README.md

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo LICENSE para detalhes.

---

**Desenvolvido com ❤️ para a VMLI Escola de Idiomas**

