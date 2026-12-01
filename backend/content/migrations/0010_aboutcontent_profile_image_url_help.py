from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("content", "0009_aboutcontent_profile_image_url"),
    ]

    operations = [
        migrations.AlterField(
            model_name="aboutcontent",
            name="profile_image_url",
            field=models.URLField(
                blank=True,
                help_text="Paste a direct image URL or Google Drive share link. Drive images must be shared as Anyone with the link. If blank, the uploaded image is used.",
            ),
        ),
    ]
