import os
from pathlib import Path
import sys

# Use python-dotenv if available to load environment variables from a .env file in development
try:
    from dotenv import load_dotenv
    load_dotenv()
except Exception:
    # dotenv is optional; environment variables can be provided by the OS or hosting environment
    pass

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.getenv('DJANGO_SECRET_KEY', 'unsafe-secret')
DEBUG = os.getenv('DJANGO_DEBUG', 'True') == 'True'

ALLOWED_HOSTS = ['*']

# Trusted origins for CSRF checks. Add frontend dev server origin so the
# React/Vite app running on http://localhost:5173 can POST to Django endpoints
# when using CSRF-protected views.
# Note: Django 4+ requires the scheme (http:// or https://) to be included.
CSRF_TRUSTED_ORIGINS = [
    'http://localhost:5173',
]

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'apps.core',
    'rest_framework',
    # If you need CORS (cross-origin requests from the frontend), consider
    # installing 'django-cors-headers' and adding it to INSTALLED_APPS + MIDDLEWARE.
    # Example (optional):
    # 'corsheaders',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'erp_backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'erp_backend.wsgi.application'

# For APIs it's common to accept requests without forcing a trailing slash;
# when APPEND_SLASH=True Django will attempt to redirect non-slash URLs which
# breaks non-GET methods (PATCH/POST/PUT) because the request body can't be
# preserved during the redirect. Disable it so clients that omit the trailing
# slash won't trigger a RuntimeError. Prefer ensuring clients include the
# trailing slash, but disabling here makes the API more permissive during dev.
APPEND_SLASH = False

# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': os.getenv('DB_NAME', 'finance_erp_db'),
        'USER': os.getenv('DB_USER', 'root'),
        'PASSWORD': os.getenv('DB_PASSWORD', ''),
        'HOST': os.getenv('DB_HOST', '127.0.0.1'),
        'PORT': os.getenv('DB_PORT', '3306'),
        'OPTIONS': {
            'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
        }
    }
}

# Optional: use pymysql as MySQLdb replacement on environments where it's easier to install
try:
    import pymysql
    pymysql.install_as_MySQLdb()
except Exception:
    # If pymysql isn't installed, `mysqlclient` (MySQLdb) can be used instead.
    pass

# Use SQLite in-memory database when running tests to avoid requiring MySQL client during test runs
if 'test' in (sys.argv if 'sys' in globals() else []):
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': ':memory:',
        }
    }
# Password validation
AUTH_PASSWORD_VALIDATORS = []

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

STATIC_URL = '/static/'
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
