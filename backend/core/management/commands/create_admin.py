import os
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Cria o administrador inicial se não existir"

    def handle(self, *args, **options):
        User = get_user_model()

        email = os.environ.get("DJANGO_SUPERUSER_EMAIL")
        nome = os.environ.get("DJANGO_SUPERUSER_NAME")
        password = os.environ.get("DJANGO_SUPERUSER_PASSWORD")

        if not all([nome, email, password]):
            self.stdout.write(
                self.style.WARNING(
                    "Variáveis do superusuário não configuradas."
                )
            )
            return

        if User.objects.filter(is_superuser=True).exists():
            self.stdout.write("Já existe um superusuário.")
            return

        User.objects.create_superuser(
            email=email,
            nome=nome,
            password=password,
        )

        self.stdout.write(
            self.style.SUCCESS("Superusuário criado com sucesso!")
        )
