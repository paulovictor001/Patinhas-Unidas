from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class AuthCookieTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='tutor',
            email='tutor@example.com',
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
        self.assertEqual(response.data['username'], 'tutor')
        for name in ('access', 'refresh'):
            cookie = response.cookies[name]
            self.assertTrue(cookie['httponly'])
            self.assertEqual(cookie['samesite'], 'Lax')
        self.assertIn('csrftoken', response.cookies)

    def test_login_aceita_username(self):
        response = self.login(
            username='tutor',
            password='senha-forte-123',
        )

        self.assertEqual(response.status_code, 200)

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

    def test_rota_protegida_sem_cookie_retorna_401(self):
        response = self.client.get('/api/v1/auth/me/')

        self.assertEqual(response.status_code, 401)

    def test_refresh_sem_csrf_e_bloqueado(self):
        self.login(email='tutor@example.com', password='senha-forte-123')

        response = self.client.post('/api/v1/auth/refresh/', format='json')

        self.assertEqual(response.status_code, 403)

    def test_refresh_rotaciona_e_invalida_token_anterior(self):
        self.login(email='tutor@example.com', password='senha-forte-123')
        previous_refresh = self.client.cookies['refresh'].value

        response = self.client.post(
            '/api/v1/auth/refresh/',
            format='json',
            HTTP_X_CSRFTOKEN=self.csrf_token(),
        )

        self.assertEqual(response.status_code, 200)
        self.assertNotEqual(
            self.client.cookies['refresh'].value,
            previous_refresh,
        )
        with self.assertRaises(TokenError):
            RefreshToken(previous_refresh).check_blacklist()

    def test_logout_invalida_refresh_e_limpa_cookies(self):
        self.login(email='tutor@example.com', password='senha-forte-123')
        refresh = self.client.cookies['refresh'].value

        response = self.client.post(
            '/api/v1/auth/logout/',
            format='json',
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
            '/api/v1/auth/refresh/',
            format='json',
            HTTP_X_CSRFTOKEN=self.csrf_token(),
        )

        self.assertEqual(response.status_code, 401)
