# VMLI Assist - Interface de Teste do WhatsApp Bot

Uma interface gráfica moderna para testar o WhatsApp Bot da VMLI Assist sem precisar da API real do WhatsApp.

## 🚀 Como Usar

### 1. Iniciar o Servidor
```bash
npm start
```

### 2. Acessar a Interface
Abra seu navegador e acesse:
```
http://localhost:3000
```

## ✨ Funcionalidades

### Interface Principal
- **Chat Simulado**: Interface similar ao WhatsApp para testar conversas
- **Botões Interativos**: Clique nos botões para simular interações
- **Histórico de Mensagens**: Visualize toda a conversa
- **Indicador de Digitação**: Simula o "digitando..." do WhatsApp

### Painel Lateral
- **Informações**: Status da conexão, usuário atual e contador de mensagens
- **Analytics**: Estatísticas de leads e conversas (quando disponível)
- **Testes Rápidos**: Botões para testar fluxos específicos

### Configurações
- **Número de Telefone**: Personalize o número para teste
- **URL da API**: Configure o endpoint do servidor
- **Timestamps**: Mostrar/ocultar horários das mensagens
- **Auto-scroll**: Rolagem automática para novas mensagens

## 🧪 Fluxos de Teste Disponíveis

### 1. Menu Principal
- Digite "menu" ou clique no botão "Menu Principal"
- Mostra todas as opções disponíveis

### 2. Solicitar Orçamento
- Fluxo completo de coleta de dados:
  - Nome completo
  - E-mail
  - Telefone
  - Idioma de interesse
  - Objetivo de aprendizado

### 3. Agendar Aula Experimental
- Fluxo de agendamento:
  - Nome completo
  - E-mail
  - Telefone
  - Idioma
  - Disponibilidade de horários

### 4. Perguntas Frequentes (FAQ)
- Cursos disponíveis
- Preços e valores
- Formas de pagamento
- Outras informações

### 5. Falar com Atendente
- Encaminhamento para atendimento humano
- Coleta do motivo do contato

## 🛠️ Recursos Avançados

### Exportar Conversa
- Clique no ícone de download no chat
- Salva a conversa em formato JSON
- Inclui timestamps e dados completos

### Limpar Chat
- Remove todas as mensagens da interface
- Mantém o histórico no servidor

### Nova Conversa
- Reinicia completamente a conversa
- Mostra a mensagem de boas-vindas

### Simulação de Status
- Alternar entre online/offline
- Simular indicador de digitação

## 📱 Design Responsivo

A interface é totalmente responsiva e funciona em:
- Desktop (recomendado)
- Tablet
- Smartphone

## 🔧 Configuração Avançada

### Variáveis de Ambiente
```bash
# .env
PORT=3000
WEBHOOK_VERIFY_TOKEN=your_webhook_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
```

### Personalização
- Cores e estilos podem ser modificados em `public/styles.css`
- Comportamento do bot pode ser ajustado em `public/script.js`
- Respostas do bot são simuladas localmente

## 🐛 Solução de Problemas

### Servidor não inicia
- Verifique se a porta 3000 está livre
- Confirme se todas as dependências estão instaladas

### Interface não carrega
- Verifique se o servidor está rodando
- Confirme se os arquivos estão na pasta `public/`

### API não responde
- A interface funciona mesmo sem a API real
- Respostas são simuladas localmente
- Para testar com a API real, configure a URL correta

## 📊 Analytics

Quando disponível, a interface mostra:
- Total de leads gerados
- Número de conversas
- Estatísticas em tempo real

## 🔒 Segurança

- Interface apenas para testes
- Não expor em produção
- Dados são mantidos localmente
- Sem conexão real com WhatsApp

## 📝 Logs

Todas as interações são logadas no console do navegador para debug.

---

**Desenvolvido para VMLI Assist** 🤖
