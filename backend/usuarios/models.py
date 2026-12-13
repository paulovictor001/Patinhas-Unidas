from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.contrib.auth.models import PermissionsMixin
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, nome, password, **extra_fields):
        if not email:
            raise ValueError('O e-mail é obrigatório.')
        if not nome:
            raise ValueError('O nome é obrigatório.')
        user = self.model(email=self.normalize_email(email).lower(), nome=nome, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, nome, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', False)
        extra_fields.setdefault('is_superuser', False)
        return self._create_user(email, nome, password, **extra_fields)

    def create_superuser(self, email, nome, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('perfil', User.Perfil.ADMINISTRADOR)
        extra_fields.setdefault('is_active', True)
        if not extra_fields['is_staff'] or not extra_fields['is_superuser']:
            raise ValueError('Superusuário precisa de is_staff e is_superuser=True.')
        return self._create_user(email, nome, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    class Perfil(models.TextChoices):
        CONTRIBUINTE = 'CONTRIBUINTE', 'Contribuinte'
        ADMINISTRADOR = 'ADMINISTRADOR', 'Administrador'

    id = models.AutoField(primary_key=True)
    nome = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    perfil = models.CharField(max_length=20, choices=Perfil.choices, default=Perfil.CONTRIBUINTE)
    endereco = models.CharField(max_length=255, blank=True)
    telefone = models.CharField(max_length=30, blank=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)
    atualizado_em = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['nome']

    class Meta:
        ordering = ['nome', 'id']

    def __str__(self):
        return self.email


class Endereco(models.Model):
    usuario = models.ForeignKey(User, related_name='enderecos', on_delete=models.CASCADE)
    apelido = models.CharField(max_length=80)
    cep = models.CharField(max_length=9, blank=True)
    logradouro = models.CharField(max_length=255)
    numero = models.CharField(max_length=30, blank=True)
    bairro = models.CharField(max_length=120, blank=True)
    cidade = models.CharField(max_length=120, blank=True)
    uf = models.CharField(max_length=2, blank=True)
    complemento = models.CharField(max_length=120, blank=True)
    criado_em = models.DateTimeField(auto_now_add=True)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['apelido', 'id']
        verbose_name = 'endereço'
        verbose_name_plural = 'endereços'

    def __str__(self):
        return f'{self.apelido} — {self.cidade}/{self.uf}' if self.cidade else self.apelido
