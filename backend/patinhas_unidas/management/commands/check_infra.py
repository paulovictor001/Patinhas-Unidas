"""Verifica a conectividade do backend com o banco e o armazenamento S3.

Usado para validar o ambiente Docker Compose (PUP-11). A configuração
definitiva de PostgreSQL e django-storages fica nas PUP-13 e PUP-14.
"""

import boto3
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import connection


class Command(BaseCommand):
    help = 'Verifica a conectividade com o PostgreSQL e o armazenamento S3.'

    def handle(self, *args, **options):
        self._check_database()
        self._check_storage()
        self.stdout.write(
            self.style.SUCCESS('Infraestrutura OK: banco e storage acessíveis.')
        )

    def _check_database(self):
        try:
            with connection.cursor() as cursor:
                cursor.execute('SELECT 1')
                cursor.fetchone()
        except Exception as exc:
            raise CommandError(f'Falha ao acessar o banco: {exc}') from exc
        self.stdout.write(self.style.SUCCESS('Banco de dados: OK'))

    def _check_storage(self):
        if not settings.S3_ENDPOINT_URL:
            raise CommandError('S3_ENDPOINT_URL não configurado.')

        client = boto3.client(
            's3',
            endpoint_url=settings.S3_ENDPOINT_URL,
            aws_access_key_id=settings.S3_ACCESS_KEY,
            aws_secret_access_key=settings.S3_SECRET_KEY,
            region_name=settings.S3_REGION,
        )
        try:
            client.list_buckets()
        except Exception as exc:
            raise CommandError(f'Falha ao acessar o storage: {exc}') from exc
        self.stdout.write(self.style.SUCCESS('Storage: OK'))
