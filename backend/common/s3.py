"""Cliente S3 compartilhado pelos comandos e pela geração de URLs."""

import boto3
from botocore.config import Config
from django.conf import settings


def s3_client(endpoint_url=None):
    """Cria um cliente S3 a partir das configurações do projeto.

    ``endpoint_url`` permite assinar URLs para um endereço diferente daquele
    usado nas operações do servidor (ver ``S3_PUBLIC_ENDPOINT_URL``).
    """

    config = Config(
        signature_version=settings.AWS_S3_SIGNATURE_VERSION,
        s3={'addressing_style': settings.AWS_S3_ADDRESSING_STYLE},
    )
    return boto3.client(
        's3',
        endpoint_url=endpoint_url or settings.S3_ENDPOINT_URL or None,
        aws_access_key_id=settings.S3_ACCESS_KEY or None,
        aws_secret_access_key=settings.S3_SECRET_KEY or None,
        region_name=settings.S3_REGION,
        config=config,
    )
