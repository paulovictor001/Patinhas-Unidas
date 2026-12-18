from django.db import transaction
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound
from rest_framework.response import Response
from rest_framework.views import APIView

from animais.models import Animal
from common.permissions import HasUserProfile
from usuarios.models import User

from .models import ModeracaoAnimal
from .serializers import ModeracaoAnimalSerializer, ModerarAnimalSerializer


class ModerarAnimalAdminView(APIView):
    permission_classes = [HasUserProfile]
    allowed_profiles = (User.Perfil.ADMINISTRADOR,)
    acao = None
    status_publicacao = None
    status_publicacao_permitidos = ()
    mensagem_estado_invalido = 'Ação de moderação inválida para a publicação atual do anúncio.'

    @extend_schema(
        tags=['Moderação'],
        summary='Registra uma ação de moderação e atualiza a publicação do anúncio',
        request=ModerarAnimalSerializer,
        responses={200: ModeracaoAnimalSerializer},
    )
    def post(self, request, pk):
        entrada = ModerarAnimalSerializer(data=request.data)
        entrada.is_valid(raise_exception=True)

        with transaction.atomic():
            try:
                animal = Animal.objects.select_for_update().get(pk=pk)
            except Animal.DoesNotExist as exc:
                raise NotFound('Animal não encontrado.') from exc

            if (
                animal.status_cadastro != Animal.Status.APROVADO
                or animal.status_publicacao not in self.status_publicacao_permitidos
            ):
                return Response(
                    {'detail': self.mensagem_estado_invalido},
                    status=status.HTTP_409_CONFLICT,
                )

            animal.status_publicacao = self.status_publicacao
            animal.save(update_fields=['status_publicacao', 'atualizado_em'])
            moderacao = ModeracaoAnimal.objects.create(
                animal=animal,
                administrador=request.user,
                acao=self.acao,
                justificativa=entrada.validated_data['justificativa'],
            )

        return Response(ModeracaoAnimalSerializer(moderacao).data, status=status.HTTP_200_OK)


class OcultarAnimalAdminView(ModerarAnimalAdminView):
    acao = ModeracaoAnimal.Acao.OCULTAR
    status_publicacao = Animal.StatusPublicacao.OCULTO
    status_publicacao_permitidos = (Animal.StatusPublicacao.PUBLICADO,)
    mensagem_estado_invalido = 'Somente anúncios aprovados e na vitrine podem ser ocultados.'


class ReexibirAnimalAdminView(ModerarAnimalAdminView):
    acao = ModeracaoAnimal.Acao.REEXIBIR
    status_publicacao = Animal.StatusPublicacao.PUBLICADO
    status_publicacao_permitidos = (Animal.StatusPublicacao.OCULTO,)
    mensagem_estado_invalido = 'Somente anúncios aprovados e fora da vitrine podem ser reexibidos.'


class RemoverAnimalAdminView(ModerarAnimalAdminView):
    acao = ModeracaoAnimal.Acao.REMOVER
    status_publicacao = Animal.StatusPublicacao.REMOVIDO
    status_publicacao_permitidos = (
        Animal.StatusPublicacao.PUBLICADO,
        Animal.StatusPublicacao.OCULTO,
    )
    mensagem_estado_invalido = 'Somente anúncios aprovados na vitrine ou fora dela podem ser removidos.'
