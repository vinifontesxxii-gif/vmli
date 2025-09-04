# Guia de Deploy - VMLI Assist

## 🚀 Opções de Hospedagem

### 1. **Vercel (Recomendado - Gratuito)**

**Vantagens:**
- ✅ Gratuito
- ✅ Deploy automático
- ✅ SSL automático
- ✅ Muito fácil de usar

**Passos:**
1. Crie conta em [vercel.com](https://vercel.com)
2. Conecte seu repositório GitHub
3. Vercel detecta automaticamente que é Node.js
4. Deploy automático a cada push

**URL final:** `https://vmli-bot.vercel.app`

---

### 2. **Railway (Gratuito)**

**Vantagens:**
- ✅ Gratuito para projetos pequenos
- ✅ Deploy automático
- ✅ Banco de dados incluído

**Passos:**
1. Acesse [railway.app](https://railway.app)
2. Conecte GitHub
3. Selecione o repositório
4. Railway faz deploy automático

---

### 3. **DigitalOcean (R$ 15/mês)**

**Vantagens:**
- ✅ Controle total
- ✅ Sempre online
- ✅ Suporte profissional

**Passos:**
1. Crie conta em [digitalocean.com](https://digitalocean.com)
2. Crie um Droplet Ubuntu
3. Execute o script `deploy-digitalocean.sh`
4. Configure domínio (opcional)

---

### 4. **Heroku (Gratuito limitado)**

**Vantagens:**
- ✅ Fácil de usar
- ✅ Integração com GitHub
- ✅ SSL automático

**Passos:**
1. Crie conta em [heroku.com](https://heroku.com)
2. Instale Heroku CLI
3. Execute: `heroku create vmli-bot`
4. Execute: `git push heroku main`

---

## 🔧 Configuração para Produção

### Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# Configurações do Servidor
NODE_ENV=production
PORT=3000

# WhatsApp Business API (opcional para testes)
WHATSAPP_ACCESS_TOKEN=seu_token_aqui
WHATSAPP_PHONE_NUMBER_ID=seu_phone_id
WEBHOOK_VERIFY_TOKEN=seu_webhook_token

# Banco de Dados (opcional)
DATABASE_URL=sqlite:./vmli_bot.db

# Configurações de E-mail (opcional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu_email@gmail.com
SMTP_PASS=sua_senha_app
```

### Comandos de Deploy

```bash
# Instalar dependências
npm install

# Testar localmente
npm start

# Para produção
NODE_ENV=production npm start
```

---

## 📊 Monitoramento

### Logs
```bash
# Ver logs em tempo real
pm2 logs vmli-bot

# Ver status
pm2 status

# Reiniciar aplicação
pm2 restart vmli-bot
```

### Métricas
- **Uptime:** > 99%
- **Tempo de resposta:** < 3 segundos
- **Usuários simultâneos:** 5-10

---

## 🔒 Segurança

### Configurações Recomendadas
1. **HTTPS:** Sempre ativo
2. **CORS:** Configurado para domínio específico
3. **Rate Limiting:** Implementar se necessário
4. **Backup:** Diário do banco de dados

### Firewall
```bash
# Abrir apenas porta 80 e 443
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

---

## 📱 Teste com Usuários

### URL de Acesso
- **Vercel:** `https://vmli-bot.vercel.app`
- **Railway:** `https://vmli-bot.railway.app`
- **DigitalOcean:** `http://SEU_IP:3000`

### Compartilhamento
1. Envie a URL para os 5 testadores
2. Peça para testarem os fluxos principais
3. Colete feedback via Google Forms
4. Monitore logs de erro

---

## 💰 Custos Estimados

| Plataforma | Custo Mensal | Limitações |
|------------|-------------|------------|
| Vercel | R$ 0 | 100GB banda/mês |
| Railway | R$ 0 | 500 horas/mês |
| DigitalOcean | R$ 15 | Sem limites |
| Heroku | R$ 0 | 550 horas/mês |

---

## 🚨 Troubleshooting

### Problemas Comuns

**1. Aplicação não inicia**
```bash
# Verificar logs
pm2 logs

# Verificar porta
netstat -tulpn | grep :3000
```

**2. Erro de dependências**
```bash
# Limpar cache
npm cache clean --force

# Reinstalar
rm -rf node_modules
npm install
```

**3. Problemas de CORS**
- Verificar configuração no `server.js`
- Adicionar domínio específico

---

## 📞 Suporte

**Para problemas técnicos:**
- Vercel: [vercel.com/support](https://vercel.com/support)
- Railway: [railway.app/support](https://railway.app/support)
- DigitalOcean: [digitalocean.com/support](https://digitalocean.com/support)

**Contato VMLI:**
- Email: ti@vmli.com
- WhatsApp: +55 11 99999-9999
