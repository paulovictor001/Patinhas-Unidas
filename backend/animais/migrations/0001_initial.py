import common.storage
import common.validators
from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('usuarios', '0002_endereco'),
    ]

    operations = [
        migrations.CreateModel(
            name='Animal',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('nome', models.CharField(max_length=150)),
                ('tipo', models.CharField(choices=[('CACHORRO', 'Cachorro'), ('GATO', 'Gato')], default='CACHORRO', max_length=12)),
                ('sexo', models.CharField(choices=[('MACHO', 'Macho'), ('FEMEA', 'Fêmea')], max_length=8)),
                ('idade_anos', models.PositiveSmallIntegerField(blank=True, null=True)),
                ('idade_meses', models.PositiveSmallIntegerField(blank=True, null=True)),
                ('personalidade', models.TextField()),
                ('condicoes_fisicas', models.TextField()),
                ('doencas', models.TextField(blank=True)),
                ('vermifugado', models.BooleanField(default=False)),
                ('castrado', models.BooleanField(default=False)),
                ('quantidade_disponivel', models.PositiveSmallIntegerField(default=1)),
                ('descricao', models.TextField()),
                ('status_cadastro', models.CharField(choices=[('AGUARDANDO_APROVACAO', 'Aguardando aprovação'), ('APROVADO', 'Aprovado')], default='AGUARDANDO_APROVACAO', max_length=24)),
                ('criado_em', models.DateTimeField(auto_now_add=True)),
                ('atualizado_em', models.DateTimeField(auto_now=True)),
                ('endereco', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name='animais', to='usuarios.endereco')),
                ('responsavel', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='animais', to=settings.AUTH_USER_MODEL)),
            ],
            options={'ordering': ['-criado_em', '-id']},
        ),
        migrations.CreateModel(
            name='FotoAnimal',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('arquivo', models.FileField(upload_to=common.storage.animal_photo_upload_to, validators=[common.validators.validate_image_file])),
                ('criada_em', models.DateTimeField(auto_now_add=True)),
                ('animal', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='fotos', to='animais.animal')),
            ],
            options={'ordering': ['id']},
        ),
    ]
