"""Rotas base de autenticação: Bearer token (origens separadas) e cookies.

Login e cadastro devolvem os tokens no corpo para o fluxo Bearer e também os
gravam em cookies ``HttpOnly`` para o fluxo compatível de mesma origem. Refresh
e logout aceitam o refresh token no corpo (sem CSRF) ou no cookie (com CSRF).
"""

from django.conf import settings
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework import serializers
from rest_framework.exceptions import NotFound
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

from .serializers import (
    AuthSessionSerializer,
    ContributorDetailSerializer,
    ContributorListSerializer,
    EnderecoSerializer,
    LoginSerializer,
    MeSerializer,
    RefreshTokenRequestSerializer,
    RefreshTokenResponseSerializer,
    RegisterSerializer,
    UserProfileSerializer,
)
from common.permissions import HasUserProfile
from usuarios.models import Endereco, User


def _session_response(user, request, status_code=status.HTTP_200_OK):
    """Monta a resposta de sessão com tokens no corpo e em cookies HttpOnly."""

    refresh = RefreshToken.for_user(user)
    access = str(refresh.access_token)
    refresh_token = str(refresh)
    data = AuthSessionSerializer(
        user,
        context={'access': access, 'refresh': refresh_token},
    ).data
    response = Response(data, status=status_code)
    set_auth_cookies(response, access, refresh_token)
    set_csrf_cookie(response, request)
    return response


def _body_refresh(request):
    """Extrai ``refresh`` do corpo, ou ``None`` quando ausente."""

    if hasattr(request.data, 'get'):
        return request.data.get('refresh')
    return None


class RegisterView(APIView):
    authentication_classes = [AuthFailureHeaderAuthentication]
    permission_classes = [AllowAny]

    @extend_schema(
        tags=['Autenticação'],
        summary='Cria uma conta de contribuinte, autentica e devolve os tokens',
        request=RegisterSerializer,
        responses={201: AuthSessionSerializer},
        auth=[],
    )
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return _session_response(user, request, status.HTTP_201_CREATED)


