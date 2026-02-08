@echo off
echo Starting Lost & Found System...

start "Backend Server" cmd /k "cd backend && npm run dev"
start "AI Service" cmd /k "cd ai-service && uvicorn main:app --reload --port 8000"
start "Frontend" cmd /k "cd frontend && npm run dev"

echo All services started in separate windows!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo AI Service: http://localhost:8000
pause
