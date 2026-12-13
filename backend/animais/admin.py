from django.contrib import admin

from .models import Animal, FotoAnimal


class FotoAnimalInline(admin.TabularInline):
    model = FotoAnimal
    extra = 0


@admin.register(Animal)
class AnimalAdmin(admin.ModelAdmin):
    list_display = ('nome', 'tipo', 'responsavel', 'endereco', 'status_cadastro')
    list_filter = ('tipo', 'status_cadastro')
    search_fields = ('nome', 'responsavel__email', 'endereco__apelido')
    inlines = (FotoAnimalInline,)
