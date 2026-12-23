from rest_framework import serializers
from .models import Category, Product


class SubcategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "image",
            "is_active",
        ]


class CategorySerializer(serializers.ModelSerializer):
    subcategories = SubcategorySerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "image",
            "is_active",
            "subcategories",
        ]


class ProductSerializer(serializers.ModelSerializer):
    category = SubcategorySerializer(read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "sku",
            "category",
            "description",
            "image",
            "unit",
            "unit_quantity",
            "mrp",
            "selling_price",
            "stock_quantity",
            "is_active",
        ]


# Homepage product serializer
class HomeProductSerializer(serializers.ModelSerializer):
    discount_amount = serializers.SerializerMethodField()
    discount_percentage = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "description",
            "image",
            "unit",
            "unit_quantity",
            "stock_quantity",
            "mrp",
            "selling_price",
            "discount_amount",
            "discount_percentage",
        ]

    def get_discount_amount(self, obj):
        return str(obj.discount_amount)

    def get_discount_percentage(self, obj):
        return obj.discount_percentage


# Level 3: Subcategory → Products
class HomeSubcategorySerializer(serializers.ModelSerializer):
    products = HomeProductSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "image",
            "products",
        ]


# Level 2: Category → Subcategories
class HomeCategorySerializer(serializers.ModelSerializer):
    subcategories = HomeSubcategorySerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "image",
            "subcategories",
        ]


# Level 1: Group → Categories
class HomeCategorySectionSerializer(serializers.ModelSerializer):
    subcategories = HomeCategorySerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "image",
            "subcategories",
        ]


# Homepage quick categories
class QuickCategorySerializer(serializers.ModelSerializer):
    parent_slug = serializers.SlugField(
        source="parent.slug",
        read_only=True,
    )

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "image",
            "parent_slug",
        ]