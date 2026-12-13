from django.core.exceptions import ValidationError
from django.test import TestCase

from animais.models import Animal
from moderacao.models import ModeracaoAnimal
from usuarios.models import Endereco, User


class ModeracaoAnimalModelTests(TestCase):
    def setUp(self):
        responsavel = User.objects.create_user(
            email='responsavel-moderacao@example.com', nome='Responsável', password='SenhaSegura123!',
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
            email='admin-moderacao@example.com',
            nome='Admin',
            password='SenhaSegura123!',
            perfil=User.Perfil.ADMINISTRADOR,
        )

    def test_moderation_actions_are_kept_as_history_with_required_data(self):
        ocultacao = ModeracaoAnimal.objects.create(
            animal=self.animal,
            administrador=self.administrador,
            acao=ModeracaoAnimal.Acao.OCULTAR,
            justificativa='Anúncio precisa de revisão.',
        )
        remocao = ModeracaoAnimal.objects.create(
            animal=self.animal,
            administrador=self.administrador,
            acao=ModeracaoAnimal.Acao.REMOVER,
            justificativa='Anúncio confirmado como inadequado.',
        )

        self.assertEqual(self.animal.moderacoes.count(), 2)
        self.assertEqual(ocultacao.administrador, self.administrador)
        self.assertIsNotNone(remocao.realizado_em)

    def test_contributor_cannot_be_registered_as_moderator(self):
        contributor = User.objects.create_user(
            email='contribuinte-moderacao@example.com', nome='Contribuinte', password='SenhaSegura123!',
        )
        with self.assertRaises(ValidationError):
            ModeracaoAnimal.objects.create(
                animal=self.animal,
                administrador=contributor,
                acao=ModeracaoAnimal.Acao.OCULTAR,
                justificativa='Revisão necessária.',
            )

    def test_justification_cannot_be_blank(self):
        with self.assertRaises(ValidationError):
            ModeracaoAnimal.objects.create(
                animal=self.animal,
                administrador=self.administrador,
                acao=ModeracaoAnimal.Acao.REMOVER,
                justificativa='  ',
            )
