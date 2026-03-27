from django.db import migrations, models
import uuid


def generate_invite_codes(apps, schema_editor):
    Trip = apps.get_model('trips', 'Trip')
    for trip in Trip.objects.all():
        trip.invite_code = uuid.uuid4().hex[:8].upper()
        trip.save()


class Migration(migrations.Migration):

    dependencies = [
        ('trips', '0004_accommodation'),
    ]

    operations = [
        migrations.AddField(
            model_name='trip',
            name='invite_code',
            field=models.CharField(blank=True, default='', max_length=8),
        ),
        migrations.RunPython(generate_invite_codes),
        migrations.AlterField(
            model_name='trip',
            name='invite_code',
            field=models.CharField(blank=True, max_length=8, unique=True),
        ),
    ]