from django.db import migrations, models
import django.db.models.deletion


def copy_legacy_addresses(apps, schema_editor):
    User = apps.get_model('usuarios', 'User')
    Endereco = apps.get_model('usuarios', 'Endereco')
    for user in User.objects.exclude(endereco='').iterator():
        Endereco.objects.create(
            usuario_id=user.pk,
            apelido='Endereço cadastrado',
            logradouro=user.endereco[:255],
        )


class Migration(migrations.Migration):
    dependencies = [('usuarios', '0001_initial')]

    operations = [
        migrations.CreateModel(
            name='Endereco',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('apelido', models.CharField(max_length=80)),
                ('cep', models.CharField(blank=True, max_length=9)),
                ('logradouro', models.CharField(max_length=255)),
                ('numero', models.CharField(blank=True, max_length=30)),
                ('bairro', models.CharField(blank=True, max_length=120)),
                ('cidade', models.CharField(blank=True, max_length=120)),
                ('uf', models.CharField(blank=True, max_length=2)),
                ('complemento', models.CharField(blank=True, max_length=120)),
                ('criado_em', models.DateTimeField(auto_now_add=True)),
                ('atualizado_em', models.DateTimeField(auto_now=True)),
                ('usuario', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='enderecos', to='usuarios.user')),
            ],
            options={'ordering': ['apelido', 'id'], 'verbose_name': 'endereço', 'verbose_name_plural': 'endereços'},
        ),
        migrations.RunPython(copy_legacy_addresses, migrations.RunPython.noop),
    ]
