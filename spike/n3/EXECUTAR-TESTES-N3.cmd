@echo off
setlocal
title AIO Visual Atlas - Testes N3

set "REPO=C:\Users\WFJA\aio-visual-atlas"
set "BRANCH=spike/n3-knowledge-map-2026-11-26"
set "CHROME=C:\Users\WFJA\chrome\win64-158.0.8127.88\chrome-win64\chrome.exe"

echo.
echo AIO VISUAL ATLAS - EXECUCAO DOS TESTES N3
echo.

if not exist "%REPO%\.git" (
  echo ERRO: repositorio nao encontrado em "%REPO%".
  pause
  exit /b 1
)

for /f "delims=" %%B in ('git -C "%REPO%" branch --show-current') do set "CURRENT_BRANCH=%%B"
if not "%CURRENT_BRANCH%"=="%BRANCH%" (
  echo ERRO: branch atual "%CURRENT_BRANCH%" diferente da branch esperada.
  echo Nenhuma alteracao foi feita.
  pause
  exit /b 1
)

git -C "%REPO%" diff --quiet
if errorlevel 1 (
  echo ERRO: existem alteracoes locais nao commitadas.
  echo Para proteger seu trabalho, o script foi interrompido.
  pause
  exit /b 1
)

git -C "%REPO%" diff --cached --quiet
if errorlevel 1 (
  echo ERRO: existem alteracoes preparadas para commit.
  echo Para proteger seu trabalho, o script foi interrompido.
  pause
  exit /b 1
)

if not exist "%CHROME%" (
  echo ERRO: Chromium nao encontrado:
  echo %CHROME%
  pause
  exit /b 1
)

echo [1/3] Atualizando a branch com fast-forward...
git -C "%REPO%" pull --ff-only origin "%BRANCH%"
if errorlevel 1 (
  echo ERRO ao atualizar a branch. Nenhum teste foi iniciado.
  pause
  exit /b 1
)

echo.
echo [2/3] Conferindo o navegador...
"%CHROME%" --version
if errorlevel 1 (
  echo ERRO ao consultar o Chromium.
  pause
  exit /b 1
)

echo.
echo [3/3] Executando os oito testes dinamicos...
cd /d "%REPO%"
set "AIO_CHROMIUM_EXECUTABLE_PATH=%CHROME%"
node "spike\n3\run-context-navigation-tests.mjs" "spike\n3\knowledge-map-android.html"
set "TEST_EXIT=%ERRORLEVEL%"

echo.
if "%TEST_EXIT%"=="0" (
  echo RESULTADO: runner concluiu sem falhas reportadas.
) else (
  echo RESULTADO: runner retornou codigo %TEST_EXIT%.
)
echo.
echo O script nao cria commits, nao envia push e nao publica o projeto.
pause
exit /b %TEST_EXIT%
