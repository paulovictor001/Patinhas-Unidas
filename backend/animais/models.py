from django.conf import settings
from django.core.files.storage import default_storage
from django.db import models

from common.storage import animal_photo_upload_to
from common.validators import validate_image_file
from usuarios.models import Endereco


class Animal(models.Model):
    class Tipo(models.TextChoices):
        CACHORRO = 'CACHORRO', 'Cachorro'
        GATO = 'GATO', 'Gato'

    class Sexo(models.TextChoices):
        MACHO = 'MACHO', 'Macho'
        FEMEA = 'FEMEA', 'Fêmea'

    class Status(models.TextChoices):
        AGUARDANDO_APROVACAO = 'AGUARDANDO_APROVACAO', 'Aguardando aprovação'
        APROVADO = 'APROVADO', 'Aprovado'
        REJEITADO = 'REJEITADO', 'Rejeitado'

    class StatusPublicacao(models.TextChoices):
        PUBLICADO = 'PUBLICADO', 'Publicado'
        OCULTO = 'OCULTO', 'Oculto'
        REMOVIDO = 'REMOVIDO', 'Removido'
        ADOTADO = 'ADOTADO', 'Adotado'

    responsavel = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='animais', on_delete=models.CASCADE)
    endereco = models.ForeignKey(Endereco, related_name='animais', on_delete=models.PROTECT)
    nome = models.CharField(max_length=150)
    tipo = models.CharField(max_length=12, choices=Tipo.choices, default=Tipo.CACHORRO)
    sexo = models.CharField(max_length=8, choices=Sexo.choices)
    idade_anos = models.PositiveSmallIntegerField(null=True, blank=True)
    idade_meses = models.PositiveSmallIntegerField(null=True, blank=True)
    personalidade = models.TextField()
    condicoes_fisicas = models.TextField()
    doencas = models.TextField(blank=True)
    vermifugado = models.BooleanField(default=False)
    castrado = models.BooleanField(default=False)
    quantidade_disponivel = models.PositiveSmallIntegerField(default=1)
    descricao = models.TextField()
    status_cadastro = models.CharField(max_length=24, choices=Status.choices, default=Status.AGUARDANDO_APROVACAO)
    status_publicacao = models.CharField(
        max_length=16,
        choices=StatusPublicacao.choices,
        default=StatusPublicacao.OCULTO,
    )
    criado_em = models.DateTimeField(auto_now_add=True)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-criado_em', '-id']

    def __str__(self):
        return self.nome


class FotoAnimal(models.Model):
    animal = models.ForeignKey(Animal, related_name='fotos', on_delete=models.CASCADE)
    arquivo_url = models.FileField(
        storage=default_storage,
        upload_to=animal_photo_upload_to,
        validators=[validate_image_file],
    )
    ordem = models.PositiveSmallIntegerField(default=0)
    principal = models.BooleanField(default=False)
    criado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['ordem', 'id']
        constraints = [
            models.UniqueConstraint(
                fields=['animal'],
                condition=models.Q(principal=True),
                name='unique_principal_foto_per_animal',
            ),
        ]
