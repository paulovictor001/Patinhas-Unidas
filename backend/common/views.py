from rest_framework.response import Response
from rest_framework.views import APIView


class HealthView(APIView):
    """Confirma que a API está no ar e que o prefixo /api/v1/ responde."""

    authentication_classes = []
    permission_classes = []

    def get(self, request):
        return Response({'status': 'ok', 'api': 'v1'})
