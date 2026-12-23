
from rest_framework import serializers
from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField(source="product.id", read_only=True)
    product_name = serializers.CharField(source="product.name", read_only=True)
    image = serializers.ImageField(source="product.image", read_only=True)
    unit = serializers.CharField(source="product.unit", read_only=True)

    unit_quantity = serializers.DecimalField(
        source="product.unit_quantity",
        max_digits=10,
        decimal_places=3,
        read_only=True
    )

    price = serializers.DecimalField(
        source="product.selling_price",
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    mrp = serializers.DecimalField(
        source="product.mrp",
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    stock_quantity = serializers.DecimalField(
        source="product.stock_quantity",
        max_digits=10,
        decimal_places=3,
        read_only=True
    )

    line_total = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            "id",
            "product_id",
            "product_name",
            "image",
            "unit",
            "unit_quantity",
            "price",
            "mrp",
            "stock_quantity",
            "quantity",
            "line_total",
        ]

    def get_line_total(self, obj):
        return obj.product.selling_price * obj.quantity


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)

    class Meta:
        model = Cart
        fields = [
            "id",
            "supermarket",
            "items",
            "created_at",
            "updated_at",
        ]
