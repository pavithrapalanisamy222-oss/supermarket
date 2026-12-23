from rest_framework import serializers
from .models import *


class SupermarketSerializer(serializers.ModelSerializer):

    class Meta:
        model = Supermarket
        fields = [
            "id",
            "name",
            "location",
            "image",
            "address",
            "rating",
            "phone_number",
            "delivery_time",
            "delivery_charge",
            "minimum_order_amount",
            "is_active",
            "created_at",
        ]