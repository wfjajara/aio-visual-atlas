@echo off
setlocal EnableExtensions

title AIO Visual Atlas - Suite completa N3 - 23 casos

set "REPO=C:\Users\WFJA\aio-visual-atlas"
set "TESTDIR=C:\Users\WFJA\aio-visual-atlas-n3-validation-v4"
set "CHROME=C:\Users\WFJA\chrome\win64-158.0.8127.88\chrome-win64\chrome.exe"
set "BRANCH=spike/n3-knowledge-map-2026-11-26"

echo AIO VISUAL ATLAS - SUITE COMPLETA N3 - 23 CASOS
echo ===============================================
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

where py >nul 2>nul
if errorlevel 1 (
  echo ERRO: Python Launcher (py) nao encontrado.
  echo Esta suite usa o runner Python versionado de 23 casos.
  echo Nenhuma instalacao global sera feita automaticamente.
  goto :fail
)

py -3 --version
if errorlevel 1 (
  echo ERRO: Python 3 nao esta disponivel pelo launcher py.
  goto :fail
)
py -3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)"
if errorlevel 1 (
  echo ERRO: esta suite requer Python 3.10 ou superior.
  echo Nenhuma atualizacao ou instalacao global sera feita.
  goto :fail
)

if exist "%TESTDIR%" (
  echo ERRO: a pasta V4 ja existe:
  echo %TESTDIR%
  echo Nada sera apagado.
  goto :fail
)

echo.
echo [1/6] Pasta original, Chromium e Python 3 encontrados.
echo [2/6] Alteracoes locais do projeto original serao preservadas:
git -C "%REPO%" status --short
if errorlevel 1 goto :fail

echo.
echo [3/6] Atualizando referencia remota do branch N3...
git -C "%REPO%" fetch origin "%BRANCH%"
if errorlevel 1 goto :fail

echo.
echo [4/6] Criando worktree V4 isolado...
git -C "%REPO%" worktree add --detach "%TESTDIR%" FETCH_HEAD
if errorlevel 1 goto :fail

echo.
echo [5/6] Instalando Playwright Python somente dentro da pasta V4...
py -3 -m pip install --disable-pip-version-check --target "%TESTDIR%\.python-packages" playwright
if errorlevel 1 (
  echo ERRO: instalacao local do Playwright Python falhou.
  echo Pasta V4 preservada: %TESTDIR%
  goto :fail
)

echo.
echo [6/6] Executando a suite Python completa de 23 casos no Chromium...
cd /d "%TESTDIR%"
if errorlevel 1 goto :fail
set "PYTHONPATH=%TESTDIR%\.python-packages"
set "CHROMIUM_PATH=%CHROME%"
py -3 "spike\n3\run-context-navigation-tests.py" "spike\n3\knowledge-map-android.html"
set "TEST_RESULT=%ERRORLEVEL%"

echo.
if not "%TEST_RESULT%"=="0" (
  echo RESULTADO: suite terminou com codigo %TEST_RESULT%.
  echo Preserve a pasta V4 para analise:
  echo %TESTDIR%
  goto :fail
)

echo RESULTADO: executor terminou sem erro.
echo Confira PASS/FAIL, erros de pagina e requisicoes externas.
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
