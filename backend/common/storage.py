"""Storage privado e helpers de chave/URL para as fotos dos animais."""

import uuid
from pathlib import Path

from django.conf import settings
from django.core.files.storage import default_storage
from storages.backends.s3 import S3Storage

from common.s3 import s3_client

ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp'}
ALLOWED_IMAGE_CONTENT_TYPES = {'image/jpeg', 'image/png', 'image/webp'}
MAX_IMAGE_SIZE = 5 * 1024 * 1024


class PrivateMediaStorage(S3Storage):
    """Bucket privado: nunca gera URL pública, apenas pré-assinada."""

    default_acl = None
    querystring_auth = True
    file_overwrite = False

    def generate_filename(self, filename):
        """Mantém a chave sempre com ``/``, mesmo quando gerada no Windows."""

        return super().generate_filename(filename).replace('\\', '/')


def animal_photo_key(animal_id, filename):
    """Gera a chave ``animais/{animal_id}/{uuid}.{ext}`` (TEC-P12b)."""

    extension = Path(filename).suffix.lower()
    if extension == '.jpeg':
        extension = '.jpg'
    return f'animais/{animal_id}/{uuid.uuid4().hex}{extension}'


def animal_photo_upload_to(instance, filename):
    """``upload_to`` para modelos de foto de animal."""

    animal_id = getattr(instance, 'animal_id', None)
    if animal_id is None:
        animal = getattr(instance, 'animal', None)
        animal_id = getattr(animal, 'pk', None)
    if animal_id is None:
        raise ValueError('A foto precisa estar vinculada a um animal.')
    return animal_photo_key(animal_id, filename)


def presigned_url(key, expire=None):
    """Devolve a URL pré-assinada de um arquivo privado (TEC-P13).

    Quando o endereço público do storage é diferente do endereço interno
    (caso do Docker), a URL é assinada com o endereço público para funcionar
    no navegador. Use este helper em vez de ``file.url``.
    """

    if not key:
        return ''

    expires_in = (
        expire if expire is not None else settings.S3_PRESIGN_EXPIRE
    )
    public_endpoint = settings.S3_PUBLIC_ENDPOINT_URL
    if public_endpoint and public_endpoint != settings.S3_ENDPOINT_URL:
        client = s3_client(endpoint_url=public_endpoint)
        return client.generate_presigned_url(
            'get_object',
            Params={'Bucket': settings.S3_BUCKET, 'Key': key},
            ExpiresIn=expires_in,
        )

    return default_storage.url(key, expire=expires_in)
