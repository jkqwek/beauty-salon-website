from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [("catalog", "0007_merge_0006_service_tags_0006_servicesuggestion")]

    operations = [
        migrations.CreateModel(
            name="PortfolioWork",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(max_length=150, verbose_name="Название работы")),
                ("image", models.ImageField(upload_to="portfolio/", verbose_name="Фотография")),
                ("is_active", models.BooleanField(default=True, verbose_name="Показывать на сайте")),
                ("sort_order", models.PositiveIntegerField(default=0, verbose_name="Порядок")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Добавлено")),
                ("employee", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="portfolio_works", to="catalog.employee", verbose_name="Мастер")),
            ],
            options={"verbose_name": "Работа мастера", "verbose_name_plural": "Работы мастеров", "ordering": ["sort_order", "-created_at"]},
        ),
        migrations.CreateModel(
            name="ServiceCategoryVisual",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("category", models.CharField(max_length=80, unique=True, verbose_name="Название категории (как в услугах)")),
                ("image", models.ImageField(upload_to="service-categories/", verbose_name="Фотография категории")),
            ],
            options={"verbose_name": "Фотография категории услуг", "verbose_name_plural": "Фотографии категорий услуг", "ordering": ["category"]},
        ),
        migrations.CreateModel(
            name="SiteVisualSettings",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("banner_image", models.ImageField(blank=True, null=True, upload_to="site/", verbose_name="Баннер страницы услуг")),
            ],
            options={"verbose_name": "Изображения сайта", "verbose_name_plural": "Изображения сайта"},
        ),
    ]
