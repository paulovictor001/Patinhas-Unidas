from django.contrib import admin

from .models import SolicitacaoAdocao


@admin.register(SolicitacaoAdocao)
class SolicitacaoAdocaoAdmin(admin.ModelAdmin):
    list_display = ('protocolo', 'nome_interessado', 'animal', 'status', 'enviado_em')
    list_filter = ('status', 'enviado_em')
    search_fields = ('protocolo', 'nome_interessado', 'email_interessado', 'animal__nome')
    readonly_fields = (
        'cpf_hash',
        'cpf_criptografado',
        'protocolo',
        'enviado_em',
        'atualizado_em',
    )
