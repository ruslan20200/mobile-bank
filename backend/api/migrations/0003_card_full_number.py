from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0002_profile'),
    ]

    operations = [
        migrations.AddField(
            model_name='card',
            name='full_number',
            field=models.CharField(blank=True, max_length=19),
        ),
    ]
