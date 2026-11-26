@echo off
setlocal EnableExtensions
title AIO Visual Atlas - Suite N3 - Recuperacao Python Isolada

set "REPO=%USERPROFILE%\aio-visual-atlas"
set "V5=%USERPROFILE%\aio-visual-atlas-n3-validation-v5"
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
> "%LOG%" echo AIO VISUAL ATLAS - RECUPERACAO PYTHON ISOLADA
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

if not exist "%BOOT%\html\entities.py" (
  echo [1/5] Preparando modulo padrao ausente em overlay temporario...
  mkdir "%BOOT%\html" 2>nul
  curl.exe -fL "https://raw.githubusercontent.com/python/cpython/v3.13.3/Lib/html/entities.py" -o "%BOOT%\html\entities.py" >> "%LOG%" 2>&1
  if errorlevel 1 (
    echo ERRO: nao foi possivel obter entities.py da distribuicao oficial CPython.
    >> "%LOG%" echo ERRO: download oficial falhou.
    goto :END
  )
)
if not exist "%BOOT%\sitecustomize.py" (
  > "%BOOT%\sitecustomize.py" echo import os
  >> "%BOOT%\sitecustomize.py" echo import html
  >> "%BOOT%\sitecustomize.py" echo _aio_html = os.path.join(os.path.dirname(__file__), "html")
  >> "%BOOT%\sitecustomize.py" echo if _aio_html not in html.__path__:
  >> "%BOOT%\sitecustomize.py" echo     html.__path__.append(_aio_html)
)

set "PYTHONPATH=%BOOT%"
echo [2/5] Validando correcao isolada e pip...
py -3.13 -c "import html.entities, pip; print('HTML_ENTITIES_OK:', len(html.entities.html5)); print('PIP_OK:', pip.__file__)" >> "%LOG%" 2>&1
if errorlevel 1 (
  echo ERRO: validacao do modulo/pip falhou. Consulte o log.
  >> "%LOG%" echo ERRO: validacao do modulo/pip falhou.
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

:END
echo.
echo Log salvo em: %LOG%
echo Nenhuma instalacao global do Python foi alterada.
echo Nenhuma pasta V1-V5 foi apagada ou substituida.
echo.
pause
endlocal
