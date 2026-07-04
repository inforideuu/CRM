from rest_framework import serializers
from .models import Company, User, IndustryTemplate

class IndustryTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = IndustryTemplate
        fields = '__all__'

class CompanySerializer(serializers.ModelSerializer):
    industry_template_details = IndustryTemplateSerializer(source='industry_template', read_only=True)
    subscription_plan_details = serializers.SerializerMethodField()

    class Meta:
        model = Company
        fields = ['id', 'name', 'domain', 'subscription_plan', 'subscription_status', 'industry', 'industry_template', 'industry_template_details', 'subscription_plan_details', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_subscription_plan_details(self, obj):
        from crm.models import SubscriptionPlan
        plan_code = (obj.subscription_plan or 'BASIC').upper()
        plan = SubscriptionPlan.objects.filter(name__iexact=plan_code).first()
        if not plan:
            plan = SubscriptionPlan.objects.filter(name__icontains=plan_code).first()
        if plan:
            return {
                "name": plan.name,
                "price": float(plan.price),
                "user_limit": plan.user_limit,
                "lead_limit": plan.lead_limit,
                "customer_limit": plan.customer_limit,
                "duration_days": plan.duration_days,
                "features": plan.features,
            }
        
        # Fallback values if plan is not in DB:
        if plan_code == 'BASIC':
            return {
                "features": {
                    "core_crm": True,
                    "transactional": False,
                    "industry": False,
                    "automation": False,
                    "ai_features": "No AI Features / Chatbots"
                }
            }
        elif plan_code == 'PREMIUM' or plan_code == 'PROFESSIONAL':
            return {
                "features": {
                    "core_crm": True,
                    "transactional": True,
                    "industry": True,
                    "automation": False,
                    "ai_features": "AI Chatbot Only"
                }
            }
        elif plan_code == 'ENTERPRISE':
            return {
                "features": {
                    "core_crm": True,
                    "transactional": True,
                    "industry": True,
                    "automation": True,
                    "ai_features": "AI Chatbot + All AI Features"
                }
            }
        else: # TRIAL
            return {
                "features": {
                    "core_crm": True,
                    "transactional": False,
                    "industry": False,
                    "automation": False,
                    "ai_features": "No AI Features / Chatbots"
                }
            }

class UserSerializer(serializers.ModelSerializer):
    company = CompanySerializer(read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'role', 'phone', 'two_factor_enabled', 'company']
        read_only_fields = ['id', 'role']

    def create(self, validated_data):
        email = validated_data.get('email')
        validated_data['username'] = email
        return super().create(validated_data)

class RegisterSerializer(serializers.Serializer):
    company_name = serializers.CharField(max_length=255)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(max_length=150, required=False)
    last_name = serializers.CharField(max_length=150, required=False)
    industry = serializers.CharField(max_length=100, required=False, default='SaaS Company')

    def create(self, validated_data):
        # Look up or set the default industry template if matching exists
        industry_name = validated_data.get('industry', 'SaaS Company')
        try:
            industry_template = IndustryTemplate.objects.filter(name=industry_name).first()
        except Exception:
            industry_template = None

        email = validated_data.get('email', '')
        domain = email.split('@')[1] if '@' in email else ''

        # Create company
        company = Company.objects.create(
            name=validated_data['company_name'],
            domain=domain,
            subscription_plan='TRIAL',
            subscription_status='PENDING',
            industry=industry_name,
            industry_template=industry_template
        )
        # Create user as COMPANY_ADMIN
        user = User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role='COMPANY_ADMIN',
            company=company
        )
        return user
