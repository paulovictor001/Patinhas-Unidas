from django.contrib import admin

from .models import AnaliseCadastroAnimal, Animal, FotoAnimal


class FotoAnimalInline(admin.TabularInline):
    model = FotoAnimal
    extra = 0


@admin.register(AnaliseCadastroAnimal)
class AnaliseCadastroAnimalAdmin(admin.ModelAdmin):
    list_display = ('animal', 'administrador', 'decisao', 'analisado_em')
    list_filter = ('decisao', 'analisado_em')
    search_fields = ('animal__nome', 'administrador__email', 'justificativa')
    readonly_fields = ('analisado_em',)


@admin.register(Animal)
class AnimalAdmin(admin.ModelAdmin):
    list_display = ('nome', 'tipo', 'responsavel', 'endereco', 'status_cadastro')
    list_filter = ('tipo', 'status_cadastro')
    search_fields = ('nome', 'responsavel__email', 'endereco__apelido')
    inlines = (FotoAnimalInline,)
