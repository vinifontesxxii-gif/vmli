@echo off
REM VMLI Assist - Script de Teste da Interface (Windows)
echo 🤖 VMLI Assist - Interface de Teste
echo ==================================

REM Verificar se Node.js está instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js não encontrado. Por favor, instale o Node.js primeiro.
    pause
    exit /b 1
)

REM Verificar se npm está instalado
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm não encontrado. Por favor, instale o npm primeiro.
    pause
    exit /b 1
)

REM Verificar se as dependências estão instaladas
if not exist "node_modules" (
    echo 📦 Instalando dependências...
    npm install
)

REM Verificar se a pasta public existe
if not exist "public" (
    echo ❌ Pasta 'public' não encontrada. Verifique se os arquivos da interface estão presentes.
    pause
    exit /b 1
)

REM Verificar se os arquivos da interface existem
if not exist "public\index.html" (
    echo ❌ Arquivo index.html não encontrado.
    pause
    exit /b 1
)

if not exist "public\styles.css" (
    echo ❌ Arquivo styles.css não encontrado.
    pause
    exit /b 1
)

if not exist "public\script.js" (
    echo ❌ Arquivo script.js não encontrado.
    pause
    exit /b 1
)

echo ✅ Tudo pronto! Iniciando o servidor...
echo.
echo 🌐 A interface estará disponível em: http://localhost:3000
echo 📱 Pressione Ctrl+C para parar o servidor
echo.

REM Iniciar o servidor
npm start
