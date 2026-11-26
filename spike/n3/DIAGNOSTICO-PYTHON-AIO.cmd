@echo off
setlocal EnableExtensions EnableDelayedExpansion
if /i not "%~1"=="__AIO_RUN" (
  start "AIO Python Diagnostic" cmd /k ""%~f0" __AIO_RUN"
  exit /b
)
chcp 65001 >nul
title AIO Python Diagnostic - Read Only
set "REPO=C:\Users\WFJA\aio-visual-atlas"
set "LOG=%TEMP%\AIO-Python-Diagnostic-%RANDOM%.log"
set "SCRIPT=%~dp0DIAGNOSTICO-PYTHON-AIO.py"
echo AIO PYTHON DIAGNOSTIC - READ ONLY
echo =================================
echo Log: %LOG%
echo.
if not exist "%SCRIPT%" (
  echo ERRO: DIAGNOSTICO-PYTHON-AIO.py precisa estar na mesma pasta deste CMD.
  pause
  exit /b 1
)
> "%LOG%" echo AIO PYTHON DIAGNOSTIC - READ ONLY
>>"%LOG%" echo Data: %DATE% %TIME%
>>"%LOG%" echo.
for %%V in (3.14 3.13) do (
  echo.
  echo [Python %%V - inicializacao normal]
  >>"%LOG%" echo [Python %%V - inicializacao normal]
  py -%%V "%SCRIPT%" >>"%LOG%" 2>&1
  echo ExitCode: !ERRORLEVEL!
  >>"%LOG%" echo.
  echo [Python %%V - sem carregar site]
  >>"%LOG%" echo [Python %%V - sem carregar site]
  py -%%V -S "%SCRIPT%" >>"%LOG%" 2>&1
  >>"%LOG%" echo.
)
echo.
echo RESULTADO COMPLETO:
type "%LOG%"
echo.
echo Log salvo em: %LOG%
echo Nenhuma configuracao ou arquivo do Python foi alterado.
pause
