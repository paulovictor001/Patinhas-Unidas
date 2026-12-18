from django.urls import path

from .views import ContributorDetailView, ContributorListView

urlpatterns = [
    path('', ContributorListView.as_view(), name='admin-contributors'),
    path('<int:pk>/', ContributorDetailView.as_view(), name='admin-contributor-detail'),
]
