@echo off
chcp 65001 >nul
cd /d "%~dp0.."
where python >nul 2>nul
if errorlevel 1 (
  echo Python nao encontrado. Abrindo a landing direto no navegador...
  start "" "%~dp0landing\index.html"
  exit /b 0
)
echo Abrindo o AppLivre em http://localhost:8080
echo Para parar, feche esta janela.
start "" "http://localhost:8080"
python "%~dp0servidor-local.py" 8080
