from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models

from animais.models import Animal


class ModeracaoAnimal(models.Model):
    class Acao(models.TextChoices):
        OCULTAR = 'OCULTAR', 'Ocultar'
        REEXIBIR = 'REEXIBIR', 'Reexibir'
        REMOVER = 'REMOVER', 'Remover'

    animal = models.ForeignKey(Animal, related_name='moderacoes', on_delete=models.PROTECT)
    administrador = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='moderacoes_animais',
        on_delete=models.PROTECT,
    )
    acao = models.CharField(max_length=8, choices=Acao.choices)
    justificativa = models.TextField()
    realizado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-realizado_em', '-id']
        db_table = 'moderacoes_animais'
        verbose_name = 'moderação de animal'
        verbose_name_plural = 'moderações de animais'
        indexes = [models.Index(fields=['animal', '-realizado_em'], name='moderation_animal_date_idx')]

    def clean(self):
        super().clean()
        if self.administrador_id and self.administrador.perfil != self.administrador.Perfil.ADMINISTRADOR:
            raise ValidationError({'administrador': 'A moderação deve ser realizada por um administrador.'})
        if not self.justificativa or not self.justificativa.strip():
            raise ValidationError({'justificativa': 'A justificativa da moderação é obrigatória.'})

    def save(self, *args, **kwargs):
        if self.administrador_id and self.administrador.perfil != self.administrador.Perfil.ADMINISTRADOR:
            raise ValidationError({'administrador': 'A moderação deve ser realizada por um administrador.'})
        if not self.justificativa or not self.justificativa.strip():
            raise ValidationError({'justificativa': 'A justificativa da moderação é obrigatória.'})
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.animal} — {self.get_acao_display()}'
