@echo off
setlocal EnableExtensions

if /i not "%~1"=="__AIO_DIAG_RUNNING" (
  start "AIO Visual Atlas - Diagnostico V4" cmd /k ""%~f0" __AIO_DIAG_RUNNING"
  exit /b
)

chcp 65001 >nul
set "REPO=C:\Users\WFJA\aio-visual-atlas"
set "TESTDIR=C:\Users\WFJA\aio-visual-atlas-n3-validation-v4"
set "CHROME=C:\Users\WFJA\chrome\win64-158.0.8127.88\chrome-win64\chrome.exe"
set "LOG=%TEMP%\AIO-Visual-Atlas-V4-Diagnostico-%RANDOM%.txt"

> "%LOG%" echo AIO VISUAL ATLAS - DIAGNOSTICO DO EXECUTOR V4
>>"%LOG%" echo Data: %DATE% %TIME%
>>"%LOG%" echo Computador: %COMPUTERNAME%
>>"%LOG%" echo Usuario Windows: %USERNAME%
>>"%LOG%" echo Arquivo executado: %~f0
>>"%LOG%" echo.

echo AIO VISUAL ATLAS - DIAGNOSTICO
echo =============================
echo.

>>"%LOG%" echo [1] REPOSITORIO LOCAL
if exist "%REPO%\.git" (
  echo PASS - Repositorio encontrado.
  >>"%LOG%" echo PASS - Repositorio encontrado: %REPO%
) else (
  echo FAIL - Repositorio nao encontrado.
  >>"%LOG%" echo FAIL - Repositorio nao encontrado: %REPO%
)
where git >>"%LOG%" 2>&1
git --version >>"%LOG%" 2>&1

echo.
>>"%LOG%" echo.
>>"%LOG%" echo [2] CHROMIUM
if exist "%CHROME%" (
  echo PASS - Chromium encontrado.
  >>"%LOG%" echo PASS - Chromium encontrado: %CHROME%
) else (
  echo FAIL - Chromium nao encontrado.
  >>"%LOG%" echo FAIL - Chromium nao encontrado: %CHROME%
)

echo.
>>"%LOG%" echo.
>>"%LOG%" echo [3] PYTHON LAUNCHER E VERSOES
where py >nul 2>nul
if errorlevel 1 (
  echo FAIL - Python Launcher py nao encontrado.
  >>"%LOG%" echo FAIL - Python Launcher py nao encontrado.
) else (
  echo PASS - Python Launcher py encontrado.
  >>"%LOG%" echo PASS - Python Launcher py encontrado.
  py -0p >>"%LOG%" 2>&1
  py -3 --version >>"%LOG%" 2>&1
  py -3 -c "import sys; print('Python executavel:', sys.executable); print('Python versao:', sys.version); print('Python >= 3.10:', sys.version_info >= (3,10))" >>"%LOG%" 2>&1
  py -3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" >nul 2>&1
  if errorlevel 1 (
    echo FAIL - Python 3.10 ou superior nao confirmado.
    >>"%LOG%" echo FAIL - Python 3.10 ou superior nao confirmado.
  ) else (
    echo PASS - Python 3.10 ou superior.
    >>"%LOG%" echo PASS - Python 3.10 ou superior.
  )
)
where python >>"%LOG%" 2>&1

echo.
>>"%LOG%" echo.
>>"%LOG%" echo [4] PASTA DE VALIDACAO V4
if exist "%TESTDIR%" (
  echo INFO - Pasta V4 ja existe.
  >>"%LOG%" echo INFO - Pasta V4 ja existe: %TESTDIR%
) else (
  echo INFO - Pasta V4 ainda nao existe.
  >>"%LOG%" echo INFO - Pasta V4 ainda nao existe: %TESTDIR%
)

echo.
>>"%LOG%" echo.
>>"%LOG%" echo [5] ESTADO DO REPOSITORIO ORIGINAL
if exist "%REPO%\.git" git -C "%REPO%" status --short >>"%LOG%" 2>&1

>>"%LOG%" echo.
>>"%LOG%" echo Diagnostico somente leitura. Nenhuma pasta criada, arquivo do projeto alterado, dependencia instalada ou teste executado.
>>"%LOG%" echo Arquivo de log: %LOG%

echo Diagnostico concluido. Nenhuma alteracao foi feita no projeto.
echo.
echo RESULTADO COMPLETO:
echo -------------------
type "%LOG%"
echo.
echo O arquivo de diagnostico foi salvo em:
echo %LOG%
echo.
echo Copie o conteudo acima ou envie o arquivo indicado.
echo Esta janela permanecera aberta.
pause
