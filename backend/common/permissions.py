"""Permissões reutilizáveis para rotas de negócio da API."""

from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAuthenticatedUser(BasePermission):
    """Exige uma sessão válida; o DRF responde 401 via CookieJWTAuthentication."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)


class HasUserProfile(BasePermission):
    """Restringe o acesso a perfis listados em ``allowed_profiles`` na view."""

    def has_permission(self, request, view):
        allowed_profiles = getattr(view, 'allowed_profiles', ())
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.perfil in allowed_profiles
        )


class IsResourceOwnerOrAdminReadOnly(BasePermission):
    """Permite ao dono operar; administradores podem apenas ler recursos alheios.

    A view pode sobrescrever ``owner_field`` (padrão: ``usuario``) para
    corresponder ao nome do campo que aponta para a pessoa responsável.
    """

    owner_field = 'usuario'

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        owner = getattr(obj, getattr(view, 'owner_field', self.owner_field), None)
        if owner == request.user:
            return True
        return bool(
            request.method in SAFE_METHODS
            and request.user.perfil == 'ADMINISTRADOR'
        )
