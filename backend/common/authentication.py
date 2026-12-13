"""Autenticação do DRF baseada no JWT guardado em cookie ``HttpOnly``."""

from django.conf import settings
from django.middleware.csrf import CsrfViewMiddleware as CSRFCheck
from drf_spectacular.extensions import OpenApiAuthenticationExtension
from rest_framework import exceptions
from rest_framework.authentication import BaseAuthentication
from rest_framework_simplejwt.authentication import JWTAuthentication


def enforce_csrf(request):
    """Aplica a verificação de CSRF do Django a uma requisição do DRF.

    Necessário porque a autenticação por cookie não passa pelo
    ``SessionAuthentication``, que normalmente faria essa checagem.
    """

    def dummy_get_response(_request):
        return None

    check = CSRFCheck(dummy_get_response)
    check.process_request(request)
    reason = check.process_view(request, None, (), {})
    if reason:
        raise exceptions.PermissionDenied(f'CSRF Failed: {reason}')


class AuthFailureHeaderAuthentication(BaseAuthentication):
    """Não autentica, mas faz o DRF responder 401 em vez de 403.

    As rotas de login/refresh são públicas e não devem tentar ler um cookie
    antigo, mas uma credencial inválida precisa retornar ``401``.
    """

    def authenticate(self, request):
        return None

    def authenticate_header(self, request):
        return 'Cookie'


class CookieJWTAuthentication(JWTAuthentication):
    """Lê o token de acesso do cookie e exige CSRF em métodos de escrita."""

    def authenticate(self, request):
        raw_token = request.COOKIES.get(settings.JWT_ACCESS_COOKIE_NAME)
        if not raw_token:
            return None

        validated_token = self.get_validated_token(raw_token)
        user = self.get_user(validated_token)

        if request.method not in ('GET', 'HEAD', 'OPTIONS', 'TRACE'):
            enforce_csrf(request)

        return user, validated_token

    def authenticate_header(self, request):
        """Garante 401 (com challenge) para recursos protegidos sem sessão."""
        return 'Cookie'


class CookieJWTAuthenticationScheme(OpenApiAuthenticationExtension):
    """Documenta o cookie de acesso no schema OpenAPI."""

    target_class = 'common.authentication.CookieJWTAuthentication'
    name = 'cookieAuth'

    def get_security_definition(self, auto_schema):
        return {
            'type': 'apiKey',
            'in': 'cookie',
            'name': settings.JWT_ACCESS_COOKIE_NAME,
            'description': (
                'JWT de acesso enviado automaticamente no cookie HttpOnly. '
                'Obtenha-o em POST /api/v1/auth/login.'
            ),
        }
