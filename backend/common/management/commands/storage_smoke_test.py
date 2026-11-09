"""Teste ponta a ponta do storage privado (PUP-14).

Grava um arquivo, confere que ele não é público, lê por URL pré-assinada e
remove o arquivo. Rode com o ambiente Docker no ar:

    docker compose exec backend python manage.py storage_smoke_test
"""

import uuid
from urllib.error import HTTPError
from urllib.request import urlopen

from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.core.management.base import BaseCommand, CommandError

CONTENT = b'patinhas-unidas-smoke-test'


class Command(BaseCommand):
    help = 'Valida upload, privacidade e leitura por URL pré-assinada.'

    def handle(self, *args, **options):
        key = f'tmp/smoke-test-{uuid.uuid4().hex}.txt'
        saved = default_storage.save(key, ContentFile(CONTENT))
        try:
            self._check_private(saved)
            self._check_presigned(saved)
        finally:
            default_storage.delete(saved)

        self.stdout.write(
            self.style.SUCCESS(
                'Storage OK: upload privado e leitura por URL pré-assinada.'
            )
        )

    def _check_private(self, key):
        url = default_storage.url(key).split('?', 1)[0]
        try:
            with urlopen(url, timeout=10) as response:
                if response.status == 200:
                    raise CommandError(
                        'O arquivo está acessível publicamente; o bucket '
                        'deve ser privado.'
                    )
        except HTTPError as exc:
            if exc.code not in (403, 404):
                raise CommandError(
                    f'Resposta inesperada ao acessar o arquivo: HTTP {exc.code}'
                ) from exc

    def _check_presigned(self, key):
        url = default_storage.url(key)
        if 'X-Amz-Signature' not in url:
            raise CommandError('A URL gerada não está pré-assinada.')

        try:
            with urlopen(url, timeout=10) as response:
                body = response.read()
        except Exception as exc:
            raise CommandError(
                f'Falha ao ler a URL pré-assinada: {exc}'
            ) from exc

        if body != CONTENT:
            raise CommandError('O conteúdo lido não confere com o enviado.')
