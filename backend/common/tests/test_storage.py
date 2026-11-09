import uuid

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase

from common.storage import (
    MAX_IMAGE_SIZE,
    PrivateMediaStorage,
    animal_photo_key,
    animal_photo_upload_to,
)
from common.validators import validate_image_file


class FakeInstance:
    def __init__(self, animal_id):
        self.animal_id = animal_id


class AnimalPhotoKeyTests(SimpleTestCase):
    def test_chave_segue_formato_tec_p12b(self):
        key = animal_photo_key(42, 'foto.PNG')

        prefix, animal_id, filename = key.split('/')
        self.assertEqual(prefix, 'animais')
        self.assertEqual(animal_id, '42')
        self.assertTrue(filename.endswith('.png'))
        self.assertIsNotNone(uuid.UUID(filename.split('.')[0], version=4))

    def test_jpeg_e_normalizado_para_jpg(self):
        key = animal_photo_key(7, 'foto.JPEG')

        self.assertTrue(key.endswith('.jpg'))

    def test_upload_to_exige_animal(self):
        self.assertEqual(
            animal_photo_upload_to(FakeInstance(3), 'a.webp').split('/')[1],
            '3',
        )
        with self.assertRaises(ValueError):
            animal_photo_upload_to(FakeInstance(None), 'a.webp')

    def test_storage_e_privado(self):
        storage = PrivateMediaStorage()

        self.assertIsNone(storage.default_acl)
        self.assertTrue(storage.querystring_auth)
        self.assertFalse(storage.file_overwrite)


class ImageValidatorTests(SimpleTestCase):
    def test_aceita_imagem_valida(self):
        file = SimpleUploadedFile(
            'foto.webp',
            b'conteudo',
            content_type='image/webp',
        )

        validate_image_file(file)

    def test_recusa_extensao_nao_permitida(self):
        file = SimpleUploadedFile(
            'foto.gif',
            b'conteudo',
            content_type='image/gif',
        )

        with self.assertRaises(ValidationError):
            validate_image_file(file)

    def test_recusa_arquivo_acima_de_5_mb(self):
        file = SimpleUploadedFile(
            'foto.jpg',
            b'0' * (MAX_IMAGE_SIZE + 1),
            content_type='image/jpeg',
        )

        with self.assertRaises(ValidationError):
            validate_image_file(file)
