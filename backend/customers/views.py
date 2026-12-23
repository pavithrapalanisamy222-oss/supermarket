from django.shortcuts import render

# Create your views here.

from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from .models import CustomerAddress
from .serializers import CustomerAddressSerializer

from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils.crypto import get_random_string

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken

from .models import CustomerProfile
from .serializers import SendOTPSerializer, VerifyOTPSerializer
from .services import send_otp, verify_otp


User = get_user_model()


class SendOTPAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SendOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        phone_number = serializer.validated_data["phone_number"]

        try:
            send_otp(phone_number)
        except ValueError as error:
            return Response(
                {"message": str(error)},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )
        except Exception:
            return Response(
                {"message": "Unable to send OTP. Please try again."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        return Response(
            {
                "message": "OTP sent successfully.",
                "phone_number": phone_number,
            },
            status=status.HTTP_200_OK
        )


class VerifyOTPAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        phone_number = serializer.validated_data["phone_number"]
        otp = serializer.validated_data["otp"]

        try:
            is_valid, message = verify_otp(phone_number, otp)
        except ValueError as error:
            return Response(
                {"message": str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not is_valid:
            return Response(
                {"message": message},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            profile = (
                CustomerProfile.objects
                .select_related("user")
                .filter(phone_number=phone_number)
                .first()
            )

            is_new_user = profile is None

            if is_new_user:
                username = phone_number.replace("+", "")

                # Avoid username collisions.
                if User.objects.filter(username=username).exists():
                    username = (
                        f"{username}_{get_random_string(6)}"
                    )

                user = User.objects.create_user(
                    username=username,
                    password=None
                )

                profile = CustomerProfile.objects.create(
                    user=user,
                    phone_number=phone_number
                )

            user = profile.user

            refresh = RefreshToken.for_user(user)

            return Response(
                {
                    "message": "Login successful.",
                    "is_new_user": is_new_user,
                    "user": {
                        "id": user.id,
                        "username": user.username,
                        "phone_number": profile.phone_number,
                        "full_name": profile.full_name,
                    },
                    "tokens": {
                        "access": str(refresh.access_token),
                        "refresh": str(refresh),
                    },
                },
                status=status.HTTP_200_OK
            )


class CustomerProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, _ = CustomerProfile.objects.get_or_create(
            user=request.user
        )

        return Response(
            {
                "id": request.user.id,
                "username": request.user.username,
                "phone_number": profile.phone_number,
                "full_name": profile.full_name,
            }
        )



class CustomerAddressListCreateAPIView(ListCreateAPIView):
    serializer_class = CustomerAddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CustomerAddress.objects.filter(
            user=self.request.user
        )

    def perform_create(self, serializer):
        is_first_address = not CustomerAddress.objects.filter(
            user=self.request.user
        ).exists()

        make_default = (
            serializer.validated_data.get("is_default", False)
            or is_first_address
        )

        if make_default:
            CustomerAddress.objects.filter(
                user=self.request.user
            ).update(is_default=False)

        serializer.save(
            user=self.request.user,
            is_default=make_default
        )


class CustomerAddressDetailAPIView(RetrieveUpdateDestroyAPIView):
    serializer_class = CustomerAddressSerializer
    permission_classes = [IsAuthenticated]
    lookup_url_kwarg = "address_id"

    def get_queryset(self):
        return CustomerAddress.objects.filter(
            user=self.request.user
        )

    def perform_update(self, serializer):
        make_default = serializer.validated_data.get(
            "is_default",
            serializer.instance.is_default
        )

        if make_default:
            CustomerAddress.objects.filter(
                user=self.request.user
            ).exclude(
                id=serializer.instance.id
            ).update(is_default=False)

        serializer.save()