from django.urls import path

from .views import (
    OcultarAnimalAdminView,
    ReexibirAnimalAdminView,
    RemoverAnimalAdminView,
)

urlpatterns = [
    path('admin/animais/<int:pk>/ocultar/', OcultarAnimalAdminView.as_view(), name='admin-hide-animal'),
    path('admin/animais/<int:pk>/reexibir/', ReexibirAnimalAdminView.as_view(), name='admin-reshow-animal'),
    path('admin/animais/<int:pk>/remover/', RemoverAnimalAdminView.as_view(), name='admin-remove-animal'),
]
