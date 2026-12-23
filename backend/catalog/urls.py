from django.urls import path

from .views import *

urlpatterns = [
    path(
        "categories/",
        CategoryListAPIView.as_view(),
        name="category-list",
    ),
    path(
        "products/",
        ProductListAPIView.as_view(),
        name="product-list",
    ),
    path(
        "store-products/",
        StoreProductListAPIView.as_view(),
        name="store-product-list",
    ),
    path(
    "home-categories/",
    HomeCategoryAPIView.as_view(),
    name="home-categories",
),
path(
    "home/",
    HomePageAPIView.as_view(),
    name="home-page"
),
]