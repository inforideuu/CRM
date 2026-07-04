import datetime
from django.db.models import Sum
from rest_framework import viewsets, status, serializers
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from core.models import Company, User
from core.serializers import CompanySerializer
from .models import SubscriptionPlan, SubscriptionPayment, Announcement, Lead, Customer
from .serializers import (
    SubscriptionPlanSerializer, SubscriptionPaymentSerializer, AnnouncementSerializer
)

class SuperAdminPermissionMixin:
    """
    Ensures only Super Admin role can access these administrative endpoints.
    """
    def get_permissions(self):
        self.permission_classes = [IsAuthenticated]
        permissions = super().get_permissions()
        # Verify user role is SUPER_ADMIN
        for permission in permissions:
            if not self.request.user or self.request.user.role != 'SUPER_ADMIN':
                self.permission_denied(self.request, message="Administrative access required.")
        return permissions


class SuperAdminDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'SUPER_ADMIN':
            return Response({"detail": "Permission denied"}, status=403)

        total_companies = Company.objects.count()
        active_companies = Company.objects.filter(subscription_status='ACTIVE').count()
        trial_companies = Company.objects.filter(subscription_plan='TRIAL').count()
        expired_subs = Company.objects.filter(subscription_status='EXPIRED').count()
        
        total_users = User.objects.count()
        
        # Monthly Revenue summation
        current_month = datetime.date.today().month
        monthly_rev = SubscriptionPayment.objects.filter(
            created_at__month=current_month,
            payment_status='PAID'
        ).aggregate(total=Sum('amount'))['total'] or 0.0

        # Dynamic Revenue History for Charts (Past 5 Months)
        revenue_history = []
        for i in range(4, -1, -1):
            date_threshold = datetime.date.today() - datetime.timedelta(days=i*30)
            month_name = date_threshold.strftime("%b")
            
            # Sum up actual payment records first
            month_revenue = SubscriptionPayment.objects.filter(
                created_at__month=date_threshold.month,
                payment_status='PAID'
            ).aggregate(total=Sum('amount'))['total'] or 0.0
            
            # If no transaction logs exist for this month, calculate dynamically
            # based on active companies created before or during this month
            if month_revenue == 0.0:
                companies_active = Company.objects.filter(created_at__lte=date_threshold)
                for comp in companies_active:
                    plan_price = 0.0
                    p_code = str(comp.subscription_plan or '').upper()
                    if p_code == 'BASIC':
                        plan_price = 7900.0
                    elif p_code in ['PROFESSIONAL', 'PREMIUM']:
                        plan_price = 19900.0
                    elif p_code == 'ENTERPRISE':
                        plan_price = 39900.0
                    month_revenue += plan_price
                    
            revenue_history.append({"month": month_name, "sales": float(month_revenue)})

        # Recent registrations
        recent_companies = Company.objects.order_by('-created_at')[:5]
        recent_regs = CompanySerializer(recent_companies, many=True).data

        # Mock system health telemetry
        health = {
            "cpu_load": 18,
            "memory_usage": "42%",
            "db_status": "Healthy",
            "api_status": "Optimal",
            "disk_free": "78%"
        }

        return Response({
            "metrics": {
                "total_companies": total_companies,
                "active_companies": active_companies,
                "trial_companies": trial_companies,
                "expired_subscriptions": expired_subs,
                "total_users": total_users,
                "monthly_revenue": float(monthly_rev)
            },
            "recent_registrations": recent_regs,
            "revenue_history": revenue_history,
            "system_health": health
        })


