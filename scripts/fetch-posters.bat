@echo off
rem Downloads MCU posters from OMDb into a flat folder of <slug>.jpg files.
rem
rem   set OMDB_API_KEY=your-key
rem   fetch-posters.bat "D:\mcu-posters"
rem   fetch-posters.bat "D:\mcu-posters" --force
rem   fetch-posters.bat "D:\mcu-posters" --only iron-man,loki-season-1
rem
rem Copy the resulting files into public\posters in the project afterwards.

setlocal

if "%~1"=="" goto usage

set "OUT=%~1"
set "PY=python"
where py >nul 2>nul && set "PY=py -3"

%PY% --version >nul 2>nul
if errorlevel 1 (
  echo Python was not found. Install Python 3 from https://www.python.org/downloads/windows/
  echo and tick "Add python.exe to PATH" during setup.
  exit /b 1
)

%PY% "%~dp0fetch-posters.py" --out "%OUT%" %2 %3 %4 %5 %6 %7 %8 %9
exit /b %errorlevel%

:usage
echo Usage: fetch-posters.bat "OUTPUT_FOLDER" [options]
echo.
echo   set OMDB_API_KEY=your-key
echo   fetch-posters.bat "D:\mcu-posters"
echo.
echo Options are passed to fetch-posters.py: --force --dry-run --only slug1,slug2
echo --imdb tt0371746:iron-man --width 1000 --delay 1
exit /b 1
