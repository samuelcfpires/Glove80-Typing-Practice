@echo off
cd /d "%~dp0"
netstat -ano | findstr ":4173" | findstr "LISTENING" >nul
if errorlevel 1 start "GETP" /min python -m http.server 4173
timeout /t 1 /nobreak >nul
start "" http://127.0.0.1:4173/
