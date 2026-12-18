"""Configurações comuns a todos os ambientes.

As configurações específicas ficam em ``dev.py`` e ``prod.py``. O módulo usado
é definido por ``DJANGO_SETTINGS_MODULE`` (padrão em ``manage.py``:
``config.settings.dev``).
"""

import os
from datetime import timedelta
from pathlib import Path

from dotenv import load_dotenv

# backend/ (o pacote de settings está em backend/config/settings/).
BASE_DIR = Path(__file__).resolve().parent.parent.parent

# Carrega backend/.env quando existir, sem sobrescrever variáveis já definidas
# pelo ambiente (Docker Compose, CI etc.).
load_dotenv(BASE_DIR / '.env')


def env_list(name, default):
    """Lê uma variável de ambiente separada por vírgulas."""
    return [
        item.strip()
        for item in os.environ.get(name, default).split(',')
        if item.strip()
    ]


# SECURITY WARNING: keep the secret key used in production secret!
# O valor padrão só pode ser usado em desenvolvimento; ``prod.py`` recusa
# iniciar com ele.
SECRET_KEY = os.environ.get(
    'DJANGO_SECRET_KEY',
    'django-insecure-dev-only-change-me',
)

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = False

ALLOWED_HOSTS = env_list('DJANGO_ALLOWED_HOSTS', 'localhost,127.0.0.1')


# Application definition

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'corsheaders',
    'rest_framework',
    'rest_framework_simplejwt.token_blacklist',
    'drf_spectacular',
    'common',
    'usuarios',
    'animais',
    'adocoes',
    'moderacao',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'


# Database
# https://docs.djangoproject.com/en/5.2/ref/settings/#databases
# PostgreSQL é o banco definitivo desde a PUP-13; o SQLite foi removido.

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.environ.get('POSTGRES_DB', 'patinhas'),
        'USER': os.environ.get('POSTGRES_USER', 'patinhas'),
        'PASSWORD': os.environ.get('POSTGRES_PASSWORD', 'patinhas-dev'),
        'HOST': os.environ.get('POSTGRES_HOST', 'localhost'),
        'PORT': os.environ.get('POSTGRES_PORT', '5432'),
    }
}


# Password validation
# https://docs.djangoproject.com/en/5.2/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
# https://docs.djangoproject.com/en/5.2/topics/i18n/

LANGUAGE_CODE = 'en-us'

TIME_ZONE = 'UTC'

USE_I18N = True

USE_TZ = True


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/5.2/howto/static-files/

STATIC_URL = 'static/'

# Default primary key field type
# https://docs.djangoproject.com/en/5.2/ref/settings/#default-auto-field

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
AUTH_USER_MODEL = 'usuarios.User'


# Django REST Framework
# O Bearer token atende origens separadas (frontend e API em domínios
# diferentes); o cookie HttpOnly permanece como alternativa compatível para
# a mesma origem (TEC-P04 e TEC-P19). O padrão de permissão é fechar por
# omissão; as rotas públicas declaram AllowAny explicitamente.
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'common.authentication.BearerJWTAuthentication',
        'common.authentication.CookieJWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
}


# JWT (PUP-15, TEC-P03 a TEC-P06)
# Access de 15 minutos e refresh de 7 dias, com rotação e blacklist do
# refresh anterior.
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=15),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'AUTH_HEADER_TYPES': ('Bearer',),
}

JWT_ACCESS_COOKIE_NAME = 'access'
JWT_REFRESH_COOKIE_NAME = 'refresh'
JWT_ACCESS_COOKIE_PATH = '/api/v1/'
JWT_REFRESH_COOKIE_PATH = '/api/v1/auth/'
JWT_COOKIE_SAMESITE = 'Lax'
# Em desenvolvimento o backend roda em HTTP; prod.py força True.
JWT_COOKIE_SECURE = (
    os.environ.get('JWT_COOKIE_SECURE', 'false').lower() == 'true'
)


# OpenAPI (PUP-17, TEC-P11)
SPECTACULAR_SETTINGS = {
    'TITLE': 'Patinhas Unidas API',
    'DESCRIPTION': (
        'API do sistema de adoção de animais do projeto Patinhas Unidas.'
    ),
    'VERSION': '1.0.0',
    'SERVE_INCLUDE_SCHEMA': False,
    'COMPONENT_SPLIT_REQUEST': True,
    'SERVE_PERMISSIONS': ['rest_framework.permissions.AllowAny'],
    'SERVE_AUTHENTICATION': [],
}


# CORS e CSRF (PUP-16)
# O frontend em desenvolvimento e no ambiente de testes roda em outra origem e
# usa Bearer token. As credenciais continuam permitidas para compatibilidade
# com o fluxo por cookie, e as origens são explícitas.
CORS_ALLOWED_ORIGINS = env_list(
    'CORS_ALLOWED_ORIGINS',
    'http://localhost:5173,http://127.0.0.1:5173',
)
CORS_ALLOW_CREDENTIALS = True

CSRF_TRUSTED_ORIGINS = env_list(
    'CSRF_TRUSTED_ORIGINS',
    'http://localhost:5173,http://127.0.0.1:5173',
)
CSRF_COOKIE_SAMESITE = 'Lax'
SESSION_COOKIE_SAMESITE = 'Lax'
# O frontend lê o token CSRF pelo JavaScript e o envia em X-CSRFToken.
CSRF_COOKIE_HTTPONLY = False


# Armazenamento de arquivos (PUP-14, TEC-P12, TEC-P12b e TEC-P13)
# O bucket é privado e a leitura acontece apenas por URL pré-assinada de
# curta duração. O django-storages usa estas variáveis AWS_*.
S3_ENDPOINT_URL = os.environ.get('S3_ENDPOINT_URL', '')
S3_ACCESS_KEY = os.environ.get('S3_ACCESS_KEY', '')
S3_SECRET_KEY = os.environ.get('S3_SECRET_KEY', '')
S3_BUCKET = os.environ.get('S3_BUCKET', 'patinhas')
S3_REGION = os.environ.get('S3_REGION', 'us-east-1')
S3_PRESIGN_EXPIRE = int(os.environ.get('S3_PRESIGN_EXPIRE', '900'))
# Endereço usado nas URLs pré-assinadas devolvidas ao navegador. No Docker,
# o backend acessa o storage por ``storage:9000``, mas o navegador precisa de
# ``localhost:9000``.
S3_PUBLIC_ENDPOINT_URL = (
    os.environ.get('S3_PUBLIC_ENDPOINT_URL') or S3_ENDPOINT_URL
)

AWS_S3_ENDPOINT_URL = S3_ENDPOINT_URL or None
AWS_ACCESS_KEY_ID = S3_ACCESS_KEY
AWS_SECRET_ACCESS_KEY = S3_SECRET_KEY
AWS_STORAGE_BUCKET_NAME = S3_BUCKET
AWS_S3_REGION_NAME = S3_REGION
AWS_S3_ADDRESSING_STYLE = 'path'
AWS_S3_SIGNATURE_VERSION = 's3v4'
AWS_DEFAULT_ACL = None
AWS_S3_FILE_OVERWRITE = False
AWS_QUERYSTRING_AUTH = True
AWS_QUERYSTRING_EXPIRE = S3_PRESIGN_EXPIRE
AWS_S3_OBJECT_PARAMETERS = {'CacheControl': 'private, max-age=3600'}

STORAGES = {
    'default': {
        'BACKEND': 'common.storage.PrivateMediaStorage',
    },
    'staticfiles': {
        'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage',
    },
}
