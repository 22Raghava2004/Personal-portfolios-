from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        ("content", "0010_aboutcontent_profile_image_url_help"),
    ]

    operations = [
        migrations.CreateModel(
            name="ProjectGalleryImage",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("sort_order", models.PositiveIntegerField(default=0)),
                ("image", models.ImageField(blank=True, upload_to="projects/gallery/")),
                ("drive_image_url", models.URLField(blank=True, help_text="Google Drive share link. Set General access to Anyone with the link (Viewer).")),
                ("project", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="gallery_images", to="content.project")),
            ],
            options={
                "ordering": ("sort_order", "id"),
            },
        ),
    ]
