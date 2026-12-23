
from django.contrib import admin
from .models import CustomerProfile, CustomerAddress, OTPVerification


@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "phone_number", "created_at")
    search_fields = ("user__username", "phone_number")


@admin.register(CustomerAddress)
class CustomerAddressAdmin(admin.ModelAdmin):
    list_display = ("recipient_name", "phone_number", "city", "is_default")
    search_fields = ("recipient_name", "phone_number", "city")


@admin.register(OTPVerification)
class OTPVerificationAdmin(admin.ModelAdmin):
    list_display = (
        "phone_number",
        "created_at",
        "expires_at",
        "attempts",
        "is_used",
    )
    search_fields = ("phone_number",)
    readonly_fields = ("otp_hash",)
