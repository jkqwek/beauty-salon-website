from decimal import ROUND_HALF_UP, Decimal

from django.db import models
from django.db.models import Q
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator, MaxValueValidator

User = get_user_model()


class ServiceManager(models.Manager):
    """Менеджер по умолчанию — без удалённых услуг: их не видят сайт, бот, запись и списки услуг мастеров.
    Записи и отчёты по-прежнему видят услугу: связанные объекты Django берёт через базовый менеджер."""

    def get_queryset(self):
        return super().get_queryset().filter(deleted_at__isnull=True)


# Теги услуг — фиксированный список: сотрудник только отмечает подходящие.
# Новый тег: строка здесь, такая же во frontend/src/api/api.ts (SERVICE_TAGS) и перевод в frontend/src/lib/en.ts
SERVICE_TAGS = {
    "hit": "Хит",
    "new": "Новинка",
    "express": "Экспресс",
    "relax": "Расслабление",
    "care": "Уход",
    "men": "Для мужчин",
    "women": "Для женщин",
}


def validate_tags(value):
    if not isinstance(value, list) or any(tag not in SERVICE_TAGS for tag in value):
        raise ValidationError(f"Теги выбираются из списка: {', '.join(SERVICE_TAGS)}.")


class Service(models.Model):
    name = models.CharField("Название", max_length=100)
    description = models.TextField("Описание", blank=True)
    price = models.DecimalField("Цена", max_digits=8, decimal_places=2)
    duration_minutes = models.PositiveIntegerField("Длительность (мин)")
    category = models.CharField("Категория", max_length=50, blank=True)
    image = models.ImageField("Изображение", upload_to="services/", blank=True, null=True)  # <-- новое поле
    tags = models.JSONField("Теги", default=list, blank=True, validators=[validate_tags])  # ключи из SERVICE_TAGS
    is_active = models.BooleanField("Активен", default=True)
    created_at = models.DateTimeField("Дата создания", auto_now_add=True)
    deleted_at = models.DateTimeField("Удалена", null=True, blank=True)

    objects = ServiceManager()
    all_objects = models.Manager()

    class Meta:
        verbose_name = "Услуга"
        verbose_name_plural = "Услуги"

    def __str__(self):
        return self.name


class Employee(models.Model):
    user = models.OneToOneField(
        User, on_delete=models.CASCADE,
        related_name="employee_profile",
        null=True, blank=True,
    )
    full_name = models.CharField("ФИО", max_length=100)
    specialization = models.CharField("Специализация", max_length=100)
    phone = models.CharField("Телефон", max_length=20, blank=True)
    photo = models.ImageField("Фото", upload_to="employees/", blank=True, null=True)
    services = models.ManyToManyField(Service, related_name="employees", blank=True)
    is_active = models.BooleanField("Работает", default=True)
    rating = models.DecimalField("Рейтинг", max_digits=2, decimal_places=1,
                                 null=True, blank=True,
                                 validators=[MinValueValidator(0), MaxValueValidator(5)])
    commission_percent = models.DecimalField("Процент мастера, %", max_digits=5, decimal_places=2,
                                             default=30,
                                             validators=[MinValueValidator(0), MaxValueValidator(100)])

    class Meta:
        verbose_name = "Сотрудник"
        verbose_name_plural = "Сотрудники"

    def __str__(self):
        return self.full_name


class Promotion(models.Model):
    """Акция: скидка в процентах на выбранные услуги (или на все) для визитов в заданный период."""
    name = models.CharField("Название", max_length=100)
    description = models.TextField("Описание", blank=True)
    discount_percent = models.PositiveSmallIntegerField(
        "Скидка, %", validators=[MinValueValidator(1), MaxValueValidator(90)]
    )
    services = models.ManyToManyField(Service, related_name="promotions", blank=True,
                                      help_text="Пусто — скидка на все услуги")
    date_from = models.DateField("С")
    date_to = models.DateField("По")
    is_active = models.BooleanField("Активна", default=True)

    class Meta:
        verbose_name = "Акция"
        verbose_name_plural = "Акции"
        ordering = ["date_from"]

    def __str__(self):
        return f"{self.name} −{self.discount_percent}%"


def price_on(service, day):
    """Цена услуги на дату визита: одна, самая выгодная действующая акция, без суммирования.
    Возвращает (цена, акция или None)."""
    promo = (
        Promotion.objects.filter(is_active=True, date_from__lte=day, date_to__gte=day)
        .filter(Q(services=service) | Q(services__isnull=True))
        .order_by("-discount_percent")
        .first()
    )
    if promo is None:
        return service.price, None
    price = (service.price * (100 - promo.discount_percent) / 100).quantize(Decimal("1"), ROUND_HALF_UP)
    price = price.quantize(Decimal("0.01"))
    return price, promo

class ServiceSuggestion(models.Model):
    title = models.CharField("Название услуги", max_length=100)
    description = models.TextField("Описание", blank=True)
    name = models.CharField("Имя", blank=True, max_length=100)
    contact = models.CharField("Контакт(телефон или email)", max_length=100)
    created_at = models.DateTimeField("Получено", auto_now_add=True)
    is_processed = models.BooleanField("Обработано", default=False)

    class Meta:
        verbose_name = "Предложение услуги"
        verbose_name_plural = "Предложения услуг"
        ordering = ["is_processed", "-created_at"]

    def __str__(self):
        return f"{self.title} ({self.contact})"

class PortfolioWork(models.Model):
    """Фотография выполненной работы мастера для публичного портфолио."""
    title = models.CharField("Название работы", max_length=150)
    employee = models.ForeignKey(Employee, on_delete=models.SET_NULL, null=True, blank=True, related_name="portfolio_works", verbose_name="Мастер")
    image = models.ImageField("Фотография", upload_to="portfolio/")
    is_active = models.BooleanField("Показывать на сайте", default=True)
    sort_order = models.PositiveIntegerField("Порядок", default=0)
    created_at = models.DateTimeField("Добавлено", auto_now_add=True)

    class Meta:
        verbose_name = "Работа мастера"
        verbose_name_plural = "Работы мастеров"
        ordering = ["sort_order", "-created_at"]

    def __str__(self):
        return self.title


class ServiceCategoryVisual(models.Model):
    """Изображение категории услуг. Значение category должно совпадать с категорией услуги."""
    category = models.CharField("Название категории (как в услугах)", max_length=80, unique=True)
    image = models.ImageField("Фотография категории", upload_to="service-categories/")

    class Meta:
        verbose_name = "Фотография категории услуг"
        verbose_name_plural = "Фотографии категорий услуг"
        ordering = ["category"]

    def __str__(self):
        return self.category


class SiteVisualSettings(models.Model):
    """Изображение баннера страницы услуг (одна запись)."""
    banner_image = models.ImageField("Баннер страницы услуг", upload_to="site/", blank=True, null=True)

    class Meta:
        verbose_name = "Изображения сайта"
        verbose_name_plural = "Изображения сайта"

    def __str__(self):
        return "Изображения сайта"
