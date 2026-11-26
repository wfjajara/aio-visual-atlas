@echo off
setlocal EnableExtensions
title AIO Visual Atlas - Suite N3 - Recuperacao Python Isolada

set "V5=%USERPROFILE%\aio-visual-atlas-n3-validation-v5"
set "PYHTML=%USERPROFILE%\AppData\Local\Programs\Python\Python313\Lib\html"
set "BOOT=%TEMP%\AIO-Python-Overlay-313-AIO-Visual-Atlas"
set "PKG=%V5%\.python-packages-retry-2"
set "CHROMIUM=%USERPROFILE%\chrome\win64-158.0.8127.88\chrome-win64\chrome.exe"
set "LOG=%TEMP%\AIO-Visual-Atlas-N3-PYTHON-RECOVERY.log"

if /i "%~1"=="__AIO_RUN" goto RUN
start "AIO Visual Atlas - Recuperacao Python" cmd /k ""%~f0" __AIO_RUN"
exit /b

:RUN
echo AIO VISUAL ATLAS - SUITE N3 - RECUPERACAO PYTHON ISOLADA
echo Log: %LOG%
echo.
> "%LOG%" echo AIO VISUAL ATLAS - SUITE N3 - RECUPERACAO PYTHON ISOLADA
>> "%LOG%" echo Data: %DATE% %TIME%

if not exist "%V5%\spike\n3\run-context-navigation-tests.py" goto NO_RUNNER
if not exist "%CHROMIUM%" goto NO_CHROMIUM
if not exist "%PYHTML%\__init__.py" goto NO_HTML
if not exist "%PYHTML%\parser.py" goto NO_PARSER

echo [1/5] Preparando pacote html isolado...
if not exist "%BOOT%\html" mkdir "%BOOT%\html"
copy /y "%PYHTML%\__init__.py" "%BOOT%\html\__init__.py" >> "%LOG%" 2>&1
if errorlevel 1 goto COPY_ERROR
copy /y "%PYHTML%\parser.py" "%BOOT%\html\parser.py" >> "%LOG%" 2>&1
if errorlevel 1 goto COPY_ERROR
curl.exe -fL "https://raw.githubusercontent.com/python/cpython/v3.13.3/Lib/html/entities.py" -o "%BOOT%\html\entities.py" >> "%LOG%" 2>&1
if errorlevel 1 goto DOWNLOAD_ERROR

echo [2/5] Validando html.entities e pip...
set "PYTHONPATH=%BOOT%"
py -3.13 -c "import html.entities, pip; print('HTML_PACKAGE:', html.__file__); print('HTML_ENTITIES_OK:', len(html.entities.html5)); print('PIP_OK:', pip.__file__)" >> "%LOG%" 2>&1
if errorlevel 1 goto VALIDATION_ERROR

echo [3/5] Instalando Playwright somente na worktree V5...
py -3.13 -m pip install --disable-pip-version-check --target "%PKG%" playwright >> "%LOG%" 2>&1
if errorlevel 1 goto INSTALL_ERROR

set "PYTHONPATH=%BOOT%;%PKG%"
set "CHROMIUM_PATH=%CHROMIUM%"
echo [4/5] Executando suite completa de 23 casos...
cd /d "%V5%"
py -3.13 "spike\n3\run-context-navigation-tests.py" "spike\n3\knowledge-map-android.html" >> "%LOG%" 2>&1
set "TEST_EXIT=%ERRORLEVEL%"
echo [5/5] Resultado da suite: %TEST_EXIT%
>> "%LOG%" echo.
>> "%LOG%" echo TEST_EXIT=%TEST_EXIT%
if "%TEST_EXIT%"=="0" goto TESTS_PASS
echo SUITE COM FALHAS OU ERRO. Envie o log completo.
goto END

:TESTS_PASS
echo SUITE CONCLUIDA SEM FALHAS REPORTADAS. Envie o log completo.
goto END

:NO_RUNNER
echo ERRO: runner Python nao encontrado na worktree V5.
>> "%LOG%" echo ERRO: runner Python nao encontrado na worktree V5.
goto END

:NO_CHROMIUM
echo ERRO: Chromium nao encontrado no caminho conhecido.
>> "%LOG%" echo ERRO: Chromium nao encontrado.
goto END

:NO_HTML
echo ERRO: __init__.py do pacote html nao encontrado no Python 3.13.
>> "%LOG%" echo ERRO: __init__.py ausente.
goto END

:NO_PARSER
echo ERRO: parser.py ausente na biblioteca padrao Python 3.13.
>> "%LOG%" echo ERRO: parser.py ausente.
goto END

:COPY_ERROR
echo ERRO: copia dos arquivos padrao para o overlay falhou.
>> "%LOG%" echo ERRO: copia dos arquivos padrao falhou.
goto END

:DOWNLOAD_ERROR
echo ERRO: download oficial de entities.py falhou.
>> "%LOG%" echo ERRO: download oficial de entities.py falhou.
goto END

:VALIDATION_ERROR
echo ERRO: validacao isolada de html.entities e pip falhou.
>> "%LOG%" echo ERRO: validacao isolada falhou.
goto END

:INSTALL_ERROR
echo ERRO: instalacao isolada do Playwright falhou.
>> "%LOG%" echo ERRO: instalacao isolada falhou.
goto END

:END
echo.
echo Log salvo em: %LOG%
echo Nenhuma instalacao global do Python foi alterada.
echo Nenhuma pasta V1-V5 foi apagada ou substituida.
echo.
pause
endlocal
