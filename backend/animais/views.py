import logging

from django.core.files.storage import default_storage
from django.db import transaction
from django.db.models import Q
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from common.permissions import HasUserProfile
from usuarios.models import User

from .models import AnaliseCadastroAnimal, Animal, FotoAnimal
from .serializers import (
    AnaliseCadastroAnimalSerializer,
    AnimalAdminDetalheSerializer,
    AnimalAdminListaSerializer,
    AnimalDetalheResponsavelSerializer,
    AnimalPublicoDetalheSerializer,
    AnimalPublicoPaginaSerializer,
    AnimalPublicoQuerySerializer,
    AnimalPublicoSerializer,
    AnimalRetiradaSerializer,
    AnimalSerializer,
    DecisaoCadastroAnimalSerializer,
    FotoAnimalAtualizacaoSerializer,
    FotoAnimalOrdemSerializer,
    FotoAnimalSerializer,
    FotoAnimalUploadSerializer,
)

logger = logging.getLogger(__name__)


class MeusAnimaisView(APIView):
    @extend_schema(tags=['Animais'], summary='Lista os animais do responsável autenticado', responses={200: AnimalSerializer(many=True)})
    def get(self, request):
        animais = request.user.animais.exclude(
            status_publicacao=Animal.StatusPublicacao.REMOVIDO,
        ).select_related('endereco').prefetch_related('fotos')
        return Response(AnimalSerializer(animais, many=True, context={'request': request}).data)

    @extend_schema(tags=['Animais'], summary='Cadastra um animal e associa um endereço salvo', request=AnimalSerializer, responses={201: AnimalSerializer})
    def post(self, request):
        serializer = AnimalSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        animal = serializer.save()
        return Response(AnimalSerializer(animal, context={'request': request}).data, status=status.HTTP_201_CREATED)


def animais_publicos():
    return Animal.objects.filter(
        status_cadastro=Animal.Status.APROVADO,
        status_publicacao=Animal.StatusPublicacao.PUBLICADO,
    ).select_related('endereco').prefetch_related('fotos')


class AnimalPublicoPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class AnimaisPublicosView(APIView):
    permission_classes = [AllowAny]
    pagination_class = AnimalPublicoPagination

    @extend_schema(
        tags=['Animais'],
        summary='Lista animais aprovados sem expor endereço completo',
        parameters=[AnimalPublicoQuerySerializer],
        responses=AnimalPublicoPaginaSerializer,
        auth=[],
    )
    def get(self, request):
        query = AnimalPublicoQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        filters = query.validated_data

        animais = animais_publicos()
        if filters.get('tipo'):
            animais = animais.filter(tipo=filters['tipo'])
        if filters.get('sexo'):
            animais = animais.filter(sexo=filters['sexo'])
        if filters.get('idade_unidade') == 'anos':
            animais = animais.filter(idade_anos__gt=0)
        elif filters.get('idade_unidade') == 'meses':
            animais = animais.filter(Q(idade_anos__isnull=True) | Q(idade_anos=0))
        busca = filters.get('busca')
        if busca:
            search_filter = Q(nome__icontains=busca)
            if busca.isdigit() and int(busca) <= 2147483647:
                search_filter |= Q(pk=int(busca))
            animais = animais.filter(search_filter)

        paginator = self.pagination_class()
        page = paginator.paginate_queryset(animais, request, view=self)
        serializer = AnimalPublicoSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)


class AnimalPublicoDetalheView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(
        tags=['Animais'],
        summary='Consulta um animal aprovado e publicado',
        responses=AnimalPublicoDetalheSerializer,
        auth=[],
    )
    def get(self, request, pk):
        try:
            animal = animais_publicos().get(pk=pk)
        except Animal.DoesNotExist as exc:
            raise NotFound('Animal não encontrado.') from exc
        return Response(AnimalPublicoDetalheSerializer(animal).data)


