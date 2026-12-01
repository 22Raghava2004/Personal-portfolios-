from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("content", "0007_project_drive_image_url"),
    ]

    operations = [
        migrations.AddField(
            model_name="post",
            name="media_aspect_ratio",
            field=models.CharField(
                choices=[
                    ("16:9", "Landscape video (16:9)"),
                    ("9:16", "Portrait / Shorts video (9:16)"),
                ],
                default="16:9",
                help_text="Choose the shape that matches this post's cover image.",
                max_length=5,
            ),
        ),
    ]
