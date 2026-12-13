import uuid

from django.core.exceptions import ValidationError
from django.db import models

from animais.models import Animal


class SolicitacaoAdocao(models.Model):
    class Status(models.TextChoices):
        PENDENTE = 'PENDENTE', 'Pendente'
        EM_ANALISE = 'EM_ANALISE', 'Em análise'
        DEFERIDO = 'DEFERIDO', 'Deferido'
        INDEFERIDO = 'INDEFERIDO', 'Indeferido'

    animal = models.ForeignKey(
        Animal,
        related_name='solicitacoes_adocao',
        on_delete=models.PROTECT,
    )
    nome_interessado = models.CharField(max_length=150)
    cpf_hash = models.CharField(max_length=64)
    cpf_criptografado = models.TextField()
    email_interessado = models.EmailField(blank=True)
    telefone_interessado = models.CharField(max_length=30, blank=True)
    protocolo = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDENTE)
    justificativa_indeferimento = models.TextField(blank=True)
    enviado_em = models.DateTimeField(auto_now_add=True)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-enviado_em', '-id']
        verbose_name = 'solicitação de adoção'
        verbose_name_plural = 'solicitações de adoção'
        indexes = [
            models.Index(fields=['animal', 'status', '-enviado_em'], name='request_animal_status_idx'),
        ]
        constraints = [
            models.CheckConstraint(
                condition=(
                    ~models.Q(status='INDEFERIDO')
                    | ~models.Q(justificativa_indeferimento='')
                ),
                name='rejected_adoption_request_has_reason',
            ),
        ]

    def clean(self):
        super().clean()
        if self.status == self.Status.INDEFERIDO and not self.justificativa_indeferimento.strip():
            raise ValidationError({
                'justificativa_indeferimento': 'Informe a justificativa para indeferir a solicitação.'
            })

    def save(self, *args, **kwargs):
        if self.status == self.Status.INDEFERIDO and not self.justificativa_indeferimento.strip():
            raise ValidationError({
                'justificativa_indeferimento': 'Informe a justificativa para indeferir a solicitação.'
            })
        super().save(*args, **kwargs)

    def __str__(self):
        return f'Solicitação {self.protocolo}'
