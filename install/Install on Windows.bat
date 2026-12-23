@echo off
setlocal DisableDelayedExpansion
title Motion Fields installer
set "SRC=%~dp0MotionFields"
set "DEST=%APPDATA%\Adobe\CEP\extensions\MotionFields"

echo.
echo  Motion Fields for After Effects
echo.

if not exist "%SRC%\CSXS\manifest.xml" (
  echo  The MotionFields folder was not found next to this file.
  echo  Extract the whole zip first, then run this file again.
  goto fail
)

"%SystemRoot%\System32\tasklist.exe" /FI "IMAGENAME eq AfterFX.exe" 2>nul | "%SystemRoot%\System32\find.exe" "AfterFX.exe" >nul
if not errorlevel 1 (
  echo  After Effects is open. Save your work, quit After Effects and run this file again.
  goto fail
)

if not defined APPDATA (
  echo  The AppData folder of this user was not found.
  goto fail
)

echo  Copying the panel to:
echo  "%DEST%"
if exist "%DEST%\" rmdir /S /Q "%DEST%"
if exist "%DEST%\" (
  echo  The previous version could not be replaced. Quit After Effects and try again.
  goto fail
)
"%SystemRoot%\System32\xcopy.exe" "%SRC%" "%DEST%\" /E /I /Y /Q >nul
if errorlevel 1 (
  echo  The files could not be copied.
  goto fail
)
if not exist "%DEST%\host\index.jsx" (
  echo  The files could not be copied.
  goto fail
)

echo  Allowing unsigned panels for your user account.
for %%V in (11 12) do (
  "%SystemRoot%\System32\reg.exe" add "HKCU\Software\Adobe\CSXS.%%V" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul
  if errorlevel 1 (
    echo  The setting could not be saved.
    goto fail
  )
)

echo.
echo  Installed. Open After Effects and look in Window ^> Extensions.
echo.
pause
exit /b 0

:fail
echo.
echo  Motion Fields was not installed.
echo.
pause
exit /b 1
