from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from common.storage import presigned_url
from common.validators import validate_image_file
from moderacao.serializers import ModeracaoAnimalSerializer
from usuarios.models import Endereco

from .models import AnaliseCadastroAnimal, Animal, FotoAnimal


class AnimalSerializer(serializers.ModelSerializer):
    endereco_id = serializers.PrimaryKeyRelatedField(source='endereco', queryset=Endereco.objects.none())
    localizacao = serializers.SerializerMethodField()
    foto_url = serializers.SerializerMethodField()

    class Meta:
        model = Animal
        fields = (
            'id', 'nome', 'tipo', 'sexo', 'idade_anos', 'idade_meses',
            'personalidade', 'condicoes_fisicas', 'doencas', 'vermifugado',
            'castrado', 'quantidade_disponivel', 'descricao', 'endereco_id',
            'localizacao', 'foto_url', 'status_cadastro', 'status_publicacao',
        )
        read_only_fields = ('id', 'localizacao', 'status_cadastro', 'status_publicacao')

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            self.fields['endereco_id'].queryset = Endereco.objects.filter(usuario=request.user)

    def get_localizacao(self, animal):
        return {
            'bairro': animal.endereco.bairro,
            'cidade': animal.endereco.cidade,
            'uf': animal.endereco.uf,
        }

    def get_foto_url(self, animal):
        fotos = list(animal.fotos.all())
        foto = next((item for item in fotos if item.principal), None)
        if foto is None and fotos:
            foto = fotos[0]
        return presigned_url(foto.arquivo_url.name) if foto else None

    def validate_endereco_id(self, endereco):
        if not all((endereco.cep, endereco.logradouro, endereco.numero, endereco.bairro, endereco.cidade, endereco.uf)):
            raise serializers.ValidationError('Complete todos os campos do endereço antes de associá-lo ao animal.')
        return endereco

    def validate_idade_meses(self, value):
        if value is not None and value > 11:
            raise serializers.ValidationError('Informe de 0 a 11 meses adicionais.')
        return value

    def validate_quantidade_disponivel(self, value):
        if value < 1:
            raise serializers.ValidationError('A quantidade deve ser pelo menos 1.')
        return value

    def create(self, validated_data):
        request = self.context['request']
        if request.user.perfil == 'ADMINISTRADOR':
            validated_data['status_cadastro'] = Animal.Status.APROVADO
            validated_data['status_publicacao'] = Animal.StatusPublicacao.PUBLICADO
        return Animal.objects.create(responsavel=request.user, **validated_data)

    def update(self, instance, validated_data):
        if instance.status_cadastro == Animal.Status.REJEITADO:
            instance.status_cadastro = Animal.Status.AGUARDANDO_APROVACAO
        return super().update(instance, validated_data)


class FotoAnimalSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()
    criada_em = serializers.DateTimeField(source='criado_em', read_only=True)

    class Meta:
        model = FotoAnimal
        fields = ('id', 'url', 'ordem', 'principal', 'criada_em')
        read_only_fields = fields

    def get_url(self, foto):
        return presigned_url(foto.arquivo_url.name)


class AnaliseCadastroAnimalResumoSerializer(serializers.ModelSerializer):
    analisado_em = serializers.DateTimeField(read_only=True)

    class Meta:
        model = AnaliseCadastroAnimal
        fields = ('decisao', 'justificativa', 'analisado_em')
        read_only_fields = fields


class AnimalDetalheResponsavelSerializer(AnimalSerializer):
    analise = serializers.SerializerMethodField()
    fotos = serializers.SerializerMethodField()
    criado_em = serializers.DateTimeField(read_only=True)
    atualizado_em = serializers.DateTimeField(read_only=True)

    class Meta(AnimalSerializer.Meta):
        fields = AnimalSerializer.Meta.fields + ('criado_em', 'atualizado_em', 'analise', 'fotos')
        read_only_fields = AnimalSerializer.Meta.read_only_fields + ('criado_em', 'atualizado_em', 'analise', 'fotos')

    @extend_schema_field(AnaliseCadastroAnimalResumoSerializer(allow_null=True))
    def get_analise(self, animal):
        analise = next(iter(animal.analises_cadastro.all()), None)
        return AnaliseCadastroAnimalResumoSerializer(analise).data if analise else None

    @extend_schema_field(FotoAnimalSerializer(many=True))
    def get_fotos(self, animal):
        return FotoAnimalSerializer(animal.fotos.all(), many=True).data


class DecisaoCadastroAnimalSerializer(serializers.Serializer):
    justificativa = serializers.CharField(required=False, allow_blank=True, default='')


class AnaliseCadastroAnimalSerializer(serializers.ModelSerializer):
    administrador_id = serializers.IntegerField(source='administrador.pk', read_only=True)
    administrador_nome = serializers.CharField(source='administrador.nome', read_only=True)
    analisado_em = serializers.DateTimeField(read_only=True)

    class Meta:
        model = AnaliseCadastroAnimal
        fields = ('id', 'decisao', 'justificativa', 'administrador_id', 'administrador_nome', 'analisado_em')
        read_only_fields = fields


class LocalizacaoPublicaSerializer(serializers.Serializer):
    bairro = serializers.CharField()
    cidade = serializers.CharField()
    uf = serializers.CharField()


