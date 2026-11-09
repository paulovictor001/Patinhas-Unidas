from drf_spectacular.utils import extend_schema
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import HealthSerializer


class HealthView(APIView):
    """Confirma que a API está no ar e que o prefixo /api/v1/ responde."""

    authentication_classes = []
    permission_classes = []

    @extend_schema(
        tags=['Infraestrutura'],
        summary='Verifica a saúde da API',
        responses={200: HealthSerializer},
        auth=[],
    )
    def get(self, request):
        return Response({'status': 'ok', 'api': 'v1'})
