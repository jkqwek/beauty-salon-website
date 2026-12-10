import os
import django

from datetime import timedelta, time
from decimal import Decimal

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from django.db import transaction
from django.utils import timezone

from catalog.models import Service, Employee, Promotion
from finance.models import StockItem, Expense
from bookings.models import Schedule, Booking, Review

# НАСТРОЙКИ

TODAY = timezone.localdate()

DEMO_PHONE_PREFIX = "+700000099"

# УСЛУГИ

SERVICES_DATA = [
    # ВОЛОСЫ
    {
        "name": "Женская стрижка",
        "description": "Индивидуальный подбор формы, стрижка и укладка.",
        "price": Decimal("3500.00"),
        "duration_minutes": 60,
        "category": "Волосы",
        "tags": ["hit", "women"],
    },
    {
        "name": "Мужская стрижка",
        "description": "Аккуратная стрижка с учётом формы лица и структуры волос.",
        "price": Decimal("2500.00"),
        "duration_minutes": 45,
        "category": "Волосы",
        "tags": ["men"],
    },
    {
        "name": "Окрашивание в блонд",
        "description": "Сложное окрашивание, создание чистого оттенка и тонирование.",
        "price": Decimal("12000.00"),
        "duration_minutes": 180,
        "category": "Волосы",
        "tags": ["new", "women"],
    },
    {
        "name": "Укладка",
        "description": "Создание стойкой укладки для повседневного образа или события.",
        "price": Decimal("3000.00"),
        "duration_minutes": 60,
        "category": "Волосы",
        "tags": ["express"],
    },

    # НОГТИ
    {
        "name": "Маникюр с покрытием",
        "description": "Аппаратный маникюр, уход за кутикулой и покрытие гель-лаком.",
        "price": Decimal("3000.00"),
        "duration_minutes": 90,
        "category": "Ногти",
        "tags": ["hit", "care"],
    },
    {
        "name": "Педикюр",
        "description": "Комплексный уход за стопами и ногтями с покрытием.",
        "price": Decimal("4500.00"),
        "duration_minutes": 120,
        "category": "Ногти",
        "tags": ["care", "relax"],
    },

    # КОЖА И УХОД
    {
        "name": "Уход за лицом",
        "description": "Очищение, интенсивное увлажнение и восстановление кожи.",
        "price": Decimal("5500.00"),
        "duration_minutes": 60,
        "category": "Кожа и уход",
        "tags": ["care", "relax"],
    },
    {
        "name": "Массаж лица",
        "description": "Расслабляющая процедура для снятия напряжения и ухода за кожей.",
        "price": Decimal("3500.00"),
        "duration_minutes": 45,
        "category": "Кожа и уход",
        "tags": ["relax"],
    },

    # МАССАЖ
    {
        "name": "Расслабляющий массаж",
        "description": "Общий массаж тела для отдыха и восстановления.",
        "price": Decimal("5000.00"),
        "duration_minutes": 60,
        "category": "Массаж",
        "tags": ["relax", "hit"],
    },
    {
        "name": "SPA-массаж",
        "description": "Продолжительная SPA-процедура с расслабляющими техниками.",
        "price": Decimal("7500.00"),
        "duration_minutes": 90,
        "category": "Массаж",
        "tags": ["new", "relax"],
    },
]

# МАСТЕРА

EMPLOYEES_DATA = [
    {
        "full_name": "Елена Ростова",
        "specialization": "Парикмахер-стилист, колорист",
        "phone": "+79991112233",
        "rating": Decimal("4.9"),
        "services": [
            "Женская стрижка",
            "Окрашивание в блонд",
            "Укладка",
        ],
    },
    {
        "full_name": "София Лин",
        "specialization": "Косметолог-эстетист",
        "phone": "+79992223344",
        "rating": Decimal("5.0"),
        "services": [
            "Уход за лицом",
            "Массаж лица",
        ],
    },
    {
        "full_name": "Злата Кравцова",
        "specialization": "Мастер ногтевого сервиса",
        "phone": "+79993334455",
        "rating": Decimal("4.9"),
        "services": [
            "Маникюр с покрытием",
            "Педикюр",
        ],
    },
    {
        "full_name": "Богдан Тарасов",
        "specialization": "Мастер массажа",
        "phone": "+79994445566",
        "rating": Decimal("4.8"),
        "services": [
            "Расслабляющий массаж",
            "SPA-массаж",
        ],
    },
    {
        "full_name": "Анна Смирнова",
        "specialization": "Парикмахер-стилист",
        "phone": "+79995556677",
        "rating": Decimal("4.9"),
        "services": [
            "Женская стрижка",
            "Мужская стрижка",
            "Укладка",
        ],
    },
]

