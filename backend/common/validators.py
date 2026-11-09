"""Validadores de arquivos usados pelos modelos de fotos (TEC-P12)."""

from pathlib import Path

from django.core.exceptions import ValidationError

from common.storage import (
    ALLOWED_IMAGE_CONTENT_TYPES,
    ALLOWED_IMAGE_EXTENSIONS,
    MAX_IMAGE_SIZE,
)


def validate_image_file(file):
    """Aceita JPEG, PNG e WebP de até 5 MB."""

    if file.size > MAX_IMAGE_SIZE:
        raise ValidationError('A imagem deve ter no máximo 5 MB.')

    extension = Path(file.name).suffix.lower()
    if extension not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(
            'Formato inválido. Envie uma imagem JPEG, PNG ou WebP.'
        )

    content_type = getattr(file, 'content_type', '').lower()
    if content_type and content_type not in ALLOWED_IMAGE_CONTENT_TYPES:
        raise ValidationError(
            'Tipo de conteúdo inválido. Envie uma imagem JPEG, PNG ou WebP.'
        )
