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

echo.
echo [4/5] Preparando Playwright somente na area isolada...
cd /d "%TESTDIR%"
where npm >nul 2>nul
if errorlevel 1 (
  echo ERRO: npm nao encontrado. Instale Node.js/npm ou informe o responsavel tecnico.
  pause
  exit /b 1
)
npm install --no-save --no-package-lock playwright
if errorlevel 1 (
  echo ERRO: nao foi possivel instalar a dependencia Playwright.
  echo Nenhum arquivo da pasta original foi alterado.
  pause
  exit /b 1
)

echo.
echo [5/5] Executando os oito testes com Chrome for Testing...
set "AIO_CHROMIUM_EXECUTABLE_PATH=%CHROME%"
node "spike\n3\run-context-navigation-tests.mjs" "spike\n3\knowledge-map-android.html"
set "TEST_EXIT=%ERRORLEVEL%"

echo.
echo ================================================
if "%TEST_EXIT%"=="0" (
  echo RESULTADO: runner concluiu sem falhas reportadas.
) else (
  echo RESULTADO: runner retornou codigo %TEST_EXIT%.
)
echo.
echo Alteracoes da pasta original nao foram modificadas.
echo Nenhum commit, push ou deploy foi realizado.
echo Area isolada preservada para auditoria:
echo %TESTDIR%
pause
exit /b %TEST_EXIT%
