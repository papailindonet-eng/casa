@echo off
setlocal enabledelayedexpansion

REM ======================================================
REM Casa Sportsbook - Inicializador automatico (Windows)
REM ======================================================

cd /d "%~dp0"

echo [1/5] Validando arquivo .env do backend...
if not exist "backend\.env" (
  if exist "backend\.env.example" (
    copy "backend\.env.example" "backend\.env" >nul
    echo Arquivo backend\.env criado a partir do .env.example
  ) else (
    echo ERRO: backend\.env.example nao encontrado.
    pause
    exit /b 1
  )
)

echo [2/5] Instalando dependencias do backend (se necessario)...
if not exist "backend\node_modules" (
  call npm --prefix backend install
  if errorlevel 1 (
    echo ERRO: falha ao instalar dependencias do backend.
    pause
    exit /b 1
  )
)

echo [3/5] Inicializando banco de dados...
call npm --prefix backend run db:init
if errorlevel 1 (
  echo AVISO: nao foi possivel inicializar o banco. Verifique PostgreSQL e DATABASE_URL em backend\.env
)

echo [4/5] Instalando dependencias do frontend (se necessario)...
if not exist "frontend\node_modules" (
  call npm --prefix frontend install
  if errorlevel 1 (
    echo ERRO: falha ao instalar dependencias do frontend.
    pause
    exit /b 1
  )
)

echo [5/5] Iniciando backend e frontend em janelas separadas...
start "CASA BACKEND" cmd /k "cd /d %~dp0backend && npm run dev"
start "CASA FRONTEND" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Plataforma iniciada!
echo Frontend: http://localhost:5173
echo Backend : http://localhost:4000

timeout /t 2 >nul
start "" "http://localhost:5173"

endlocal