# АКЦИИ

PROMOTIONS_DATA = [
    {
        "name": "Первое знакомство с Allure",
        "description": "Скидка 20% на первое посещение салона.",
        "discount_percent": 20,
        "date_from": TODAY - timedelta(days=10),
        "date_to": TODAY + timedelta(days=30),
    },
    {
        "name": "Время для себя",
        "description": "Специальное предложение на расслабляющие процедуры.",
        "discount_percent": 15,
        "date_from": TODAY - timedelta(days=5),
        "date_to": TODAY + timedelta(days=20),
    },
    {
        "name": "Красота в деталях",
        "description": "Скидка на услуги ногтевого сервиса.",
        "discount_percent": 10,
        "date_from": TODAY,
        "date_to": TODAY + timedelta(days=14),
    },
]

# СКЛАД

STOCK_DATA = [
    {
        "name": "Шампунь профессиональный",
        "category": "cosmetics",
        "quantity": 15,
        "min_quantity": 5,
        "unit": "шт",
    },
    {
        "name": "Маска для волос",
        "category": "cosmetics",
        "quantity": 12,
        "min_quantity": 5,
        "unit": "шт",
    },
    {
        "name": "Краска для волос",
        "category": "cosmetics",
        "quantity": 3,
        "min_quantity": 10,
        "unit": "туб",
    },
    {
        "name": "Окислитель",
        "category": "cosmetics",
        "quantity": 8,
        "min_quantity": 5,
        "unit": "шт",
    },
    {
        "name": "Гель-лак",
        "category": "cosmetics",
        "quantity": 20,
        "min_quantity": 8,
        "unit": "шт",
    },
    {
        "name": "Масло для кутикулы",
        "category": "cosmetics",
        "quantity": 4,
        "min_quantity": 6,
        "unit": "шт",
    },
    {
        "name": "Одноразовые перчатки",
        "category": "consumables",
        "quantity": 25,
        "min_quantity": 10,
        "unit": "уп",
    },
    {
        "name": "Пилки для ногтей",
        "category": "consumables",
        "quantity": 40,
        "min_quantity": 15,
        "unit": "шт",
    },
    {
        "name": "Одноразовые полотенца",
        "category": "consumables",
        "quantity": 5,
        "min_quantity": 10,
        "unit": "уп",
    },
    {
        "name": "Маски защитные",
        "category": "consumables",
        "quantity": 50,
        "min_quantity": 15,
        "unit": "шт",
    },
]


# РАСХОДЫ

EXPENSES_DATA = [
    ("Аренда помещения", Decimal("120000.00"), "Ежемесячная аренда салона", 25),
    ("Коммунальные услуги", Decimal("18000.00"), "Оплата коммунальных услуг", 20),
    ("Закупка косметики", Decimal("35000.00"), "Пополнение профессиональной косметики", 15),
    ("Расходные материалы", Decimal("12000.00"), "Закупка расходных материалов", 12),
    ("Реклама", Decimal("20000.00"), "Продвижение салона в социальных сетях", 8),
    ("Обслуживание оборудования", Decimal("7500.00"), "Техническое обслуживание оборудования", 5),
]

# ДЕМО-КЛИЕНТЫ

CLIENTS = [
    ("Мария Иванова", "+70000009901"),
    ("Анастасия Петрова", "+70000009902"),
    ("Екатерина Смирнова", "+70000009903"),
    ("Дарья Кузнецова", "+70000009904"),
    ("Полина Соколова", "+70000009905"),
    ("Виктория Морозова", "+70000009906"),
    ("Алиса Волкова", "+70000009907"),
    ("Ксения Павлова", "+70000009908"),
    ("Александра Фёдорова", "+70000009909"),
    ("Ольга Николаева", "+70000009910"),
]

# ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ

