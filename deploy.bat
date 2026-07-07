@echo off
echo ===================================================
echo   Varna Drishti - GitHub & Netlify Deploy Script
echo ===================================================
echo.

:: Check if git is installed
where git >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Git is not installed or not in your PATH.
    echo Please install Git from https://git-scm.com/ and try again.
    pause
    exit /b
)

:: Initialize git if not already initialized
if not exist .git (
    echo [INFO] Initializing Git repository...
    git init
    if %errorlevel% neq 0 goto error
)

:: Set remote origin
echo [INFO] Setting remote origin to https://github.com/Niti741/Varna-Drishti.git...
git remote remove origin >nul 2>nul
git remote add origin https://github.com/Niti741/Varna-Drishti.git
if %errorlevel% neq 0 goto error

:: Rename branch to main
echo [INFO] Setting default branch to main...
git branch -M main

:: Add files
echo [INFO] Adding files to git...
git add index.html style.css app.js
if %errorlevel% neq 0 goto error

:: Commit files
echo [INFO] Committing changes...
git commit -m "Initial commit: Varna Drishti color vision deficiency simulator"
if %errorlevel% neq 0 (
    echo [WARNING] Nothing to commit or commit failed. Moving on...
)

:: Push to remote
echo.
echo ===================================================
echo   Pushing code to GitHub...
echo   If prompted, please log in to GitHub in the popup.
echo ===================================================
echo.
git push -u origin main
if %errorlevel% neq 0 goto error

echo.
echo ===================================================
echo   [SUCCESS] Code pushed to GitHub successfully!
echo   If your repository is linked to Netlify, 
echo   the deployment will trigger automatically.
echo ===================================================
echo.
pause
exit /b

:error
echo.
echo [ERROR] An error occurred during deployment. Please check the log above.
pause
exit /b
