# 🏠 Guia de Configuração Local - VMLI WhatsApp Bot

## 📋 Pré-requisitos

### Software Necessário
- **Node.js 16+**: [Download aqui](https://nodejs.org/)
- **Git**: [Download aqui](https://git-scm.com/)
- **Editor de código**: VS Code, Sublime, etc.

### Contas Necessárias
- **Meta for Developers**: Para WhatsApp Business API
- **WhatsApp Business**: Número verificado
- **Ngrok** (opcional): Para testes locais com webhook

## 🚀 Instalação Local

### 1. Preparar o Projeto
```bash
# Extrair o arquivo ZIP baixado
unzip vmli-whatsapp-bot.zip
cd vmli-whatsapp-bot

# Instalar dependências
npm install
```

### 2. Configurar Variáveis de Ambiente
```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar o arquivo .env com suas credenciais
# Use seu editor preferido (VS Code, nano, etc.)
code .env  # ou nano .env
```

### 3. Configurar WhatsApp Business API

#### 3.1 Obter Credenciais
1. Acesse [developers.facebook.com](https://developers.facebook.com)
2. Crie uma aplicação
3. Adicione WhatsApp Business API
4. Anote:
   - **Access Token** (temporário para testes)
   - **Phone Number ID**
   - **App ID** e **App Secret**

#### 3.2 Configurar Webhook para Testes Locais

**Opção A: Usando Ngrok (Recomendado)**
```bash
# Instalar ngrok
npm install -g ngrok

# Em um terminal, iniciar o bot
npm start

# Em outro terminal, expor a porta
ngrok http 3000

# Copiar a URL HTTPS gerada (ex: https://abc123.ngrok.io)
# Usar como webhook: https://abc123.ngrok.io/webhook
```

**Opção B: Sem Webhook (Apenas Testes Internos)**
- Use o endpoint `/test-message` para simular mensagens
- Não receberá mensagens reais do WhatsApp

### 4. Testar a Instalação
```bash
# Iniciar o servidor


```

## 🔧 Configuração Detalhada do .env

```env
# ===========================================
# CONFIGURAÇÕES OBRIGATÓRIAS
# ===========================================

# WhatsApp Business API
WHATSAPP_TOKEN=EAAxxxxxxxxxxxxx  # Token do Meta Business
WHATSAPP_PHONE_NUMBER_ID=123456789  # ID do número do WhatsApp
WEBHOOK_VERIFY_TOKEN=meu_token_secreto_123  # Token personalizado

# Servidor
PORT=3000

# Banco de Dados
DATABASE_PATH=./vmli_bot.db

# ===========================================
# CONFIGURAÇÕES OPCIONAIS
# ===========================================

# CRM Oktto (deixe em branco se não tiver)
OKTTO_CRM_API_URL=
OKTTO_API_KEY=

# E-mail (configure para receber notificações)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu_email@gmail.com
SMTP_PASS=sua_senha_de_app

# Calendário (deixe em branco por enquanto)
CALENDAR_API_URL=
CALENDAR_API_KEY=
```

## 📱 Como Configurar WhatsApp Business API

### Passo a Passo Completo

#### 1. Criar Conta Meta for Developers
1. Acesse [developers.facebook.com](https://developers.facebook.com)
2. Faça login com sua conta Facebook/Meta
3. Clique em "Meus Apps" → "Criar App"
4. Escolha "Business" como tipo de app
5. Preencha os dados do app

#### 2. Adicionar WhatsApp Business API
1. No painel do app, clique em "Adicionar Produto"
2. Encontre "WhatsApp" e clique em "Configurar"
3. Siga o assistente de configuração

#### 3. Configurar Número de Telefone
1. Na seção WhatsApp → "Introdução"
2. Selecione ou adicione um número de telefone
3. Verifique o número seguindo as instruções
4. **Importante**: Use um número que não esteja em uso no WhatsApp pessoal

#### 4. Obter Token de Acesso
1. Na seção "Introdução", copie o token temporário
2. **Para produção**: Configure um token permanente em "Configurações" → "Tokens de Acesso"

#### 5. Configurar Webhook
1. Vá em "Configuração" → "Webhook"
2. Clique em "Editar"
3. Configure:
   - **URL do Callback**: `https://sua-url.ngrok.io/webhook`
   - **Token de Verificação**: O mesmo valor do seu `.env`
   - **Campos**: Marque "messages"
4. Clique em "Verificar e Salvar"

## 🧪 Testando Localmente

### 1. Teste Básico (Sem WhatsApp Real)
```bash
# Terminal 1: Iniciar o bot
npm start

# Terminal 2: Testar endpoints
curl http://localhost:3000/health
curl -X POST http://localhost:3000/test-message \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "5511999999999", "message": "menu"}'
```

### 2. Teste com WhatsApp Real (Com Ngrok)
```bash
# Terminal 1: Iniciar o bot
npm start

# Terminal 2: Expor com ngrok
ngrok http 3000

# Configurar a URL do ngrok no webhook do Meta
# Enviar mensagem real para o número do WhatsApp Business
```

### 3. Teste de Fluxos Completos
```bash
# Executar suite de testes
npm test

# Ou testar fluxos específicos via curl
curl -X POST http://localhost:3000/test-message \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "5511999999999", "message": "orcamento"}'
```

## 🔍 Monitoramento e Debug

### Ver Logs em Tempo Real
```bash
# Logs do servidor
tail -f vmli_bot.log  # se configurado

# Ou ver no console
npm start  # logs aparecem no terminal
```

### Verificar Banco de Dados
```bash
# Instalar sqlite3 CLI (opcional)
npm install -g sqlite3

# Visualizar dados
sqlite3 vmli_bot.db
.tables
SELECT * FROM users;
SELECT * FROM leads;
.quit
```

### Endpoints de Debug
```bash
# Ver estatísticas
curl http://localhost:3000/analytics

# Ver conversa específica
curl http://localhost:3000/conversation/5511999999999

# Enviar mensagem manual
curl -X POST http://localhost:3000/send-message \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "5511999999999", "message": "Teste manual"}'
```

## ⚠️ Problemas Comuns e Soluções

### 1. "Error: Cannot find module"
```bash
# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

### 2. "EADDRINUSE: address already in use"
```bash
# Matar processo na porta 3000
lsof -ti:3000 | xargs kill -9
# Ou usar outra porta
PORT=3001 npm start
```

### 3. "Webhook verification failed"
- Verifique se `WEBHOOK_VERIFY_TOKEN` no `.env` é igual ao configurado no Meta
- Certifique-se que a URL do ngrok está correta
- Verifique se o servidor está rodando

### 4. "WhatsApp API Error 401"
- Token expirado: Gere um novo token no Meta for Developers
- Verifique se `WHATSAPP_TOKEN` está correto no `.env`
- Confirme se o número está verificado

### 5. Bot não responde mensagens
- Verifique se o webhook está configurado corretamente
- Confirme se o ngrok está ativo
- Verifique os logs do servidor para erros

## 📚 Recursos Úteis

### Documentação Oficial
- [WhatsApp Business API](https://developers.facebook.com/docs/whatsapp)
- [Meta for Developers](https://developers.facebook.com/)
- [Ngrok Documentation](https://ngrok.com/docs)

### Ferramentas de Teste
- [Postman](https://www.postman.com/) - Para testar APIs
- [WhatsApp Business API Tester](https://developers.facebook.com/tools/whatsapp-api-tester/)
- [Webhook.site](https://webhook.site/) - Para testar webhooks

### Comunidades
- [Stack Overflow - WhatsApp Business API](https://stackoverflow.com/questions/tagged/whatsapp-business-api)
- [Reddit - r/WhatsAppBusiness](https://reddit.com/r/WhatsAppBusiness)

## 🎯 Próximos Passos

Após configurar localmente:

1. **Teste todos os fluxos** (orçamento, agendamento, FAQ)
2. **Configure integrações** (CRM, e-mail) se necessário
3. **Personalize mensagens** conforme sua escola
4. **Teste com usuários reais** em ambiente controlado
5. **Prepare para produção** seguindo o README principal

## 💡 Dicas de Desenvolvimento

### Modificar Mensagens
- Edite `conversation-handler.js` para personalizar textos
- Modifique `whatsapp-client.js` para alterar botões e listas

### Adicionar Novos Fluxos
1. Adicione novo case em `handleButtonReply()`
2. Crie método `startNovoFlow()`
3. Implemente `handleNovoFlowInput()`
4. Teste com `npm test`

### Debug Avançado
```javascript
// Adicionar logs personalizados
console.log('Debug:', { phoneNumber, message, session });

// Usar debugger
debugger; // Pausar execução (com node --inspect)
```

---

**🎉 Pronto! Agora você pode desenvolver e testar o VMLI WhatsApp Bot localmente.**

Para dúvidas, consulte o README principal ou entre em contato com a equipe de desenvolvimento.

