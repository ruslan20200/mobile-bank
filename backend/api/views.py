from rest_framework import viewsets, status, generics
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db import transaction
from django.db.models import Sum
from django.contrib.auth.models import User
from .models import Account, Card, Transaction, Profile
from .serializers import (
    UserSerializer,
    AccountSerializer,
    CardSerializer,
    TransactionSerializer,
    ProfileSerializer,
    PasswordUpdateSerializer,
    ProfileUpdateSerializer,
)
from decimal import Decimal
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
import random
from .serializers import mask_number, generate_card_number


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        profile, _ = Profile.objects.get_or_create(
            user=self.user,
            defaults={'display_name': self.user.username, 'pin_code': '0000'},
        )
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'profile': ProfileSerializer(profile).data if profile else None,
        }
        return data


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = UserSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    profile = Profile.objects.filter(user=request.user).first()
    return Response({
        'id': request.user.id,
        'username': request.user.username,
        'email': request.user.email,
        'profile': ProfileSerializer(profile).data if profile else None,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_pin(request):
    pin = request.data.get('pin')
    profile = Profile.objects.filter(user=request.user).first()
    if not profile:
        return Response({'error': 'Profile not found'}, status=404)
    if profile.pin_code == pin:
        return Response({'valid': True})
    return Response({'valid': False}, status=400)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    profile, _ = Profile.objects.get_or_create(user=request.user)
    serializer = ProfileUpdateSerializer(profile, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(ProfileSerializer(profile).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    serializer = PasswordUpdateSerializer(data=request.data, context={'request': request})
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response({'status': 'password_updated'})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_summary(request):
    user = request.user
    account = Account.objects.filter(user=user).first()
    if not account:
        return Response({"error": "No account found"}, status=404)

    txns = Transaction.objects.filter(account__user=user)
    total_in = txns.filter(type='IN').aggregate(total=Sum('amount'))['total'] or Decimal('0')
    total_out = txns.filter(type='OUT').aggregate(total=Sum('amount'))['total'] or Decimal('0')
    
    chart_data = [
        {"month": "MAY", "value": 40},
        {"month": "JUN", "value": 60},
        {"month": "JUL", "value": 45},
        {"month": "AUG", "value": 80},
        {"month": "SEP", "value": 55},
    ]
    
    return Response({
        "balance": account.balance,
        "currency": account.currency,
        "total_in": total_in,
        "total_out": total_out,
        "chart_data": chart_data
    })

class AccountViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = AccountSerializer
    def get_queryset(self):
        return Account.objects.filter(user=self.request.user)

class CardViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = CardSerializer

    def get_queryset(self):
        return Card.objects.filter(account__user=self.request.user)

    def create(self, request, *args, **kwargs):
        account = Account.objects.filter(user=request.user).first()
        if not account:
            return Response({"error": "Account not found"}, status=status.HTTP_404_NOT_FOUND)

        pan = generate_card_number()
        card = Card.objects.create(
            account=account,
            card_name=request.data.get('card_name', 'Virtual Card'),
            full_number=pan,
            masked_number=mask_number(pan),
            expiry=request.data.get('expiry', '12/29'),
        )
        serializer = self.get_serializer(card)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class TransactionViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = TransactionSerializer
    def get_queryset(self):
        limit = self.request.query_params.get('limit', 20)
        return Transaction.objects.filter(account__user=self.request.user).order_by('-created_at')[:int(limit)]

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def transfer_money(request):
    from_account_id = request.data.get('from_account')
    to_account_id = request.data.get('to_account')
    amount = Decimal(request.data.get('amount', 0))

    if amount <= 0:
        return Response({"error": "Amount must be positive"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        with transaction.atomic():
            from_acc = Account.objects.select_for_update().get(id=from_account_id, user=request.user)
            to_acc = Account.objects.select_for_update().get(id=to_account_id)

            if from_acc.balance < amount:
                return Response({"error": "Insufficient balance"}, status=status.HTTP_400_BAD_REQUEST)

            from_acc.balance -= amount
            from_acc.save()

            to_acc.balance += amount
            to_acc.save()

            Transaction.objects.create(account=from_acc, type='OUT', amount=amount, description=f"To {to_acc.user.username}")
            Transaction.objects.create(account=to_acc, type='IN', amount=amount, description=f"From {from_acc.user.username}")

            return Response({"message": "Transfer successful"}, status=status.HTTP_200_OK)
    except Account.DoesNotExist:
        return Response({"error": "Account not found"}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recipients(request):
    """List other users with their primary account and first card for transfer selection."""
    others = User.objects.exclude(id=request.user.id)
    payload = []
    for u in others:
        account = Account.objects.filter(user=u).first()
        if not account:
            continue
        card = Card.objects.filter(account=account).first()
        payload.append({
            'user_id': u.id,
            'username': u.username,
            'display_name': getattr(getattr(u, 'profile', None), 'display_name', u.username),
            'account_id': account.id,
            'currency': account.currency,
            'card': CardSerializer(card).data if card else None,
        })
    return Response(payload)
