"""Serializers genéricos reutilizados pelas rotas da API."""

from rest_framework import serializers


class DetailSerializer(serializers.Serializer):
    detail = serializers.CharField()


class HealthSerializer(serializers.Serializer):
    status = serializers.CharField()
    api = serializers.CharField()
