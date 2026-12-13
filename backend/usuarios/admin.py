from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.forms import UserChangeForm, UserCreationForm

from .models import Endereco, User


@admin.register(Endereco)
class EnderecoAdmin(admin.ModelAdmin):
    list_display = ('apelido', 'usuario', 'cidade', 'uf')
    search_fields = ('apelido', 'logradouro', 'bairro', 'cidade', 'usuario__email')


class AdminUserCreationForm(UserCreationForm):
    class Meta:
        model = User
        fields = ('email', 'nome')


class AdminUserChangeForm(UserChangeForm):
    class Meta:
        model = User
        fields = '__all__'


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    form = AdminUserChangeForm
    add_form = AdminUserCreationForm
    ordering = ('email',)
    list_display = ('email', 'nome', 'perfil', 'is_active', 'is_staff')
    list_filter = ('perfil', 'is_active', 'is_staff')
    search_fields = ('email', 'nome')
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Dados pessoais', {'fields': ('nome', 'perfil', 'endereco', 'telefone')}),
        ('Permissões', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Datas', {'fields': ('last_login', 'date_joined', 'atualizado_em')}),
    )
    add_fieldsets = ((None, {'classes': ('wide',), 'fields': ('email', 'nome', 'password1', 'password2')}),)
    readonly_fields = ('date_joined', 'atualizado_em', 'last_login')
