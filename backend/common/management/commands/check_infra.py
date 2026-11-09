"""Verifica a conectividade do backend com o banco e o bucket S3."""

from botocore.exceptions import ClientError
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import connection

from common.s3 import s3_client


class Command(BaseCommand):
    help = 'Verifica a conectividade com o PostgreSQL e o bucket S3.'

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
        client = s3_client()
        try:
            client.head_bucket(Bucket=settings.S3_BUCKET)
        except ClientError as exc:
            raise CommandError(
                f'Falha ao acessar o bucket {settings.S3_BUCKET}: {exc}. '
                'Rode "python manage.py ensure_bucket" para criá-lo.'
            ) from exc
        self.stdout.write(
            self.style.SUCCESS(f'Storage: OK (bucket {settings.S3_BUCKET})')
        )
