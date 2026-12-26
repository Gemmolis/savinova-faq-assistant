@echo off
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" py -3.10 -m venv .venv
if errorlevel 1 goto failed
".venv\Scripts\python.exe" -m pip install --upgrade pip
if errorlevel 1 goto failed
".venv\Scripts\python.exe" -m pip install --only-binary=:all: -r requirements.txt
if errorlevel 1 goto failed
set FAQ_OPENAI=0
".venv\Scripts\python.exe" test_faq.py
if errorlevel 1 goto failed
echo Open http://127.0.0.1:8111/ in your browser when Uvicorn is ready
".venv\Scripts\python.exe" -m uvicorn backend.app:app --host 127.0.0.1 --port 8111
exit /b
:failed
echo Check the error above.
pause
