@echo off
setlocal EnableExtensions
title AIO Visual Atlas - Testes N3 isolados

set "REPO=C:\Users\WFJA\aio-visual-atlas"
set "BRANCH=spike/n3-knowledge-map-2026-11-26"
set "CHROME=C:\Users\WFJA\chrome\win64-158.0.8127.88\chrome-win64\chrome.exe"
set "TESTDIR=C:\Users\WFJA\aio-visual-atlas-n3-validation"

echo.
echo AIO VISUAL ATLAS - TESTES N3 EM AMBIENTE ISOLADO
echo ================================================
echo.

if not exist "%REPO%\.git" (
  echo ERRO: repositorio nao encontrado em "%REPO%".
  pause
  exit /b 1
)
if not exist "%CHROME%" (
  echo ERRO: Chrome for Testing nao encontrado.
  pause
  exit /b 1
)
if exist "%TESTDIR%" (
  echo ERRO: a pasta de validacao ja existe:
  echo %TESTDIR%
  echo Nada sera apagado. Avise o responsavel tecnico.
  pause
  exit /b 1
)

echo [1/5] Conferindo alteracoes locais. Elas serao preservadas:
git -C "%REPO%" status --short
echo.
echo [2/5] Atualizando referencias remotas sem alterar arquivos locais...
git -C "%REPO%" fetch origin "%BRANCH%"
if errorlevel 1 (
  echo ERRO: nao foi possivel buscar a branch remota.
  pause
  exit /b 1
)

echo.
echo [3/5] Criando area de teste separada...
git -C "%REPO%" worktree add --detach "%TESTDIR%" "FETCH_HEAD"
if errorlevel 1 (
  echo ERRO: nao foi possivel criar a area isolada.
  pause
  exit /b 1
)

if not exist "%REPO%\node_modules\playwright" (
  echo.
  echo ERRO: dependencia Playwright nao encontrada em "%REPO%\node_modules".
  echo A pasta original foi preservada e a area isolada ficou em:
  echo %TESTDIR%
  echo Nao foi instalado nada nem alterado o projeto.
  pause
  exit /b 1
)

echo.
echo [4/5] Compartilhando dependencias sem copiar nem modificar o projeto...
mklink /J "%TESTDIR%\node_modules" "%REPO%\node_modules"
if errorlevel 1 (
  echo ERRO ao preparar acesso as dependencias.
  echo A pasta original foi preservada.
  pause
  exit /b 1
)

echo.
echo [5/5] Executando os oito testes com Chrome for Testing...
cd /d "%TESTDIR%"
set "AIO_CHROMIUM_EXECUTABLE_PATH=%CHROME%"
node "spike\n3\run-context-navigation-tests.mjs" "spike\n3\knowledge-map-android.html"
set "TEST_EXIT=%ERRORLEVEL%"

echo.
echo ================================================
if "%TEST_EXIT%"=="0" (
  echo RESULTADO: 8 testes concluidos sem falha reportada.
) else (
  echo RESULTADO: runner retornou codigo %TEST_EXIT%.
)
echo.
echo Alteracoes da pasta original nao foram modificadas.
echo Nenhum commit, push ou deploy foi realizado.
echo A area isolada foi mantida para preservar evidencias:
echo %TESTDIR%
pause
exit /b %TEST_EXIT%
