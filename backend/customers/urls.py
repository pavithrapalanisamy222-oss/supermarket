from django.urls import path

from .views import (
    SendOTPAPIView,
    VerifyOTPAPIView,
    CustomerProfileAPIView,
    CustomerAddressListCreateAPIView,
    CustomerAddressDetailAPIView,
)

urlpatterns = [
    path("send-otp/", SendOTPAPIView.as_view(), name="send-otp"),
    path("verify-otp/", VerifyOTPAPIView.as_view(), name="verify-otp"),
    path("profile/", CustomerProfileAPIView.as_view(), name="customer-profile"),

    path(
        "addresses/",
        CustomerAddressListCreateAPIView.as_view(),
        name="customer-address-list-create"
    ),
    path(
        "addresses/<int:address_id>/",
        CustomerAddressDetailAPIView.as_view(),
        name="customer-address-detail"
    ),
]