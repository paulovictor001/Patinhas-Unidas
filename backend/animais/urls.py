from django.urls import path

from .views import (
    AnimaisContribuinteAdminView,
    AnimaisPublicosView,
    FotoMeuAnimalView,
    MeuAnimalDetailView,
    MeusAnimaisView,
    RetirarMeuAnimalView,
)

urlpatterns = [
    path('admin/contribuintes/<int:contributor_id>/animais/', AnimaisContribuinteAdminView.as_view(), name='admin-contributor-animals'),
    path('animais/', AnimaisPublicosView.as_view(), name='public-animals'),
    path('meus-animais/', MeusAnimaisView.as_view(), name='my-animals'),
    path('meus-animais/<int:pk>/', MeuAnimalDetailView.as_view(), name='my-animal-detail'),
    path('meus-animais/<int:pk>/retirar/', RetirarMeuAnimalView.as_view(), name='my-animal-withdraw'),
    path('meus-animais/<int:pk>/fotos/', FotoMeuAnimalView.as_view(), name='my-animal-photos'),
]
