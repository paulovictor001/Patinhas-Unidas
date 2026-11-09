"""Rotas base de autenticação: o cookie é o único transporte do JWT.

Os endpoints de negócio e o modelo de usuário definitivo entram no épico 2;
aqui ficam apenas login, refresh, logout e a leitura do usuário autenticado.
"""

from django.conf import settings
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from common.authentication import (
    AuthFailureHeaderAuthentication,
    enforce_csrf,
)
from common.cookies import clear_auth_cookies, set_auth_cookies, set_csrf_cookie
from common.serializers import DetailSerializer

from .serializers import LoginSerializer, MeSerializer


class LoginView(APIView):
    authentication_classes = [AuthFailureHeaderAuthentication]
    permission_classes = [AllowAny]

    @extend_schema(
        tags=['Autenticação'],
        summary='Autentica e grava os tokens em cookies HttpOnly',
        request=LoginSerializer,
        responses={200: MeSerializer},
        auth=[],
    )
    def post(self, request):
        serializer = LoginSerializer(
            data=request.data,
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']

        refresh = RefreshToken.for_user(user)
        response = Response(MeSerializer(user).data)
        set_auth_cookies(response, refresh.access_token, refresh)
        set_csrf_cookie(response, request)
        return response


class RefreshView(APIView):
    authentication_classes = [AuthFailureHeaderAuthentication]
    permission_classes = [AllowAny]

    @extend_schema(
        tags=['Autenticação'],
        summary='Rotaciona o refresh token e emite um novo access',
        request=None,
        responses={200: DetailSerializer},
        auth=[],
    )
    def post(self, request):
        enforce_csrf(request)

        raw_refresh = request.COOKIES.get(settings.JWT_REFRESH_COOKIE_NAME)
        if not raw_refresh:
            return Response(
                {'detail': 'Refresh token ausente.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        serializer = TokenRefreshSerializer(data={'refresh': raw_refresh})
        serializer.is_valid(raise_exception=True)
        access = serializer.validated_data['access']
        refresh = serializer.validated_data.get('refresh', raw_refresh)

        response = Response({'detail': 'Token renovado.'})
        set_auth_cookies(response, access, refresh)
        set_csrf_cookie(response, request)
        return response


class LogoutView(APIView):
    authentication_classes = [AuthFailureHeaderAuthentication]
    permission_classes = [AllowAny]

    @extend_schema(
        tags=['Autenticação'],
        summary='Invalida o refresh token e remove os cookies',
        request=None,
        responses={204: None},
        auth=[],
    )
    def post(self, request):
        enforce_csrf(request)

        raw_refresh = request.COOKIES.get(settings.JWT_REFRESH_COOKIE_NAME)
        if raw_refresh:
            try:
                RefreshToken(raw_refresh).blacklist()
            except TokenError:
                pass

        response = Response(status=status.HTTP_204_NO_CONTENT)
        clear_auth_cookies(response)
        return response


class MeView(APIView):
    @extend_schema(
        tags=['Autenticação'],
        summary='Retorna o usuário autenticado pelo cookie',
        responses=MeSerializer,
    )
    def get(self, request):
        return Response(MeSerializer(request.user).data)
