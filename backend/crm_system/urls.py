from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from core.views import RegisterView, MeView, CompanyView, EmployeeViewSet, IndustryTemplateViewSet
from crm.views import (
    LeadViewSet, CustomerViewSet, TaskViewSet, QuotationViewSet,
    InvoiceViewSet, CommunicationLogViewSet, SupportTicketViewSet,
    AutomationRuleViewSet, DocumentViewSet, AuditLogViewSet, DashboardView,
    CourseViewSet, AttendanceLogViewSet,
    DoctorViewSet, AppointmentViewSet, MedicalRecordViewSet, HospitalBillViewSet,
    LabReportViewSet, AdmissionViewSet, DischargeViewSet
)
from crm.super_admin_views import (
    SuperAdminDashboardView, SuperAdminCompanyViewSet,
    SubscriptionPlanViewSet, SubscriptionPaymentViewSet, AnnouncementViewSet,
    SubscriptionRequestViewSet, SuperAdminMaintenanceView
)
from crm.ai_views import AICopilotView, AIInsightsView

router = DefaultRouter()
router.register(r'employees', EmployeeViewSet, basename='employee')
router.register(r'leads', LeadViewSet, basename='lead')
router.register(r'customers', CustomerViewSet, basename='customer')
router.register(r'tasks', TaskViewSet, basename='task')
router.register(r'quotations', QuotationViewSet, basename='quotation')
router.register(r'invoices', InvoiceViewSet, basename='invoice')
router.register(r'communications', CommunicationLogViewSet, basename='communication')
router.register(r'tickets', SupportTicketViewSet, basename='ticket')
router.register(r'automation-rules', AutomationRuleViewSet, basename='automation-rule')
router.register(r'documents', DocumentViewSet, basename='document')
router.register(r'audit-logs', AuditLogViewSet, basename='audit-log')
router.register(r'courses', CourseViewSet, basename='course')
router.register(r'attendance-logs', AttendanceLogViewSet, basename='attendance-log')
router.register(r'doctors', DoctorViewSet, basename='doctor')
router.register(r'appointments', AppointmentViewSet, basename='appointment')
router.register(r'medical-records', MedicalRecordViewSet, basename='medical-record')
router.register(r'hospital-bills', HospitalBillViewSet, basename='hospital-bill')
router.register(r'lab-reports', LabReportViewSet, basename='lab-report')
router.register(r'admissions', AdmissionViewSet, basename='admission')
router.register(r'discharges', DischargeViewSet, basename='discharge')


# Super Admin endpoints
router.register(r'super-admin/companies', SuperAdminCompanyViewSet, basename='sa-companies')
router.register(r'super-admin/plans', SubscriptionPlanViewSet, basename='sa-plans')
router.register(r'super-admin/payments', SubscriptionPaymentViewSet, basename='sa-payments')
router.register(r'super-admin/announcements', AnnouncementViewSet, basename='sa-announcements')
router.register(r'super-admin/industry-templates', IndustryTemplateViewSet, basename='sa-industry-templates')
router.register(r'super-admin/subscription-requests', SubscriptionRequestViewSet, basename='sa-subscription-requests')

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Auth endpoints
    path('api/auth/register/', RegisterView.as_view(), name='auth_register'),
    path('api/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/me/', MeView.as_view(), name='auth_me'),
    
    # Company Config
    path('api/company/', CompanyView.as_view(), name='company_settings'),
    
    # Dashboard stats
    path('api/dashboard/', DashboardView.as_view(), name='dashboard_metrics'),
    
    # Super Admin Dashboard
    path('api/super-admin/dashboard/', SuperAdminDashboardView.as_view(), name='sa_dashboard_metrics'),
    path('api/super-admin/maintenance/', SuperAdminMaintenanceView.as_view(), name='sa_maintenance'),
    
    # AI Copilot Global Chat
    path('api/ai/copilot/', AICopilotView.as_view(), name='ai_copilot_chat'),
    path('api/ai/insights/', AIInsightsView.as_view(), name='ai_insights'),
    
    # Router API
    path('api/', include(router.urls)),
]
