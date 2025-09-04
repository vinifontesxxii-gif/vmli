#!/bin/bash

# VMLI Assist - Script de Teste da Interface
echo "🤖 VMLI Assist - Interface de Teste"
echo "=================================="

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Por favor, instale o Node.js primeiro."
    exit 1
fi

# Verificar se npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ npm não encontrado. Por favor, instale o npm primeiro."
    exit 1
fi

# Verificar se as dependências estão instaladas
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    npm install
fi

# Verificar se a pasta public existe
if [ ! -d "public" ]; then
    echo "❌ Pasta 'public' não encontrada. Verifique se os arquivos da interface estão presentes."
    exit 1
fi

# Verificar se os arquivos da interface existem
if [ ! -f "public/index.html" ] || [ ! -f "public/styles.css" ] || [ ! -f "public/script.js" ]; then
    echo "❌ Arquivos da interface não encontrados. Verifique se todos os arquivos estão na pasta 'public/'."
    exit 1
fi

echo "✅ Tudo pronto! Iniciando o servidor..."
echo ""
echo "🌐 A interface estará disponível em: http://localhost:3000"
echo "📱 Pressione Ctrl+C para parar o servidor"
echo ""

# Iniciar o servidor
npm start
