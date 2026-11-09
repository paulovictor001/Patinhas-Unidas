from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed

User = get_user_model()


class LoginSerializer(serializers.Serializer):
    """Autentica por e-mail ou nome de usuário e senha."""

    email = serializers.EmailField(required=False)
    username = serializers.CharField(required=False)
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
        style={'input_type': 'password'},
    )

    def validate(self, attrs):
        email = attrs.get('email', '').strip()
        username = attrs.get('username', '').strip()
        password = attrs.get('password', '')

        if bool(email) == bool(username):
            raise serializers.ValidationError(
                {'detail': 'Informe e-mail ou nome de usuário (apenas um).'}
            )

        request = self.context.get('request')
        if email:
            users = list(User.objects.filter(email__iexact=email)[:2])
            if len(users) != 1:
                raise AuthenticationFailed('Credenciais inválidas.')
            username = users[0].get_username()

        user = authenticate(request=request, username=username, password=password)
        if user is None:
            raise AuthenticationFailed('Credenciais inválidas.')

        attrs['user'] = user
        return attrs


class MeSerializer(serializers.ModelSerializer):
    """Dados públicos do usuário autenticado."""

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'is_staff')
        read_only_fields = fields
