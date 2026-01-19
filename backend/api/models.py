from django.db import models
from django.contrib.auth.models import User
from django.core.validators import RegexValidator


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    display_name = models.CharField(max_length=100, blank=True)
    pin_code = models.CharField(
        max_length=4,
        validators=[RegexValidator(r'^\d{4}$', 'PIN must be exactly 4 digits')],
        help_text="4-digit login/confirmation code",
    )

    def __str__(self):
        return f"Profile {self.user.username}"

class Account(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='accounts')
    name = models.CharField(max_length=100)
    currency = models.CharField(max_length=10, default='KZT')
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)

    def __str__(self):
        return f"{self.name} ({self.user.username})"

class Card(models.Model):
    account = models.ForeignKey(Account, on_delete=models.CASCADE, related_name='cards')
    card_name = models.CharField(max_length=100, default='Virtual Card')
    full_number = models.CharField(max_length=19, blank=True)
    masked_number = models.CharField(max_length=20)
    expiry = models.CharField(max_length=5) # MM/YY
    type = models.CharField(max_length=20, default='VISA')

    def __str__(self):
        return f"{self.masked_number} - {self.account.user.username}"

class Transaction(models.Model):
    TRANSACTION_TYPES = (
        ('IN', 'Incoming'),
        ('OUT', 'Outgoing'),
    )
    account = models.ForeignKey(Account, on_delete=models.CASCADE, related_name='transactions')
    type = models.CharField(max_length=3, choices=TRANSACTION_TYPES)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    description = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.type} {self.amount} - {self.account.user.username}"
