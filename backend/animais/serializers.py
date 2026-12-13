from rest_framework import serializers

from common.storage import presigned_url
from common.validators import validate_image_file
from usuarios.models import Endereco

from .models import Animal, FotoAnimal


class AnimalSerializer(serializers.ModelSerializer):
    endereco_id = serializers.PrimaryKeyRelatedField(source='endereco', queryset=Endereco.objects.none())
    localizacao = serializers.SerializerMethodField()

    class Meta:
        model = Animal
        fields = (
            'id', 'nome', 'tipo', 'sexo', 'idade_anos', 'idade_meses',
            'personalidade', 'condicoes_fisicas', 'doencas', 'vermifugado',
            'castrado', 'quantidade_disponivel', 'descricao', 'endereco_id',
            'localizacao', 'status_cadastro', 'status_publicacao',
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
        return Animal.objects.create(responsavel=request.user, **validated_data)


class AnimalPublicoSerializer(serializers.ModelSerializer):
    localizacao = serializers.SerializerMethodField()
    fotos = serializers.SerializerMethodField()

    class Meta:
        model = Animal
        fields = ('id', 'nome', 'tipo', 'sexo', 'idade_anos', 'idade_meses', 'descricao', 'localizacao', 'fotos')

    def get_localizacao(self, animal):
        return {
            'bairro': animal.endereco.bairro,
            'cidade': animal.endereco.cidade,
            'uf': animal.endereco.uf,
        }

    def get_fotos(self, animal):
        return [presigned_url(foto.arquivo_url.name) for foto in animal.fotos.all()]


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


class FotoAnimalSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()
    criada_em = serializers.DateTimeField(source='criado_em', read_only=True)

    class Meta:
        model = FotoAnimal
        fields = ('id', 'url', 'criada_em')
        read_only_fields = fields

    def get_url(self, foto):
        return presigned_url(foto.arquivo_url.name)


class FotoAnimalUploadSerializer(serializers.ModelSerializer):
    foto = serializers.FileField(source='arquivo_url', validators=[validate_image_file])
    ordem = serializers.IntegerField(min_value=0, max_value=65535, required=False, default=0)
    principal = serializers.BooleanField(required=False, default=False)

    class Meta:
        model = FotoAnimal
        fields = ('foto', 'ordem', 'principal')


class AnimalRetiradaSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    status_publicacao = serializers.ChoiceField(choices=Animal.StatusPublicacao.choices)