class LoginView(APIView):
    authentication_classes = [AuthFailureHeaderAuthentication]
    permission_classes = [AllowAny]

    @extend_schema(
        tags=['Autenticação'],
        summary='Autentica e devolve os tokens (corpo e cookies HttpOnly)',
        request=LoginSerializer,
        responses={200: AuthSessionSerializer},
        auth=[],
    )
    def post(self, request):
        serializer = LoginSerializer(
            data=request.data,
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        return _session_response(user, request)


class RefreshView(APIView):
    authentication_classes = [AuthFailureHeaderAuthentication]
    permission_classes = [AllowAny]

    @extend_schema(
        tags=['Autenticação'],
        summary='Rotaciona o refresh token e emite um novo access',
        request=RefreshTokenRequestSerializer,
        responses={200: RefreshTokenResponseSerializer},
        auth=[],
    )
    def post(self, request):
        body_refresh = _body_refresh(request)
        from_body = body_refresh is not None

        if from_body:
            raw_refresh = body_refresh
        else:
            raw_refresh = request.COOKIES.get(settings.JWT_REFRESH_COOKIE_NAME)
            if raw_refresh:
                enforce_csrf(request)

        if not raw_refresh:
            return Response(
                {'detail': 'Refresh token ausente.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        serializer = TokenRefreshSerializer(data={'refresh': raw_refresh})
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError:
            return Response(
                {
                    'detail': 'Token inválido ou expirado.',
                    'code': 'token_not_valid',
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )
        access = serializer.validated_data['access']
        refresh = serializer.validated_data.get('refresh', raw_refresh)

        if from_body:
            return Response({'access': access, 'refresh': refresh})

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
        request=RefreshTokenRequestSerializer,
        responses={204: None},
        auth=[],
    )
    def post(self, request):
        body_refresh = _body_refresh(request)

        if body_refresh is not None:
            raw_refresh = body_refresh
        else:
            raw_refresh = request.COOKIES.get(settings.JWT_REFRESH_COOKIE_NAME)
            if raw_refresh:
                enforce_csrf(request)

        if raw_refresh and isinstance(raw_refresh, str):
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
        summary='Retorna o usuário autenticado (Bearer ou cookie)',
        responses=MeSerializer,
    )
    def get(self, request):
        return Response(MeSerializer(request.user).data)


class UserProfileView(APIView):
    @extend_schema(
        tags=['Perfil'],
        summary='Consulta ou atualiza o próprio perfil',
        responses=UserProfileSerializer,
    )
    def get(self, request):
        return Response(UserProfileSerializer(request.user).data)

    @extend_schema(
        tags=['Perfil'],
        summary='Atualiza nome, endereço e telefone do próprio perfil',
        request=UserProfileSerializer,
        responses=UserProfileSerializer,
    )
    def patch(self, request):
        serializer = UserProfileSerializer(
            request.user, data=request.data, partial=True,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class EnderecoListCreateView(APIView):
    @extend_schema(tags=['Endereços'], summary='Lista os endereços da própria conta', responses=EnderecoSerializer(many=True))
    def get(self, request):
        return Response(EnderecoSerializer(request.user.enderecos.all(), many=True).data)

    @extend_schema(tags=['Endereços'], summary='Adiciona um endereço à própria conta', request=EnderecoSerializer, responses={201: EnderecoSerializer})
    def post(self, request):
        serializer = EnderecoSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class EnderecoDetailView(APIView):
    def get_object(self, request, pk):
        try:
            return request.user.enderecos.get(pk=pk)
        except Endereco.DoesNotExist as exc:
            raise NotFound('Endereço não encontrado.') from exc

    @extend_schema(tags=['Endereços'], summary='Atualiza um endereço da própria conta', request=EnderecoSerializer, responses=EnderecoSerializer)
    def patch(self, request, pk):
        endereco = self.get_object(request, pk)
        serializer = EnderecoSerializer(endereco, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @extend_schema(tags=['Endereços'], summary='Exclui um endereço da própria conta', responses={204: None})
    def delete(self, request, pk):
        from rest_framework.exceptions import ValidationError
        endereco = self.get_object(request, pk)
        if endereco.animais.exists():
            raise ValidationError({'detail': 'Este endereço está associado a um animal. Escolha outro endereço para o animal antes de excluí-lo.'})
        endereco.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ContributorPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class ContributorPageSerializer(serializers.Serializer):
    count = serializers.IntegerField()
    next = serializers.URLField(allow_null=True)
    previous = serializers.URLField(allow_null=True)
    results = ContributorListSerializer(many=True)


class ContributorListView(APIView):
    permission_classes = [HasUserProfile]
    allowed_profiles = (User.Perfil.ADMINISTRADOR,)
    pagination_class = ContributorPagination

    @extend_schema(
        tags=['Administração'],
        summary='Lista contribuintes cadastrados',
        responses={200: ContributorPageSerializer},
    )
    def get(self, request):
        contributors = User.objects.filter(
            perfil=User.Perfil.CONTRIBUINTE,
        ).order_by('nome', 'id')
        paginator = self.pagination_class()
        page = paginator.paginate_queryset(contributors, request, view=self)
        serializer = ContributorListSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)


class ContributorDetailView(APIView):
    permission_classes = [HasUserProfile]
    allowed_profiles = (User.Perfil.ADMINISTRADOR,)

    @extend_schema(
        tags=['Administração'],
        summary='Consulta os dados de um contribuinte e o resumo dos animais',
        responses={200: ContributorDetailSerializer},
    )
    def get(self, request, pk):
        try:
            contributor = User.objects.get(
                pk=pk,
                perfil=User.Perfil.CONTRIBUINTE,
            )
        except User.DoesNotExist as exc:
            raise NotFound('Contribuinte não encontrado.') from exc
        return Response(ContributorDetailSerializer(contributor).data)
