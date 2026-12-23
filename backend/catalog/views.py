from django.db.models import Q, Prefetch
from django.shortcuts import get_object_or_404

from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Category, Product
from .serializers import (
    CategorySerializer,
    SubcategorySerializer,
    ProductSerializer,
    HomeSubcategorySerializer,
    HomeCategorySectionSerializer,
    QuickCategorySerializer,
)

from supermarkets.models import Supermarket


class CategoryListAPIView(generics.ListAPIView):
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Category.objects.filter(
            parent__isnull=True,
            is_active=True,
        ).prefetch_related(
            "subcategories"
        ).order_by("name")


class SubcategoryListAPIView(generics.ListAPIView):
    serializer_class = SubcategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        parent = get_object_or_404(
            Category,
            id=self.kwargs["parent_id"],
            parent__isnull=True,
            is_active=True,
        )

        return parent.subcategories.filter(
            is_active=True
        ).order_by("name")


class ProductListAPIView(generics.ListAPIView):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Product.objects.filter(
            is_active=True,
            category__is_active=True,
            category__parent__isnull=False,
            category__parent__is_active=True,
            category__parent__parent__isnull=False,
            category__parent__parent__is_active=True,
            category__parent__parent__parent__isnull=True,
        ).select_related(
            "category",
            "category__parent",
        )

        category = self.request.query_params.get("category")
        parent_category = self.request.query_params.get(
            "parent_category"
        )
        search = self.request.query_params.get("search")

        if category:
            queryset = queryset.filter(
                category__slug=category
            )

        if parent_category:
            queryset = queryset.filter(
                category__parent__slug=parent_category
            )

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
                | Q(sku__icontains=search)
            )

        return queryset.order_by("name")


class StoreProductListAPIView(generics.ListAPIView):
    """
    Products for a selected supermarket.

    All supermarkets share the same Product price and stock.
    The supermarket is validated for selection/fulfilment purposes.
    """

    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        supermarket_id = self.request.query_params.get(
            "supermarket"
        )

        if not supermarket_id:
            raise ValidationError({
                "supermarket": "Please provide a supermarket ID."
            })

        get_object_or_404(
            Supermarket,
            id=supermarket_id,
            is_active=True,
        )

        queryset = Product.objects.filter(
            is_active=True,
            stock_quantity__gt=0,
            category__is_active=True,
            category__parent__isnull=False,
            category__parent__is_active=True,
            category__parent__parent__isnull=False,
            category__parent__parent__is_active=True,
        ).select_related(
            "category",
            "category__parent",
        )

        category = self.request.query_params.get("category")
        parent_category = self.request.query_params.get(
            "parent_category"
        )
        search = self.request.query_params.get("search")

        if category:
            queryset = queryset.filter(
                category__slug=category
            )

        if parent_category:
            queryset = queryset.filter(
                category__parent__slug=parent_category
            )

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
                | Q(sku__icontains=search)
            )

        return queryset.order_by("name")


def build_homepage_response(request, supermarket=None):
    # All supermarkets share the same products and stock.
    active_products = Product.objects.filter(
        is_active=True,
        stock_quantity__gt=0,
        category__is_active=True,
    ).order_by("name")

    # Level 3: Subcategories with products.
    active_subcategories = Category.objects.filter(
        is_active=True,
        parent__is_active=True,
        parent__parent__is_active=True,
        parent__parent__parent__isnull=True,
    ).order_by("name").prefetch_related(
        Prefetch(
            "products",
            queryset=active_products,
        )
    )

    # Level 2: Categories with subcategories.
    active_categories = Category.objects.filter(
        is_active=True,
        parent__isnull=False,
        parent__parent__isnull=True,
    ).order_by("name").prefetch_related(
        Prefetch(
            "subcategories",
            queryset=active_subcategories,
        )
    )

    # Level 1: Groups with categories.
    category_sections = Category.objects.filter(
        is_active=True,
        parent__isnull=True,
        subcategories__is_active=True,
    ).distinct().order_by("name").prefetch_related(
        Prefetch(
            "subcategories",
            queryset=active_categories,
        )
    )

    # Quick categories: Level 2 categories.
    quick_categories = active_categories.select_related(
        "parent"
    )[:20]

    context = {"request": request}

    response_data = {
        "quick_categories": QuickCategorySerializer(
            quick_categories,
            many=True,
            context=context,
        ).data,

        "category_sections": HomeCategorySectionSerializer(
            category_sections,
            many=True,
            context=context,
        ).data,
    }

    if supermarket:
        response_data["supermarket_id"] = supermarket.id

    return response_data


class HomeCategoryAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response(
            build_homepage_response(request)
        )


class HomePageAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        supermarket_id = request.query_params.get("supermarket")

        if not supermarket_id or not supermarket_id.isdigit():
            raise ValidationError({
                "supermarket": "Please provide a valid supermarket ID."
            })

        supermarket = get_object_or_404(
            Supermarket,
            id=int(supermarket_id),
            is_active=True
        )

        return Response(
            build_homepage_response(request, supermarket=supermarket)
        )