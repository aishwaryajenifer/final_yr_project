@echo off
echo Starting AI Business Support System...
echo.

echo Installing Python dependencies...
pip install -r requirements.txt

echo.
echo Installing Node.js dependencies...
npm install

echo.
echo Starting Flask backend server...
start "Flask Backend" python api.py

echo.
echo Waiting for backend to start...
timeout /t 8 /nobreak > nul

echo.
echo Training models (meta-model and text model)...
powershell -Command "try { Invoke-RestMethod -Method Post http://localhost:5000/api/train | Out-Null } catch { }"

echo.
echo Starting React frontend...
start "React Frontend" npm start

echo.
echo 🚀 AI Business Support System is starting!
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
start "Open Browser" http://localhost:3000
echo Press any key to exit...
pause > nul 