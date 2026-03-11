from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.db.models import Sum
from .models import Transaction
from .serializers import TransactionSerializer

class TransactionViewSet(viewsets.ModelViewSet):
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Transaction.objects.all().order_by('-created_at')
        date = self.request.query_params.get('date')  # format: 2026-03
        if date:
            year, month = date.split('-')
            queryset = queryset.filter(
                created_at__year=year,
                created_at__month=month
            )
        return queryset

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def summary(request):
    date = request.query_params.get('date')
    queryset = Transaction.objects.all()
    if date:
        year, month = date.split('-')
        queryset = queryset.filter(
            created_at__year=year,
            created_at__month=month
        )
    total = queryset.aggregate(total=Sum('amount'))['total'] or 0
    count = queryset.count()
    return Response({
        'total': total,
        'count': count,
    })