from django.db import transaction
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from common.permissions import HasUserProfile
from usuarios.models import User

from .models import Animal
from .serializers import (
    AnimalAdminSerializer,
    AnimalPublicoSerializer,
    AnimalRetiradaSerializer,
    AnimalSerializer,
    FotoAnimalSerializer,
    FotoAnimalUploadSerializer,
)


class MeusAnimaisView(APIView):
    def get(self, request):
        return Response(AnimalSerializer(request.user.animais.select_related('endereco').all(), many=True, context={'request': request}).data)

    @extend_schema(tags=['Animais'], summary='Cadastra um animal e associa um endereço salvo', request=AnimalSerializer, responses={201: AnimalSerializer})
    def post(self, request):
        serializer = AnimalSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        animal = serializer.save()
        return Response(AnimalSerializer(animal, context={'request': request}).data, status=status.HTTP_201_CREATED)


class AnimaisPublicosView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(tags=['Animais'], summary='Lista animais aprovados sem expor endereço completo', responses=AnimalPublicoSerializer(many=True), auth=[])
    def get(self, request):
        animais = Animal.objects.filter(
            status_cadastro=Animal.Status.APROVADO,
            status_publicacao=Animal.StatusPublicacao.PUBLICADO,
        ).select_related('endereco').prefetch_related('fotos')
        return Response(AnimalPublicoSerializer(animais, many=True).data)


class AnimaisContribuinteAdminView(APIView):
    permission_classes = [HasUserProfile]
    allowed_profiles = (User.Perfil.ADMINISTRADOR,)

    @extend_schema(
        tags=['Administração'],
        summary='Consulta os animais de um contribuinte sem permitir alterações',
        responses=AnimalAdminSerializer(many=True),
    )
    def get(self, request, contributor_id):
        if not User.objects.filter(
            pk=contributor_id,
            perfil=User.Perfil.CONTRIBUINTE,
        ).exists():
            raise NotFound('Contribuinte não encontrado.')

        animais = Animal.objects.filter(responsavel_id=contributor_id).select_related('endereco')
        return Response(AnimalAdminSerializer(animais, many=True).data)


class MeuAnimalDetailView(APIView):
    def get_object(self, request, pk):
        try:
            return request.user.animais.select_related('endereco').get(pk=pk)
        except Animal.DoesNotExist as exc:
            raise NotFound('Animal não encontrado.') from exc

    def get(self, request, pk):
        return Response(AnimalSerializer(self.get_object(request, pk), context={'request': request}).data)

    @extend_schema(tags=['Animais'], summary='Atualiza um animal próprio e seu endereço', request=AnimalSerializer, responses=AnimalSerializer)
    def patch(self, request, pk):
        animal = self.get_object(request, pk)
        serializer = AnimalSerializer(animal, data=request.data, partial=True, context={'request': request})
        serializer.is_valid(raise_exception=True)
        return Response(AnimalSerializer(serializer.save(), context={'request': request}).data)


class RetirarMeuAnimalView(APIView):
    @extend_schema(
        tags=['Animais'],
        summary='Marca como adotado um animal próprio e o retira da vitrine',
        request=None,
        responses={200: AnimalRetiradaSerializer},
    )
    def post(self, request, pk):
        try:
            animal = request.user.animais.get(pk=pk)
        except Animal.DoesNotExist as exc:
            raise NotFound('Animal não encontrado.') from exc

        animal.status_publicacao = Animal.StatusPublicacao.ADOTADO
        animal.save(update_fields=['status_publicacao', 'atualizado_em'])
        return Response({'id': animal.pk, 'status_publicacao': animal.status_publicacao})


class FotoMeuAnimalView(APIView):
    @extend_schema(tags=['Animais'], summary='Envia uma foto privada JPEG, PNG ou WebP de até 5 MB', request=FotoAnimalUploadSerializer, responses={201: FotoAnimalSerializer})
    def post(self, request, pk):
        try:
            animal = request.user.animais.get(pk=pk)
        except Animal.DoesNotExist as exc:
            raise NotFound('Animal não encontrado.') from exc
        upload = FotoAnimalUploadSerializer(data=request.data)
        upload.is_valid(raise_exception=True)
        with transaction.atomic():
            if upload.validated_data.get('principal'):
                animal.fotos.filter(principal=True).update(principal=False)
            foto = upload.save(animal=animal)
        return Response(FotoAnimalSerializer(foto).data, status=status.HTTP_201_CREATED)
