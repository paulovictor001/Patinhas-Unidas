"""Configurações de produção.

O deploy (PUP-15/17) ainda não está definido em detalhe; este módulo garante
que a aplicação não suba com os valores inseguros de desenvolvimento.
"""

import os

from django.core.exceptions import ImproperlyConfigured

from .base import *  # noqa: F401,F403

DEBUG = False

if SECRET_KEY == 'django-insecure-dev-only-change-me':
    raise ImproperlyConfigured(
        'Defina DJANGO_SECRET_KEY com um valor seguro em produção.'
    )

# O Render (e outros proxies reversos) encerra o TLS e informa o protocolo
# original no cabeçalho X-Forwarded-Proto.
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

SECURE_SSL_REDIRECT = (
    os.environ.get('DJANGO_SECURE_SSL_REDIRECT', 'true').lower() == 'true'
)
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
JWT_COOKIE_SECURE = True
