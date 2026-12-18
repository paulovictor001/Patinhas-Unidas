"""Testes de integração ponta a ponta da vitrine pública (PUP-52).

Cobrem o fluxo real entre os endpoints de cadastro, aprovação, moderação e
vitrine: listagem paginada, filtros combinados, busca, detalhe público,
restrição a animais aprovados e publicados, dados privados protegidos e
acesso anônimo com CORS habilitado para o frontend.
"""

import json
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from rest_framework.test import APIClient

from animais.models import Animal, FotoAnimal
from usuarios.models import Endereco, User


class VitrinePublicaIntegrationTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.contributor = User.objects.create_user(
            email='contribuinte-vitrine-e2e@example.com',
            nome='Contribuinte Vitrine',
            password='SenhaSegura123!',
        )
        cls.admin = User.objects.create_user(
            email='admin-vitrine-e2e@example.com',
            nome='Administração Vitrine',
            password='SenhaSegura123!',
            perfil=User.Perfil.ADMINISTRADOR,
        )
        cls.address = Endereco.objects.create(
            usuario=cls.contributor,
            apelido='Casa',
            cep='01001000',
            logradouro='Rua das Flores',
            numero='123',
            bairro='Centro',
            cidade='São Paulo',
            uf='SP',
        )

    def setUp(self):
        self.api = APIClient()
        self.visitor = APIClient()

    def payload_animal(self, **overrides):
        payload = {
            'nome': 'Luna',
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
            'endereco_id': self.address.pk,
        }
        payload.update(overrides)
        return payload

    def criar_animal_publicado(self, nome='Luna', **overrides):
        defaults = {
            'responsavel': self.contributor,
            'endereco': self.address,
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
            'status_cadastro': Animal.Status.APROVADO,
            'status_publicacao': Animal.StatusPublicacao.PUBLICADO,
        }
        defaults.update(overrides)
        return Animal.objects.create(**defaults)

    def autenticar_como(self, usuario):
        self.api.force_authenticate(user=usuario)
        return self.api

    @patch('animais.serializers.presigned_url')
    def test_public_flow_from_registration_to_approval_detail_and_adoption(self, presigned_url):
        presigned_url.side_effect = lambda key: f'https://storage.test/{key}'

        initial_list = self.visitor.get('/api/v1/animais/')
        self.assertEqual(initial_list.status_code, 200)
        self.assertEqual(initial_list.data['count'], 0)
        self.assertEqual(initial_list.data['results'], [])

        contribution = self.autenticar_como(self.contributor).post(
            '/api/v1/meus-animais/',
            self.payload_animal(),
            format='json',
        )
        self.assertEqual(contribution.status_code, 201)
        animal_id = contribution.data['id']
        self.assertEqual(contribution.data['status_cadastro'], Animal.Status.AGUARDANDO_APROVACAO)
        self.assertEqual(contribution.data['status_publicacao'], Animal.StatusPublicacao.OCULTO)

        pending_list = self.visitor.get('/api/v1/animais/')
        pending_detail = self.visitor.get(f'/api/v1/animais/{animal_id}/')
        self.assertEqual(pending_list.data['count'], 0)
        self.assertEqual(pending_detail.status_code, 404)

        storage = FotoAnimal._meta.get_field('arquivo_url').storage
        with patch.object(storage, 'save', side_effect=lambda name, content, max_length=None: name):
            photo = self.autenticar_como(self.contributor).post(
                f'/api/v1/meus-animais/{animal_id}/fotos/',
                {
                    'foto': SimpleUploadedFile('luna.jpg', b'foto', content_type='image/jpeg'),
                    'ordem': 1,
                    'principal': 'true',
                },
                format='multipart',
            )
        self.assertEqual(photo.status_code, 201)

        still_hidden = self.visitor.get(f'/api/v1/animais/{animal_id}/')
        self.assertEqual(still_hidden.status_code, 404)

        pending_queue = self.autenticar_como(self.admin).get('/api/v1/admin/animais/pendentes/')
        self.assertIn(animal_id, [item['id'] for item in pending_queue.data])
        approval = self.autenticar_como(self.admin).post(
            f'/api/v1/admin/animais/{animal_id}/aprovar/',
            {},
            format='json',
        )
        self.assertEqual(approval.status_code, 200)

        listing = self.visitor.get('/api/v1/animais/', {'page': 1, 'page_size': 12})
        self.assertEqual(listing.status_code, 200)
        self.assertEqual(listing.data['count'], 1)
        self.assertIsNone(listing.data['next'])
        self.assertIsNone(listing.data['previous'])
        self.assertEqual(len(listing.data['results']), 1)
        item = listing.data['results'][0]
        self.assertEqual(
            set(item),
            {'id', 'nome', 'tipo', 'sexo', 'idade_anos', 'idade_meses', 'descricao', 'localizacao', 'fotos'},
        )
        self.assertEqual(item['id'], animal_id)
        self.assertEqual(item['nome'], 'Luna')
        self.assertEqual(item['tipo'], Animal.Tipo.CACHORRO)
        self.assertEqual(item['sexo'], Animal.Sexo.FEMEA)
        self.assertEqual(item['idade_anos'], 2)
        self.assertEqual(item['idade_meses'], 3)
        self.assertEqual(item['localizacao'], {
            'bairro': 'Centro',
            'cidade': 'São Paulo',
            'uf': 'SP',
        })
        self.assertEqual(len(item['fotos']), 1)
        self.assertTrue(item['fotos'][0].startswith(f'https://storage.test/animais/{animal_id}/'))

        listing_payload = json.dumps(listing.data, ensure_ascii=False)
        for private_value in (
            'Rua das Flores',
            '01001000',
            self.contributor.email,
            self.contributor.nome,
        ):
            self.assertNotIn(private_value, listing_payload)

        detail = self.visitor.get(f'/api/v1/animais/{animal_id}/')
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(
            set(detail.data),
            {
                'id', 'nome', 'tipo', 'sexo', 'idade_anos', 'idade_meses',
                'descricao', 'localizacao', 'fotos', 'personalidade',
                'condicoes_fisicas', 'doencas', 'vermifugado', 'castrado',
                'quantidade_disponivel',
            },
        )
        self.assertEqual(detail.data['personalidade'], 'Carinhosa')
        self.assertEqual(detail.data['condicoes_fisicas'], 'Saudável')
        self.assertEqual(detail.data['doencas'], 'Nenhuma')
        self.assertTrue(detail.data['vermifugado'])
        self.assertTrue(detail.data['castrado'])
        self.assertEqual(detail.data['quantidade_disponivel'], 2)
        self.assertEqual(detail.data['localizacao'], {
            'bairro': 'Centro',
            'cidade': 'São Paulo',
            'uf': 'SP',
        })
        self.assertEqual(detail.data['fotos'], item['fotos'])
        for private_field in (
            'responsavel', 'responsavel_id', 'responsavel_nome', 'endereco',
            'endereco_id', 'status_cadastro', 'status_publicacao',
            'logradouro', 'numero', 'cep',
        ):
            self.assertNotIn(private_field, detail.data)
        detail_payload = json.dumps(detail.data, ensure_ascii=False)
        self.assertNotIn('Rua das Flores', detail_payload)
        self.assertNotIn('01001000', detail_payload)

        for params in (
            {'tipo': 'CACHORRO'},
            {'sexo': 'FEMEA'},
            {'idade_unidade': 'anos'},
            {'busca': 'luna'},
            {'busca': str(animal_id)},
            {'tipo': 'CACHORRO', 'sexo': 'FEMEA', 'idade_unidade': 'anos', 'busca': 'Luna'},
        ):
            with self.subTest(params=params):
                filtered = self.visitor.get('/api/v1/animais/', params)
                self.assertEqual(filtered.status_code, 200)
                self.assertEqual(filtered.data['count'], 1)
                self.assertEqual(filtered.data['results'][0]['id'], animal_id)

        months_filter = self.visitor.get('/api/v1/animais/', {'idade_unidade': 'meses'})
        self.assertEqual(months_filter.status_code, 200)
        self.assertEqual(months_filter.data['count'], 0)

        withdraw = self.autenticar_como(self.contributor).post(
            f'/api/v1/meus-animais/{animal_id}/retirar/',
        )
        self.assertEqual(withdraw.status_code, 200)
        self.assertEqual(withdraw.data['status_publicacao'], Animal.StatusPublicacao.ADOTADO)

        after_adoption_list = self.visitor.get('/api/v1/animais/')
        after_adoption_detail = self.visitor.get(f'/api/v1/animais/{animal_id}/')
        self.assertEqual(after_adoption_list.data['count'], 0)
        self.assertEqual(after_adoption_detail.status_code, 404)
        self.assertTrue(Animal.objects.filter(pk=animal_id).exists())

    def test_public_showcase_reflects_hide_reshow_and_remove_moderation(self):
        animal = self.criar_animal_publicado('Thor')

        self.assertEqual(self.visitor.get('/api/v1/animais/').data['count'], 1)
        self.assertEqual(self.visitor.get(f'/api/v1/animais/{animal.pk}/').status_code, 200)

        self.autenticar_como(self.admin)
        hidden = self.api.post(
            f'/api/v1/admin/animais/{animal.pk}/ocultar/',
            {'justificativa': 'Aguardar revisão do anúncio.'},
            format='json',
        )
        self.assertEqual(hidden.status_code, 200)
        self.assertEqual(self.visitor.get('/api/v1/animais/').data['count'], 0)
        self.assertEqual(self.visitor.get(f'/api/v1/animais/{animal.pk}/').status_code, 404)

        reshow = self.autenticar_como(self.admin).post(
            f'/api/v1/admin/animais/{animal.pk}/reexibir/',
            {'justificativa': 'Revisão concluída.'},
            format='json',
        )
        self.assertEqual(reshow.status_code, 200)
        self.assertEqual(self.visitor.get('/api/v1/animais/').data['count'], 1)
        self.assertEqual(self.visitor.get(f'/api/v1/animais/{animal.pk}/').status_code, 200)

        removed = self.autenticar_como(self.admin).post(
            f'/api/v1/admin/animais/{animal.pk}/remover/',
            {'justificativa': 'Anúncio fora das regras.'},
            format='json',
        )
        self.assertEqual(removed.status_code, 200)
        response = self.visitor.get('/api/v1/animais/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 0)
        self.assertEqual(response.data['results'], [])
        self.assertEqual(self.visitor.get(f'/api/v1/animais/{animal.pk}/').status_code, 404)

    def test_public_listing_combines_filters_search_and_pagination(self):
        luna = self.criar_animal_publicado('Luna')
        nina = self.criar_animal_publicado(
            'Nina',
            sexo=Animal.Sexo.FEMEA,
            idade_anos=3,
            idade_meses=None,
        )
        bolt = self.criar_animal_publicado(
            'Bolt',
            sexo=Animal.Sexo.MACHO,
            idade_anos=None,
            idade_meses=4,
        )
        mia = self.criar_animal_publicado(
            'Mia',
            tipo=Animal.Tipo.GATO,
            sexo=Animal.Sexo.MACHO,
            idade_anos=0,
            idade_meses=5,
        )
        self.criar_animal_publicado(
            'Mia oculta',
            tipo=Animal.Tipo.GATO,
            sexo=Animal.Sexo.MACHO,
            idade_anos=0,
            idade_meses=2,
            status_publicacao=Animal.StatusPublicacao.OCULTO,
        )
        self.criar_animal_publicado(
            'Luna pendente',
            status_cadastro=Animal.Status.AGUARDANDO_APROVACAO,
        )
        self.criar_animal_publicado(
            'Luna rejeitada',
            status_cadastro=Animal.Status.REJEITADO,
            status_publicacao=Animal.StatusPublicacao.OCULTO,
        )

        first_page = self.visitor.get('/api/v1/animais/', {
            'tipo': 'CACHORRO',
            'sexo': 'FEMEA',
            'page': 1,
            'page_size': 1,
        })
        second_page = self.visitor.get('/api/v1/animais/', {
            'tipo': 'CACHORRO',
            'sexo': 'FEMEA',
            'page': 2,
            'page_size': 1,
        })
        beyond_range = self.visitor.get('/api/v1/animais/', {
            'tipo': 'CACHORRO',
            'sexo': 'FEMEA',
            'page': 3,
            'page_size': 1,
        })

        self.assertEqual(first_page.status_code, 200)
        self.assertEqual(first_page.data['count'], 2)
        self.assertEqual(len(first_page.data['results']), 1)
        self.assertIsNotNone(first_page.data['next'])
        self.assertIsNone(first_page.data['previous'])
        next_query = parse_qs(urlparse(first_page.data['next']).query)
        self.assertEqual(next_query['page'], ['2'])
        self.assertEqual(next_query['tipo'], ['CACHORRO'])
        self.assertEqual(next_query['sexo'], ['FEMEA'])
        self.assertEqual(next_query['page_size'], ['1'])
        self.assertEqual(second_page.status_code, 200)
        self.assertEqual(len(second_page.data['results']), 1)
        self.assertIsNotNone(second_page.data['previous'])
        self.assertIsNone(second_page.data['next'])
        paginated_ids = {
            first_page.data['results'][0]['id'],
            second_page.data['results'][0]['id'],
        }
        self.assertEqual(paginated_ids, {luna.pk, nina.pk})
        self.assertEqual(beyond_range.status_code, 404)

        def result_ids(**params):
            response = self.visitor.get('/api/v1/animais/', params)
            self.assertEqual(response.status_code, 200)
            return {item['id'] for item in response.data['results']}

        self.assertEqual(
            result_ids(tipo='CACHORRO', sexo='MACHO', idade_unidade='meses'),
            {bolt.pk},
        )
        self.assertEqual(result_ids(idade_unidade='meses'), {bolt.pk, mia.pk})
        self.assertEqual(result_ids(busca='  mIa  '), {mia.pk})
        self.assertEqual(result_ids(busca=f'  {bolt.pk}  '), {bolt.pk})

        invalid_queries = (
            {'tipo': 'COELHO'},
            {'sexo': 'OUTRO'},
            {'idade_unidade': 'dias'},
            {'page': 0},
            {'page_size': 0},
            {'page_size': 101},
            {'busca': 'x' * 151},
        )
        for params in invalid_queries:
            with self.subTest(invalid_params=params):
                response = self.visitor.get('/api/v1/animais/', params)
                self.assertEqual(response.status_code, 400)
                self.assertIn(next(iter(params)), response.data)

    def test_anonymous_public_requests_allow_frontend_origin_with_credentials(self):
        animal = self.criar_animal_publicado('Luna')
        origin = 'http://localhost:5173'

        listing = self.visitor.get(
            '/api/v1/animais/',
            HTTP_ORIGIN=origin,
        )
        detail = self.visitor.get(
            f'/api/v1/animais/{animal.pk}/',
            HTTP_ORIGIN=origin,
        )

        for response in (listing, detail):
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response['Access-Control-Allow-Origin'], origin)
            self.assertEqual(response['Access-Control-Allow-Credentials'], 'true')
