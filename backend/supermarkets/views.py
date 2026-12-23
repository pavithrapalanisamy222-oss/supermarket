from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from .models import Supermarket
from .serializers import SupermarketSerializer


class SupermarketViewSet(viewsets.ReadOnlyModelViewSet):

    serializer_class = SupermarketSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Supermarket.objects.filter(
            is_active=True
        ).order_by("id")