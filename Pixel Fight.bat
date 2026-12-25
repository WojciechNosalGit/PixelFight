@echo off
rem Uruchamia gre w osobnym oknie, z dzwiekiem od pierwszej sekundy.
setlocal enabledelayedexpansion
set "B=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%B%" (start "" "%~dp0index.html" & exit /b)
set "G=%~dp0index.html"
set "G=%G:\=/%"
set "G=!G: =%%20!"
start "" "%B%" --app="file:///%G%#okno" --allow-file-access-from-files --autoplay-policy=no-user-gesture-required --user-data-dir="%LocalAppData%\PixelFight" --disable-features=Translate --no-first-run --no-default-browser-check --start-maximized
