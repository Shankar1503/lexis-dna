@echo off
title Aetheria Backend Server
echo ========================================================
echo  Launching Aetheria REST API Server on Windows
echo ========================================================
powershell -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