def get_booking_end(start, duration_minutes):
    """Вычисляет время окончания записи."""
    start_minutes = start.hour * 60 + start.minute
    end_minutes = start_minutes + duration_minutes

    if end_minutes >= 24 * 60:
        raise ValueError("Время окончания записи выходит за пределы суток.")

    return time(end_minutes // 60, end_minutes % 60)


# СОЗДАНИЕ ДАННЫХ

@transaction.atomic
def seed_data():
    print("       ALLURE — DEMO DATA")

    # 1. УСЛУГИ

    services = {}

    for data in SERVICES_DATA:
        service, created = Service.objects.update_or_create(
            name=data["name"],
            defaults={
                "description": data["description"],
                "price": data["price"],
                "duration_minutes": data["duration_minutes"],
                "category": data["category"],
                "tags": data["tags"],
                "is_active": True,
            },
        )

        services[data["name"]] = service

        print(
            f"{'[+] ' if created else '[=] '}"
            f"Услуга: {service.name} ({service.category})"
        )

    # 2. МАСТЕРА

    employees = {}

    for data in EMPLOYEES_DATA:
        employee, created = Employee.objects.get_or_create(
            full_name=data["full_name"],
            defaults={
                "specialization": data["specialization"],
                "phone": data["phone"],
                "rating": data["rating"],
                "is_active": True,
            },
        )

        employee.services.add(
            *[services[name] for name in data["services"]]
        )

        employees[data["full_name"]] = employee

        print(
            f"{'[+] ' if created else '[=] '}"
            f"Мастер: {employee.full_name}"
        )

    # 3. ГРАФИКИ РАБОТЫ

    for employee in employees.values():
        for day in range(6):
            Schedule.objects.update_or_create(
                employee=employee,
                day_of_week=day,
                defaults={
                    "start_time": time(10, 0),
                    "end_time": time(20, 0),
                },
            )

        print(f"[+] График: {employee.full_name}")

    # 4. АКЦИИ

    for data in PROMOTIONS_DATA:
        promotion, created = Promotion.objects.get_or_create(
            name=data["name"],
            defaults={
                "description": data["description"],
                "discount_percent": data["discount_percent"],
                "date_from": data["date_from"],
                "date_to": data["date_to"],
                "is_active": True,
            },
        )

        if promotion.name == "Время для себя":
            promotion.services.add(
                services["Расслабляющий массаж"],
                services["SPA-массаж"],
            )

        elif promotion.name == "Красота в деталях":
            promotion.services.add(
                services["Маникюр с покрытием"],
                services["Педикюр"],
            )

        print(f"{'[+] ' if created else '[=] '}Акция: {promotion.name}")

    # 5. СКЛАД

    for data in STOCK_DATA:
        item, created = StockItem.objects.get_or_create(
            name=data["name"],
            defaults={
                "category": data["category"],
                "quantity": data["quantity"],
                "min_quantity": data["min_quantity"],
                "unit": data["unit"],
            },
        )

        print(f"{'[+] ' if created else '[=] '}Склад: {item.name}")

    # 6. РАСХОДЫ

    for category, amount, description, days_ago in EXPENSES_DATA:
        expense_date = TODAY - timedelta(days=days_ago)

        expense, created = Expense.objects.get_or_create(
            category=category,
            description=description,
            date=expense_date,
            defaults={"amount": amount},
        )

        print(f"{'[+] ' if created else '[=] '}Расход: {category}")

    # 7. УДАЛЯЕМ ПРЕДЫДУЩИЕ ДЕМО-ЗАПИСИ

    deleted_count, _ = Booking.objects.filter(
        client__isnull=True,
        guest_phone__startswith=DEMO_PHONE_PREFIX,
    ).delete()

    print(f"\nУдалено старых демо-записей: {deleted_count}")

    # 8. ЗАПИСИ КЛИЕНТОВ

    services_by_employee = {
        "Елена Ростова": [
            "Женская стрижка",
            "Окрашивание в блонд",
            "Укладка",
        ],
        "София Лин": [
            "Уход за лицом",
            "Массаж лица",
        ],
        "Злата Кравцова": [
            "Маникюр с покрытием",
            "Педикюр",
        ],
        "Богдан Тарасов": [
            "Расслабляющий массаж",
            "SPA-массаж",
        ],
        "Анна Смирнова": [
            "Женская стрижка",
            "Мужская стрижка",
            "Укладка",
        ],
    }

    created_bookings = []

    # Прошедшие записи.
    for index in range(24):
        employee_name = list(employees.keys())[index % len(employees)]
        employee = employees[employee_name]

        available_services = services_by_employee[employee_name]
        service_name = available_services[index % len(available_services)]
        service = services[service_name]

        client_name, _ = CLIENTS[index % len(CLIENTS)]

        days_ago = (index % 14) + 1
        booking_date = TODAY - timedelta(days=days_ago)

        start = time(10 + (index % 7), 0)
        end = get_booking_end(start, service.duration_minutes)

        booking = Booking.objects.create(
            client=None,
            guest_name=client_name,
            guest_phone=f"{DEMO_PHONE_PREFIX}{index + 1:02d}",
            employee=employee,
            service=service,
            date=booking_date,
            start_time=start,
            end_time=end,
            status="completed",
            price=service.price,
            rating=5 if index % 4 != 0 else 4,
        )

        created_bookings.append(booking)

    # Будущие подтверждённые записи.
    for index in range(8):
        employee_name = list(employees.keys())[index % len(employees)]
        employee = employees[employee_name]

        available_services = services_by_employee[employee_name]
        service = services[
            available_services[index % len(available_services)]
        ]

        client_name, _ = CLIENTS[(index + 3) % len(CLIENTS)]

        booking_date = TODAY + timedelta(days=(index % 7) + 1)
        start = time(10 + (index % 6), 0)
        end = get_booking_end(start, service.duration_minutes)

        booking = Booking.objects.create(
            client=None,
            guest_name=client_name,
            guest_phone=f"{DEMO_PHONE_PREFIX}{index + 40:02d}",
            employee=employee,
            service=service,
            date=booking_date,
            start_time=start,
            end_time=end,
            status="confirmed",
            price=service.price,
        )

        created_bookings.append(booking)

    # Будущие заявки, ожидающие подтверждения.
    for index in range(4):
        employee_name = list(employees.keys())[index % len(employees)]
        employee = employees[employee_name]

        available_services = services_by_employee[employee_name]
        service = services[
            available_services[index % len(available_services)]
        ]

        client_name, _ = CLIENTS[(index + 6) % len(CLIENTS)]

        booking_date = TODAY + timedelta(days=index + 2)
        start = time(11 + index, 0)
        end = get_booking_end(start, service.duration_minutes)

        booking = Booking.objects.create(
            client=None,
            guest_name=client_name,
            guest_phone=f"{DEMO_PHONE_PREFIX}{index + 60:02d}",
            employee=employee,
            service=service,
            date=booking_date,
            start_time=start,
            end_time=end,
            status="pending",
            price=service.price,
        )

        created_bookings.append(booking)

    print(f"\n[+] Создано записей: {len(created_bookings)}")

    # 9. ОТЗЫВЫ

    review_texts = [
        "Очень понравилась атмосфера салона. Мастер внимательно выслушала пожелания, результат получился именно таким, как я хотела!",
        "Прекрасный сервис и приятная обстановка. Обязательно вернусь ещё раз.",
        "Спасибо за профессионализм и внимательное отношение. Осталась очень довольна результатом.",
        "Всё прошло замечательно: от записи до завершения процедуры. Рекомендую!",
        "Очень уютное место, приятный персонал и отличный результат. Спасибо!",
        "Мастер подробно рассказала о процедуре и дала полезные рекомендации по уходу.",
        "Давно искала такой салон. Всё аккуратно, красиво и на высоком уровне.",
        "Получила именно тот результат, который хотела. Спасибо команде Allure!",
    ]

    completed_bookings = [
        booking for booking in created_bookings
        if booking.status == "completed"
    ]

    for index, booking in enumerate(completed_bookings[:len(review_texts)]):
        review, created = Review.objects.get_or_create(
            booking=booking,
            defaults={
                "text": review_texts[index],
                "status": "published",
                "reply": "Спасибо за ваш отзыв! Будем рады видеть вас снова в Allure.",
            },
        )

        print(
            f"{'[+] ' if created else '[=] '}"
            f"Отзыв: {booking.guest_name}"
        )

    # ЗАВЕРШЕНИЕ

    print("\n======================================")
    print("       ДЕМО-ДАННЫЕ ДОБАВЛЕНЫ")
    print("======================================")
    print(f"Услуг: {Service.objects.count()}")
    print(f"Активных услуг: {Service.objects.filter(is_active=True).count()}")
    print(f"Мастеров: {Employee.objects.count()}")
    print(f"Графиков: {Schedule.objects.count()}")
    print(f"Акций: {Promotion.objects.count()}")
    print(f"Позиций склада: {StockItem.objects.count()}")
    print(f"Расходов: {Expense.objects.count()}")
    print(f"Всего записей: {Booking.objects.count()}")
    print(f"Отзывов: {Review.objects.count()}")

    print("\nКатегории услуг:")
    for category in ("Массаж", "Волосы", "Ногти", "Кожа и уход"):
        count = Service.objects.filter(
            category=category,
            is_active=True,
        ).count()
        print(f"  {category}: {count}")


if __name__ == "__main__":
    seed_data()