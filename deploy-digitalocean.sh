# Script de Deploy para DigitalOcean
#!/bin/bash

# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar PM2 para gerenciar o processo
sudo npm install -g pm2

# Clonar repositório (substitua pela URL do seu repo)
git clone https://github.com/seu-usuario/vmli-whatsapp-bot.git
cd vmli-whatsapp-bot

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp env.example .env
# Editar .env com suas configurações

# Iniciar aplicação com PM2
pm2 start server.js --name "vmli-bot"

# Configurar PM2 para iniciar com o sistema
pm2 startup
pm2 save

# Configurar Nginx (opcional)
sudo apt install nginx -y
sudo systemctl enable nginx
sudo systemctl start nginx

echo "Deploy concluído! Acesse: http://SEU_IP:3000"
