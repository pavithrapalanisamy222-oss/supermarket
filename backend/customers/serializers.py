
from rest_framework import serializers


class SendOTPSerializer(serializers.Serializer):
    phone_number = serializers.CharField(max_length=15)

    def validate_phone_number(self, value):
        from .services import normalize_phone_number

        try:
            return normalize_phone_number(value)
        except ValueError as error:
            raise serializers.ValidationError(str(error))


class VerifyOTPSerializer(serializers.Serializer):
    phone_number = serializers.CharField(max_length=15)
    otp = serializers.CharField(min_length=6, max_length=6)

    def validate_phone_number(self, value):
        from .services import normalize_phone_number

        try:
            return normalize_phone_number(value)
        except ValueError as error:
            raise serializers.ValidationError(str(error))

    def validate_otp(self, value):
        if not value.isdigit():
            raise serializers.ValidationError(
                "OTP must contain exactly six digits."
            )

        return value




from rest_framework import serializers
from .models import CustomerAddress


class CustomerAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerAddress
        fields = [
            "id",
            "label",
            "recipient_name",
            "phone_number",
            "address_line_1",
            "address_line_2",
            "landmark",
            "city",
            "state",
            "postal_code",
            "is_default",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]