class AnimaisContribuinteAdminView(APIView):
    permission_classes = [HasUserProfile]
    allowed_profiles = (User.Perfil.ADMINISTRADOR,)

    @extend_schema(
        tags=['Administração'],
        summary='Consulta os animais de um contribuinte sem permitir alterações',
        responses=AnimalAdminListaSerializer(many=True),
    )
    def get(self, request, contributor_id):
        if not User.objects.filter(
            pk=contributor_id,
            perfil=User.Perfil.CONTRIBUINTE,
        ).exists():
            raise NotFound('Contribuinte não encontrado.')

        animais = Animal.objects.filter(responsavel_id=contributor_id).exclude(
            status_publicacao=Animal.StatusPublicacao.REMOVIDO,
        ).select_related('endereco', 'responsavel').prefetch_related(
            'fotos', 'analises_cadastro',
        )
        return Response(AnimalAdminListaSerializer(animais, many=True).data)


class AnimaisAdminView(APIView):
    permission_classes = [HasUserProfile]
    allowed_profiles = (User.Perfil.ADMINISTRADOR,)

    @extend_schema(
        tags=['Administração'],
        summary='Lista todos os animais cadastrados para administração',
        responses=AnimalAdminListaSerializer(many=True),
    )
    def get(self, request):
        animais = Animal.objects.exclude(
            status_publicacao=Animal.StatusPublicacao.REMOVIDO,
        ).select_related(
            'endereco', 'responsavel',
        ).prefetch_related('fotos', 'analises_cadastro').order_by('-criado_em')
        return Response(AnimalAdminListaSerializer(animais, many=True).data)


class AnimaisAdministrativosAdminView(AnimaisAdminView):
    @extend_schema(
        tags=['Administração'],
        summary='Lista animais cadastrados por administradores',
        responses=AnimalAdminListaSerializer(many=True),
    )
    def get(self, request):
        animais = Animal.objects.filter(
            responsavel__perfil=User.Perfil.ADMINISTRADOR,
        ).exclude(
            status_publicacao=Animal.StatusPublicacao.REMOVIDO,
        ).select_related('endereco', 'responsavel').prefetch_related('fotos', 'analises_cadastro').order_by('-criado_em')
        return Response(AnimalAdminListaSerializer(animais, many=True).data)


class AnimaisAdminDetalheView(APIView):
    permission_classes = [HasUserProfile]
    allowed_profiles = (User.Perfil.ADMINISTRADOR,)

    @extend_schema(
        tags=['Administração'],
        summary='Consulta os detalhes de um animal cadastrado, com análise e moderação',
        responses=AnimalAdminDetalheSerializer,
    )
    def get(self, request, pk):
        try:
            animal = Animal.objects.exclude(
                status_publicacao=Animal.StatusPublicacao.REMOVIDO,
            ).select_related('endereco', 'responsavel').prefetch_related(
                'fotos', 'analises_cadastro', 'moderacoes__administrador',
            ).get(pk=pk)
        except Animal.DoesNotExist as exc:
            raise NotFound('Animal não encontrado.') from exc
        return Response(AnimalAdminDetalheSerializer(animal).data)


class AnimaisPendentesAdminView(APIView):
    permission_classes = [HasUserProfile]
    allowed_profiles = (User.Perfil.ADMINISTRADOR,)

    @extend_schema(
        tags=['Aprovação'],
        summary='Lista animais de contribuintes aguardando aprovação',
        responses=AnimalAdminListaSerializer(many=True),
    )
    def get(self, request):
        animais = Animal.objects.filter(
            responsavel__perfil=User.Perfil.CONTRIBUINTE,
            status_cadastro=Animal.Status.AGUARDANDO_APROVACAO,
        ).exclude(
            status_publicacao=Animal.StatusPublicacao.REMOVIDO,
        ).select_related('endereco', 'responsavel').prefetch_related('fotos', 'analises_cadastro')
        return Response(AnimalAdminListaSerializer(animais, many=True).data)


