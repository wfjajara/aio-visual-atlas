@echo off
setlocal EnableExtensions

if /i not "%~1"=="__AIO_RUN" (
  start "AIO Visual Atlas - Suite N3 V5" cmd /k ""%~f0" __AIO_RUN"
  exit /b
)

chcp 65001 >nul
title AIO Visual Atlas - Suite N3 V5
set "REPO=C:\Users\WFJA\aio-visual-atlas"
set "TESTDIR=C:\Users\WFJA\aio-visual-atlas-n3-validation-v5"
set "CHROME=C:\Users\WFJA\chrome\win64-158.0.8127.88\chrome-win64\chrome.exe"
set "BRANCH=spike/n3-knowledge-map-2026-11-26"
set "PYVER=3.13"
set "LOG=%TEMP%\AIO-Visual-Atlas-N3-V5-%RANDOM%.log"
set "STAGE=INICIO"

> "%LOG%" echo AIO VISUAL ATLAS - SUITE COMPLETA N3 V5
>>"%LOG%" echo Data: %DATE% %TIME%
>>"%LOG%" echo.

echo AIO VISUAL ATLAS - SUITE COMPLETA N3 V5
echo ======================================
echo Log: %LOG%
echo.

set "STAGE=PRE-CHECK"
if not exist "%REPO%\.git" goto fail_repo
if not exist "%CHROME%" goto fail_chrome
if exist "%TESTDIR%" goto fail_folder
where py >nul 2>nul
if errorlevel 1 goto fail_py
py -3.13 -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" >>"%LOG%" 2>&1
if errorlevel 1 goto fail_pyver

echo PASS - Repositorio, Chromium e Python 3.13.
>>"%LOG%" echo PASS - Pre-check local concluido.
py -3.13 --version >>"%LOG%" 2>&1
git -C "%REPO%" status --short >>"%LOG%" 2>&1

set "STAGE=GIT_FETCH"
echo [1/5] Atualizando branch remoto N3...
>>"%LOG%" echo [1/5] git fetch origin %BRANCH%
git -C "%REPO%" fetch --no-tags origin "%BRANCH%" >>"%LOG%" 2>&1
if errorlevel 1 goto fail_fetch

set "STAGE=WORKTREE_ADD"
echo [2/5] Criando worktree isolada V5...
>>"%LOG%" echo [2/5] git worktree add --detach %TESTDIR% FETCH_HEAD
git -C "%REPO%" worktree add --detach "%TESTDIR%" FETCH_HEAD >>"%LOG%" 2>&1
if errorlevel 1 goto fail_worktree

set "STAGE=CHECK_RUNNER"
echo [3/5] Conferindo arquivos da suite...
if not exist "%TESTDIR%\spike\n3\run-context-navigation-tests.py" goto fail_runner
if not exist "%TESTDIR%\spike\n3\knowledge-map-android.html" goto fail_runner

set "STAGE=INSTALL_PLAYWRIGHT"
echo [4/5] Instalando Playwright somente dentro da pasta V5...
py -3.13 -m pip install --disable-pip-version-check --target "%TESTDIR%\.python-packages" playwright >>"%LOG%" 2>&1
if errorlevel 1 goto fail_install

set "STAGE=RUN_TESTS"
echo [5/5] Executando 23 casos...
cd /d "%TESTDIR%"
if errorlevel 1 goto fail_cd
set "PYTHONPATH=%TESTDIR%\.python-packages"
set "CHROMIUM_PATH=%CHROME%"
py -3.13 "spike\n3\run-context-navigation-tests.py" "spike\n3\knowledge-map-android.html" >>"%LOG%" 2>&1
set "TEST_RESULT=%ERRORLEVEL%"
type "%LOG%"
echo.
echo RESULTADO DO RUNNER: codigo %TEST_RESULT%
if not "%TEST_RESULT%"=="0" goto fail_tests

echo.
echo SUITE CONCLUIDA. Preserve a pasta V5 e o log para auditoria.
echo Pasta: %TESTDIR%
echo Log: %LOG%
pause
exit /b 0

:fail_repo
set "WHY=Repositorio local nao encontrado."
goto fail
:fail_chrome
set "WHY=Chromium nao encontrado no caminho configurado."
goto fail
:fail_folder
set "WHY=A pasta V5 ja existe; nada sera apagado."
goto fail
:fail_py
set "WHY=Python Launcher py nao encontrado."
goto fail
:fail_pyver
set "WHY=Python 3.13 nao disponivel ou versao inferior a 3.10."
goto fail
:fail_fetch
set "WHY=Falha no git fetch. Verifique a mensagem Git no log."
goto fail
:fail_worktree
set "WHY=Falha ao criar worktree. Verifique a mensagem Git no log."
goto fail
:fail_runner
set "WHY=Runner Python ou HTML nao encontrado na worktree."
goto fail
:fail_install
set "WHY=Instalacao local do Playwright falhou. Consulte o log."
goto fail
:fail_cd
set "WHY=Nao foi possivel entrar na pasta V5."
goto fail
:fail_tests
set "WHY=Suite terminou com erro. O log contem os resultados e detalhes."
goto fail

:fail
echo.
echo FALHA NA ETAPA: %STAGE%
echo MOTIVO: %WHY%
>>"%LOG%" echo.
>>"%LOG%" echo FALHA NA ETAPA: %STAGE%
>>"%LOG%" echo MOTIVO: %WHY%
echo.
echo LOG COMPLETO:
echo -------------
type "%LOG%"
echo.
echo Arquivo de log: %LOG%
echo Pasta V5, se criada, foi preservada. Nenhuma pasta anterior foi apagada.
echo Esta janela permanecera aberta.
pause
exit /b 1