class AnimalPublicoSerializer(serializers.ModelSerializer):
    localizacao = serializers.SerializerMethodField()
    fotos = serializers.SerializerMethodField()

    class Meta:
        model = Animal
        fields = ('id', 'nome', 'tipo', 'sexo', 'idade_anos', 'idade_meses', 'descricao', 'localizacao', 'fotos')

    @extend_schema_field(LocalizacaoPublicaSerializer)
    def get_localizacao(self, animal):
        return {
            'bairro': animal.endereco.bairro,
            'cidade': animal.endereco.cidade,
            'uf': animal.endereco.uf,
        }

    @extend_schema_field(serializers.ListField(child=serializers.URLField()))
    def get_fotos(self, animal):
        return [presigned_url(foto.arquivo_url.name) for foto in animal.fotos.all()]


class AnimalPublicoDetalheSerializer(AnimalPublicoSerializer):
    class Meta(AnimalPublicoSerializer.Meta):
        fields = AnimalPublicoSerializer.Meta.fields + (
            'personalidade', 'condicoes_fisicas', 'doencas', 'vermifugado',
            'castrado', 'quantidade_disponivel',
        )


class AnimalPublicoQuerySerializer(serializers.Serializer):
    page = serializers.IntegerField(required=False, min_value=1)
    page_size = serializers.IntegerField(required=False, min_value=1, max_value=100)
    tipo = serializers.ChoiceField(choices=Animal.Tipo.choices, required=False)
    sexo = serializers.ChoiceField(choices=Animal.Sexo.choices, required=False)
    idade_unidade = serializers.ChoiceField(
        choices=(('anos', 'Anos'), ('meses', 'Meses')),
        required=False,
    )
    busca = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=150,
        trim_whitespace=True,
    )


class AnimalPublicoPaginaSerializer(serializers.Serializer):
    count = serializers.IntegerField()
    next = serializers.URLField(allow_null=True)
    previous = serializers.URLField(allow_null=True)
    results = AnimalPublicoSerializer(many=True)


class AnimalAdminSerializer(serializers.ModelSerializer):
    localizacao = serializers.SerializerMethodField()

    class Meta:
        model = Animal
        fields = (
            'id', 'nome', 'tipo', 'sexo', 'idade_anos', 'idade_meses',
            'personalidade', 'condicoes_fisicas', 'doencas', 'vermifugado',
            'castrado', 'quantidade_disponivel', 'descricao', 'localizacao',
            'status_cadastro', 'status_publicacao', 'criado_em', 'atualizado_em',
        )
        read_only_fields = fields

    def get_localizacao(self, animal):
        return {
            'bairro': animal.endereco.bairro,
            'cidade': animal.endereco.cidade,
            'uf': animal.endereco.uf,
        }


class AnimalAdminListaSerializer(AnimalAdminSerializer):
    responsavel_id = serializers.IntegerField(read_only=True)
    responsavel_nome = serializers.CharField(source='responsavel.nome', read_only=True)
    responsavel_perfil = serializers.CharField(source='responsavel.perfil', read_only=True)
    foto_url = serializers.SerializerMethodField()
    analise = serializers.SerializerMethodField()

    class Meta(AnimalAdminSerializer.Meta):
        fields = AnimalAdminSerializer.Meta.fields + (
            'responsavel_id', 'responsavel_nome', 'responsavel_perfil', 'foto_url', 'analise',
        )

    def get_foto_url(self, animal):
        fotos = list(animal.fotos.all())
        foto = next((item for item in fotos if item.principal), None)
        if foto is None and fotos:
            foto = fotos[0]
        return presigned_url(foto.arquivo_url.name) if foto else None

    @extend_schema_field(AnaliseCadastroAnimalResumoSerializer(allow_null=True))
    def get_analise(self, animal):
        analise = next(iter(animal.analises_cadastro.all()), None)
        return AnaliseCadastroAnimalResumoSerializer(analise).data if analise else None


class AnimalAdminDetalheSerializer(AnimalAdminListaSerializer):
    moderacoes = serializers.SerializerMethodField()

    class Meta(AnimalAdminListaSerializer.Meta):
        fields = AnimalAdminListaSerializer.Meta.fields + ('moderacoes',)

    @extend_schema_field(ModeracaoAnimalSerializer(many=True))
    def get_moderacoes(self, animal):
        return ModeracaoAnimalSerializer(animal.moderacoes.all(), many=True).data


class FotoAnimalUploadSerializer(serializers.ModelSerializer):
    foto = serializers.FileField(source='arquivo_url', validators=[validate_image_file])
    ordem = serializers.IntegerField(min_value=0, max_value=65535, required=False)
    principal = serializers.BooleanField(required=False, default=False)

    class Meta:
        model = FotoAnimal
        fields = ('foto', 'ordem', 'principal')


class FotoAnimalAtualizacaoSerializer(serializers.Serializer):
    principal = serializers.BooleanField(required=True)


class FotoAnimalOrdemSerializer(serializers.Serializer):
    fotos = serializers.ListField(
        child=serializers.IntegerField(min_value=1),
        allow_empty=False,
    )

    def validate_fotos(self, value):
        if len(set(value)) != len(value):
            raise serializers.ValidationError('Cada foto deve aparecer uma única vez na ordem.')
        return value


class AnimalRetiradaSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    status_publicacao = serializers.ChoiceField(choices=Animal.StatusPublicacao.choices)