class DecidirCadastroAnimalAdminView(APIView):
    permission_classes = [HasUserProfile]
    allowed_profiles = (User.Perfil.ADMINISTRADOR,)
    decisao = None

    @extend_schema(
        tags=['Aprovação'],
        summary='Registra a decisão administrativa sobre um cadastro',
        request=DecisaoCadastroAnimalSerializer,
        responses={200: AnaliseCadastroAnimalSerializer},
    )
    def post(self, request, pk):
        entrada = DecisaoCadastroAnimalSerializer(data=request.data)
        entrada.is_valid(raise_exception=True)

        with transaction.atomic():
            try:
                animal = Animal.objects.select_for_update().get(
                    pk=pk,
                    responsavel__perfil=User.Perfil.CONTRIBUINTE,
                )
            except Animal.DoesNotExist as exc:
                raise NotFound('Animal de contribuinte não encontrado.') from exc

            if animal.status_cadastro != Animal.Status.AGUARDANDO_APROVACAO:
                return Response(
                    {'detail': 'Somente cadastros aguardando aprovação podem receber uma decisão.'},
                    status=status.HTTP_409_CONFLICT,
                )

            animal.status_cadastro = self.decisao
            if self.decisao == Animal.Status.APROVADO:
                animal.status_publicacao = Animal.StatusPublicacao.PUBLICADO
            animal.save(update_fields=['status_cadastro', 'status_publicacao', 'atualizado_em'])
            analise = AnaliseCadastroAnimal.objects.create(
                animal=animal,
                administrador=request.user,
                decisao=self.decisao,
                justificativa=entrada.validated_data['justificativa'],
            )

        return Response(AnaliseCadastroAnimalSerializer(analise).data)


class AprovarCadastroAnimalAdminView(DecidirCadastroAnimalAdminView):
    decisao = Animal.Status.APROVADO


class RejeitarCadastroAnimalAdminView(DecidirCadastroAnimalAdminView):
    decisao = Animal.Status.REJEITADO


def _get_own_animal(request, pk):
    try:
        return request.user.animais.exclude(
            status_publicacao=Animal.StatusPublicacao.REMOVIDO,
        ).get(pk=pk)
    except Animal.DoesNotExist as exc:
        raise NotFound('Animal não encontrado.') from exc


def _remove_photo_file(name):
    if not name:
        return
    try:
        default_storage.delete(name)
    except Exception:  # pragma: no cover - falha de storage não desfaz a exclusão do banco
        logger.exception('Não foi possível remover a foto %s do storage.', name)


class MeuAnimalDetailView(APIView):
    def get_object(self, request, pk):
        try:
            return request.user.animais.exclude(
                status_publicacao=Animal.StatusPublicacao.REMOVIDO,
            ).select_related('endereco').prefetch_related('analises_cadastro', 'fotos').get(pk=pk)
        except Animal.DoesNotExist as exc:
            raise NotFound('Animal não encontrado.') from exc

    @extend_schema(
        tags=['Animais'],
        summary='Consulta um animal próprio com o histórico de análise do cadastro',
        responses=AnimalDetalheResponsavelSerializer,
    )
    def get(self, request, pk):
        return Response(AnimalDetalheResponsavelSerializer(self.get_object(request, pk), context={'request': request}).data)

    @extend_schema(tags=['Animais'], summary='Atualiza um animal próprio e seu endereço', request=AnimalSerializer, responses=AnimalSerializer)
    def patch(self, request, pk):
        animal = self.get_object(request, pk)
        serializer = AnimalSerializer(animal, data=request.data, partial=True, context={'request': request})
        serializer.is_valid(raise_exception=True)
        return Response(AnimalSerializer(serializer.save(), context={'request': request}).data)

    @extend_schema(
        tags=['Animais'],
        summary='Retira definitivamente da vitrine um animal próprio, preservando seu histórico',
        request=None,
        responses={204: None},
    )
    def delete(self, request, pk):
        animal = self.get_object(request, pk)
        animal.status_publicacao = Animal.StatusPublicacao.REMOVIDO
        animal.save(update_fields=['status_publicacao', 'atualizado_em'])
        return Response(status=status.HTTP_204_NO_CONTENT)


class RetirarMeuAnimalView(APIView):
    @extend_schema(
        tags=['Animais'],
        summary='Marca como adotado um animal próprio e o retira da vitrine',
        request=None,
        responses={200: AnimalRetiradaSerializer},
    )
    def post(self, request, pk):
        try:
            animal = request.user.animais.exclude(
                status_publicacao=Animal.StatusPublicacao.REMOVIDO,
            ).get(pk=pk)
        except Animal.DoesNotExist as exc:
            raise NotFound('Animal não encontrado.') from exc

        animal.status_publicacao = Animal.StatusPublicacao.ADOTADO
        animal.save(update_fields=['status_publicacao', 'atualizado_em'])
        return Response({'id': animal.pk, 'status_publicacao': animal.status_publicacao})


