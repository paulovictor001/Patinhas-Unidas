from django.urls import path

from .views import (
    AnimalPublicoDetalheView,
    AnimaisAdminDetalheView,
    AnimaisAdminView,
    AnimaisAdministrativosAdminView,
    AnimaisContribuinteAdminView,
    AnimaisPendentesAdminView,
    AnimaisPublicosView,
    AprovarCadastroAnimalAdminView,
    RejeitarCadastroAnimalAdminView,
    FotoMeuAnimalView,
    MeuAnimalDetailView,
    MeuAnimalFotoDetailView,
    MeuAnimalFotosOrdemView,
    MeusAnimaisView,
    RetirarMeuAnimalView,
)

urlpatterns = [
    path('admin/animais/pendentes/', AnimaisPendentesAdminView.as_view(), name='admin-pending-animals'),
    path('admin/animais/<int:pk>/aprovar/', AprovarCadastroAnimalAdminView.as_view(), name='admin-approve-animal'),
    path('admin/animais/<int:pk>/rejeitar/', RejeitarCadastroAnimalAdminView.as_view(), name='admin-reject-animal'),
    path('admin/animais/', AnimaisAdminView.as_view(), name='admin-animals'),
    path('admin/animais/administrativos/', AnimaisAdministrativosAdminView.as_view(), name='admin-created-animals'),
    path('admin/animais/<int:pk>/', AnimaisAdminDetalheView.as_view(), name='admin-animal-detail'),
    path('admin/contribuintes/<int:contributor_id>/animais/', AnimaisContribuinteAdminView.as_view(), name='admin-contributor-animals'),
    path('animais/', AnimaisPublicosView.as_view(), name='public-animals'),
    path('animais/<int:pk>/', AnimalPublicoDetalheView.as_view(), name='public-animal-detail'),
    path('meus-animais/', MeusAnimaisView.as_view(), name='my-animals'),
    path('meus-animais/<int:pk>/', MeuAnimalDetailView.as_view(), name='my-animal-detail'),
    path('meus-animais/<int:pk>/retirar/', RetirarMeuAnimalView.as_view(), name='my-animal-withdraw'),
    path('meus-animais/<int:pk>/fotos/', FotoMeuAnimalView.as_view(), name='my-animal-photos'),
    path('meus-animais/<int:pk>/fotos/ordem/', MeuAnimalFotosOrdemView.as_view(), name='my-animal-photos-order'),
    path('meus-animais/<int:pk>/fotos/<int:foto_id>/', MeuAnimalFotoDetailView.as_view(), name='my-animal-photo-detail'),
]
