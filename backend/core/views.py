from rest_framework import status, viewsets, generics
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from .models import Company, User, IndustryTemplate
from .serializers import CompanySerializer, UserSerializer, RegisterSerializer, IndustryTemplateSerializer
from rest_framework.decorators import action

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

class CompanyView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.company:
            return Response({"detail": "User has no company"}, status=status.HTTP_400_BAD_REQUEST)
        serializer = CompanySerializer(request.user.company)
        return Response(serializer.data)

    def put(self, request):
        if not request.user.company:
            return Response({"detail": "User has no company"}, status=status.HTTP_400_BAD_REQUEST)
        
        # Only company admins or super admins can configure the company settings
        if request.user.role not in ['COMPANY_ADMIN', 'SUPER_ADMIN']:
            return Response({"detail": "Permission denied"}, status=status.HTTP_403_FORBIDDEN)
            
        data = request.data.copy() if hasattr(request.data, 'copy') else dict(request.data)
        requested_plan = data.pop('subscription_plan', None)
        pending_request_created = False

        if requested_plan:
            if request.user.role == 'COMPANY_ADMIN':
                from .models import SubscriptionRequest
                SubscriptionRequest.objects.get_or_create(
                    company=request.user.company,
                    requested_plan=requested_plan,
                    status='PENDING'
                )
                pending_request_created = True
            else:
                data['subscription_plan'] = requested_plan

        serializer = CompanySerializer(request.user.company, data=data, partial=True)
        if serializer.is_valid():
            company = serializer.save()
            res_data = CompanySerializer(company).data
            if pending_request_created:
                res_data['pending_plan_request'] = True
            return Response(res_data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

from rest_framework.exceptions import PermissionDenied

class EmployeeViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user.company:
            return User.objects.none()
        return User.objects.filter(company=user.company)

    def check_permissions(self, request):
        super().check_permissions(request)
        if request.method not in ['GET', 'HEAD', 'OPTIONS']:
            if request.user.role != 'COMPANY_ADMIN':
                raise PermissionDenied("Only Company Admins can manage employees.")

    def perform_create(self, serializer):
        company = self.request.user.company
        if not company:
            raise PermissionDenied("User has no company.")

        plan_code = (company.subscription_plan or 'BASIC').upper()
        user_limit = 5
        
        # Check database SubscriptionPlan configurations
        from crm.models import SubscriptionPlan
        db_plan = SubscriptionPlan.objects.filter(name__icontains=plan_code).first()
        if db_plan:
            user_limit = db_plan.user_limit
        else:
            # Hardcoded fallbacks matching official package specifications
            if plan_code == 'TRIAL':
                user_limit = 3
            elif plan_code == 'BASIC':
                user_limit = 5
            elif plan_code == 'PROFESSIONAL' or plan_code == 'PREMIUM':
                user_limit = 20
            elif plan_code == 'ENTERPRISE':
                user_limit = 99999

        current_users = User.objects.filter(company=company).count()
        if current_users >= user_limit:
            raise PermissionDenied(f"Plan limit reached: Your subscription plan restricts you to a maximum of {user_limit} seats.")

        role = self.request.data.get('role', 'SALES_EXECUTIVE')
        user = serializer.save(company=company, role=role)
        password = self.request.data.get('password', 'CrmDefaultPass123!')
        user.set_password(password)
        user.save()

class IndustryTemplateViewSet(viewsets.ModelViewSet):
    queryset = IndustryTemplate.objects.all()
    serializer_class = IndustryTemplateSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

    @action(detail=True, methods=['post'])
    def clone(self, request, pk=None):
        template = self.get_object()
        new_name = request.data.get('name', f"{template.name} (Clone)")
        cloned = IndustryTemplate.objects.create(
            name=new_name,
            modules=template.modules,
            is_custom=True
        )
        serializer = self.get_serializer(cloned)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
