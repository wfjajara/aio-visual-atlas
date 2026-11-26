@echo off
setlocal EnableExtensions
title AIO Visual Atlas - Suite N3 - Recuperacao Python Isolada

set "V5=%USERPROFILE%\aio-visual-atlas-n3-validation-v5"
set "PYHTML=%USERPROFILE%\AppData\Local\Programs\Python\Python313\Lib\html"
set "BOOT=%TEMP%\AIO-Python-Overlay-313-AIO-Visual-Atlas"
set "PKG=%V5%\.python-packages-retry-2"
set "CHROMIUM=%USERPROFILE%\chrome\win64-158.0.8127.88\chrome-win64\chrome.exe"
set "LOG=%TEMP%\AIO-Visual-Atlas-N3-PYTHON-RECOVERY.log"

if /i not "%~1"=="__AIO_RUN" (
  start "AIO Visual Atlas - Recuperacao Python" cmd /k ""%~f0" __AIO_RUN"
  exit /b
)

echo AIO VISUAL ATLAS - SUITE N3 - RECUPERACAO PYTHON ISOLADA
echo Log: %LOG%
echo.
> "%LOG%" echo AIO VISUAL ATLAS - SUITE N3 - RECUPERACAO PYTHON ISOLADA
>> "%LOG%" echo Data: %DATE% %TIME%

if not exist "%V5%\spike\n3\run-context-navigation-tests.py" (
  echo ERRO: runner Python nao encontrado na worktree V5 existente.
  >> "%LOG%" echo ERRO: runner Python nao encontrado na worktree V5 existente.
  goto :END
)
if not exist "%CHROMIUM%" (
  echo ERRO: Chromium nao encontrado no caminho conhecido.
  >> "%LOG%" echo ERRO: Chromium nao encontrado.
  goto :END
)
if not exist "%PYHTML%\__init__.py" (
  echo ERRO: pacote html original do Python 3.13 nao encontrado.
  >> "%LOG%" echo ERRO: pacote html original ausente.
  goto :END
)
if not exist "%PYHTML%\parser.py" (
  echo ERRO: parser.py ausente na biblioteca padrao Python 3.13.
  >> "%LOG%" echo ERRO: parser.py ausente.
  goto :END
)

echo [1/5] Preparando pacote html isolado...
if not exist "%BOOT%\html" mkdir "%BOOT%\html"
copy /y "%PYHTML%\__init__.py" "%BOOT%\html\__init__.py" >> "%LOG%" 2>&1
if errorlevel 1 goto :COPY_ERROR
copy /y "%PYHTML%\parser.py" "%BOOT%\html\parser.py" >> "%LOG%" 2>&1
if errorlevel 1 goto :COPY_ERROR
curl.exe -fL "https://raw.githubusercontent.com/python/cpython/v3.13.3/Lib/html/entities.py" -o "%BOOT%\html\entities.py" >> "%LOG%" 2>&1
if errorlevel 1 (
  echo ERRO: download oficial de entities.py falhou.
  >> "%LOG%" echo ERRO: download oficial de entities.py falhou.
  goto :END
)

echo [2/5] Validando html.entities e pip...
set "PYTHONPATH=%BOOT%"
py -3.13 -c "import html.entities, pip; print('HTML_PACKAGE:', html.__file__); print('HTML_ENTITIES_OK:', len(html.entities.html5)); print('PIP_OK:', pip.__file__)" >> "%LOG%" 2>&1
if errorlevel 1 (
  echo ERRO: validacao isolada do Python falhou.
  >> "%LOG%" echo ERRO: validacao isolada do Python falhou.
  goto :END
)

echo [3/5] Instalando Playwright somente na worktree V5...
py -3.13 -m pip install --disable-pip-version-check --target "%PKG%" playwright >> "%LOG%" 2>&1
if errorlevel 1 (
  echo ERRO: instalacao isolada do Playwright falhou. Consulte o log.
  >> "%LOG%" echo ERRO: instalacao isolada falhou.
  goto :END
)

set "PYTHONPATH=%BOOT%;%PKG%"
set "CHROMIUM_PATH=%CHROMIUM%"
echo [4/5] Executando suite completa de 23 casos...
cd /d "%V5%"
py -3.13 "spike\n3\run-context-navigation-tests.py" "spike\n3\knowledge-map-android.html" >> "%LOG%" 2>&1
set "TEST_EXIT=%ERRORLEVEL%"
echo [5/5] Resultado da suite: %TEST_EXIT%
>> "%LOG%" echo.
>> "%LOG%" echo TEST_EXIT=%TEST_EXIT%
if "%TEST_EXIT%"=="0" (
  echo SUITE CONCLUIDA SEM FALHAS REPORTADAS. Envie o log completo.
) else (
  echo SUITE COM FALHAS OU ERRO. Envie o log completo.
)
goto :END

:COPY_ERROR
echo ERRO: nao foi possivel copiar os arquivos padrao para o overlay.
>> "%LOG%" echo ERRO: copia dos arquivos padrao falhou.

:END
echo.
echo Log salvo em: %LOG%
echo Nenhuma instalacao global do Python foi alterada.
echo Nenhuma pasta V1-V5 foi apagada ou substituida.
echo.
pause
endlocal
