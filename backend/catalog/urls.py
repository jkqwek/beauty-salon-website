from rest_framework.routers import DefaultRouter
from django.urls import path

from .views import (EmployeeViewSet, ServiceViewSet, public_promotions, ServiceSuggestionCreateView, PortfolioWorkViewSet, ServiceCategoryVisualViewSet, SiteVisualSettingsViewSet)

router = DefaultRouter()
router.register("services", ServiceViewSet)
router.register("employees", EmployeeViewSet)
router.register("portfolio", PortfolioWorkViewSet)
router.register("category-visuals", ServiceCategoryVisualViewSet)
router.register("site-visuals", SiteVisualSettingsViewSet, basename="site-visuals")

urlpatterns = router.urls + [
    path("promotions/", public_promotions, name="public-promotions"),
    path("service-suggestions/", ServiceSuggestionCreateView.as_view(), name="service-suggestion"),
]