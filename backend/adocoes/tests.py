import uuid

from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.test import TestCase

from adocoes.models import SolicitacaoAdocao
from animais.models import Animal
from usuarios.models import Endereco, User


class SolicitacaoAdocaoModelTests(TestCase):
    def setUp(self):
        self.responsavel = User.objects.create_user(
            email='responsavel-solicitacao@example.com',
            nome='Responsável',
            password='SenhaSegura123!',
        )
        endereco = Endereco.objects.create(
            usuario=self.responsavel,
            apelido='Casa',
            logradouro='Rua Um',
        )
        self.animal = Animal.objects.create(
            responsavel=self.responsavel,
            endereco=endereco,
            nome='Luna',
            sexo=Animal.Sexo.FEMEA,
            personalidade='Carinhosa',
            condicoes_fisicas='Saudável',
            descricao='Procura um lar.',
        )
        self.dados = {
            'animal': self.animal,
            'nome_interessado': 'Joana Silva',
            'cpf_hash': 'a' * 64,
            'cpf_criptografado': 'valor-cifrado',
        }

    def test_creates_pending_request_with_unique_protocol_and_timestamps(self):
        solicitacao = SolicitacaoAdocao.objects.create(**self.dados)

        self.assertEqual(solicitacao.status, SolicitacaoAdocao.Status.PENDENTE)
        self.assertIsInstance(solicitacao.protocolo, uuid.UUID)
        self.assertEqual(solicitacao.animal, self.animal)
        self.assertIsNotNone(solicitacao.enviado_em)
        self.assertIsNotNone(solicitacao.atualizado_em)

    def test_rejecting_request_requires_justification_on_save(self):
        solicitacao = SolicitacaoAdocao(**self.dados)
        solicitacao.status = SolicitacaoAdocao.Status.INDEFERIDO

        with self.assertRaises(ValidationError):
            solicitacao.save()

    def test_rejecting_request_accepts_justification(self):
        solicitacao = SolicitacaoAdocao.objects.create(
            **self.dados,
            status=SolicitacaoAdocao.Status.INDEFERIDO,
            justificativa_indeferimento='Não atende aos critérios informados.',
        )

        self.assertEqual(solicitacao.status, SolicitacaoAdocao.Status.INDEFERIDO)

    def test_database_rejects_indeferring_without_justification(self):
        solicitacao = SolicitacaoAdocao.objects.create(**self.dados)

        with self.assertRaises(IntegrityError), transaction.atomic():
            SolicitacaoAdocao.objects.filter(pk=solicitacao.pk).update(
                status=SolicitacaoAdocao.Status.INDEFERIDO,
            )

    def test_protocol_is_unique(self):
        protocolo = uuid.uuid4()
        SolicitacaoAdocao.objects.create(**self.dados, protocolo=protocolo)

        with self.assertRaises(IntegrityError), transaction.atomic():
            SolicitacaoAdocao.objects.create(**self.dados, protocolo=protocolo)
