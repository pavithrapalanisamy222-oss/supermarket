from rest_framework.routers import DefaultRouter
from .views import SupermarketViewSet

router = DefaultRouter()

router.register(
    "supermarkets",
    SupermarketViewSet,
    basename="supermarket"
)

urlpatterns = router.urls