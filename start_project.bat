@echo off
TITLE Trip Guardian AI - Project Startup Helper

echo Starting Backend Server (Port 5001)...
start "Backend" cmd /c "cd backend && npm run dev"

echo Starting Frontend Dev Server (Vite)...
start "Frontend" cmd /c "cd frontend && npm run dev"

echo Starting Firebase Emulators (Data Connect)...
start "Firebase" cmd /c "cd frontend && firebase emulators:start --only dataconnect"

echo Starting ngrok tunnel (nonumbilical-unintelligibly-sarita.ngrok-free.dev)...
:: Note: This assumes ngrok is in the system PATH and the domain is linked to the local port 5001
start "ngrok" cmd /c "ngrok http --domain=nonumbilical-unintelligibly-sarita.ngrok-free.dev 5001"

echo.
echo All services are starting in separate windows.
echo Please wait for them to initialize.
echo.
pause
