@echo off
chcp 65001 >nul
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo Python nao encontrado. Abrindo a pagina direto no navegador...
  start "" "%~dp0index.html"
  exit /b 0
)
echo Abrindo a landing do AppLivre em http://localhost:8080
echo Para parar, feche esta janela.
start "" "http://localhost:8080"
python -m http.server 8080
