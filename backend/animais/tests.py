from unittest.mock import patch

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import IntegrityError, transaction
from django.test import TestCase
from rest_framework.test import APIClient

from animais.models import AnaliseCadastroAnimal, Animal, FotoAnimal
from usuarios.models import Endereco, User


class MeusAnimaisApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.responsavel = User.objects.create_user(
            email='responsavel-api@example.com',
            nome='Responsável',
            password='SenhaSegura123!',
        )
        self.outro_responsavel = User.objects.create_user(
            email='outro-responsavel-api@example.com',
            nome='Outra pessoa',
            password='SenhaSegura123!',
        )
        self.endereco = self.criar_endereco(self.responsavel, 'Casa')
        self.outro_endereco = self.criar_endereco(self.outro_responsavel, 'Outro endereço')
        self.client.force_authenticate(user=self.responsavel)

    def criar_endereco(self, usuario, apelido):
        return Endereco.objects.create(
            usuario=usuario,
            apelido=apelido,
            cep='01001000',
            logradouro='Rua das Flores',
            numero='123',
            bairro='Centro',
            cidade='São Paulo',
            uf='SP',
        )

    def payload_animal(self, endereco_id):
        return {
            'nome': 'Luna',
            'tipo': Animal.Tipo.CACHORRO,
            'sexo': Animal.Sexo.FEMEA,
            'idade_anos': 2,
            'idade_meses': 3,
            'personalidade': 'Carinhosa',
            'condicoes_fisicas': 'Saudável',
            'doencas': '',
            'vermifugado': True,
            'castrado': False,
            'quantidade_disponivel': 1,
            'descricao': 'Procura um lar.',
            'endereco_id': endereco_id,
        }

    def criar_animal(self, responsavel, endereco, nome='Thor'):
        return Animal.objects.create(
            responsavel=responsavel,
            endereco=endereco,
            nome=nome,
            sexo=Animal.Sexo.MACHO,
            personalidade='Brincalhão',
            condicoes_fisicas='Saudável',
            descricao='Animal de teste.',
        )

    def test_post_assigns_authenticated_user_as_owner(self):
        response = self.client.post(
            '/api/v1/meus-animais/',
            self.payload_animal(self.endereco.pk),
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        animal = Animal.objects.get(pk=response.data['id'])
        self.assertEqual(animal.responsavel, self.responsavel)
        self.assertEqual(animal.endereco, self.endereco)
        self.assertEqual(response.data['status_cadastro'], Animal.Status.AGUARDANDO_APROVACAO)
        self.assertEqual(response.data['status_publicacao'], Animal.StatusPublicacao.OCULTO)

    def test_list_and_detail_only_expose_animals_owned_by_authenticated_user(self):
        own_animal = self.criar_animal(self.responsavel, self.endereco, 'Luna')
        other_animal = self.criar_animal(self.outro_responsavel, self.outro_endereco)

        response = self.client.get('/api/v1/meus-animais/')
        other_detail = self.client.get(f'/api/v1/meus-animais/{other_animal.pk}/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data], [own_animal.pk])
        self.assertEqual(other_detail.status_code, 404)

    def test_detail_exposes_latest_analysis_and_rejection_reason(self):
        animal = self.criar_animal(self.responsavel, self.endereco)
        admin = User.objects.create_user(
            email='admin-analise-detalhe@example.com',
            nome='Administração',
            password='SenhaSegura123!',
            perfil=User.Perfil.ADMINISTRADOR,
        )
        AnaliseCadastroAnimal.objects.create(
            animal=animal,
            administrador=admin,
            decisao=AnaliseCadastroAnimal.Decisao.REJEITADO,
            justificativa='Fotos ilegíveis.',
        )
        animal.status_cadastro = Animal.Status.REJEITADO
        animal.save(update_fields=['status_cadastro', 'atualizado_em'])

        detail = self.client.get(f'/api/v1/meus-animais/{animal.pk}/')
        list_response = self.client.get('/api/v1/meus-animais/')

        self.assertEqual(detail.status_code, 200)
        self.assertEqual(detail.data['status_cadastro'], Animal.Status.REJEITADO)
        self.assertEqual(detail.data['analise']['decisao'], AnaliseCadastroAnimal.Decisao.REJEITADO)
        self.assertEqual(detail.data['analise']['justificativa'], 'Fotos ilegíveis.')
        self.assertTrue(detail.data['analise']['analisado_em'])
        self.assertIn('criado_em', detail.data)
        self.assertNotIn('analise', list_response.data[0])

    def test_detail_without_analysis_returns_null(self):
        animal = self.criar_animal(self.responsavel, self.endereco)

        detail = self.client.get(f'/api/v1/meus-animais/{animal.pk}/')

        self.assertEqual(detail.status_code, 200)
        self.assertIsNone(detail.data['analise'])

    def test_editing_rejected_animal_sends_it_back_to_approval_queue(self):
        animal = self.criar_animal(self.responsavel, self.endereco)
        animal.status_cadastro = Animal.Status.REJEITADO
        animal.save(update_fields=['status_cadastro', 'atualizado_em'])

        response = self.client.patch(
            f'/api/v1/meus-animais/{animal.pk}/',
            {'nome': 'Luna revisada'},
            format='json',
        )

        animal.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(animal.status_cadastro, Animal.Status.AGUARDANDO_APROVACAO)
        self.assertEqual(response.data['status_cadastro'], Animal.Status.AGUARDANDO_APROVACAO)
        self.assertEqual(animal.status_publicacao, Animal.StatusPublicacao.OCULTO)

    def test_editing_approved_animal_keeps_it_approved(self):
        animal = self.criar_animal(self.responsavel, self.endereco)
        animal.status_cadastro = Animal.Status.APROVADO
        animal.save(update_fields=['status_cadastro', 'atualizado_em'])

        response = self.client.patch(
            f'/api/v1/meus-animais/{animal.pk}/',
            {'nome': 'Luna aprovada'},
            format='json',
        )

        animal.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(animal.status_cadastro, Animal.Status.APROVADO)

    def test_patch_updates_own_animal_without_changing_its_owner(self):
        animal = self.criar_animal(self.responsavel, self.endereco)

        response = self.client.patch(
            f'/api/v1/meus-animais/{animal.pk}/',
            {'nome': 'Luna atualizada'},
            format='json',
        )

        animal.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(animal.nome, 'Luna atualizada')
        self.assertEqual(animal.responsavel, self.responsavel)

    def test_cannot_edit_another_users_animal_or_use_their_address(self):
        other_animal = self.criar_animal(self.outro_responsavel, self.outro_endereco)

        patch_response = self.client.patch(
            f'/api/v1/meus-animais/{other_animal.pk}/',
            {'nome': 'Alterado indevidamente'},
            format='json',
        )
        create_response = self.client.post(
            '/api/v1/meus-animais/',
            self.payload_animal(self.outro_endereco.pk),
            format='json',
        )

        other_animal.refresh_from_db()
        self.assertEqual(patch_response.status_code, 404)
        self.assertEqual(other_animal.nome, 'Thor')
        self.assertEqual(create_response.status_code, 400)
        self.assertIn('endereco_id', create_response.data)

    def test_withdraw_marks_owned_animal_as_adopted_and_hides_it_publicly(self):
        animal = self.criar_animal(self.responsavel, self.endereco)
        animal.status_cadastro = Animal.Status.APROVADO
        animal.status_publicacao = Animal.StatusPublicacao.PUBLICADO
        animal.save(update_fields=['status_cadastro', 'status_publicacao', 'atualizado_em'])

        response = self.client.post(f'/api/v1/meus-animais/{animal.pk}/retirar/')
        public_response = self.client.get('/api/v1/animais/')

        animal.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['status_publicacao'], Animal.StatusPublicacao.ADOTADO)
        self.assertTrue(Animal.objects.filter(pk=animal.pk).exists())
        self.assertEqual(public_response.status_code, 200)
        self.assertNotIn(animal.pk, [item['id'] for item in public_response.data['results']])

    def test_cannot_withdraw_another_users_animal(self):
        animal = self.criar_animal(self.outro_responsavel, self.outro_endereco)

        response = self.client.post(f'/api/v1/meus-animais/{animal.pk}/retirar/')

        animal.refresh_from_db()
        self.assertEqual(response.status_code, 404)
        self.assertNotEqual(animal.status_publicacao, Animal.StatusPublicacao.ADOTADO)

    def test_delete_hides_own_animal_from_panel_and_public_showcase(self):
        animal = self.criar_animal(self.responsavel, self.endereco)
        animal.status_cadastro = Animal.Status.APROVADO
        animal.status_publicacao = Animal.StatusPublicacao.PUBLICADO
        animal.save(update_fields=['status_cadastro', 'status_publicacao', 'atualizado_em'])

        response = self.client.delete(f'/api/v1/meus-animais/{animal.pk}/')
        list_response = self.client.get('/api/v1/meus-animais/')
        detail_response = self.client.get(f'/api/v1/meus-animais/{animal.pk}/')
        patch_response = self.client.patch(
            f'/api/v1/meus-animais/{animal.pk}/',
            {'nome': 'Editado'},
            format='json',
        )
        public_response = self.client.get('/api/v1/animais/')

        animal.refresh_from_db()
        self.assertEqual(response.status_code, 204)
        self.assertEqual(animal.status_publicacao, Animal.StatusPublicacao.REMOVIDO)
        self.assertTrue(Animal.objects.filter(pk=animal.pk).exists())
        self.assertNotIn(animal.pk, [item['id'] for item in list_response.data])
        self.assertEqual(detail_response.status_code, 404)
        self.assertEqual(patch_response.status_code, 404)
        self.assertNotIn(animal.pk, [item['id'] for item in public_response.data['results']])

    def test_adopted_animal_remains_in_panel(self):
        animal = self.criar_animal(self.responsavel, self.endereco)
        animal.status_publicacao = Animal.StatusPublicacao.ADOTADO
        animal.save(update_fields=['status_publicacao', 'atualizado_em'])

        response = self.client.get('/api/v1/meus-animais/')

        self.assertEqual(response.status_code, 200)
        self.assertIn(animal.pk, [item['id'] for item in response.data])

    def test_public_list_only_returns_approved_and_published_animals(self):
        published = self.criar_animal(self.responsavel, self.endereco, 'Publicado')
        published.status_cadastro = Animal.Status.APROVADO
        published.status_publicacao = Animal.StatusPublicacao.PUBLICADO
        published.save(update_fields=['status_cadastro', 'status_publicacao', 'atualizado_em'])
        hidden = self.criar_animal(self.responsavel, self.endereco, 'Oculto')
        hidden.status_cadastro = Animal.Status.APROVADO
        hidden.save(update_fields=['status_cadastro', 'atualizado_em'])
        pending = self.criar_animal(self.responsavel, self.endereco, 'Pendente')
        pending.status_publicacao = Animal.StatusPublicacao.PUBLICADO
        pending.save(update_fields=['status_publicacao', 'atualizado_em'])

        response = self.client.get('/api/v1/animais/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual([item['id'] for item in response.data['results']], [published.pk])

    @patch('animais.serializers.presigned_url', return_value='https://storage.test/foto')
    def test_owner_flow_create_edit_upload_and_withdraw(self, _presigned_url):
        create_response = self.client.post(
            '/api/v1/meus-animais/',
            self.payload_animal(self.endereco.pk),
            format='json',
        )
        animal_id = create_response.data['id']
        edit_response = self.client.patch(
            f'/api/v1/meus-animais/{animal_id}/',
            {'nome': 'Luna atualizada'},
            format='json',
        )

        storage = FotoAnimal._meta.get_field('arquivo_url').storage
        with patch.object(storage, 'save', side_effect=lambda name, content, max_length=None: name):
            photo_response = self.client.post(
                f'/api/v1/meus-animais/{animal_id}/fotos/',
                {'foto': SimpleUploadedFile('luna.jpg', b'foto', content_type='image/jpeg')},
                format='multipart',
            )

        Animal.objects.filter(pk=animal_id).update(
            status_cadastro=Animal.Status.APROVADO,
            status_publicacao=Animal.StatusPublicacao.PUBLICADO,
        )
        visible_response = self.client.get('/api/v1/animais/')
        withdraw_response = self.client.post(f'/api/v1/meus-animais/{animal_id}/retirar/')
        hidden_response = self.client.get('/api/v1/animais/')

        animal = Animal.objects.get(pk=animal_id)
        self.assertEqual(create_response.status_code, 201)
        self.assertEqual(edit_response.status_code, 200)
        self.assertEqual(photo_response.status_code, 201)
        self.assertEqual(edit_response.data['nome'], 'Luna atualizada')
        self.assertEqual(animal.responsavel, self.responsavel)
        self.assertEqual(animal.fotos.count(), 1)
        self.assertIn(animal_id, [item['id'] for item in visible_response.data['results']])
        self.assertEqual(withdraw_response.data['status_publicacao'], Animal.StatusPublicacao.ADOTADO)
        self.assertTrue(Animal.objects.filter(pk=animal_id).exists())
        self.assertNotIn(animal_id, [item['id'] for item in hidden_response.data['results']])


class AnimaisPublicosApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.responsavel = User.objects.create_user(
            email='responsavel-vitrine@example.com',
            nome='Responsável',
            password='SenhaSegura123!',
        )
        self.endereco = Endereco.objects.create(
            usuario=self.responsavel,
            apelido='Casa',
            cep='01001000',
            logradouro='Rua das Flores',
            numero='123',
            bairro='Centro',
            cidade='São Paulo',
            uf='SP',
        )
        self.publicado = self.criar_animal(
            'Luna',
            status_cadastro=Animal.Status.APROVADO,
            status_publicacao=Animal.StatusPublicacao.PUBLICADO,
        )

    def criar_animal(self, nome, **overrides):
        defaults = {
            'responsavel': self.responsavel,
            'endereco': self.endereco,
            'nome': nome,
            'tipo': Animal.Tipo.CACHORRO,
            'sexo': Animal.Sexo.FEMEA,
            'idade_anos': 2,
            'idade_meses': 3,
            'personalidade': 'Carinhosa',
            'condicoes_fisicas': 'Saudável',
            'doencas': 'Nenhuma',
            'vermifugado': True,
            'castrado': True,
            'quantidade_disponivel': 2,
            'descricao': 'Procura um lar.',
        }
        defaults.update(overrides)
        return Animal.objects.create(**defaults)

    def test_anonymous_visitor_lists_only_published_animals(self):
        self.criar_animal(
            'Oculto',
            status_cadastro=Animal.Status.APROVADO,
            status_publicacao=Animal.StatusPublicacao.OCULTO,
        )
        self.criar_animal(
            'Removido',
            status_cadastro=Animal.Status.APROVADO,
            status_publicacao=Animal.StatusPublicacao.REMOVIDO,
        )
        self.criar_animal(
            'Adotado',
            status_cadastro=Animal.Status.APROVADO,
            status_publicacao=Animal.StatusPublicacao.ADOTADO,
        )
        self.criar_animal(
            'Pendente',
            status_cadastro=Animal.Status.AGUARDANDO_APROVACAO,
            status_publicacao=Animal.StatusPublicacao.PUBLICADO,
        )
        self.criar_animal(
            'Rejeitado',
            status_cadastro=Animal.Status.REJEITADO,
            status_publicacao=Animal.StatusPublicacao.OCULTO,
        )

        response = self.client.get('/api/v1/animais/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual([item['id'] for item in response.data['results']], [self.publicado.pk])

    def test_public_list_paginates_with_page_and_page_size(self):
        for index in range(4):
            self.criar_animal(
                f'Animal {index}',
                status_cadastro=Animal.Status.APROVADO,
                status_publicacao=Animal.StatusPublicacao.PUBLICADO,
            )

        first = self.client.get('/api/v1/animais/', {'page': 1, 'page_size': 2})
        second = self.client.get('/api/v1/animais/', {'page': 2, 'page_size': 2})
        third = self.client.get('/api/v1/animais/', {'page': 3, 'page_size': 2})
        out_of_range = self.client.get('/api/v1/animais/', {'page': 4, 'page_size': 2})

        self.assertEqual(first.status_code, 200)
        self.assertEqual(first.data['count'], 5)
        self.assertEqual(len(first.data['results']), 2)
        self.assertIsNotNone(first.data['next'])
        self.assertIsNone(first.data['previous'])
        self.assertEqual(len(second.data['results']), 2)
        self.assertIsNotNone(second.data['previous'])
        self.assertEqual(len(third.data['results']), 1)
        self.assertIsNone(third.data['next'])
        ids = [
            item['id']
            for response in (first, second, third)
            for item in response.data['results']
        ]
        self.assertEqual(len(set(ids)), 5)
        self.assertEqual(out_of_range.status_code, 404)

    def test_public_list_uses_default_page_size_of_20(self):
        for index in range(20):
            self.criar_animal(
                f'Animal {index}',
                status_cadastro=Animal.Status.APROVADO,
                status_publicacao=Animal.StatusPublicacao.PUBLICADO,
            )

        response = self.client.get('/api/v1/animais/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 21)
        self.assertEqual(len(response.data['results']), 20)
        self.assertIsNotNone(response.data['next'])

    def test_public_list_filters_by_type_sex_and_age_unit(self):
        published = ({
            'status_cadastro': Animal.Status.APROVADO,
            'status_publicacao': Animal.StatusPublicacao.PUBLICADO,
        })
        gato_macho = self.criar_animal(
            'Mia',
            tipo=Animal.Tipo.GATO,
            sexo=Animal.Sexo.MACHO,
            idade_anos=0,
            idade_meses=5,
            **published,
        )
        filhote = self.criar_animal(
            'Bolt',
            tipo=Animal.Tipo.CACHORRO,
            sexo=Animal.Sexo.MACHO,
            idade_anos=None,
            idade_meses=4,
            **published,
        )
        cachorra_adulta = self.criar_animal(
            'Nina',
            tipo=Animal.Tipo.CACHORRO,
            sexo=Animal.Sexo.FEMEA,
            idade_anos=3,
            **published,
        )
        self.criar_animal(
            'Oculta',
            tipo=Animal.Tipo.GATO,
            sexo=Animal.Sexo.MACHO,
            idade_anos=0,
            idade_meses=2,
            status_cadastro=Animal.Status.APROVADO,
            status_publicacao=Animal.StatusPublicacao.OCULTO,
        )

        def result_ids(**params):
            response = self.client.get('/api/v1/animais/', params)
            self.assertEqual(response.status_code, 200)
            return {item['id'] for item in response.data['results']}

        self.assertEqual(result_ids(tipo='GATO'), {gato_macho.pk})
        self.assertEqual(
            result_ids(sexo='MACHO'),
            {gato_macho.pk, filhote.pk},
        )
        self.assertEqual(
            result_ids(idade_unidade='anos'),
            {cachorra_adulta.pk, self.publicado.pk},
        )
        self.assertEqual(
            result_ids(idade_unidade='meses'),
            {gato_macho.pk, filhote.pk},
        )
        self.assertEqual(
            result_ids(tipo='CACHORRO', sexo='MACHO', idade_unidade='meses'),
            {filhote.pk},
        )

    def test_public_list_searches_by_name_case_insensitively_and_by_id(self):
        self.criar_animal(
            'Luna oculta',
            status_cadastro=Animal.Status.APROVADO,
            status_publicacao=Animal.StatusPublicacao.OCULTO,
        )
        outro = self.criar_animal(
            'Thor',
            status_cadastro=Animal.Status.APROVADO,
            status_publicacao=Animal.StatusPublicacao.PUBLICADO,
        )

        by_name = self.client.get('/api/v1/animais/', {'busca': '  lUna  '})
        by_id = self.client.get('/api/v1/animais/', {'busca': str(outro.pk)})

        self.assertEqual(by_name.status_code, 200)
        self.assertEqual(
            [item['id'] for item in by_name.data['results']],
            [self.publicado.pk],
        )
        self.assertEqual(by_id.status_code, 200)
        self.assertEqual(
            [item['id'] for item in by_id.data['results']],
            [outro.pk],
        )

    def test_public_list_rejects_invalid_query_parameters(self):
        invalid_params = (
            {'tipo': 'COELHO'},
            {'sexo': 'OUTRO'},
            {'idade_unidade': 'dias'},
            {'page': 0},
            {'page': 'abc'},
            {'page_size': 101},
            {'page_size': 'abc'},
        )

        for params in invalid_params:
            with self.subTest(params=params):
                response = self.client.get('/api/v1/animais/', params)
                self.assertEqual(response.status_code, 400)
                self.assertIn(next(iter(params)), response.data)

    def test_anonymous_visitor_reads_published_animal_detail(self):
        response = self.client.get(f'/api/v1/animais/{self.publicado.pk}/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['id'], self.publicado.pk)
        self.assertEqual(response.data['nome'], 'Luna')
        self.assertEqual(response.data['tipo'], Animal.Tipo.CACHORRO)
        self.assertEqual(response.data['sexo'], Animal.Sexo.FEMEA)
        self.assertEqual(response.data['idade_anos'], 2)
        self.assertEqual(response.data['idade_meses'], 3)
        self.assertEqual(response.data['personalidade'], 'Carinhosa')
        self.assertEqual(response.data['condicoes_fisicas'], 'Saudável')
        self.assertEqual(response.data['doencas'], 'Nenhuma')
        self.assertTrue(response.data['vermifugado'])
        self.assertTrue(response.data['castrado'])
        self.assertEqual(response.data['quantidade_disponivel'], 2)
        self.assertEqual(response.data['descricao'], 'Procura um lar.')
        self.assertEqual(response.data['localizacao'], {
            'bairro': 'Centro',
            'cidade': 'São Paulo',
            'uf': 'SP',
        })
        self.assertEqual(set(response.data['localizacao']), {'bairro', 'cidade', 'uf'})
        for private_field in (
            'responsavel', 'endereco', 'endereco_id', 'status_cadastro', 'status_publicacao',
        ):
            self.assertNotIn(private_field, response.data)

    @patch('animais.serializers.presigned_url')
    def test_public_detail_returns_presigned_photo_urls(self, presigned_url):
        presigned_url.side_effect = lambda key: f'https://storage.test/{key}'
        FotoAnimal.objects.create(
            animal=self.publicado,
            arquivo_url='animais/1/primeira.jpg',
            ordem=1,
        )
        FotoAnimal.objects.create(
            animal=self.publicado,
            arquivo_url='animais/1/segunda.jpg',
            ordem=2,
        )

        response = self.client.get(f'/api/v1/animais/{self.publicado.pk}/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['fotos'], [
            'https://storage.test/animais/1/primeira.jpg',
            'https://storage.test/animais/1/segunda.jpg',
        ])

    def test_detail_returns_404_for_animal_not_available_publicly(self):
        unavailable = [
            self.criar_animal(
                'Oculto',
                status_cadastro=Animal.Status.APROVADO,
                status_publicacao=Animal.StatusPublicacao.OCULTO,
            ),
            self.criar_animal(
                'Removido',
                status_cadastro=Animal.Status.APROVADO,
                status_publicacao=Animal.StatusPublicacao.REMOVIDO,
            ),
            self.criar_animal(
                'Adotado',
                status_cadastro=Animal.Status.APROVADO,
                status_publicacao=Animal.StatusPublicacao.ADOTADO,
            ),
            self.criar_animal(
                'Pendente',
                status_cadastro=Animal.Status.AGUARDANDO_APROVACAO,
                status_publicacao=Animal.StatusPublicacao.PUBLICADO,
            ),
            self.criar_animal(
                'Rejeitado',
                status_cadastro=Animal.Status.REJEITADO,
                status_publicacao=Animal.StatusPublicacao.OCULTO,
            ),
        ]

        for animal in unavailable:
            with self.subTest(status_publicacao=animal.status_publicacao):
                response = self.client.get(f'/api/v1/animais/{animal.pk}/')
                self.assertEqual(response.status_code, 404)

        missing_response = self.client.get('/api/v1/animais/999999/')
        self.assertEqual(missing_response.status_code, 404)


class AnimaisContribuinteAdminApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email='admin-lista-animais@example.com',
            nome='Admin',
            password='SenhaSegura123!',
            perfil=User.Perfil.ADMINISTRADOR,
        )
        self.contribuinte = User.objects.create_user(
            email='contribuinte-consulta@example.com',
            nome='Contribuinte',
            password='SenhaSegura123!',
        )
        outro_contribuinte = User.objects.create_user(
            email='outro-contribuinte-consulta@example.com',
            nome='Outra pessoa',
            password='SenhaSegura123!',
        )
        self.animal = self.criar_animal(self.contribuinte, 'Luna')
        self.criar_animal(self.contribuinte, 'Bento')
        self.criar_animal(outro_contribuinte, 'Thor')

    def criar_animal(self, responsavel, nome):
        endereco = Endereco.objects.create(
            usuario=responsavel,
            apelido='Casa',
            cep='01001000',
            logradouro='Rua das Flores',
            numero='123',
            bairro='Centro',
            cidade='São Paulo',
            uf='SP',
        )
        return Animal.objects.create(
            responsavel=responsavel,
            endereco=endereco,
            nome=nome,
            sexo=Animal.Sexo.FEMEA,
            personalidade='Carinhosa',
            condicoes_fisicas='Saudável',
            descricao='Animal de teste.',
        )

    def test_administrator_reads_only_requested_contributors_animals(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(
            f'/api/v1/admin/contribuintes/{self.contribuinte.pk}/animais/',
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 2)
        self.assertIn(self.animal.pk, [item['id'] for item in response.data])
        self.assertEqual(response.data[0]['status_cadastro'], Animal.Status.AGUARDANDO_APROVACAO)
        self.assertEqual(response.data[0]['localizacao'], {
            'bairro': 'Centro',
            'cidade': 'São Paulo',
            'uf': 'SP',
        })
        self.assertNotIn('logradouro', response.data[0]['localizacao'])
        self.assertIsNone(response.data[0]['foto_url'])
        self.assertIsNone(response.data[0]['analise'])
        self.assertEqual(response.data[0]['responsavel_id'], self.contribuinte.pk)

        write_response = self.client.post(
            f'/api/v1/admin/contribuintes/{self.contribuinte.pk}/animais/',
            {},
            format='json',
        )
        self.assertEqual(write_response.status_code, 405)

    def test_admin_lists_hide_removed_animals_and_admin_only_deletes_own(self):
        own_animal = self.criar_animal(self.admin, 'Bento')
        self.client.force_authenticate(user=self.admin)

        delete_contributor_animal = self.client.delete(f'/api/v1/meus-animais/{self.animal.pk}/')
        delete_own_animal = self.client.delete(f'/api/v1/meus-animais/{own_animal.pk}/')
        all_list = self.client.get('/api/v1/admin/animais/')
        admin_created_list = self.client.get('/api/v1/admin/animais/administrativos/')
        contributor_list = self.client.get(f'/api/v1/admin/contribuintes/{self.contribuinte.pk}/animais/')

        self.animal.refresh_from_db()
        own_animal.refresh_from_db()
        self.assertEqual(delete_contributor_animal.status_code, 404)
        self.animal.refresh_from_db()
        self.assertNotEqual(self.animal.status_publicacao, Animal.StatusPublicacao.REMOVIDO)
        self.assertEqual(delete_own_animal.status_code, 204)
        self.assertEqual(own_animal.status_publicacao, Animal.StatusPublicacao.REMOVIDO)
        self.assertNotIn(own_animal.pk, [item['id'] for item in all_list.data])
        self.assertNotIn(own_animal.pk, [item['id'] for item in admin_created_list.data])
        self.assertIn(self.animal.pk, [item['id'] for item in contributor_list.data])

    def test_contributor_cannot_read_admin_contributor_animals_endpoint(self):
        self.client.force_authenticate(user=self.contribuinte)

        response = self.client.get(
            f'/api/v1/admin/contribuintes/{self.contribuinte.pk}/animais/',
        )

        self.assertEqual(response.status_code, 403)

    def test_unknown_or_non_contributor_id_returns_404(self):
        self.client.force_authenticate(user=self.admin)
        administrator = User.objects.create_user(
            email='admin-alvo@example.com',
            nome='Outro admin',
            password='SenhaSegura123!',
            perfil=User.Perfil.ADMINISTRADOR,
        )

        response = self.client.get(
            f'/api/v1/admin/contribuintes/{administrator.pk}/animais/',
        )

        self.assertEqual(response.status_code, 404)


class FotoAnimalUploadApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.responsavel = User.objects.create_user(
            email='responsavel-fotos@example.com',
            nome='Responsável',
            password='SenhaSegura123!',
        )
        outro_responsavel = User.objects.create_user(
            email='outro-responsavel-fotos@example.com',
            nome='Outra pessoa',
            password='SenhaSegura123!',
        )
        self.animal = self.criar_animal(self.responsavel, 'Luna')
        self.outro_animal = self.criar_animal(outro_responsavel, 'Thor')
        self.client.force_authenticate(user=self.responsavel)
        self.storage = FotoAnimal._meta.get_field('arquivo_url').storage

    def criar_animal(self, responsavel, nome):
        endereco = Endereco.objects.create(
            usuario=responsavel,
            apelido='Casa',
            cep='01001000',
            logradouro='Rua das Flores',
            numero='123',
            bairro='Centro',
            cidade='São Paulo',
            uf='SP',
        )
        return Animal.objects.create(
            responsavel=responsavel,
            endereco=endereco,
            nome=nome,
            sexo=Animal.Sexo.MACHO,
            personalidade='Brincalhão',
            condicoes_fisicas='Saudável',
            descricao='Animal de teste.',
        )

    def enviar_foto(self, animal, nome='foto.jpg', conteudo=b'imagem'):
        return self.client.post(
            f'/api/v1/meus-animais/{animal.pk}/fotos/',
            {'foto': SimpleUploadedFile(nome, conteudo, content_type='image/jpeg')},
            format='multipart',
        )

    @patch('animais.serializers.presigned_url', return_value='https://storage.test/foto')
    def test_upload_accepts_multiple_photos_and_moves_primary_flag(self, _presigned_url):
        with patch.object(self.storage, 'save', side_effect=lambda name, content, max_length=None: name):
            first_response = self.client.post(
                f'/api/v1/meus-animais/{self.animal.pk}/fotos/',
                {
                    'foto': SimpleUploadedFile('primeira.jpg', b'foto 1', content_type='image/jpeg'),
                    'ordem': 2,
                    'principal': 'true',
                },
                format='multipart',
            )
            second_response = self.client.post(
                f'/api/v1/meus-animais/{self.animal.pk}/fotos/',
                {
                    'foto': SimpleUploadedFile('segunda.webp', b'foto 2', content_type='image/webp'),
                    'ordem': 1,
                    'principal': 'true',
                },
                format='multipart',
            )

        self.assertEqual(first_response.status_code, 201)
        self.assertEqual(second_response.status_code, 201)
        self.assertEqual(self.animal.fotos.count(), 2)
        self.assertEqual(
            list(self.animal.fotos.order_by('ordem').values_list('ordem', flat=True)),
            [1, 2],
        )
        self.assertEqual(self.animal.fotos.filter(principal=True).count(), 1)
        self.assertTrue(self.animal.fotos.get(ordem=1).principal)
        self.assertFalse(self.animal.fotos.get(ordem=2).principal)

    def test_upload_rejects_unsupported_format_and_file_over_5_mb(self):
        unsupported_response = self.enviar_foto(self.animal, 'foto.gif')
        oversized_response = self.enviar_foto(
            self.animal,
            'foto.jpg',
            b'0' * (5 * 1024 * 1024 + 1),
        )

        self.assertEqual(unsupported_response.status_code, 400)
        self.assertEqual(oversized_response.status_code, 400)
        self.assertIn('foto', unsupported_response.data)
        self.assertIn('foto', oversized_response.data)

    def test_upload_cannot_access_another_users_animal(self):
        response = self.enviar_foto(self.outro_animal)

        self.assertEqual(response.status_code, 404)

    @patch('animais.serializers.presigned_url', return_value='https://storage.test/foto')
    def test_upload_without_order_appends_and_first_photo_becomes_primary(self, _presigned_url):
        with patch.object(self.storage, 'save', side_effect=lambda name, content, max_length=None: name):
            first = self.client.post(
                f'/api/v1/meus-animais/{self.animal.pk}/fotos/',
                {'foto': SimpleUploadedFile('primeira.jpg', b'foto 1', content_type='image/jpeg')},
                format='multipart',
            )
            second = self.client.post(
                f'/api/v1/meus-animais/{self.animal.pk}/fotos/',
                {'foto': SimpleUploadedFile('segunda.jpg', b'foto 2', content_type='image/jpeg')},
                format='multipart',
            )

        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 201)
        self.assertTrue(first.data['principal'])
        self.assertFalse(second.data['principal'])
        self.assertEqual(first.data['ordem'], 0)
        self.assertEqual(second.data['ordem'], 1)


class MeuAnimalFotosApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.responsavel = User.objects.create_user(
            email='responsavel-gerenciar-fotos@example.com',
            nome='Responsável',
            password='SenhaSegura123!',
        )
        outro_responsavel = User.objects.create_user(
            email='outro-gerenciar-fotos@example.com',
            nome='Outra pessoa',
            password='SenhaSegura123!',
        )
        self.animal = self.criar_animal(self.responsavel, 'Luna')
        self.outro_animal = self.criar_animal(outro_responsavel, 'Thor')
        self.primeira = FotoAnimal.objects.create(
            animal=self.animal,
            arquivo_url='animais/1/primeira.jpg',
            ordem=0,
            principal=True,
        )
        self.segunda = FotoAnimal.objects.create(
            animal=self.animal,
            arquivo_url='animais/1/segunda.jpg',
            ordem=1,
        )
        self.client.force_authenticate(user=self.responsavel)

    def criar_animal(self, responsavel, nome):
        endereco = Endereco.objects.create(
            usuario=responsavel,
            apelido='Casa',
            cep='01001000',
            logradouro='Rua das Flores',
            numero='123',
            bairro='Centro',
            cidade='São Paulo',
            uf='SP',
        )
        return Animal.objects.create(
            responsavel=responsavel,
            endereco=endereco,
            nome=nome,
            sexo=Animal.Sexo.MACHO,
            personalidade='Brincalhão',
            condicoes_fisicas='Saudável',
            descricao='Animal de teste.',
        )

    @patch('animais.serializers.presigned_url', return_value='https://storage.test/foto')
    def test_lists_own_photos_with_order_and_primary_flag(self, _presigned_url):
        response = self.client.get(f'/api/v1/meus-animais/{self.animal.pk}/fotos/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data], [self.primeira.pk, self.segunda.pk])
        self.assertTrue(response.data[0]['principal'])
        self.assertFalse(response.data[1]['principal'])
        self.assertEqual(response.data[1]['ordem'], 1)

    @patch('animais.serializers.presigned_url', return_value='https://storage.test/foto')
    def test_owner_detail_includes_ordered_photos(self, _presigned_url):
        response = self.client.get(f'/api/v1/meus-animais/{self.animal.pk}/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data['fotos']], [self.primeira.pk, self.segunda.pk])

    @patch('animais.serializers.presigned_url', return_value='https://storage.test/foto')
    def test_patch_moves_primary_flag_to_another_photo(self, _presigned_url):
        response = self.client.patch(
            f'/api/v1/meus-animais/{self.animal.pk}/fotos/{self.segunda.pk}/',
            {'principal': True},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        self.primeira.refresh_from_db()
        self.segunda.refresh_from_db()
        self.assertFalse(self.primeira.principal)
        self.assertTrue(self.segunda.principal)

    def test_patch_and_delete_cannot_access_another_users_photo(self):
        patch_response = self.client.patch(
            f'/api/v1/meus-animais/{self.outro_animal.pk}/fotos/{self.segunda.pk}/',
            {'principal': True},
            format='json',
        )
        delete_response = self.client.delete(
            f'/api/v1/meus-animais/{self.outro_animal.pk}/fotos/{self.segunda.pk}/',
        )

        self.assertEqual(patch_response.status_code, 404)
        self.assertEqual(delete_response.status_code, 404)

    def test_delete_primary_photo_promotes_next_photo(self):
        response = self.client.delete(
            f'/api/v1/meus-animais/{self.animal.pk}/fotos/{self.primeira.pk}/',
        )

        self.assertEqual(response.status_code, 204)
        self.assertFalse(FotoAnimal.objects.filter(pk=self.primeira.pk).exists())
        self.segunda.refresh_from_db()
        self.assertTrue(self.segunda.principal)

    @patch('animais.serializers.presigned_url', return_value='https://storage.test/foto')
    def test_reorder_photos_updates_display_order(self, _presigned_url):
        response = self.client.put(
            f'/api/v1/meus-animais/{self.animal.pk}/fotos/ordem/',
            {'fotos': [self.segunda.pk, self.primeira.pk]},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data], [self.segunda.pk, self.primeira.pk])
        self.assertEqual(list(self.animal.fotos.values_list('pk', 'ordem')), [
            (self.segunda.pk, 0),
            (self.primeira.pk, 1),
        ])

    def test_reorder_rejects_missing_or_duplicate_photos(self):
        missing_response = self.client.put(
            f'/api/v1/meus-animais/{self.animal.pk}/fotos/ordem/',
            {'fotos': [self.segunda.pk]},
            format='json',
        )
        duplicate_response = self.client.put(
            f'/api/v1/meus-animais/{self.animal.pk}/fotos/ordem/',
            {'fotos': [self.segunda.pk, self.segunda.pk]},
            format='json',
        )

        self.assertEqual(missing_response.status_code, 400)
        self.assertEqual(duplicate_response.status_code, 400)

    def test_photos_of_removed_animal_return_not_found(self):
        self.animal.status_publicacao = Animal.StatusPublicacao.REMOVIDO
        self.animal.save(update_fields=['status_publicacao'])

        list_response = self.client.get(f'/api/v1/meus-animais/{self.animal.pk}/fotos/')
        delete_response = self.client.delete(
            f'/api/v1/meus-animais/{self.animal.pk}/fotos/{self.primeira.pk}/',
        )

        self.assertEqual(list_response.status_code, 404)
        self.assertEqual(delete_response.status_code, 404)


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
