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
        self.assertNotIn(animal.pk, [item['id'] for item in public_response.data])

    def test_cannot_withdraw_another_users_animal(self):
        animal = self.criar_animal(self.outro_responsavel, self.outro_endereco)

        response = self.client.post(f'/api/v1/meus-animais/{animal.pk}/retirar/')

        animal.refresh_from_db()
        self.assertEqual(response.status_code, 404)
        self.assertNotEqual(animal.status_publicacao, Animal.StatusPublicacao.ADOTADO)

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
        self.assertEqual([item['id'] for item in response.data], [published.pk])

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
        self.assertIn(animal_id, [item['id'] for item in visible_response.data])
        self.assertEqual(withdraw_response.data['status_publicacao'], Animal.StatusPublicacao.ADOTADO)
        self.assertTrue(Animal.objects.filter(pk=animal_id).exists())
        self.assertNotIn(animal_id, [item['id'] for item in hidden_response.data])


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

        write_response = self.client.post(
            f'/api/v1/admin/contribuintes/{self.contribuinte.pk}/animais/',
            {},
            format='json',
        )
        self.assertEqual(write_response.status_code, 405)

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
