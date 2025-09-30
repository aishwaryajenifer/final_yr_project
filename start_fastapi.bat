@echo off
echo Starting FastAPI Backend Server...
echo.
echo Make sure you have installed the required packages:
echo pip install fastapi uvicorn PyPDF2 python-multipart
echo.
echo Starting server on http://localhost:8000
echo Press Ctrl+C to stop the server
echo.
uvicorn fastapi_backend_simple:app --host 0.0.0.0 --port 8000 --reload