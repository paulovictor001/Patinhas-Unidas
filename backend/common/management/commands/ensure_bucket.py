"""Cria o bucket S3 configurado, se ainda não existir (PUP-14)."""

from botocore.exceptions import ClientError
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from common.s3 import s3_client


class Command(BaseCommand):
    help = 'Garante que o bucket S3 configurado exista (privado por padrão).'

    def handle(self, *args, **options):
        bucket = settings.S3_BUCKET
        client = s3_client()

        try:
            client.head_bucket(Bucket=bucket)
        except ClientError as exc:
            code = str(exc.response.get('Error', {}).get('Code', ''))
            if code not in ('404', 'NoSuchBucket', 'NotFound'):
                raise CommandError(
                    f'Falha ao verificar o bucket {bucket}: {exc}'
                ) from exc

            create_kwargs = {'Bucket': bucket}
            if settings.S3_REGION not in ('', 'us-east-1'):
                create_kwargs['CreateBucketConfiguration'] = {
                    'LocationConstraint': settings.S3_REGION,
                }

            try:
                client.create_bucket(**create_kwargs)
            except ClientError as create_exc:
                raise CommandError(
                    f'Falha ao criar o bucket {bucket}: {create_exc}'
                ) from create_exc

            self.stdout.write(self.style.SUCCESS(f'Bucket criado: {bucket}'))
            return

        self.stdout.write(f'Bucket já existe: {bucket}')
