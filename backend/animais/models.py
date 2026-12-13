from django.conf import settings
from django.core.exceptions import ValidationError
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
        indexes = [
            models.Index(fields=['responsavel', '-criado_em'], name='animal_owner_created_idx'),
            models.Index(fields=['status_cadastro', 'status_publicacao'], name='animal_status_public_idx'),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(quantidade_disponivel__gt=0),
                name='animal_available_quantity_positive',
            ),
        ]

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
        indexes = [models.Index(fields=['animal', 'ordem'], name='photo_animal_order_idx')]
        constraints = [
            models.UniqueConstraint(
                fields=['animal'],
                condition=models.Q(principal=True),
                name='unique_principal_foto_per_animal',
            ),
        ]


class AnaliseCadastroAnimal(models.Model):
    class Decisao(models.TextChoices):
        APROVADO = 'APROVADO', 'Aprovado'
        REJEITADO = 'REJEITADO', 'Rejeitado'

    animal = models.ForeignKey(Animal, related_name='analises_cadastro', on_delete=models.PROTECT)
    administrador = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='analises_cadastros_animais',
        on_delete=models.PROTECT,
    )
    decisao = models.CharField(max_length=10, choices=Decisao.choices)
    justificativa = models.TextField(blank=True)
    analisado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-analisado_em', '-id']
        verbose_name = 'análise de cadastro de animal'
        verbose_name_plural = 'análises de cadastros de animais'
        indexes = [models.Index(fields=['animal', '-analisado_em'], name='analysis_animal_date_idx')]

    def clean(self):
        super().clean()
        if self.administrador_id and self.administrador.perfil != self.administrador.Perfil.ADMINISTRADOR:
            raise ValidationError({'administrador': 'A análise deve ser realizada por um administrador.'})

    def save(self, *args, **kwargs):
        if self.administrador_id and self.administrador.perfil != self.administrador.Perfil.ADMINISTRADOR:
            raise ValidationError({'administrador': 'A análise deve ser realizada por um administrador.'})
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.animal} — {self.get_decisao_display()}'
