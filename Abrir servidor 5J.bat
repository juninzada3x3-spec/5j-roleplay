@echo off
chcp 65001 >nul
title Servidor 5J Roleplay
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Falta instalar o Node. Vou abrir a pagina de download.
  echo  Baixe a versao LTS, instale clicando em Avancar ate o fim
  echo  e depois abra este arquivo de novo.
  echo.
  start https://nodejs.org/pt
  pause
  exit /b
)
start "" /min cmd /c "timeout /t 3 >nul & start http://localhost:8080"
node servidor\servidor.js
pause
