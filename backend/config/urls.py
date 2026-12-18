"""URL configuration for the Patinhas Unidas project."""

from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/', include('common.urls')),
    path('api/v1/auth/', include('usuarios.urls')),
    path('api/v1/users/', include('usuarios.profile_urls')),
    path('api/v1/', include('animais.urls')),
    path('api/v1/', include('moderacao.urls')),
    path('api/v1/admin/contribuintes/', include('usuarios.contributors_urls')),
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path(
        'api/docs/',
        SpectacularSwaggerView.as_view(url_name='schema'),
        name='swagger-ui',
    ),
    path(
        'api/redoc/',
        SpectacularRedocView.as_view(url_name='schema'),
        name='redoc',
    ),
]
