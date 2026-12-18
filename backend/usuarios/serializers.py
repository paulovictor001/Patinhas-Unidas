from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed

from .models import Endereco

User = get_user_model()


class LoginSerializer(serializers.Serializer):
    """Autentica por e-mail e senha."""

    email = serializers.EmailField()
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
        style={'input_type': 'password'},
    )

    def validate(self, attrs):
        email = attrs['email'].strip().lower()
        password = attrs.get('password', '')
        request = self.context.get('request')
        user = authenticate(request=request, email=email, password=password)
        if user is None:
            raise AuthenticationFailed('Credenciais inválidas.')

        attrs['user'] = user
        return attrs


class RegisterSerializer(serializers.Serializer):
    """Cria somente contas de contribuinte e valida a senha do Django."""

    nome = serializers.CharField(max_length=150, trim_whitespace=True)
    email = serializers.EmailField()
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
        style={'input_type': 'password'},
    )

    def to_internal_value(self, data):
        if isinstance(data, dict) and {'perfil', 'is_staff', 'is_superuser'} & data.keys():
            raise serializers.ValidationError(
                {'detail': 'O cadastro público cria apenas contas de contribuinte.'}
            )
        return super().to_internal_value(data)

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError('Este e-mail já está cadastrado.')
        return email

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data['email'],
            nome=validated_data['nome'],
            password=validated_data['password'],
        )


class MeSerializer(serializers.ModelSerializer):
    """Dados públicos do usuário autenticado."""

    tem_endereco = serializers.SerializerMethodField()

    def get_tem_endereco(self, user) -> bool:
        return user.enderecos.exists()

    class Meta:
        model = User
        fields = ('id', 'nome', 'email', 'perfil', 'is_staff', 'telefone', 'tem_endereco')
        read_only_fields = fields


class AuthSessionSerializer(MeSerializer):
    """Resposta de login/cadastro: dados do usuário e tokens JWT.

    Os tokens ficam no corpo para o fluxo Bearer (origens separadas) e
    também são gravados em cookies ``HttpOnly`` para o fluxo compatível.
    """

    access = serializers.SerializerMethodField()
    refresh = serializers.SerializerMethodField()

    class Meta(MeSerializer.Meta):
        fields = MeSerializer.Meta.fields + ('access', 'refresh')

    def get_access(self, user) -> str:
        return self.context['access']

    def get_refresh(self, user) -> str:
        return self.context['refresh']


class RefreshTokenRequestSerializer(serializers.Serializer):
    """Refresh token opcional no corpo; sem ele, a API usa o cookie HttpOnly."""

    refresh = serializers.CharField(
        required=False,
        allow_blank=True,
        write_only=True,
        help_text=(
            'Refresh token retornado no login. Quando omitido, a API lê o '
            'cookie HttpOnly e exige CSRF em métodos de escrita.'
        ),
    )


class RefreshTokenResponseSerializer(serializers.Serializer):
    """Resposta de renovação: tokens no corpo (Bearer) ou detalhe (cookie)."""

    detail = serializers.CharField(required=False)
    access = serializers.CharField(required=False)
    refresh = serializers.CharField(required=False)


class UserProfileSerializer(serializers.ModelSerializer):
    """Permite editar somente os dados de contato do próprio usuário."""

    tem_endereco = serializers.SerializerMethodField()

    def get_tem_endereco(self, user) -> bool:
        return user.enderecos.exists()

    class Meta:
        model = User
        fields = ('id', 'nome', 'email', 'perfil', 'is_staff', 'telefone', 'tem_endereco')
        read_only_fields = ('id', 'email', 'perfil', 'is_staff')

    def validate_nome(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError('Informe seu nome.')
        return value


class ContributorListSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'nome', 'email', 'telefone', 'date_joined')


class ContributorDetailSerializer(ContributorListSerializer):
    """Dados do contribuinte e um resumo dos animais que ele cadastrou."""

    quantidade_animais = serializers.SerializerMethodField()
    quantidade_animais_pendentes = serializers.SerializerMethodField()

    class Meta(ContributorListSerializer.Meta):
        fields = ContributorListSerializer.Meta.fields + (
            'quantidade_animais',
            'quantidade_animais_pendentes',
        )

    def _animais_nao_removidos(self, contributor):
        from animais.models import Animal

        return contributor.animais.exclude(
            status_publicacao=Animal.StatusPublicacao.REMOVIDO,
        )

    @extend_schema_field(serializers.IntegerField)
    def get_quantidade_animais(self, contributor):
        return self._animais_nao_removidos(contributor).count()

    @extend_schema_field(serializers.IntegerField)
    def get_quantidade_animais_pendentes(self, contributor):
        from animais.models import Animal

        return self._animais_nao_removidos(contributor).filter(
            status_cadastro=Animal.Status.AGUARDANDO_APROVACAO,
        ).count()


class EnderecoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Endereco
        fields = ('id', 'apelido', 'cep', 'logradouro', 'numero', 'bairro', 'cidade', 'uf', 'complemento')

    def validate_cep(self, value):
        digits = ''.join(character for character in value if character.isdigit())
        if len(digits) != 8:
            raise serializers.ValidationError('Informe um CEP válido com 8 dígitos.')
        return f'{digits[:5]}-{digits[5:]}'

    def validate_uf(self, value):
        value = value.strip().upper()
        if len(value) != 2:
            raise serializers.ValidationError('Informe a sigla da UF com 2 letras.')
        return value

    def validate(self, attrs):
        for field, message in (
            ('apelido', 'Informe um apelido para identificar este endereço.'),
            ('cep', 'Informe o CEP.'),
            ('logradouro', 'Informe o logradouro.'),
            ('numero', 'Informe o número ou S/N.'),
            ('bairro', 'Informe o bairro.'),
            ('cidade', 'Informe a cidade.'),
            ('uf', 'Informe a UF.'),
        ):
            value = attrs.get(field, getattr(self.instance, field, '') if self.instance else '')
            if not value or not value.strip():
                raise serializers.ValidationError({field: message})
        return attrs

    def create(self, validated_data):
        return Endereco.objects.create(usuario=self.context['request'].user, **validated_data)
