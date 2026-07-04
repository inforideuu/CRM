from rest_framework import permissions

class SubscriptionFeaturePermission(permissions.BasePermission):
    """
    Blocks access to specific database operations and modules based on the active
    SaaS subscription plan level of the company.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        view_name = view.__class__.__name__

        # Super Admin has access to all backend resources
        if request.user.role == 'SUPER_ADMIN':
            return True

        # Check global platform maintenance mode status
        import os
        import json
        from django.conf import settings
        file_path = os.path.join(settings.BASE_DIR, 'maintenance_status.json')
        if os.path.exists(file_path):
            try:
                with open(file_path, 'r') as f:
                    m_data = json.load(f)
                    if m_data.get('enabled', False) and request.user.role != 'SUPER_ADMIN':
                        return False
            except Exception:
                pass

        if not request.user.company:
            return False

        plan = request.user.company.subscription_plan
        status_val = request.user.company.subscription_status

        # If subscription is expired, block all mutation actions (write operations)
        if status_val == 'EXPIRED' and request.method not in permissions.SAFE_METHODS:
            return False

        # Resolve active features dictionary
        from crm.models import SubscriptionPlan
        db_plan = SubscriptionPlan.objects.filter(name__iexact=plan).first()
        if not db_plan:
            db_plan = SubscriptionPlan.objects.filter(name__icontains=plan).first()
        
        if db_plan:
            features = db_plan.features
        else:
            # Fallbacks
            if plan == 'ENTERPRISE':
                features = {"core_crm": True, "transactional": True, "industry": True, "automation": True, "ai_features": "AI Chatbot + All AI Features"}
            elif plan in ['PREMIUM', 'PROFESSIONAL']:
                features = {"core_crm": True, "transactional": True, "industry": True, "automation": False, "ai_features": "AI Chatbot Only"}
            else: # BASIC or TRIAL
                features = {"core_crm": True, "transactional": False, "industry": False, "automation": False, "ai_features": "No AI Features / Chatbots"}

        # Restrict Workflow Automation
        if view_name == 'AutomationRuleViewSet' and not features.get('automation', False):
            return False

        # Restrict Transactional modules
        transactional_views = ['QuotationViewSet', 'InvoiceViewSet', 'SupportTicketViewSet', 'HospitalBillViewSet']
        if view_name in transactional_views and not features.get('transactional', False):
            return False

        # Restrict Industry specific modules
        industry_views = ['CourseViewSet', 'AttendanceLogViewSet', 'AppointmentViewSet', 'MedicalRecordViewSet']
        if view_name in industry_views and not features.get('industry', False):
            return False

        # Restrict Core CRM modules
        core_crm_views = ['LeadViewSet', 'TaskViewSet', 'ContactViewSet', 'CustomerViewSet']
        if view_name in core_crm_views and not features.get('core_crm', True):
            return False

        return True
