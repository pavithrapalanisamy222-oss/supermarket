from django.db import models


class Supermarket(models.Model):

    name = models.CharField(max_length=150)

    location = models.CharField(max_length=255)

    image = models.ImageField(upload_to='supermarket_images/')

    address = models.TextField()

    rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=0.0
    )
    phone_number = models.CharField(max_length=15)

    delivery_time = models.CharField(max_length=50)

    delivery_charge = models.DecimalField(
        max_digits=8,
        decimal_places=2
    )

    minimum_order_amount = models.DecimalField(
        max_digits=8,
        decimal_places=2
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name