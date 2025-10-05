# finance_erp

Monorepo with a React frontend and Django backend configured for MySQL.

Structure:

- `backend/` - Django project
- `frontend/` - React (Vite) app

Quick setup (Windows PowerShell):

1. Backend

```powershell
cd d:\finance_erp\backend
python -m venv .venv; .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
# create a local MySQL database and set environment variables (see .env.example)
python manage.py migrate
python manage.py runserver
```

2. Frontend

```powershell
cd d:\finance_erp\frontend
npm install
npm run dev
```

Files created by the scaffold include basic settings for MySQL using environment variables. See `.env.example` files in subfolders.

Environment variables

You can copy the root `.env.example` to `.env` in the repository root (or set OS environment variables). The Django settings will load `.env` automatically if `python-dotenv` is installed.

Notes
- This scaffold creates a minimal Django app `apps.core` with an `Example` model so you can run `makemigrations`/`migrate` and test the admin.
- The frontend is configured to proxy `/api` requests to `http://127.0.0.1:8000` during development.
