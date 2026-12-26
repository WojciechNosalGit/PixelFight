@echo off
rem Udostepnia gre telefonowi w tej samej sieci Wi-Fi.
chcp 65001 >nul
title Pixel Fight - telefon
where node >nul 2>nul || (echo Potrzebny jest program Node.js: https://nodejs.org & pause & exit /b)
node "%~dp0assets\telefon.js"
pause
