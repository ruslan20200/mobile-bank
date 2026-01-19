import os
import django
from decimal import Decimal
import random
from datetime import datetime, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth.models import User
from api.models import Account, Card, Transaction

def seed():
    # Create test user
    user, created = User.objects.get_or_create(username='testuser')
    if created:
        user.set_password('password123')
        user.save()
        print("User 'testuser' created.")

    # Create account
    account, created = Account.objects.get_or_create(
        user=user,
        name='Main Account',
        defaults={'balance': Decimal('6989.23'), 'currency': 'EUR'}
    )
    if created:
        print("Account created.")

    # Create cards
    Card.objects.get_or_create(
        account=account,
        card_name='Virtual card',
        masked_number='XXXX XXXX XXXX 3425',
        expiry='20/23',
        type='VISA'
    )
    Card.objects.get_or_create(
        account=account,
        card_name='Credit card',
        masked_number='XXXX XXXX XXXX 5689',
        expiry='20/23',
        type='MASTERCARD'
    )
    print("Cards created.")

    # Create transactions
    descriptions = [
        ('IN', 'Payment received'),
        ('OUT', 'Purchase'),
        ('OUT', 'Coffee Shop'),
        ('OUT', 'Supermarket'),
        ('IN', 'Salary'),
        ('OUT', 'Netflix Subscription'),
        ('OUT', 'Amazon Order'),
        ('IN', 'Refund'),
    ]

    for i in range(20):
        t_type, desc = random.choice(descriptions)
        amount = Decimal(random.uniform(5, 500)).quantize(Decimal('0.01'))
        Transaction.objects.create(
            account=account,
            type=t_type,
            amount=amount,
            description=desc,
            created_at=datetime.now() - timedelta(days=random.randint(0, 30))
        )
    print("20 Transactions created.")

if __name__ == '__main__':
    seed()
