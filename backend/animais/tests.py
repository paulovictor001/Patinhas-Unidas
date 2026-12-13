from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.test import TestCase

from animais.models import AnaliseCadastroAnimal, Animal, FotoAnimal
from usuarios.models import Endereco, User


class AnimalIntegrityTests(TestCase):
    def setUp(self):
        responsavel = User.objects.create_user(
            email='responsavel-integridade@example.com',
            nome='Responsável',
            password='SenhaSegura123!',
        )
        endereco = Endereco.objects.create(usuario=responsavel, apelido='Casa', logradouro='Rua Um')
        self.animal = Animal.objects.create(
            responsavel=responsavel,
            endereco=endereco,
            nome='Luna',
            sexo=Animal.Sexo.FEMEA,
            personalidade='Carinhosa',
            condicoes_fisicas='Saudável',
            descricao='Procura um lar.',
        )

    def test_database_rejects_zero_available_animals(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            Animal.objects.filter(pk=self.animal.pk).update(quantidade_disponivel=0)

    def test_frequent_animal_queries_have_indexes(self):
        index_names = {index.name for index in Animal._meta.indexes}

        self.assertEqual(index_names, {'animal_owner_created_idx', 'animal_status_public_idx'})


class FotoAnimalModelTests(TestCase):
    def setUp(self):
        responsavel = User.objects.create_user(
            email='responsavel@example.com',
            nome='Responsável',
            password='SenhaSegura123!',
        )
        endereco = Endereco.objects.create(
            usuario=responsavel,
            apelido='Casa',
            logradouro='Rua Um',
        )
        self.animal = Animal.objects.create(
            responsavel=responsavel,
            endereco=endereco,
            nome='Luna',
            sexo=Animal.Sexo.FEMEA,
            personalidade='Carinhosa',
            condicoes_fisicas='Saudável',
            descricao='Procura um lar.',
        )

    def test_animal_accepts_multiple_photos_ordered_by_display_order(self):
        FotoAnimal.objects.create(
            animal=self.animal,
            arquivo_url='animais/1/segunda.jpg',
            ordem=2,
        )
        FotoAnimal.objects.create(
            animal=self.animal,
            arquivo_url='animais/1/primeira.jpg',
            ordem=1,
        )

        self.assertEqual(self.animal.fotos.count(), 2)
        self.assertEqual(
            list(self.animal.fotos.values_list('ordem', flat=True)),
            [1, 2],
        )

    def test_animal_can_have_at_most_one_primary_photo(self):
        FotoAnimal.objects.create(
            animal=self.animal,
            arquivo_url='animais/1/principal.jpg',
            principal=True,
        )

        with self.assertRaises(IntegrityError), transaction.atomic():
            FotoAnimal.objects.create(
                animal=self.animal,
                arquivo_url='animais/1/outra-principal.jpg',
                principal=True,
            )


class AnaliseCadastroAnimalModelTests(TestCase):
    def setUp(self):
        responsavel = User.objects.create_user(
            email='responsavel-analise@example.com',
            nome='Responsável',
            password='SenhaSegura123!',
        )
        endereco = Endereco.objects.create(usuario=responsavel, apelido='Casa', logradouro='Rua Um')
        self.animal = Animal.objects.create(
            responsavel=responsavel,
            endereco=endereco,
            nome='Luna',
            sexo=Animal.Sexo.FEMEA,
            personalidade='Carinhosa',
            condicoes_fisicas='Saudável',
            descricao='Procura um lar.',
        )
        self.administrador = User.objects.create_user(
            email='admin-analise@example.com',
            nome='Admin',
            password='SenhaSegura123!',
            perfil=User.Perfil.ADMINISTRADOR,
        )

    def test_animal_keeps_multiple_administrative_decisions_as_history(self):
        first = AnaliseCadastroAnimal.objects.create(
            animal=self.animal,
            administrador=self.administrador,
            decisao=AnaliseCadastroAnimal.Decisao.REJEITADO,
            justificativa='Foto ilegível.',
        )
        second = AnaliseCadastroAnimal.objects.create(
            animal=self.animal,
            administrador=self.administrador,
            decisao=AnaliseCadastroAnimal.Decisao.APROVADO,
        )

        self.assertEqual(self.animal.analises_cadastro.count(), 2)
        self.assertEqual(second.justificativa, '')
        self.assertEqual(second.administrador, self.administrador)
        self.assertIsNotNone(first.analisado_em)

    def test_contributor_cannot_be_registered_as_analysis_administrator(self):
        contributor = User.objects.create_user(
            email='contribuinte-analise@example.com',
            nome='Contribuinte',
            password='SenhaSegura123!',
        )
        with self.assertRaises(ValidationError):
            AnaliseCadastroAnimal.objects.create(
                animal=self.animal,
                administrador=contributor,
                decisao=AnaliseCadastroAnimal.Decisao.APROVADO,
            )
