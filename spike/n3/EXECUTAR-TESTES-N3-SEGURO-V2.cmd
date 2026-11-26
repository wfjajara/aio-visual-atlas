@echo off
setlocal EnableExtensions

title AIO Visual Atlas - Testes N3 isolados V2

set "REPO=C:\Users\WFJA\aio-visual-atlas"
set "TESTDIR=C:\Users\WFJA\aio-visual-atlas-n3-validation-v2"
set "CHROME=C:\Users\WFJA\chrome\win64-158.0.8127.88\chrome-win64\chrome.exe"
set "BRANCH=spike/n3-knowledge-map-2026-11-26"

echo AIO VISUAL ATLAS - TESTES N3 EM AMBIENTE ISOLADO V2
echo ====================================================
echo.

if not exist "%REPO%\.git" (
  echo ERRO: repositorio original nao encontrado:
  echo %REPO%
  goto :fail
)

if not exist "%CHROME%" (
  echo ERRO: Chromium nao encontrado:
  echo %CHROME%
  goto :fail
)

if exist "%TESTDIR%" (
  echo ERRO: a pasta V2 ja existe:
  echo %TESTDIR%
  echo Nada sera apagado.
  goto :fail
)

echo [1/5] Pasta original e Chromium encontrados.
echo [2/5] Alteracoes locais do projeto original serao preservadas:
git -C "%REPO%" status --short
if errorlevel 1 goto :fail

echo.
echo [3/5] Atualizando referencia remota do branch N3...
git -C "%REPO%" fetch origin "%BRANCH%"
if errorlevel 1 (
  echo ERRO: nao foi possivel atualizar o branch remoto.
  goto :fail
)

echo.
echo [4/5] Criando nova area V2, separada da pasta original e da V1...
git -C "%REPO%" worktree add --detach "%TESTDIR%" FETCH_HEAD
if errorlevel 1 (
  echo ERRO: nao foi possivel criar a area V2.
  goto :fail
)

echo.
echo Instalando Playwright somente dentro da area V2...
cd /d "%TESTDIR%"
if errorlevel 1 goto :fail
call npm install --no-save --no-package-lock playwright
if errorlevel 1 (
  echo ERRO: instalacao do Playwright falhou.
  echo A pasta V2 foi preservada para diagnostico:
  echo %TESTDIR%
  goto :fail
)

echo.
echo [5/5] Executando os oito testes dinamicos com Chromium instalado...
set "AIO_CHROMIUM_EXECUTABLE_PATH=%CHROME%"
node "spike\n3\run-context-navigation-tests.mjs" "spike\n3\knowledge-map-android.html"
set "TEST_RESULT=%ERRORLEVEL%"

echo.
if not "%TEST_RESULT%"=="0" (
  echo RESULTADO: o executor terminou com codigo %TEST_RESULT%.
  echo Preserve a pasta V2 para analise:
  echo %TESTDIR%
  goto :fail
)

echo RESULTADO: executor terminou sem erro.
echo Confira o resumo PASS/FAIL acima antes de considerar os testes aprovados.
echo Pasta de evidencias preservada:
echo %TESTDIR%
echo.
pause
exit /b 0

:fail
echo.
echo EXECUCAO INTERROMPIDA. Nenhuma pasta anterior foi apagada.
pause
exit /b 1
