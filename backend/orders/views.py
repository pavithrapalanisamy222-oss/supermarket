
from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from customers.models import CustomerAddress
from catalog.models import Product
from cart.models import Cart, CartItem

from .models import Order, OrderItem, Payment
from .serializers import OrderSerializer, CheckoutSerializer


class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):

        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        address_id = serializer.validated_data["address_id"]
        notes = serializer.validated_data.get("notes", "")

        # Verify that the address belongs to this customer.
        address = get_object_or_404(
            CustomerAddress,
            id=address_id,
            user=request.user
        )

        # Retrieve and lock the customer's cart.
        cart = Cart.objects.select_for_update().filter(
            customer=request.user
        ).first()

        if not cart:
            return Response(
                {"error": "Your cart is empty."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate selected supermarket.
        supermarket = cart.supermarket

        if not supermarket.is_active:
            return Response(
                {"error": "Selected supermarket is currently unavailable."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Retrieve cart items.
        cart_items = list(
            CartItem.objects.filter(
                cart=cart
            ).select_related(
                "product"
            ).order_by(
                "product_id"
            )
        )

        if not cart_items:
            return Response(
                {"error": "Your cart is empty."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Lock shared product rows to prevent concurrent stock deductions.
        product_ids = [
            item.product_id for item in cart_items
        ]

        products = {
            product.id: product
            for product in Product.objects.select_for_update()
            .filter(id__in=product_ids)
            .order_by("id")
        }

        subtotal = Decimal("0.00")

        # Validate products and calculate subtotal.
        for item in cart_items:

            product = products.get(item.product_id)

            if not product or not product.is_active:
                return Response(
                    {"error": "A product in your cart is unavailable."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if product.stock_quantity < item.quantity:
                return Response(
                    {
                        "error": (
                            f"Insufficient stock for {product.name}. "
                            f"Available quantity: {product.stock_quantity}"
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            subtotal += product.selling_price * item.quantity

        # Calculate delivery charges using selected supermarket.
        # if subtotal < supermarket.minimum_order_amount:
        #     return Response(
        #         {
        #             "error": (
        #                 f"Minimum order amount is "
        #                 f"₹{supermarket.minimum_order_amount}."
        #             ),
        #             "minimum_order_amount": str(
        #                 supermarket.minimum_order_amount
        #             ),
        #             "subtotal": str(subtotal),
        #         },
        #         status=status.HTTP_400_BAD_REQUEST
        #     )

        delivery_charge = supermarket.delivery_charge
        discount = Decimal("0.00")
        total_amount = subtotal + delivery_charge - discount

        # Create order with delivery address snapshot.
        order = Order.objects.create(
            customer=request.user,
            supermarket=supermarket,

            recipient_name=address.recipient_name,
            phone_number=address.phone_number,

            address_line_1=address.address_line_1,
            address_line_2=address.address_line_2,
            landmark=address.landmark,

            city=address.city,
            state=address.state,
            postal_code=address.postal_code,

            subtotal=subtotal,
            delivery_charge=delivery_charge,
            discount=discount,
            total_amount=total_amount,
            notes=notes,
        )

        # Create order items and deduct shared product stock.
        for item in cart_items:

            product = products[item.product_id]

            unit_price = product.selling_price
            line_total = unit_price * item.quantity

            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                unit_price=unit_price,
                quantity=item.quantity,
                line_total=line_total,
            )

            # Shared stock decreases for every supermarket.
            product.stock_quantity -= item.quantity
            product.save(update_fields=["stock_quantity"])

        # Create Cash on Delivery payment.
        Payment.objects.create(
            order=order,
            method=Payment.Method.COD,
            status=Payment.Status.PENDING,
            amount=total_amount,
        )

        # Clear cart only after successful order creation.
        cart.delete()

        order = Order.objects.select_related(
            "supermarket",
            "payment"
        ).prefetch_related(
            "items"
        ).get(pk=order.pk)

        return Response(
            {
                "message": "Order placed successfully.",
                "order": OrderSerializer(order).data,
            },
            status=status.HTTP_201_CREATED
        )


class MyOrdersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        orders = Order.objects.filter(
            customer=request.user
        ).select_related(
            "supermarket",
            "payment"
        ).prefetch_related(
            "items"
        )

        serializer = OrderSerializer(
            orders,
            many=True
        )

        return Response(serializer.data)


class OrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, order_id):

        order = get_object_or_404(
            Order.objects.select_related(
                "supermarket",
                "payment"
            ).prefetch_related("items"),
            id=order_id,
            customer=request.user
        )

        serializer = OrderSerializer(order)

        return Response(serializer.data)
