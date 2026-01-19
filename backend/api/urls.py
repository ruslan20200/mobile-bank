from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView,
    dashboard_summary,
    AccountViewSet,
    CardViewSet,
    TransactionViewSet,
    transfer_money,
    recipients,
    me,
    verify_pin,
    update_profile,
    change_password,
    CustomTokenObtainPairView,
)

router = DefaultRouter()
router.register(r'accounts', AccountViewSet, basename='account')
router.register(r'cards', CardViewSet, basename='card')
router.register(r'transactions', TransactionViewSet, basename='transaction')

urlpatterns = [
    path('auth/register', RegisterView.as_view(), name='register'),
    path('auth/login', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me', me, name='me'),
    path('auth/verify-pin', verify_pin, name='verify_pin'),
    path('auth/profile', update_profile, name='update_profile'),
    path('auth/change-password', change_password, name='change_password'),
    path('dashboard/summary', dashboard_summary, name='dashboard_summary'),
    path('recipients', recipients, name='recipients'),
    path('transfer', transfer_money, name='transfer'),
    path('', include(router.urls)),
]
