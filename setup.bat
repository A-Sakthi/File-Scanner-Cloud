@echo off
echo 🛡️ File Scanner Setup
echo =====================

REM Check if Docker is running
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed or not running. Please install Docker first.
    pause
    exit /b 1
)

REM Check if Docker Compose is available
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose is not installed. Please install Docker Compose first.
    pause
    exit /b 1
)

REM Create .env file from example if it doesn't exist
if not exist .env (
    echo 📋 Creating .env file from .env.example...
    copy .env.example .env
    echo ✅ .env file created. Please edit it with your configuration.
    echo    Important: Update the API keys and passwords before running!
) else (
    echo ✅ .env file already exists.
)

REM Create necessary directories
echo 📁 Creating necessary directories...
if not exist logs mkdir logs
if not exist uploads mkdir uploads

REM Build and start the services
echo 🚀 Building and starting File Scanner services...
docker-compose up -d --build

REM Wait for services to start
echo ⏳ Waiting for services to start...
timeout /t 30 /nobreak >nul

REM Check service status
echo 🔍 Checking service status...
docker-compose ps

echo.
echo 🎉 File Scanner is starting up!
echo.
echo 📊 Access the application:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:5000
echo    Database: localhost:5432
echo.
echo 📝 Useful commands:
echo    View logs: docker-compose logs -f
echo    Stop services: docker-compose down
echo    Restart services: docker-compose restart
echo.
echo ⚠️  Make sure to:
echo    1. Update your .env file with real API keys
echo    2. Change default passwords in production
echo    3. Configure AWS credentials for cloud features
echo.
pause