class FotoMeuAnimalView(APIView):
    @extend_schema(
        tags=['Animais'],
        summary='Lista as fotos do próprio animal em ordem de exibição',
        responses=FotoAnimalSerializer(many=True),
    )
    def get(self, request, pk):
        animal = _get_own_animal(request, pk)
        return Response(FotoAnimalSerializer(animal.fotos.all(), many=True).data)

    @extend_schema(tags=['Animais'], summary='Envia uma foto privada JPEG, PNG ou WebP de até 5 MB', request=FotoAnimalUploadSerializer, responses={201: FotoAnimalSerializer})
    def post(self, request, pk):
        animal = _get_own_animal(request, pk)
        upload = FotoAnimalUploadSerializer(data=request.data)
        upload.is_valid(raise_exception=True)
        with transaction.atomic():
            ordem = upload.validated_data.get('ordem')
            if ordem is None:
                ultima = animal.fotos.order_by('-ordem', '-id').first()
                ordem = ultima.ordem + 1 if ultima else 0
            principal = upload.validated_data.get('principal', False)
            if principal:
                animal.fotos.filter(principal=True).update(principal=False)
            elif not animal.fotos.filter(principal=True).exists():
                principal = True
            foto = upload.save(animal=animal, ordem=ordem, principal=principal)
        return Response(FotoAnimalSerializer(foto).data, status=status.HTTP_201_CREATED)


class MeuAnimalFotoDetailView(APIView):
    def get_photo(self, request, pk, foto_id):
        animal = _get_own_animal(request, pk)
        try:
            return animal.fotos.get(pk=foto_id)
        except FotoAnimal.DoesNotExist as exc:
            raise NotFound('Foto não encontrada.') from exc

    @extend_schema(
        tags=['Animais'],
        summary='Define se uma foto do próprio animal é a principal',
        request=FotoAnimalAtualizacaoSerializer,
        responses=FotoAnimalSerializer,
    )
    def patch(self, request, pk, foto_id):
        foto = self.get_photo(request, pk, foto_id)
        payload = FotoAnimalAtualizacaoSerializer(data=request.data)
        payload.is_valid(raise_exception=True)
        with transaction.atomic():
            if payload.validated_data['principal']:
                FotoAnimal.objects.filter(
                    animal=foto.animal, principal=True,
                ).exclude(pk=foto.pk).update(principal=False)
            foto.principal = payload.validated_data['principal']
            foto.save(update_fields=['principal'])
        return Response(FotoAnimalSerializer(foto).data)

    @extend_schema(
        tags=['Animais'],
        summary='Exclui uma foto do próprio animal e promove a próxima principal',
        responses={204: None},
    )
    def delete(self, request, pk, foto_id):
        foto = self.get_photo(request, pk, foto_id)
        animal = foto.animal
        with transaction.atomic():
            era_principal = foto.principal
            arquivo = foto.arquivo_url.name
            foto.delete()
            if era_principal:
                proxima = animal.fotos.order_by('ordem', 'id').first()
                if proxima:
                    proxima.principal = True
                    proxima.save(update_fields=['principal'])
            if arquivo:
                transaction.on_commit(lambda nome=arquivo: _remove_photo_file(nome))
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeuAnimalFotosOrdemView(APIView):
    @extend_schema(
        tags=['Animais'],
        summary='Reordena as fotos do próprio animal',
        request=FotoAnimalOrdemSerializer,
        responses=FotoAnimalSerializer(many=True),
    )
    def put(self, request, pk):
        animal = _get_own_animal(request, pk)
        payload = FotoAnimalOrdemSerializer(data=request.data)
        payload.is_valid(raise_exception=True)
        ids = payload.validated_data['fotos']
        if set(ids) != set(animal.fotos.values_list('pk', flat=True)):
            raise ValidationError({'fotos': 'Envie todas as fotos do animal, sem repetir.'})
        with transaction.atomic():
            for indice, foto_id in enumerate(ids):
                FotoAnimal.objects.filter(pk=foto_id, animal=animal).update(ordem=indice)
        return Response(FotoAnimalSerializer(animal.fotos.all(), many=True).data)
