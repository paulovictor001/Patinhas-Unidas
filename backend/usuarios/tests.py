from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.test import TestCase
from rest_framework.request import Request
from rest_framework.test import APIRequestFactory
from rest_framework.test import APIClient
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class AuthCookieTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='tutor@example.com',
            nome='Tutor Teste',
            password='senha-forte-123',
        )
        self.client = APIClient(enforce_csrf_checks=True)

    def login(self, **credentials):
        return self.client.post(
            '/api/v1/auth/login/',
            credentials,
            format='json',
        )

    def csrf_token(self):
        return self.client.cookies['csrftoken'].value

    def test_login_grava_tokens_em_cookies_httponly(self):
        response = self.login(
            email='tutor@example.com',
            password='senha-forte-123',
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['nome'], 'Tutor Teste')
        for name in ('access', 'refresh'):
            cookie = response.cookies[name]
            self.assertTrue(cookie['httponly'])
            self.assertEqual(cookie['samesite'], 'Lax')
        self.assertIn('csrftoken', response.cookies)

    def test_login_exige_email(self):
        response = self.login(
            username='tutor',
            password='senha-forte-123',
        )

        self.assertEqual(response.status_code, 400)

    def test_login_recusa_credenciais_invalidas(self):
        response = self.login(
            email='tutor@example.com',
            password='senha-errada',
        )

        self.assertEqual(response.status_code, 401)
        self.assertNotIn('access', response.cookies)

    def test_cookie_autentica_rota_protegida(self):
        self.login(email='tutor@example.com', password='senha-forte-123')

        response = self.client.get('/api/v1/auth/me/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['email'], 'tutor@example.com')
        self.assertEqual(response.data['perfil'], User.Perfil.CONTRIBUINTE)

    def test_rota_protegida_sem_cookie_retorna_401(self):
        response = self.client.get('/api/v1/auth/me/')

        self.assertEqual(response.status_code, 401)

    def test_cadastro_cria_contribuinte_e_autentica_por_cookies(self):
        response = self.client.post(
            '/api/v1/auth/register/',
            {
                'nome': 'Nova Pessoa',
                'email': 'NOVA@example.com',
                'password': 'senha-forte-123',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['email'], 'nova@example.com')
        self.assertEqual(response.data['perfil'], User.Perfil.CONTRIBUINTE)
        for name in ('access', 'refresh'):
            self.assertTrue(response.cookies[name]['httponly'])
        self.assertIn('csrftoken', response.cookies)
        self.assertTrue(User.objects.get(email='nova@example.com').check_password('senha-forte-123'))
        self.assertEqual(
            self.client.get('/api/v1/auth/me/').data['email'],
            'nova@example.com',
        )

    def test_cadastro_exige_campos(self):
        response = self.client.post('/api/v1/auth/register/', {}, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(set(response.data), {'nome', 'email', 'password'})

    def test_cadastro_rejeita_email_invalido_ou_duplicado(self):
        invalid = self.client.post(
            '/api/v1/auth/register/',
            {'nome': 'Pessoa', 'email': 'invalido', 'password': 'senha-forte-123'},
            format='json',
        )
        duplicate = self.client.post(
            '/api/v1/auth/register/',
            {'nome': 'Pessoa', 'email': 'TUTOR@example.com', 'password': 'senha-forte-123'},
            format='json',
        )
        self.assertEqual(invalid.status_code, 400)
        self.assertEqual(duplicate.status_code, 400)

    def test_cadastro_nao_permite_criar_administrador(self):
        response = self.client.post(
            '/api/v1/auth/register/',
            {
                'nome': 'Pessoa', 'email': 'pessoa@example.com',
                'password': 'senha-forte-123', 'perfil': User.Perfil.ADMINISTRADOR,
                'is_staff': True,
            },
            format='json',
        )
        self.assertEqual(response.status_code, 400)
        self.assertFalse(User.objects.filter(email='pessoa@example.com').exists())

    def test_refresh_sem_csrf_e_bloqueado(self):
        self.login(email='tutor@example.com', password='senha-forte-123')
        response = self.client.post('/api/v1/auth/refresh/', format='json')
        self.assertEqual(response.status_code, 403)

    def test_refresh_rotaciona_e_invalida_token_anterior(self):
        self.login(email='tutor@example.com', password='senha-forte-123')
        previous_refresh = self.client.cookies['refresh'].value
        response = self.client.post(
            '/api/v1/auth/refresh/', format='json',
            HTTP_X_CSRFTOKEN=self.csrf_token(),
        )
        self.assertEqual(response.status_code, 200)
        self.assertNotEqual(self.client.cookies['refresh'].value, previous_refresh)
        with self.assertRaises(TokenError):
            RefreshToken(previous_refresh).check_blacklist()

    def test_refresh_com_token_anterior_rotacionado_retorna_401(self):
        self.login(email='tutor@example.com', password='senha-forte-123')
        previous_refresh = self.client.cookies['refresh'].value
        self.client.post(
            '/api/v1/auth/refresh/', format='json',
            HTTP_X_CSRFTOKEN=self.csrf_token(),
        )
        self.client.cookies['refresh'] = previous_refresh
        response = self.client.post(
            '/api/v1/auth/refresh/', format='json',
            HTTP_X_CSRFTOKEN=self.csrf_token(),
        )
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.data['code'], 'token_not_valid')

    def test_refresh_com_token_invalido_retorna_401(self):
        self.login(email='tutor@example.com', password='senha-forte-123')
        self.client.cookies['refresh'] = 'token-invalido'
        response = self.client.post(
            '/api/v1/auth/refresh/', format='json',
            HTTP_X_CSRFTOKEN=self.csrf_token(),
        )
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.data['code'], 'token_not_valid')

    def test_logout_invalida_refresh_e_limpa_cookies(self):
        self.login(email='tutor@example.com', password='senha-forte-123')
        refresh = self.client.cookies['refresh'].value
        response = self.client.post(
            '/api/v1/auth/logout/', format='json',
            HTTP_X_CSRFTOKEN=self.csrf_token(),
        )
        self.assertEqual(response.status_code, 204)
        self.assertFalse(self.client.cookies['access'].value)
        self.assertFalse(self.client.cookies['refresh'].value)
        with self.assertRaises(TokenError):
            RefreshToken(refresh).check_blacklist()

    def test_refresh_sem_cookie_retorna_401(self):
        self.login(email='tutor@example.com', password='senha-forte-123')
        del self.client.cookies['refresh']
        response = self.client.post(
            '/api/v1/auth/refresh/', format='json',
            HTTP_X_CSRFTOKEN=self.csrf_token(),
        )
        self.assertEqual(response.status_code, 401)


class AuthBearerTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='bearer@example.com',
            nome='Pessoa Bearer',
            password='senha-forte-123',
        )
        self.client = APIClient(enforce_csrf_checks=True)

    def login_tokens(self, email='bearer@example.com'):
        response = self.client.post(
            '/api/v1/auth/login/',
            {'email': email, 'password': 'senha-forte-123'},
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        return response.data['access'], response.data['refresh']

    def bearer_client(self, access):
        client = APIClient(enforce_csrf_checks=True)
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        return client

    def test_login_devolve_tokens_no_corpo_e_cookies(self):
        response = self.client.post(
            '/api/v1/auth/login/',
            {'email': 'bearer@example.com', 'password': 'senha-forte-123'},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['email'], 'bearer@example.com')
        self.assertTrue(response.data['access'])
        self.assertTrue(response.data['refresh'])
        self.assertIn('access', response.cookies)
        self.assertIn('refresh', response.cookies)

    def test_cadastro_devolve_tokens_no_corpo(self):
        response = self.client.post(
            '/api/v1/auth/register/',
            {
                'nome': 'Novo Bearer',
                'email': 'novo-bearer@example.com',
                'password': 'senha-forte-123',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.data['access'])
        self.assertTrue(response.data['refresh'])
        current = self.bearer_client(response.data['access']).get('/api/v1/auth/me/')
        self.assertEqual(current.status_code, 200)
        self.assertEqual(current.data['email'], 'novo-bearer@example.com')

    def test_bearer_autentica_sem_cookie_e_sem_csrf(self):
        access, _ = self.login_tokens()
        client = self.bearer_client(access)

        me = client.get('/api/v1/auth/me/')
        profile = client.patch('/api/v1/users/me/', {'nome': 'Nome Atualizado'}, format='json')

        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data['email'], 'bearer@example.com')
        self.assertEqual(profile.status_code, 200)
        self.assertEqual(profile.data['nome'], 'Nome Atualizado')
        self.user.refresh_from_db()
        self.assertEqual(self.user.nome, 'Nome Atualizado')

    def test_bearer_invalido_retorna_401(self):
        response = self.bearer_client('token-invalido').get('/api/v1/auth/me/')

        self.assertEqual(response.status_code, 401)

    def test_bearer_tem_precedencia_sobre_cookie(self):
        other = User.objects.create_user(
            email='outra@example.com',
            nome='Outra Pessoa',
            password='senha-forte-123',
        )
        token = str(RefreshToken.for_user(other).access_token)
        self.login_tokens()

        response = self.bearer_client(token).get('/api/v1/auth/me/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['email'], 'outra@example.com')

    def test_refresh_no_corpo_nao_exige_csrf_e_rotaciona(self):
        _, previous_refresh = self.login_tokens()
        client = APIClient(enforce_csrf_checks=True)

        response = client.post(
            '/api/v1/auth/refresh/',
            {'refresh': previous_refresh},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['access'])
        self.assertNotEqual(response.data['refresh'], previous_refresh)
        with self.assertRaises(TokenError):
            RefreshToken(previous_refresh).check_blacklist()
        me = self.bearer_client(response.data['access']).get('/api/v1/auth/me/')
        self.assertEqual(me.status_code, 200)

    def test_refresh_no_corpo_com_token_rotacionado_retorna_401(self):
        _, previous_refresh = self.login_tokens()
        client = APIClient(enforce_csrf_checks=True)
        client.post(
            '/api/v1/auth/refresh/',
            {'refresh': previous_refresh},
            format='json',
        )

        response = client.post(
            '/api/v1/auth/refresh/',
            {'refresh': previous_refresh},
            format='json',
        )

        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.data['code'], 'token_not_valid')

    def test_refresh_no_corpo_com_token_invalido_retorna_401(self):
        client = APIClient(enforce_csrf_checks=True)

        response = client.post(
            '/api/v1/auth/refresh/',
            {'refresh': 'token-invalido'},
            format='json',
        )

        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.data['code'], 'token_not_valid')

    def test_logout_no_corpo_nao_exige_csrf_e_invalida_refresh(self):
        _, refresh = self.login_tokens()
        client = APIClient(enforce_csrf_checks=True)

        response = client.post(
            '/api/v1/auth/logout/',
            {'refresh': refresh},
            format='json',
        )

        self.assertEqual(response.status_code, 204)
        with self.assertRaises(TokenError):
            RefreshToken(refresh).check_blacklist()

    def test_cors_permite_cabecalho_authorization(self):
        response = self.client.options(
            '/api/v1/auth/me/',
            HTTP_ORIGIN='http://localhost:5173',
            HTTP_ACCESS_CONTROL_REQUEST_METHOD='GET',
            HTTP_ACCESS_CONTROL_REQUEST_HEADERS='authorization',
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn('authorization', response['Access-Control-Allow-Headers'].lower())


class UserModelTests(TestCase):
    def test_password_is_hashed_and_optional_profile_fields_default(self):
        user = User.objects.create_user('pessoa@example.com', 'Pessoa', 'senha-123')
        self.assertNotEqual(user.password, 'senha-123')
        self.assertTrue(user.check_password('senha-123'))
        self.assertEqual(user.perfil, User.Perfil.CONTRIBUINTE)
        self.assertEqual(user.endereco, '')
        self.assertEqual(user.telefone, '')

    def test_email_is_unique_case_insensitively(self):
        User.objects.create_user('unico@example.com', 'Um', 'senha-123')
        with self.assertRaises(IntegrityError), transaction.atomic():
            User.objects.create_user('UNICO@example.com', 'Dois', 'senha-123')

    def test_create_superuser_sets_administrator_permissions(self):
        user = User.objects.create_superuser('admin@example.com', 'Admin', 'senha-123')
        self.assertTrue(user.is_staff)
        self.assertTrue(user.is_superuser)
        self.assertEqual(user.perfil, User.Perfil.ADMINISTRADOR)


class ReusablePermissionTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user('owner@example.com', 'Responsável', 'senha-123')
        self.other = User.objects.create_user('other@example.com', 'Outra Pessoa', 'senha-123')
        self.admin = User.objects.create_superuser('admin@example.com', 'Admin', 'senha-123')
        self.factory = APIRequestFactory()
        self.resource = type('Resource', (), {'usuario': self.owner})()

    def permission_request(self, user, method='GET'):
        request = Request(self.factory.generic(method, '/recurso/'))
        request.user = user
        return request

    def test_owner_can_read_and_write_and_other_contributor_is_denied(self):
        from common.permissions import IsResourceOwnerOrAdminReadOnly

        permission = IsResourceOwnerOrAdminReadOnly()
        view = type('View', (), {})()
        self.assertTrue(permission.has_object_permission(self.permission_request(self.owner, 'PATCH'), view, self.resource))
        self.assertFalse(permission.has_object_permission(self.permission_request(self.other), view, self.resource))
        self.assertFalse(permission.has_object_permission(self.permission_request(self.other, 'PATCH'), view, self.resource))

    def test_visitor_cannot_pass_protected_permission(self):
        from django.contrib.auth.models import AnonymousUser
        from common.permissions import IsResourceOwnerOrAdminReadOnly

        permission = IsResourceOwnerOrAdminReadOnly()
        view = type('View', (), {})()
        self.assertFalse(permission.has_permission(self.permission_request(AnonymousUser()), view))

    def test_admin_can_read_but_cannot_write_contributor_resource(self):
        from common.permissions import IsResourceOwnerOrAdminReadOnly

        permission = IsResourceOwnerOrAdminReadOnly()
        view = type('View', (), {})()
        self.assertTrue(permission.has_object_permission(self.permission_request(self.admin), view, self.resource))
        self.assertFalse(permission.has_object_permission(self.permission_request(self.admin, 'DELETE'), view, self.resource))

    def test_profile_permission_accepts_only_configured_profile(self):
        from common.permissions import HasUserProfile

        permission = HasUserProfile()
        view = type('View', (), {'allowed_profiles': (User.Perfil.ADMINISTRADOR,)})()
        self.assertTrue(permission.has_permission(self.permission_request(self.admin), view))
        self.assertFalse(permission.has_permission(self.permission_request(self.owner), view))


class ContributorAdminApiTests(TestCase):
    def setUp(self):
        from animais.models import Animal
        from usuarios.models import Endereco

        self.client = APIClient()
        self.admin = User.objects.create_user(
            email='admin-contribuintes@example.com',
            nome='Admin',
            password='SenhaSegura123!',
            perfil=User.Perfil.ADMINISTRADOR,
        )
        self.contribuinte = User.objects.create_user(
            email='contribuinte-detalhe@example.com',
            nome='Pessoa Contribuinte',
            password='SenhaSegura123!',
            telefone='(11) 99999-0000',
        )
        endereco = Endereco.objects.create(
            usuario=self.contribuinte,
            apelido='Casa',
            cep='01001000',
            logradouro='Rua das Flores',
            numero='123',
            bairro='Centro',
            cidade='São Paulo',
            uf='SP',
        )
        for nome, status_publicacao in (
            ('Luna', Animal.StatusPublicacao.PUBLICADO),
            ('Bento', Animal.StatusPublicacao.REMOVIDO),
        ):
            Animal.objects.create(
                responsavel=self.contribuinte,
                endereco=endereco,
                nome=nome,
                sexo=Animal.Sexo.FEMEA,
                personalidade='Carinhosa',
                condicoes_fisicas='Saudável',
                descricao='Animal de teste.',
                status_publicacao=status_publicacao,
            )

    def test_admin_reads_contributor_detail_with_animal_counts(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(f'/api/v1/admin/contribuintes/{self.contribuinte.pk}/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['nome'], 'Pessoa Contribuinte')
        self.assertEqual(response.data['email'], 'contribuinte-detalhe@example.com')
        self.assertEqual(response.data['telefone'], '(11) 99999-0000')
        self.assertEqual(response.data['quantidade_animais'], 1)
        self.assertEqual(response.data['quantidade_animais_pendentes'], 1)
        self.assertNotIn('enderecos', response.data)

    def test_contributor_cannot_read_contributor_detail(self):
        self.client.force_authenticate(user=self.contribuinte)

        response = self.client.get(f'/api/v1/admin/contribuintes/{self.contribuinte.pk}/')

        self.assertEqual(response.status_code, 403)

    def test_detail_returns_404_for_unknown_or_administrator(self):
        self.client.force_authenticate(user=self.admin)

        unknown = self.client.get('/api/v1/admin/contribuintes/999999/')
        administrator = self.client.get(f'/api/v1/admin/contribuintes/{self.admin.pk}/')

        self.assertEqual(unknown.status_code, 404)
        self.assertEqual(administrator.status_code, 404)
