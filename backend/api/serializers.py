import random


def generate_card_number():
    prefix = '4000'
    body = ''.join(str(random.randint(0, 9)) for _ in range(12))
    pan = prefix + body
    # Simple luhn-like check digit (not exact), keep 16 digits
    return pan[:16]


def mask_number(pan: str) -> str:
    clean = pan.replace(' ', '')
    last4 = clean[-4:] if len(clean) >= 4 else clean
    return f"**** **** **** {last4}"
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Account, Card, Transaction, Profile


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ('display_name', 'pin_code')

class UserSerializer(serializers.ModelSerializer):
    display_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    pin_code = serializers.CharField(write_only=True, required=True)
    profile = ProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password', 'display_name', 'pin_code', 'profile')
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        display_name = validated_data.pop('display_name', '')
        pin_code = validated_data.pop('pin_code')
        user = User.objects.create_user(**validated_data)
        Profile.objects.create(user=user, display_name=display_name or user.username, pin_code=pin_code)
        # Автоматически создаем счет и карту для нового пользователя
        account = Account.objects.create(user=user, name='Main account', currency='KZT', balance=0)
        pan = generate_card_number()
        Card.objects.create(
            account=account,
            card_name='Virtual Card',
            full_number=pan,
            masked_number=mask_number(pan),
            expiry='12/29',
        )
        return user


class PasswordUpdateSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = self.context['request'].user
        if not user.check_password(attrs['current_password']):
            raise serializers.ValidationError({'current_password': 'Incorrect password'})
        return attrs

    def save(self, **kwargs):
        user = self.context['request'].user
        user.set_password(self.validated_data['new_password'])
        user.save()
        return user


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ('display_name', 'pin_code')

class AccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = Account
        fields = '__all__'

class CardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Card
        fields = '__all__'

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = '__all__'
