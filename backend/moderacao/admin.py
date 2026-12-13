from django.contrib import admin

from .models import ModeracaoAnimal


@admin.register(ModeracaoAnimal)
class ModeracaoAnimalAdmin(admin.ModelAdmin):
    list_display = ('animal', 'administrador', 'acao', 'realizado_em')
    list_filter = ('acao', 'realizado_em')
    search_fields = ('animal__nome', 'administrador__email', 'justificativa')
    readonly_fields = ('realizado_em',)
