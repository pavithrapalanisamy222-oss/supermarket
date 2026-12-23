
from django.contrib import admin

from .models import (
    Category,
    CategoryGroup,
    CategoryLevel,
    CategorySubcategory,
    Product,
)


class BaseCategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "parent",
        "is_active",
        "created_at",
    )

    list_filter = ("is_active",)
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}
    list_select_related = ("parent",)


@admin.register(CategoryGroup)
class CategoryGroupAdmin(BaseCategoryAdmin):

    def get_queryset(self, request):
        return super().get_queryset(request).filter(
            parent__isnull=True
        )

    def get_exclude(self, request, obj=None):
        return ("parent",)


@admin.register(CategoryLevel)
class CategoryLevelAdmin(BaseCategoryAdmin):

    def get_queryset(self, request):
        return super().get_queryset(request).filter(
            parent__isnull=False,
            parent__parent__isnull=True,
        )

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "parent":
            kwargs["queryset"] = CategoryGroup.objects.filter(
                parent__isnull=True
            )

        return super().formfield_for_foreignkey(
            db_field, request, **kwargs
        )


@admin.register(CategorySubcategory)
class CategorySubcategoryAdmin(BaseCategoryAdmin):

    def get_queryset(self, request):
        return super().get_queryset(request).filter(
            parent__parent__isnull=False,
            parent__parent__parent__isnull=True,
        )

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "parent":
            kwargs["queryset"] = CategoryLevel.objects.filter(
                parent__isnull=False,
                parent__parent__isnull=True,
            )

        return super().formfield_for_foreignkey(
            db_field, request, **kwargs
        )


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "category",
        "sku",
        "mrp",
        "selling_price",
        "stock_quantity",
        "is_active",
    )

    list_filter = ("is_active", "category")
    search_fields = ("name", "sku")
    prepopulated_fields = {"slug": ("name",)}
    list_select_related = ("category",)

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "category":
            kwargs["queryset"] = CategorySubcategory.objects.filter(
                parent__parent__isnull=False,
                parent__parent__parent__isnull=True,
            )

        return super().formfield_for_foreignkey(
            db_field, request, **kwargs
        )
