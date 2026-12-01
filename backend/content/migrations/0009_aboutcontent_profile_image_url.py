from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("content", "0008_post_media_aspect_ratio"),
    ]

    operations = [
        migrations.AddField(
            model_name="aboutcontent",
            name="profile_image_url",
            field=models.URLField(
                blank=True,
                help_text="Paste a direct image URL to show on the portfolio. If blank, the uploaded image is used.",
            ),
        ),
    ]
