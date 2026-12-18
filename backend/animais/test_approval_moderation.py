from django.test import TestCase
from rest_framework.test import APIClient

from animais.models import AnaliseCadastroAnimal, Animal
from moderacao.models import ModeracaoAnimal
from usuarios.models import Endereco, User


class ApprovalModerationIntegrationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email='admin-fluxo-anuncios@example.com',
            nome='Administração',
            password='SenhaSegura123!',
            perfil=User.Perfil.ADMINISTRADOR,
        )
        self.contributor = User.objects.create_user(
            email='contribuinte-fluxo-anuncios@example.com',
            nome='Contribuinte',
            password='SenhaSegura123!',
        )
        self.address = Endereco.objects.create(
            usuario=self.contributor,
            apelido='Casa',
            cep='01001000',
            logradouro='Rua das Flores',
            numero='123',
            bairro='Centro',
            cidade='São Paulo',
            uf='SP',
        )
        self.animal = self.criar_animal()

    def criar_animal(self, **overrides):
        defaults = {
            'responsavel': self.contributor,
            'endereco': self.address,
            'nome': 'Luna',
            'sexo': Animal.Sexo.FEMEA,
            'personalidade': 'Carinhosa',
            'condicoes_fisicas': 'Saudável',
            'descricao': 'Procura um lar.',
        }
        defaults.update(overrides)
        return Animal.objects.create(**defaults)

    def test_approval_queue_is_admin_only_and_contains_pending_contributor_animals(self):
        admin_animal = self.criar_animal(responsavel=self.admin)
        self.client.force_authenticate(user=self.admin)

        response = self.client.get('/api/v1/admin/animais/pendentes/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual([row['id'] for row in response.data], [self.animal.pk])
        self.assertNotIn(admin_animal.pk, [row['id'] for row in response.data])

        self.client.force_authenticate(user=self.contributor)
        forbidden = self.client.get('/api/v1/admin/animais/pendentes/')
        self.assertEqual(forbidden.status_code, 403)

    def test_approval_publishes_animal_records_admin_history_and_exposes_it_publicly(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(f'/api/v1/admin/animais/{self.animal.pk}/aprovar/', {}, format='json')
        public_response = self.client.get('/api/v1/animais/')

        self.animal.refresh_from_db()
        analysis = AnaliseCadastroAnimal.objects.get(animal=self.animal)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(analysis.administrador, self.admin)
        self.assertEqual(analysis.decisao, AnaliseCadastroAnimal.Decisao.APROVADO)
        self.assertEqual(self.animal.status_cadastro, Animal.Status.APROVADO)
        self.assertEqual(self.animal.status_publicacao, Animal.StatusPublicacao.PUBLICADO)
        self.assertIn(self.animal.pk, [row['id'] for row in public_response.data['results']])

    def test_rejection_keeps_animal_hidden_and_records_optional_justification(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            f'/api/v1/admin/animais/{self.animal.pk}/rejeitar/',
            {'justificativa': 'Informações incompletas.'},
            format='json',
        )

        self.animal.refresh_from_db()
        analysis = AnaliseCadastroAnimal.objects.get(animal=self.animal)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(analysis.decisao, AnaliseCadastroAnimal.Decisao.REJEITADO)
        self.assertEqual(analysis.justificativa, 'Informações incompletas.')
        self.assertEqual(self.animal.status_publicacao, Animal.StatusPublicacao.OCULTO)
        self.assertNotIn(self.animal.pk, [row['id'] for row in self.client.get('/api/v1/animais/').data['results']])

    def test_decision_cannot_be_repeated_for_a_non_pending_registration(self):
        self.client.force_authenticate(user=self.admin)
        url = f'/api/v1/admin/animais/{self.animal.pk}/aprovar/'
        self.assertEqual(self.client.post(url, {}, format='json').status_code, 200)

        repeated = self.client.post(url, {}, format='json')

        self.assertEqual(repeated.status_code, 409)
        self.assertEqual(AnaliseCadastroAnimal.objects.filter(animal=self.animal).count(), 1)

    def test_moderation_requires_admin_and_nonblank_justification(self):
        self.client.force_authenticate(user=self.contributor)
        url = f'/api/v1/admin/animais/{self.animal.pk}/ocultar/'

        forbidden = self.client.post(url, {'justificativa': 'Revisar.'}, format='json')
        self.client.force_authenticate(user=self.admin)
        invalid = self.client.post(url, {'justificativa': '  '}, format='json')

        self.assertEqual(forbidden.status_code, 403)
        self.assertEqual(invalid.status_code, 400)
        self.assertEqual(ModeracaoAnimal.objects.count(), 0)

    def test_hide_and_remove_update_publication_and_keep_audit_history(self):
        self.animal.status_cadastro = Animal.Status.APROVADO
        self.animal.status_publicacao = Animal.StatusPublicacao.PUBLICADO
        self.animal.save(update_fields=['status_cadastro', 'status_publicacao', 'atualizado_em'])
        self.client.force_authenticate(user=self.admin)

        hidden = self.client.post(
            f'/api/v1/admin/animais/{self.animal.pk}/ocultar/',
            {'justificativa': 'Aguardar revisão do anúncio.'},
            format='json',
        )
        self.animal.refresh_from_db()
        self.assertEqual(hidden.status_code, 200)
        self.assertEqual(self.animal.status_publicacao, Animal.StatusPublicacao.OCULTO)
        self.assertEqual(self.client.get('/api/v1/animais/').data['results'], [])

        removed = self.client.post(
            f'/api/v1/admin/animais/{self.animal.pk}/remover/',
            {'justificativa': 'Anúncio viola as regras.'},
            format='json',
        )

        self.animal.refresh_from_db()
        history = list(ModeracaoAnimal.objects.filter(animal=self.animal).order_by('id'))
        self.assertEqual(removed.status_code, 200)
        self.assertEqual(self.animal.status_publicacao, Animal.StatusPublicacao.REMOVIDO)
        self.assertEqual([entry.acao for entry in history], [
            ModeracaoAnimal.Acao.OCULTAR,
            ModeracaoAnimal.Acao.REMOVER,
        ])
        self.assertTrue(all(entry.administrador == self.admin for entry in history))
        self.assertTrue(all(entry.realizado_em for entry in history))
        self.assertEqual(self.client.get('/api/v1/animais/').data['results'], [])

    def test_reshow_returns_hidden_animal_to_public_showcase_and_records_history(self):
        self.animal.status_cadastro = Animal.Status.APROVADO
        self.animal.status_publicacao = Animal.StatusPublicacao.PUBLICADO
        self.animal.save(update_fields=['status_cadastro', 'status_publicacao', 'atualizado_em'])
        self.client.force_authenticate(user=self.admin)
        self.client.post(
            f'/api/v1/admin/animais/{self.animal.pk}/ocultar/',
            {'justificativa': 'Aguardar revisão do anúncio.'},
            format='json',
        )

        response = self.client.post(
            f'/api/v1/admin/animais/{self.animal.pk}/reexibir/',
            {'justificativa': 'Revisão concluída.'},
            format='json',
        )

        self.animal.refresh_from_db()
        history = list(ModeracaoAnimal.objects.filter(animal=self.animal).order_by('id'))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['acao'], ModeracaoAnimal.Acao.REEXIBIR)
        self.assertEqual(response.data['justificativa'], 'Revisão concluída.')
        self.assertEqual(self.animal.status_publicacao, Animal.StatusPublicacao.PUBLICADO)
        self.assertEqual([entry.acao for entry in history], [
            ModeracaoAnimal.Acao.OCULTAR,
            ModeracaoAnimal.Acao.REEXIBIR,
        ])
        self.assertIn(self.animal.pk, [row['id'] for row in self.client.get('/api/v1/animais/').data['results']])

    def test_reshow_requires_admin_justification_and_hidden_state(self):
        self.animal.status_cadastro = Animal.Status.APROVADO
        self.animal.status_publicacao = Animal.StatusPublicacao.PUBLICADO
        self.animal.save(update_fields=['status_cadastro', 'status_publicacao', 'atualizado_em'])
        url = f'/api/v1/admin/animais/{self.animal.pk}/reexibir/'

        self.client.force_authenticate(user=self.contributor)
        forbidden = self.client.post(url, {'justificativa': 'Revisão concluída.'}, format='json')
        self.client.force_authenticate(user=self.admin)
        invalid = self.client.post(url, {'justificativa': '  '}, format='json')
        already_published = self.client.post(url, {'justificativa': 'Revisão concluída.'}, format='json')

        self.animal.refresh_from_db()
        self.assertEqual(forbidden.status_code, 403)
        self.assertEqual(invalid.status_code, 400)
        self.assertEqual(already_published.status_code, 409)
        self.assertEqual(self.animal.status_publicacao, Animal.StatusPublicacao.PUBLICADO)
        self.assertEqual(ModeracaoAnimal.objects.count(), 0)

    def test_moderation_transitions_reject_invalid_publication_states(self):
        self.animal.status_cadastro = Animal.Status.APROVADO
        self.animal.status_publicacao = Animal.StatusPublicacao.OCULTO
        self.animal.save(update_fields=['status_cadastro', 'status_publicacao', 'atualizado_em'])
        self.client.force_authenticate(user=self.admin)

        repeated_hide = self.client.post(
            f'/api/v1/admin/animais/{self.animal.pk}/ocultar/',
            {'justificativa': 'Ocultar novamente.'},
            format='json',
        )
        self.animal.status_publicacao = Animal.StatusPublicacao.REMOVIDO
        self.animal.save(update_fields=['status_publicacao', 'atualizado_em'])
        removed_again = self.client.post(
            f'/api/v1/admin/animais/{self.animal.pk}/remover/',
            {'justificativa': 'Remover novamente.'},
            format='json',
        )

        self.assertEqual(repeated_hide.status_code, 409)
        self.assertEqual(removed_again.status_code, 409)
        self.assertEqual(ModeracaoAnimal.objects.count(), 0)

    def test_admin_detail_exposes_analysis_and_moderation_history(self):
        self.client.force_authenticate(user=self.admin)
        self.client.post(
            f'/api/v1/admin/animais/{self.animal.pk}/rejeitar/',
            {'justificativa': 'Documentação pendente.'},
            format='json',
        )

        detail = self.client.get(f'/api/v1/admin/animais/{self.animal.pk}/')

        self.assertEqual(detail.status_code, 200)
        self.assertEqual(detail.data['responsavel_nome'], self.contributor.nome)
        self.assertEqual(detail.data['analise']['decisao'], AnaliseCadastroAnimal.Decisao.REJEITADO)
        self.assertEqual(detail.data['analise']['justificativa'], 'Documentação pendente.')
        self.assertEqual(detail.data['moderacoes'], [])

    def test_admin_detail_lists_moderation_history(self):
        self.animal.status_cadastro = Animal.Status.APROVADO
        self.animal.status_publicacao = Animal.StatusPublicacao.PUBLICADO
        self.animal.save(update_fields=['status_cadastro', 'status_publicacao', 'atualizado_em'])
        self.client.force_authenticate(user=self.admin)
        self.client.post(
            f'/api/v1/admin/animais/{self.animal.pk}/ocultar/',
            {'justificativa': 'Revisar imagens.'},
            format='json',
        )

        detail = self.client.get(f'/api/v1/admin/animais/{self.animal.pk}/')

        self.assertEqual(detail.status_code, 200)
        self.assertEqual(detail.data['status_publicacao'], Animal.StatusPublicacao.OCULTO)
        self.assertEqual(len(detail.data['moderacoes']), 1)
        self.assertEqual(detail.data['moderacoes'][0]['acao'], ModeracaoAnimal.Acao.OCULTAR)
        self.assertEqual(detail.data['moderacoes'][0]['justificativa'], 'Revisar imagens.')
        self.assertEqual(detail.data['moderacoes'][0]['administrador_nome'], self.admin.nome)

    def test_admin_detail_requires_admin_and_hides_removed_animals(self):
        self.client.force_authenticate(user=self.contributor)
        forbidden = self.client.get(f'/api/v1/admin/animais/{self.animal.pk}/')

        self.client.force_authenticate(user=self.admin)
        missing = self.client.get('/api/v1/admin/animais/999999/')
        self.animal.status_publicacao = Animal.StatusPublicacao.REMOVIDO
        self.animal.save(update_fields=['status_publicacao', 'atualizado_em'])
        removed = self.client.get(f'/api/v1/admin/animais/{self.animal.pk}/')

        self.assertEqual(forbidden.status_code, 403)
        self.assertEqual(missing.status_code, 404)
        self.assertEqual(removed.status_code, 404)

    def test_resubmitted_rejection_reason_reaches_the_approval_queue(self):
        self.client.force_authenticate(user=self.admin)
        self.client.post(
            f'/api/v1/admin/animais/{self.animal.pk}/rejeitar/',
            {'justificativa': 'Falta foto nítida.'},
            format='json',
        )
        self.client.force_authenticate(user=self.contributor)
        self.client.patch(
            f'/api/v1/meus-animais/{self.animal.pk}/',
            {'nome': 'Luna revisada'},
            format='json',
        )
        self.client.force_authenticate(user=self.admin)

        queue = self.client.get('/api/v1/admin/animais/pendentes/')

        self.assertEqual([row['id'] for row in queue.data], [self.animal.pk])
        self.assertEqual(queue.data[0]['analise']['justificativa'], 'Falta foto nítida.')

    def test_admin_created_animal_is_published_without_approval(self):
        admin_address = Endereco.objects.create(
            usuario=self.admin,
            apelido='Abrigo',
            cep='01001000',
            logradouro='Rua das Flores',
            numero='123',
            bairro='Centro',
            cidade='São Paulo',
            uf='SP',
        )
        self.client.force_authenticate(user=self.admin)

        response = self.client.post('/api/v1/meus-animais/', {
            'nome': 'Bento',
            'tipo': Animal.Tipo.CACHORRO,
            'sexo': Animal.Sexo.MACHO,
            'personalidade': 'Tranquilo',
            'condicoes_fisicas': 'Saudável',
            'descricao': 'Disponível para adoção.',
            'endereco_id': admin_address.pk,
        }, format='json')

        created = Animal.objects.get(pk=response.data['id'])
        self.assertEqual(response.status_code, 201)
        self.assertEqual(created.status_cadastro, Animal.Status.APROVADO)
        self.assertEqual(created.status_publicacao, Animal.StatusPublicacao.PUBLICADO)
        self.assertTrue(self.client.get('/api/v1/animais/').data['results'])
