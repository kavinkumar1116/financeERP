# Helper script to create venv, install deps, run migrations and start server (PowerShell)
$envFile = Join-Path $PSScriptRoot '..\.env'
if (Test-Path $envFile) { Write-Host "Using env file at $envFile" }

python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
