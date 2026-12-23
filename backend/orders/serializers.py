
from rest_framework import serializers

from .models import Order, OrderItem, Payment


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product",
            "product_name",
            "unit_price",
            "quantity",
            "line_total",
        ]


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            "id",
            "method",
            "status",
            "amount",
            "transaction_id",
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "supermarket",
            "recipient_name",
            "phone_number",
            "address_line_1",
            "address_line_2",
            "landmark",
            "city",
            "state",
            "postal_code",
            "subtotal",
            "delivery_charge",
            "discount",
            "total_amount",
            "status",
            "notes",
            "items",
            "payment",
            "created_at",
        ]


class CheckoutSerializer(serializers.Serializer):
    address_id = serializers.IntegerField()
    notes = serializers.CharField(
        required=False,
        allow_blank=True
    )
