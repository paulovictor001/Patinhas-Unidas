"""Helpers para gravar e remover os cookies de autenticação."""

from django.conf import settings
from django.middleware.csrf import get_token


def _cookie_options():
    return {
        'secure': settings.JWT_COOKIE_SECURE,
        'samesite': settings.JWT_COOKIE_SAMESITE,
    }


def set_auth_cookies(response, access_token, refresh_token=None):
    """Grava os tokens em cookies ``HttpOnly`` (TEC-P05 e TEC-P06)."""

    options = _cookie_options()
    response.set_cookie(
        settings.JWT_ACCESS_COOKIE_NAME,
        str(access_token),
        max_age=int(
            settings.SIMPLE_JWT['ACCESS_TOKEN_LIFETIME'].total_seconds()
        ),
        path=settings.JWT_ACCESS_COOKIE_PATH,
        httponly=True,
        **options,
    )
    if refresh_token is not None:
        response.set_cookie(
            settings.JWT_REFRESH_COOKIE_NAME,
            str(refresh_token),
            max_age=int(
                settings.SIMPLE_JWT['REFRESH_TOKEN_LIFETIME'].total_seconds()
            ),
            path=settings.JWT_REFRESH_COOKIE_PATH,
            httponly=True,
            **options,
        )


def clear_auth_cookies(response):
    """Remove os cookies de acesso e de refresh."""

    samesite = settings.JWT_COOKIE_SAMESITE
    response.delete_cookie(
        settings.JWT_ACCESS_COOKIE_NAME,
        path=settings.JWT_ACCESS_COOKIE_PATH,
        samesite=samesite,
    )
    response.delete_cookie(
        settings.JWT_REFRESH_COOKIE_NAME,
        path=settings.JWT_REFRESH_COOKIE_PATH,
        samesite=samesite,
    )


def set_csrf_cookie(response, request):
    """Expõe o token CSRF para o frontend enviar em ``X-CSRFToken``."""

    response.set_cookie(
        settings.CSRF_COOKIE_NAME,
        get_token(request),
        secure=settings.JWT_COOKIE_SECURE,
        samesite=settings.CSRF_COOKIE_SAMESITE,
        httponly=settings.CSRF_COOKIE_HTTPONLY,
        path='/',
    )
