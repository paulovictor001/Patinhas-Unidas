from rest_framework import serializers

from .models import ModeracaoAnimal


class ModerarAnimalSerializer(serializers.Serializer):
    justificativa = serializers.CharField(trim_whitespace=True, allow_blank=False)


class ModeracaoAnimalSerializer(serializers.ModelSerializer):
    administrador_id = serializers.IntegerField(source='administrador.pk', read_only=True)
    administrador_nome = serializers.CharField(source='administrador.nome', read_only=True)

    class Meta:
        model = ModeracaoAnimal
        fields = (
            'id', 'animal', 'acao', 'justificativa', 'administrador_id',
            'administrador_nome', 'realizado_em',
        )
        read_only_fields = fields
