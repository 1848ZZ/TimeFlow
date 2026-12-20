@echo off
chcp 65001 >nul
cd /d "%~dp0"
set PORT=47820

where python >nul 2>nul
if errorlevel 1 goto direct

powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri 'http://127.0.0.1:%PORT%/index.html' -UseBasicParsing -TimeoutSec 1; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; Start-Process -WindowStyle Hidden -FilePath 'python' -ArgumentList '-m','http.server','%PORT%','--bind','127.0.0.1' -WorkingDirectory '%~dp0'"
timeout /t 1 /nobreak >nul
start "" "http://127.0.0.1:%PORT%/index.html"
exit /b

:direct
start "" "%~dp0index.html"
exit /b
