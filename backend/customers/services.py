
import hashlib
import hmac
import secrets

from datetime import timedelta

from django.conf import settings
from django.core.cache import cache
from django.utils import timezone

from .models import OTPVerification


def normalize_phone_number(phone_number):
    """
    Normalize Indian phone numbers to +91XXXXXXXXXX.
    """
    phone = "".join(
        char for char in str(phone_number)
        if char.isdigit() or char == "+"
    )

    if phone.startswith("+91"):
        digits = phone[3:]
    elif phone.startswith("91") and len(phone) == 12:
        digits = phone[2:]
    else:
        digits = phone

    if len(digits) != 10 or not digits.isdigit():
        raise ValueError("Enter a valid 10-digit Indian mobile number.")

    return f"+91{digits}"


def hash_otp(phone_number, otp):
    """
    Generate an HMAC hash of the OTP.
    """
    message = f"{phone_number}:{otp}"

    return hmac.new(
        settings.SECRET_KEY.encode(),
        message.encode(),
        hashlib.sha256
    ).hexdigest()


def generate_otp():
    """
    Generate a cryptographically secure six-digit OTP.
    """
    return f"{secrets.randbelow(1_000_000):06d}"


def send_otp(phone_number):
    """
    Generate and save OTP, then deliver it through
    the configured development or production SMS provider.
    """
    phone_number = normalize_phone_number(phone_number)

    cooldown_key = f"otp_cooldown:{phone_number}"

    if cache.get(cooldown_key):
        raise ValueError("Please wait before requesting another OTP.")

    otp = generate_otp()

    now = timezone.now()

    expires_at = now + timedelta(
        minutes=getattr(settings, "OTP_EXPIRY_MINUTES", 5)
    )

    # Invalidate previous unused OTPs.
    OTPVerification.objects.filter(
        phone_number=phone_number,
        is_used=False
    ).update(is_used=True)

    OTPVerification.objects.create(
        phone_number=phone_number,
        otp_hash=hash_otp(phone_number, otp),
        expires_at=expires_at
    )

    cache.set(
        cooldown_key,
        True,
        timeout=getattr(
            settings,
            "OTP_RESEND_COOLDOWN_SECONDS",
            60
        )
    )

    # Development delivery only.
    if settings.DEBUG:
        print(f"[DEVELOPMENT OTP] {phone_number}: {otp}")
    else:
        # Production SMS provider integration will go here.
        raise RuntimeError("SMS provider is not configured.")

    return phone_number


def verify_otp(phone_number, otp):
    """
    Verify the latest valid OTP for a phone number.
    """
    phone_number = normalize_phone_number(phone_number)

    verification = OTPVerification.objects.filter(
        phone_number=phone_number,
        is_used=False,
        expires_at__gt=timezone.now()
    ).order_by("-created_at").first()

    if not verification:
        return False, "OTP expired or not found."

    max_attempts = getattr(settings, "OTP_MAX_ATTEMPTS", 5)

    if verification.attempts >= max_attempts:
        verification.is_used = True
        verification.save(update_fields=["is_used"])
        return False, "Maximum OTP attempts exceeded."

    verification.attempts += 1

    submitted_hash = hash_otp(phone_number, otp)

    if not hmac.compare_digest(
        verification.otp_hash,
        submitted_hash
    ):
        if verification.attempts >= max_attempts:
            verification.is_used = True

        verification.save(
            update_fields=["attempts", "is_used"]
        )

        return False, "Invalid OTP."

    verification.is_used = True

    verification.save(
        update_fields=["attempts", "is_used"]
    )

    return True, "OTP verified successfully."
