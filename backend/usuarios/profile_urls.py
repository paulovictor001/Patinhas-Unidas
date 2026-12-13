from django.urls import path

from .views import EnderecoDetailView, EnderecoListCreateView, UserProfileView

urlpatterns = [
    path('me/', UserProfileView.as_view(), name='user-profile'),
    path('me/enderecos/', EnderecoListCreateView.as_view(), name='my-addresses'),
    path('me/enderecos/<int:pk>/', EnderecoDetailView.as_view(), name='my-address-detail'),
]
