
from decimal import Decimal, InvalidOperation

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from catalog.models import Product
from supermarkets.models import Supermarket

from .models import Cart, CartItem
from .serializers import CartSerializer


class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart = Cart.objects.filter(
            customer=request.user
        ).prefetch_related(
            "items__product"
        ).first()

        if not cart:
            return Response({
                "supermarket": None,
                "items": [],
                "subtotal": "0.00",
                "item_count": 0,
            })

        serializer = CartSerializer(cart)

        subtotal = sum(
            (
                item.product.selling_price * item.quantity
                for item in cart.items.all()
            ),
            Decimal("0.00")
        )

        return Response({
            **serializer.data,
            "subtotal": str(subtotal),
            "item_count": sum(
                item.quantity for item in cart.items.all()
            ),
        })


class AddToCartView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        product_id = request.data.get("product_id")
        supermarket_id = request.data.get("supermarket_id")
        quantity = request.data.get("quantity", 1)

        try:
            quantity = int(quantity)
            if quantity < 1:
                raise ValueError
        except (ValueError, TypeError):
            return Response(
                {"error": "Quantity must be at least 1."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not product_id or not supermarket_id:
            return Response(
                {"error": "product_id and supermarket_id are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        supermarket = get_object_or_404(
            Supermarket,
            id=supermarket_id,
            is_active=True
        )

        product = get_object_or_404(
            Product.objects.select_for_update(),
            id=product_id,
            is_active=True
        )

        if product.stock_quantity < quantity:
            return Response(
                {"error": "Insufficient stock available."},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart, created = Cart.objects.get_or_create(
            customer=request.user,
            defaults={"supermarket": supermarket}
        )

        # Switching stores does not clear the cart.
        if cart.supermarket_id != supermarket.id:
            cart.supermarket = supermarket
            cart.save(update_fields=["supermarket", "updated_at"])

        item, item_created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={"quantity": quantity}
        )

        if not item_created:
            new_quantity = item.quantity + quantity

            if new_quantity > product.stock_quantity:
                return Response(
                    {"error": "Insufficient stock available."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            item.quantity = new_quantity
            item.save(update_fields=["quantity"])

        return Response(
            {
                "message": "Product added to cart.",
                "cart": CartSerializer(cart).data,
            },
            status=status.HTTP_200_OK
        )


class UpdateCartItemView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def patch(self, request, item_id):
        quantity = request.data.get("quantity")

        try:
            quantity = int(quantity)
            if quantity < 1:
                raise ValueError
        except (ValueError, TypeError):
            return Response(
                {"error": "Quantity must be at least 1."},
                status=status.HTTP_400_BAD_REQUEST
            )

        item = get_object_or_404(
            CartItem.objects.select_related("product"),
            id=item_id,
            cart__customer=request.user
        )

        product = Product.objects.select_for_update().get(
            id=item.product_id
        )

        if quantity > product.stock_quantity:
            return Response(
                {"error": "Insufficient stock available."},
                status=status.HTTP_400_BAD_REQUEST
            )

        item.quantity = quantity
        item.save(update_fields=["quantity"])

        return Response({
            "message": "Cart quantity updated.",
            "quantity": item.quantity,
        })


class RemoveCartItemView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, item_id):
        item = get_object_or_404(
            CartItem,
            id=item_id,
            cart__customer=request.user
        )

        item.delete()

        return Response({
            "message": "Product removed from cart."
        })


class ClearCartView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        Cart.objects.filter(
            customer=request.user
        ).delete()

        return Response({
            "message": "Cart cleared successfully."
        })
