import os
import django
from datetime import date, timedelta, time

# Настройка окружения Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

# ИМПОРТЫ МОДЕЛЕЙ 
from catalog.models import Service, Employee, Promotion
from finance.models import StockItem
# ВАЖНО: Проверь путь импорта ниже. Модель графика часто лежит в bookings или catalog
from bookings.models import Schedule 
# from catalog.models import Schedule # <-- раскомментируй, если она тут

def clear_data():
    print("🗑️ Очистка старых данных...")
    
    try:
        Schedule.objects.all().delete() # Чистим график в первую очередь
        Promotion.objects.all().delete()
        StockItem.objects.all().delete()
        Employee.objects.all().delete()
        Service.objects.all().delete()
        print("✅ Старые данные успешно удалены.")
    except Exception as e:
        print(f"⚠️ Ошибка при очистке данных: {e}")

def seed_data():
    print("⏳ Начинаем заполнение базы...")

    # 1. УСЛУГИ
    services_data = [
        {"name": "Женская стрижка", "description": "Модельная стрижка с укладкой", "price": 3500, "duration_minutes": 60, "category": "Парикмахерские услуги"},
        {"name": "Окрашивание в блонд", "description": "Сложное окрашивание с тонированием", "price": 12000, "duration_minutes": 180, "category": "Окрашивание"},
        {"name": "Маникюр с покрытием", "description": "Аппаратный маникюр + гель-лак", "price": 3000, "duration_minutes": 90, "category": "Ногтевой сервис"},
        {"name": "Педикюр", "description": "SPA-педикюр с уходом", "price": 4500, "duration_minutes": 120, "category": "Ногтевой сервис"},
        {"name": "Уход за лицом", "description": "Глубокое увлажнение и чистка", "price": 5500, "duration_minutes": 60, "category": "Косметология"},
        {"name": "Расслабляющий массаж", "description": "Массаж всего тела 60 минут", "price": 4000, "duration_minutes": 60, "category": "Массаж"},
    ]
    
    for data in services_data:
        Service.objects.create(**data)
    print("✅ Услуги добавлены")

    # 2. МАСТЕРА И ИХ УСЛУГИ
    masters_data = [
        {
            "full_name": "Елена Ростова", "specialization": "Парикмахер, Колорист", "phone": "+79991112233", "is_active": True,
            "services": ["Женская стрижка", "Окрашивание в блонд"]
        },
        {
            "full_name": "София Лин", "specialization": "Косметолог", "phone": "+79992223344", "is_active": True,
            "services": ["Уход за лицом"]
        },
        {
            "full_name": "Злата Кравцова", "specialization": "Мастер маникюра", "phone": "+79993334455", "is_active": True,
            "services": ["Маникюр с покрытием", "Педикюр"]
        },
        {
            "full_name": "Богдан Тарасов", "specialization": "Массажист", "phone": "+79994445566", "is_active": True,
            "services": ["Расслабляющий массаж"]
        },
        {
            "full_name": "Анна Смирнова", "specialization": "Парикмахер", "phone": "+79995556677", "is_active": True,
            "services": ["Женская стрижка"]
        },
    ]
    
    created_masters = []
    for data in masters_data:
        services_names = data.pop("services", [])
        emp = Employee.objects.create(**data)
        s_objs = Service.objects.filter(name__in=services_names)
        emp.services.set(s_objs)
        created_masters.append(emp)
        
    print("✅ Мастера добавлены и привязаны к услугам")

    # 3. ГРАФИК РАБОТЫ (Пн-Сб, 10:00 - 20:00)
    # В Django day_of_week обычно: 0 - Понедельник, 6 - Воскресенье (или 1-7, проверь в админке)
    # Берем дни 0, 1, 2, 3, 4, 5 (Пн-Сб)
    for emp in created_masters:
        for day in range(6): 
            Schedule.objects.create(
                employee=emp,
                day_of_week=day,
                start_time=time(10, 0),
                end_time=time(20, 0)
            )
    print("✅ График работы добавлен (Пн-Сб, 10:00-20:00)")

    # 4. АКЦИИ
    today = date.today()
    promotions_data = [
        {"name": "Скидка на первый визит", "discount_percent": 20, "date_from": today, "date_to": today + timedelta(days=30), "description": "Скидка 20% на любую услугу для новых клиентов", "is_active": True},
    ]
    for data in promotions_data:
        Promotion.objects.create(**data)
    print("✅ Акции добавлены")

    # 5. СКЛАД
    stock_data = [
        {"name": "Шампунь Olaplex", "category": "cosmetics", "quantity": 15, "min_quantity": 5, "unit": "шт"},
        {"name": "Краска Estel", "category": "cosmetics", "quantity": 3, "min_quantity": 10, "unit": "туба"},
    ]
    for data in stock_data:
        StockItem.objects.create(**data)
    print("✅ Склад заполнен")

    print("🎉 База успешно обновлена тестовыми данными!")

if __name__ == '__main__':
    clear_data()
    seed_data()