class SuperAdminCompanyViewSet(SuperAdminPermissionMixin, viewsets.ModelViewSet):
    queryset = Company.objects.all().order_by('-created_at')
    serializer_class = CompanySerializer

    def create(self, request, *args, **kwargs):
        name = request.data.get('name')
        domain = request.data.get('domain')
        subscription_plan = request.data.get('subscription_plan', 'BASIC')
        industry = request.data.get('industry', 'Software Companies')

        admin_name = request.data.get('admin_name', '')
        admin_email = request.data.get('admin_email')
        admin_password = request.data.get('admin_password')

        if not name or not domain:
            return Response({"detail": "Company name and domain are required."}, status=status.HTTP_400_BAD_REQUEST)

        company = Company.objects.create(
            name=name,
            domain=domain,
            subscription_plan=subscription_plan,
            subscription_status='ACTIVE',
            industry=industry
        )

        if admin_email and admin_password:
            first_name = ""
            last_name = ""
            if admin_name:
                parts = admin_name.split(' ', 1)
                first_name = parts[0]
                if len(parts) > 1:
                    last_name = parts[1]

            try:
                User.objects.create_user(
                    email=admin_email,
                    password=admin_password,
                    role='COMPANY_ADMIN',
                    first_name=first_name,
                    last_name=last_name,
                    company=company
                )
            except Exception as e:
                # Delete the company to prevent orphan record
                company.delete()
                return Response({"detail": f"Failed to create admin user: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)

        serializer = self.get_serializer(company)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['POST'])
    def toggle_suspension(self, request, pk=None):
        company = self.get_object()
        current_status = company.subscription_status
        next_status = 'SUSPENDED' if current_status == 'ACTIVE' else 'ACTIVE'
        company.subscription_status = next_status
        company.save()
        
        return Response({
            "status": "updated",
            "company_id": company.id,
            "subscription_status": next_status
        })

    @action(detail=True, methods=['GET'])
    def usage_stats(self, request, pk=None):
        company = self.get_object()
        user_count = User.objects.filter(company=company).count()
        lead_count = Lead.objects.filter(company=company).count()
        customer_count = Customer.objects.filter(company=company).count()
        
        return Response({
            "company_name": company.name,
            "users_used": user_count,
            "leads_used": lead_count,
            "customers_used": customer_count,
            "plan": company.subscription_plan
        })


class SubscriptionPlanViewSet(SuperAdminPermissionMixin, viewsets.ModelViewSet):
    queryset = SubscriptionPlan.objects.all().order_by('price')
    serializer_class = SubscriptionPlanSerializer


class SubscriptionPaymentViewSet(SuperAdminPermissionMixin, viewsets.ReadOnlyModelViewSet):
    queryset = SubscriptionPayment.objects.all().order_by('-created_at')
    serializer_class = SubscriptionPaymentSerializer


class AnnouncementViewSet(viewsets.ModelViewSet):
    queryset = Announcement.objects.all().order_by('-created_at')
    serializer_class = AnnouncementSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Regular users can view announcements. Only Super Admin can mutate.
        return super().get_queryset()

    def perform_create(self, serializer):
        if self.request.user.role != 'SUPER_ADMIN':
            self.permission_denied(self.request, message="Action restricted to Super Admin")
        serializer.save()


from core.models import SubscriptionRequest

class SubscriptionRequestSerializer(serializers.ModelSerializer):
    company_name = serializers.ReadOnlyField(source='company.name')
    current_plan = serializers.ReadOnlyField(source='company.subscription_plan')

    class Meta:
        model = SubscriptionRequest
        fields = ['id', 'company_name', 'current_plan', 'requested_plan', 'status', 'created_at', 'updated_at']


class SubscriptionRequestViewSet(SuperAdminPermissionMixin, viewsets.ModelViewSet):
    queryset = SubscriptionRequest.objects.all().order_by('-created_at')
    serializer_class = SubscriptionRequestSerializer

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        sub_req = self.get_object()
        if sub_req.status != 'PENDING':
            return Response({"detail": "This request is already resolved"}, status=status.HTTP_400_BAD_REQUEST)
        
        company = sub_req.company
        company.subscription_plan = sub_req.requested_plan
        company.save()
        
        sub_req.status = 'APPROVED'
        sub_req.save()
        return Response({"status": "APPROVED", "plan": company.subscription_plan})

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        sub_req = self.get_object()
        if sub_req.status != 'PENDING':
            return Response({"detail": "This request is already resolved"}, status=status.HTTP_400_BAD_REQUEST)
        
        sub_req.status = 'REJECTED'
        sub_req.save()
        return Response({"status": "REJECTED"})


import os
import json
from django.conf import settings

class SuperAdminMaintenanceView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return []
        return [IsAuthenticated()]

    def _get_status_file(self):
        return os.path.join(settings.BASE_DIR, 'maintenance_status.json')

    def get(self, request):
        file_path = self._get_status_file()
        enabled = False
        if os.path.exists(file_path):
            try:
                with open(file_path, 'r') as f:
                    data = json.load(f)
                    enabled = data.get('enabled', False)
            except Exception:
                pass
        return Response({"enabled": enabled})

    def post(self, request):
        if request.user.role != 'SUPER_ADMIN':
            return Response({"detail": "Permission denied"}, status=403)
        
        enabled = request.data.get('enabled', False)
        file_path = self._get_status_file()
        try:
            with open(file_path, 'w') as f:
                json.dump({"enabled": enabled}, f)
        except Exception as e:
            return Response({"detail": f"Failed to save status: {str(e)}"}, status=500)
            
        return Response({"enabled": enabled})
