@echo off
setlocal EnableExtensions
title AIO Visual Atlas - Atualizar runner e repetir Suite N3

set "REPO=%USERPROFILE%\aio-visual-atlas"
set "V5=%USERPROFILE%\aio-visual-atlas-n3-validation-v5"
set "BRANCH=spike/n3-knowledge-map-2026-11-26"
set "RUNNER=spike\n3\run-context-navigation-tests.py"
set "RUNNER_GIT=spike/n3/run-context-navigation-tests.py"
set "RECOVERY=%USERPROFILE%\Downloads\RECUPERAR-PYTHON-E-EXECUTAR-SUITE-N3-23-CASOS.cmd"
set "HELPER=%USERPROFILE%\Downloads\download-pypi-wheels.py"
set "TEMP_RUNNER=%V5%\%RUNNER%.new"
set "BACKUP=%V5%\%RUNNER%.before-access002-fix.bak"

echo.
echo AIO VISUAL ATLAS - ATUALIZAR CORRECAO E REPETIR SUITE N3
echo ========================================================
echo.

if not exist "%REPO%\.git" (
  echo ERRO: repositorio local nao encontrado em:
  echo %REPO%
  goto FAIL
)
if not exist "%V5%\%RUNNER%" (
  echo ERRO: runner da worktree V5 nao encontrado.
  echo Nenhuma pasta sera criada ou apagada.
  goto FAIL
)
if not exist "%RECOVERY%" (
  echo ERRO: executor de recuperacao nao encontrado em Downloads.
  echo Arquivo esperado:
  echo RECUPERAR-PYTHON-E-EXECUTAR-SUITE-N3-23-CASOS.cmd
  goto FAIL
)
if not exist "%HELPER%" (
  echo ERRO: auxiliar de download nao encontrado em Downloads.
  echo Arquivo esperado: download-pypi-wheels.py
  goto FAIL
)

echo [1/4] Recuperando a versao corrigida do runner...
git -C "%REPO%" fetch --no-tags origin "%BRANCH%"
if errorlevel 1 (
  echo ERRO: nao foi possivel atualizar a referencia do GitHub.
  goto FAIL
)

echo [2/4] Copiando a versao corrigida para a worktree V5...
git -C "%REPO%" show FETCH_HEAD:%RUNNER_GIT% > "%TEMP_RUNNER%"
if errorlevel 1 (
  echo ERRO: nao foi possivel recuperar o runner corrigido.
  if exist "%TEMP_RUNNER%" del "%TEMP_RUNNER%"
  goto FAIL
)

findstr /c:"Number.parseFloat" "%TEMP_RUNNER%" >nul
if errorlevel 1 (
  echo ERRO: a correcao esperada nao foi encontrada no arquivo recuperado.
  del "%TEMP_RUNNER%"
  goto FAIL
)

if not exist "%BACKUP%" copy "%V5%\%RUNNER%" "%BACKUP%" >nul
move /y "%TEMP_RUNNER%" "%V5%\%RUNNER%" >nul
if errorlevel 1 (
  echo ERRO: nao foi possivel atualizar o runner na worktree V5.
  goto FAIL
)

echo [3/4] Correcao aplicada. Backup anterior preservado em:
echo %BACKUP%
echo.
echo [4/4] Iniciando o executor da suite completa...
call "%RECOVERY%"
exit /b %errorlevel%

:FAIL
echo.
echo PROCESSO INTERROMPIDO COM SEGURANCA.
echo Nenhuma pasta V1-V5 foi apagada.
echo O repositorio original nao teve arquivos de trabalho alterados.
echo.
pause
exit /b 1
