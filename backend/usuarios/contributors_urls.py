from django.urls import path

from .views import ContributorListView

urlpatterns = [path('', ContributorListView.as_view(), name='admin-contributors')]
