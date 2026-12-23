
from django.db import models
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True)

    parent = models.ForeignKey(
        "self",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="subcategories",
    )

    description = models.TextField(blank=True)

    image = models.ImageField(
        upload_to="categories/",
        blank=True,
        null=True,
    )

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "Categories"

    def __str__(self):
        if self.parent:
            if self.parent.parent:
                return (
                    f"{self.parent.parent.name} → "
                    f"{self.parent.name} → {self.name}"
                )

            return f"{self.parent.name} → {self.name}"

        return self.name

    def clean(self):
        super().clean()

        if not self.parent_id:
            return

        if self.parent_id == self.pk:
            raise ValidationError({
                "parent": "A category cannot be its own parent."
            })

        # Prevent a fourth level.
        if self.parent.parent_id and self.parent.parent.parent_id:
            raise ValidationError({
                "parent": "Only three category levels are supported."
            })


# Separate admin views for the existing Category table.

class CategoryGroup(Category):
    class Meta:
        proxy = True
        verbose_name = "Group"
        verbose_name_plural = "Groups"


class CategoryLevel(Category):
    class Meta:
        proxy = True
        verbose_name = "Category"
        verbose_name_plural = "Categories"


class CategorySubcategory(Category):
    class Meta:
        proxy = True
        verbose_name = "Subcategory"
        verbose_name_plural = "Subcategories"


class Product(models.Model):
    UNIT_CHOICES = [
        ("kg", "Kilogram"),
        ("g", "Gram"),
        ("L", "Litre"),
        ("ml", "Millilitre"),
        ("piece", "Piece"),
        ("pack", "Pack"),
    ]

    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    sku = models.CharField(max_length=50, unique=True)
    brand = models.CharField(
    max_length=100,
    blank=True,)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products",
    )

    description = models.TextField(blank=True)

    image = models.ImageField(
        upload_to="products/",
        blank=True,
        null=True,
    )

    unit = models.CharField(
        max_length=30,
        choices=UNIT_CHOICES,
        default="piece",
    )

    unit_quantity = models.DecimalField(
        max_digits=10,
        decimal_places=3,
        default=1,
        validators=[MinValueValidator(0.001)],
    )

    # Common pricing for all supermarkets.
    mrp = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
    )

    selling_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
    )

    # Shared stock across all supermarkets.
    stock_quantity = models.DecimalField(
        max_digits=10,
        decimal_places=3,
        default=0,
        validators=[MinValueValidator(0)],
    )

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def discount_amount(self):
        return max(self.mrp - self.selling_price, 0)

    @property
    def discount_percentage(self):
        if self.mrp <= 0 or self.selling_price >= self.mrp:
            return 0

        return round(
            float(
                (self.mrp - self.selling_price) / self.mrp * 100
            ),
            2,
        )

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name
