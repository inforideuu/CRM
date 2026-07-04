import datetime
from django.db.models import Sum, Count, Q
from django.utils import timezone
from django.contrib.auth import get_user_model
from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from .models import (
    Lead, Customer, Task, Quotation, Invoice, 
    CommunicationLog, SupportTicket, AutomationRule, Document, AuditLog, Course, AttendanceLog,
    Doctor, Appointment, MedicalRecord, HospitalBill, LabReport, Admission, Discharge
)

User = get_user_model()
from .serializers import (
    LeadSerializer, CustomerSerializer, TaskSerializer, QuotationSerializer, 
    InvoiceSerializer, CommunicationLogSerializer, SupportTicketSerializer, 
    AutomationRuleSerializer, DocumentSerializer, AuditLogSerializer, CourseSerializer, AttendanceLogSerializer,
    DoctorSerializer, AppointmentSerializer, MedicalRecordSerializer, HospitalBillSerializer,
    LabReportSerializer, AdmissionSerializer, DischargeSerializer
)

from core.permissions import SubscriptionFeaturePermission

class BaseTenantViewSet(viewsets.ModelViewSet):
    """
    Base viewset that automatically filters queries by user's company tenant
    and forces the company key on save.
    """
    permission_classes = [IsAuthenticated, SubscriptionFeaturePermission]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'SUPER_ADMIN':
            return self.model.objects.all()
        if not user.company:
            return self.model.objects.none()
        return self.model.objects.filter(company=user.company)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)
        
        # Log action
        AuditLog.objects.create(
            company=self.request.user.company,
            user=self.request.user,
            action=f"Created {self.model.__name__}",
            details=f"Created record in {self.model.__name__}"
        )

    def perform_update(self, serializer):
        serializer.save()
        
        # Log action
        AuditLog.objects.create(
            company=self.request.user.company,
            user=self.request.user,
            action=f"Updated {self.model.__name__}",
            details=f"Updated record in {self.model.__name__}"
        )


class LeadViewSet(BaseTenantViewSet):
    model = Lead
    serializer_class = LeadSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'SUPER_ADMIN':
            return Lead.objects.all().order_by('-created_at')
        if not user.company:
            return Lead.objects.none()
        
        qs = Lead.objects.filter(company=user.company)
        if user.role == 'SALES_EXECUTIVE':
            return qs.filter(
                Q(assigned_to=user) | 
                Q(assigned_to__isnull=True, status__in=['PROPERTY_ENQUIRY', 'NEW_LEAD', 'NEW', 'TRAVEL_ENQUIRY'])
            ).order_by('-created_at')
        return qs.order_by('-created_at')

    def check_permissions(self, request):
        super().check_permissions(request)
        if request.method not in ['GET', 'HEAD', 'OPTIONS']:
            is_schools = request.user.company and request.user.company.industry in ['Schools & Colleges', 'Training Institutes']
            is_software = request.user.company and request.user.company.industry == 'Software Companies'
            is_travel = request.user.company and request.user.company.industry == 'Travel Agencies'
            is_real_estate = request.user.company and request.user.company.industry == 'Real Estate'
            if request.user.role == 'SUPPORT_EXECUTIVE' and not is_schools and not is_software and not is_travel and not is_real_estate:
                raise PermissionDenied("Support Executives have View Only access to leads.")

    def perform_create(self, serializer):
        # Auto Lead Scoring logic based on fields
        score = 10
        data = self.request.data
        if data.get('email') and '@' in data.get('email'):
            score += 20
        if data.get('phone'):
            score += 20
        if data.get('company_name'):
            score += 15
        if data.get('source') in ['Referral', 'Inbound Contact', 'Partner']:
            score += 25
        serializer.save(company=self.request.user.company, score=min(score, 100))

    def perform_update(self, serializer):
        instance = serializer.save()
        if instance.status == 'WON':
            if not Customer.objects.filter(lead=instance).exists():
                Customer.objects.create(
                    company=instance.company,
                    lead=instance,
                    name=instance.name,
                    email=instance.email,
                    phone=instance.phone or '9999999999',
                    health_score=100,
                    churn_probability=0,
                    relationship_strength='STRONG',
                    notes='Auto-converted from converted Lead.'
                )

    @action(detail=False, methods=['POST'])
    def import_leads(self, request):
        if request.user.role == 'SUPPORT_EXECUTIVE':
            raise PermissionDenied("Support Executives cannot import leads.")
        leads_data = request.data.get('leads', [])
        imported = []
        for lead_dict in leads_data:
            lead_dict['company'] = request.user.company
            lead = Lead.objects.create(
                company=request.user.company,
                name=lead_dict.get('name', 'Imported Lead'),
                email=lead_dict.get('email', 'imported@example.com'),
                phone=lead_dict.get('phone', ''),
                company_name=lead_dict.get('company_name', ''),
                status=lead_dict.get('status', 'NEW'),
                source=lead_dict.get('source', 'CSV Import'),
                score=int(lead_dict.get('score', 40)),
                course_interested=lead_dict.get('course_interested', ''),
                academic_year=lead_dict.get('academic_year', ''),
                parent_name=lead_dict.get('parent_name', ''),
                parent_mobile=lead_dict.get('parent_mobile', ''),
                city=lead_dict.get('city', ''),
                remarks=lead_dict.get('remarks', '')
            )
            imported.append(LeadSerializer(lead).data)
        return Response({"status": "imported", "count": len(imported), "data": imported})


class CustomerViewSet(BaseTenantViewSet):
    model = Customer
    serializer_class = CustomerSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'SUPER_ADMIN':
            return Customer.objects.all()
        if not user.company:
            return Customer.objects.none()
        
        # Auto-convert any WON leads that are missing a Customer record
        won_leads = Lead.objects.filter(company=user.company, status='WON')
        for wl in won_leads:
            if not Customer.objects.filter(lead=wl).exists():
                Customer.objects.create(
                    company=wl.company,
                    lead=wl,
                    name=wl.name,
                    email=wl.email,
                    phone=wl.phone or '9999999999',
                    health_score=100,
                    churn_probability=0,
                    relationship_strength='STRONG',
                    notes='Auto-converted from converted Lead.'
                )

        qs = Customer.objects.filter(company=user.company)
        if user.role == 'SALES_EXECUTIVE':
            return qs.filter(Q(lead__assigned_to=user) | Q(lead__isnull=True))
        return qs


class TaskViewSet(BaseTenantViewSet):
    model = Task
    serializer_class = TaskSerializer

    def get_queryset(self):
        return super().get_queryset().order_by('due_date')


class QuotationViewSet(BaseTenantViewSet):
    model = Quotation
    serializer_class = QuotationSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'SUPER_ADMIN':
            return Quotation.objects.all()
        if not user.company:
            return Quotation.objects.none()
        
        if user.role == 'SUPPORT_EXECUTIVE':
            return Quotation.objects.filter(company=user.company)
            
        qs = Quotation.objects.filter(company=user.company)
        if user.role == 'SALES_EXECUTIVE':
            if user.company.industry in ['Real Estate', 'Travel Agencies']:
                return qs
            return qs.filter(Q(lead__assigned_to=user) | Q(customer__lead__assigned_to=user))
        return qs

    def check_permissions(self, request):
        super().check_permissions(request)
        if request.user.role == 'SUPPORT_EXECUTIVE' and request.method not in ['GET', 'HEAD', 'OPTIONS']:
            raise PermissionDenied("Support Executives do not have edit access to Quotations.")

    def calculate_totals(self, items):
        if 'total' in self.request.data:
            try:
                return float(self.request.data.get('subtotal', 0.0)), float(self.request.data.get('tax', 0.0)), float(self.request.data.get('total', 0.0))
            except (ValueError, TypeError):
                pass
        subtotal = 0.0
        for item in items:
            qty = float(item.get('qty', 1))
            price = float(item.get('price', 0.0))
            subtotal += qty * price
        tax = subtotal * 0.10 # 10% standard tax
        total = subtotal + tax
        return subtotal, tax, total

    def perform_create(self, serializer):
        items = self.request.data.get('items', [])
        subtotal, tax, total = self.calculate_totals(items)
        serializer.save(
            company=self.request.user.company,
            subtotal=subtotal,
            tax=tax,
            total=total
        )

    def perform_update(self, serializer):
        items = self.request.data.get('items', serializer.instance.items)
        subtotal, tax, total = self.calculate_totals(items)
        serializer.save(
            subtotal=subtotal,
            tax=tax,
            total=total
        )


class InvoiceViewSet(BaseTenantViewSet):
    model = Invoice
    serializer_class = InvoiceSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'SUPER_ADMIN':
            return Invoice.objects.all()
        if not user.company:
            return Invoice.objects.none()
        
        is_schools = user.company.industry in ['Schools & Colleges', 'Training Institutes']
        is_travel = user.company.industry == 'Travel Agencies'
        if user.role == 'SUPPORT_EXECUTIVE' and not is_schools and not is_travel:
            return Invoice.objects.none()
            
        qs = Invoice.objects.filter(company=user.company)
        if user.role == 'SALES_EXECUTIVE':
            return qs.filter(Q(customer__lead__assigned_to=user) | Q(lead__assigned_to=user))
        return qs

    def check_permissions(self, request):
        super().check_permissions(request)
        is_schools = request.user.company and request.user.company.industry in ['Schools & Colleges', 'Training Institutes']
        is_travel = request.user.company and request.user.company.industry == 'Travel Agencies'
        if request.user.role == 'SUPPORT_EXECUTIVE' and not is_schools and not is_travel:
            raise PermissionDenied("Support Executives do not have access to Invoices.")

    def calculate_totals(self, items):
        if 'total' in self.request.data:
            try:
                return float(self.request.data.get('subtotal', 0.0)), float(self.request.data.get('tax', 0.0)), float(self.request.data.get('total', 0.0))
            except (ValueError, TypeError):
                pass
        subtotal = 0.0
        for item in items:
            qty = float(item.get('qty', 1))
            price = float(item.get('price', 0.0))
            subtotal += qty * price
        tax = subtotal * 0.10
        total = subtotal + tax
        return subtotal, tax, total

    def perform_create(self, serializer):
        items = self.request.data.get('items', [])
        subtotal, tax, total = self.calculate_totals(items)
        invoice_number = self.request.data.get('invoice_number')
        if not invoice_number:
            import random
            invoice_number = f"INV-{random.randint(100000, 999999)}"
        
        lead_id = self.request.data.get('lead')
        customer = None
        if lead_id:
            customer = Customer.objects.filter(lead_id=lead_id).first()

        serializer.save(
            company=self.request.user.company,
            customer=customer,
            invoice_number=invoice_number,
            subtotal=subtotal,
            tax=tax,
            total=total
        )

    @action(detail=False, methods=['POST'])
    def convert_quote(self, request):
        is_schools = request.user.company and request.user.company.industry in ['Schools & Colleges', 'Training Institutes']
        if request.user.role == 'SUPPORT_EXECUTIVE' and not is_schools:
            raise PermissionDenied("Support Executives do not have access to Invoices.")
        quote_id = request.data.get('quote_id')
        try:
            quote = Quotation.objects.get(id=quote_id, company=request.user.company)
            # Find customer or create one from lead
            customer = quote.customer
            if not customer and quote.lead:
                customer, _ = Customer.objects.get_or_create(
                    company=request.user.company,
                    email=quote.lead.email,
                    defaults={
                        'name': quote.lead.name,
                        'phone': quote.lead.phone,
                        'company_details': {"company_name": quote.lead.company_name}
                    }
                )
            
            invoice = Invoice.objects.create(
                company=request.user.company,
                customer=customer,
                invoice_number=f"INV-{quote.quote_number.split('-')[-1] or datetime.datetime.now().strftime('%M%S')}",
                quotation=quote,
                items=quote.items,
                subtotal=quote.subtotal,
                tax=quote.tax,
                total=quote.total,
                status='UNPAID',
                due_date=timezone.now() + datetime.timedelta(days=15),
                project_name=quote.project_name,
                project_type=quote.project_type,
                payment_terms=quote.payment_terms,
                delivery_timeline=quote.delivery_timeline,
                terms_conditions=quote.terms_conditions
            )
            quote.status = 'APPROVED'
            quote.save()
            return Response(InvoiceSerializer(invoice).data, status=status.HTTP_201_CREATED)
        except Quotation.DoesNotExist:
            return Response({"error": "Quotation not found"}, status=status.HTTP_404_NOT_FOUND)


class CommunicationLogViewSet(BaseTenantViewSet):
    model = CommunicationLog
    serializer_class = CommunicationLogSerializer

    @action(detail=False, methods=['POST'])
    def simulate_message(self, request):
        log_type = request.data.get('type') # EMAIL, WHATSAPP, SMS
        recipient = request.data.get('recipient')
        subject = request.data.get('subject', '')
        content = request.data.get('content')
        lead_id = request.data.get('lead_id')
        customer_id = request.data.get('customer_id')

        # Create log
        log = CommunicationLog.objects.create(
            company=request.user.company,
            type=log_type,
            sender=request.user.email,
            recipient=recipient,
            subject=subject,
            content=content,
            status='SENT',
            lead_id=lead_id,
            customer_id=customer_id
        )

        # Simulate instant deliver confirmation
        log.status = 'DELIVERED'
        log.save()

        # Simulated auto-responses to give an interactive feel
        if "hello" in content.lower() or "price" in content.lower():
            # Trigger auto reply in 1 second
            CommunicationLog.objects.create(
                company=request.user.company,
                type=log_type,
                sender=recipient,
                recipient=request.user.email,
                subject=f"Re: {subject}" if subject else "Auto Reply",
                content="Thank you for your message. An executive will get back to you shortly.",
                status='DELIVERED',
                lead_id=lead_id,
                customer_id=customer_id
            )

        return Response(CommunicationLogSerializer(log).data, status=status.HTTP_201_CREATED)


class SupportTicketViewSet(BaseTenantViewSet):
    model = SupportTicket
    serializer_class = SupportTicketSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'SUPER_ADMIN':
            return SupportTicket.objects.all()
        if not user.company:
            return SupportTicket.objects.none()
        
        if user.role == 'SALES_EXECUTIVE':
            return SupportTicket.objects.none()
            
        qs = SupportTicket.objects.filter(company=user.company)
        return qs

    def check_permissions(self, request):
        super().check_permissions(request)
        if request.user.role == 'SALES_EXECUTIVE':
            raise PermissionDenied("Sales Executives do not have access to Support Tickets.")

    def perform_create(self, serializer):
        priority = self.request.data.get('priority', 'MEDIUM').upper()
        sla_hours = 12
        if priority == 'LOW':
            sla_hours = 24
        elif priority == 'MEDIUM':
            sla_hours = 12
        elif priority == 'HIGH':
            sla_hours = 4
        elif priority == 'CRITICAL':
            sla_hours = 1

        company = self.request.user.company
        year = timezone.now().year
        prefix = f"TKT-{year}-"
        
        # Get max ticket number matching prefix for this company
        tickets = SupportTicket.objects.filter(company=company, ticket_number__startswith=prefix)
        max_num = 0
        for t in tickets:
            if t.ticket_number:
                try:
                    num = int(t.ticket_number.replace(prefix, ''))
                    if num > max_num:
                        max_num = num
                except ValueError:
                    pass
        
        ticket_number = f"{prefix}{str(max_num + 1).zfill(3)}"
        
        # Initial timeline entry
        user_email = self.request.user.email
        initial_timeline = [
            {
                "timestamp": timezone.now().isoformat(),
                "action": "TICKET_CREATED",
                "user": user_email,
                "detail": f"Ticket created with status OPEN. Assigned priority {priority}."
            }
        ]

        serializer.save(
            company=company,
            ticket_number=ticket_number,
            sla_deadline=timezone.now() + datetime.timedelta(hours=sla_hours),
            timeline=initial_timeline
        )


class AutomationRuleViewSet(BaseTenantViewSet):
    model = AutomationRule
    serializer_class = AutomationRuleSerializer


class DocumentViewSet(BaseTenantViewSet):
    model = Document
    serializer_class = DocumentSerializer


class AuditLogViewSet(BaseTenantViewSet):
    model = AuditLog
    serializer_class = AuditLogSerializer

    def perform_create(self, serializer):
        serializer.save(
            company=self.request.user.company,
            user=self.request.user
        )


class CourseViewSet(BaseTenantViewSet):
    model = Course
    serializer_class = CourseSerializer


class AttendanceLogViewSet(BaseTenantViewSet):
    model = AttendanceLog
    serializer_class = AttendanceLogSerializer


class DoctorViewSet(BaseTenantViewSet):
    model = Doctor
    serializer_class = DoctorSerializer


class AppointmentViewSet(BaseTenantViewSet):
    model = Appointment
    serializer_class = AppointmentSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.role == 'DOCTOR':
            return qs.filter(doctor__email=user.email)
        return qs


class MedicalRecordViewSet(BaseTenantViewSet):
    model = MedicalRecord
    serializer_class = MedicalRecordSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.role == 'DOCTOR':
            return qs.filter(doctor__email=user.email)
        return qs


class HospitalBillViewSet(BaseTenantViewSet):
    model = HospitalBill
    serializer_class = HospitalBillSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.role == 'DOCTOR':
            return qs.filter(doctor__email=user.email)
        return qs



class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        if not company:
            return Response({"error": "Tenant context not found"}, status=400)

        user = request.user
        role = user.role

        if company.industry == 'Hospitals':
            patients = Customer.objects.filter(company=company)
            appointments = Appointment.objects.filter(company=company)
            doctors = Doctor.objects.filter(company=company)
            records = MedicalRecord.objects.filter(company=company)
            bills = HospitalBill.objects.filter(company=company)
            
            today = timezone.localdate()
            this_month = timezone.now().month
            this_year = timezone.now().year
            
            recent_logs = AuditLog.objects.filter(company=company).order_by('-created_at')[:5]
            recent_activities = []
            for log in recent_logs:
                recent_activities.append({
                    "id": str(log.id),
                    "type": "EMAIL" if "Payment" not in log.action else "WHATSAPP",
                    "message": f"{log.action}: {log.details or ''}",
                    "timestamp": log.created_at
                })
                
            monthly_sales = []
            for i in range(5, -1, -1):
                date_threshold = timezone.now() - datetime.timedelta(days=i*30)
                month_name = date_threshold.strftime("%b")
                month_val = appointments.filter(date__month=date_threshold.month).count()
                monthly_sales.append({"month": month_name, "revenue": month_val})
                
            # Team Performance for Doctors
            team_members = Doctor.objects.filter(company=company)
            team_performance = []
            for member in team_members:
                completed_appts = appointments.filter(doctor=member, status='COMPLETED').count()
                total_appts = appointments.filter(doctor=member).count()
                team_performance.append({
                    "name": f"Dr. {member.name}",
                    "won_leads": completed_appts,
                    "completed_tasks": total_appts,
                    "role_label": member.specialization
                })

            if role == 'COMPANY_ADMIN' or role == 'SUPER_ADMIN':
                outstanding = bills.filter(status='PENDING').aggregate(sum_total=Sum('pending_amount'))['sum_total'] or 0.0
                revenue = bills.filter(status='PAID').aggregate(sum_total=Sum('total_amount'))['sum_total'] or 0.0
                discharges = appointments.filter(status='COMPLETED', date__month=this_month, date__year=this_year).count()
                
                return Response({
                    "role": role,
                    "metrics": {
                        "total_patients": patients.count(),
                        "scheduled_appointments": appointments.filter(date=today, status='SCHEDULED').count(),
                        "active_doctors": doctors.filter(status='ACTIVE').count(),
                        "outstanding_revenue": float(outstanding),
                        "total_revenue": float(revenue),
                        "monthly_discharges": discharges
                    },
                    "monthly_sales": monthly_sales,
                    "team_performance": team_performance,
                    "recent_activities": recent_activities
                })
                
            elif role == 'SALES_EXECUTIVE':
                return Response({
                    "role": role,
                    "metrics": {
                        "total_patients": patients.count(),
                        "scheduled_appointments": appointments.filter(date=today, status='SCHEDULED').count(),
                        "checked_in_today": appointments.filter(date=today, status='CHECKED_IN').count()
                    },
                    "monthly_sales": monthly_sales,
                    "recent_activities": recent_activities
                })
                
            elif role == 'MANAGER':
                return Response({
                    "role": role,
                    "metrics": {
                        "active_doctors": doctors.filter(status='ACTIVE').count(),
                        "total_records": records.count(),
                        "pending_reviews": appointments.filter(status='CHECKED_IN').count()
                    },
                    "monthly_sales": monthly_sales,
                    "team_performance": team_performance,
                    "recent_activities": recent_activities
                })
                
            elif role == 'SUPPORT_EXECUTIVE' or role == 'DOCTOR':
                if role == 'DOCTOR':
                    my_appointments = appointments.filter(doctor__email=user.email)
                    my_records = records.filter(doctor__email=user.email)
                    followups = my_appointments.filter(visit_type='FOLLOW_UP').count()
                    scheduled_appts = my_appointments.filter(date=today, status='SCHEDULED').count()
                    total_med_recs = my_records.count()
                else:
                    followups = appointments.filter(visit_type='FOLLOW_UP').count()
                    scheduled_appts = appointments.filter(date=today, status='SCHEDULED').count()
                    total_med_recs = records.count()

                return Response({
                    "role": role,
                    "metrics": {
                        "scheduled_appointments": scheduled_appts,
                        "medical_records": total_med_recs,
                        "patient_followups": followups
                    },
                    "monthly_sales": monthly_sales,
                    "recent_activities": recent_activities
                })

        if company.industry == 'Software Companies' and role == 'DOCTOR':
            invoices = Invoice.objects.filter(company=company)
            revenue = invoices.filter(status='PAID').aggregate(sum_total=Sum('total'))['sum_total'] or 0.0
            outstanding = invoices.filter(status='UNPAID').aggregate(sum_total=Sum('total'))['sum_total'] or 0.0
            
            monthly_sales = []
            for i in range(5, -1, -1):
                date_threshold = timezone.now() - datetime.timedelta(days=i*30)
                month_name = date_threshold.strftime("%b")
                month_revenue = invoices.filter(created_at__month=date_threshold.month, status='PAID').aggregate(sum_total=Sum('total'))['sum_total'] or 0.0
                monthly_sales.append({"month": month_name, "revenue": float(month_revenue)})
                
            # Dynamic team performance
            team_members = User.objects.filter(company=company)
            team_performance = []
            for member in team_members:
                assigned_leads_won = Lead.objects.filter(company=company, assigned_to=member, status='WON').count()
                completed_tasks = Task.objects.filter(company=company, assigned_to=member, status='COMPLETED').count()
                team_performance.append({
                    "name": f"{member.first_name} {member.last_name}" if member.first_name else member.email,
                    "won_leads": assigned_leads_won,
                    "completed_tasks": completed_tasks
                })

            # Dynamic recent activities using AuditLog
            recent_logs = AuditLog.objects.filter(company=company).order_by('-created_at')[:5]
            recent_activities = []
            for log in recent_logs:
                recent_activities.append({
                    "id": str(log.id),
                    "type": "EMAIL" if "Quotation" in log.action or "Invoice" in log.action else "WHATSAPP",
                    "message": f"{log.action}: {log.details or ''}",
                    "timestamp": log.created_at
                })

            return Response({
                "role": role,
                "metrics": {
                    "revenue": float(revenue),
                    "outstanding_revenue": float(outstanding),
                    "invoice_count": invoices.count(),
                    "unpaid_invoices": invoices.filter(status='UNPAID').count(),
                },
                "monthly_sales": monthly_sales,
                "team_performance": team_performance,
                "recent_activities": recent_activities
            })

        # Base querysets
        leads = Lead.objects.filter(company=company)
        customers = Customer.objects.filter(company=company)
        tasks = Task.objects.filter(company=company)
        invoices = Invoice.objects.filter(company=company)
        tickets = SupportTicket.objects.filter(company=company)

        if company.industry == 'Real Estate':
            # Real Estate metrics
            total_leads = leads.count()
            listings = Quotation.objects.filter(company=company)
            active_listings = listings.filter(status__in=['DRAFT', 'SENT']).count()
            
            # Total booked value
            total_booked_value = invoices.filter(status__in=['PAID', 'UNPAID']).aggregate(sum_total=Sum('total'))['sum_total'] or 0.0
            
            # Site visits completed
            site_visits_completed = leads.filter(site_visit_status='COMPLETED').count()
            
            # Collection rate
            total_billed = invoices.aggregate(sum_total=Sum('total'))['sum_total'] or 0.0
            total_collected = invoices.filter(status='PAID').aggregate(sum_total=Sum('total'))['sum_total'] or 0.0
            collection_rate = round((float(total_collected) / float(total_billed) * 100), 1) if total_billed > 0 else 100.0

            # Revenue Analytics Trend
            monthly_sales = []
            for i in range(5, -1, -1):
                date_threshold = timezone.now() - datetime.timedelta(days=i*30)
                month_name = date_threshold.strftime("%b")
                month_revenue = invoices.filter(created_at__month=date_threshold.month, status='PAID').aggregate(sum_total=Sum('total'))['sum_total'] or 0.0
                monthly_sales.append({"month": month_name, "revenue": float(month_revenue)})

            # Team Performance
            team_members = User.objects.filter(company=company)
            team_performance = []
            for member in team_members:
                assigned_leads = leads.filter(assigned_to=member)
                member_visits = assigned_leads.filter(site_visit_status='COMPLETED').count()
                member_bookings = assigned_leads.filter(status__in=['BOOKING_CONFIRMED', 'CUSTOMER_HANDOVER']).count()
                team_performance.append({
                    "name": f"{member.first_name} {member.last_name}" if member.first_name else member.email,
                    "won_leads": member_bookings,
                    "completed_tasks": member_visits
                })

            # Real-time activity feed using AuditLog
            recent_logs = AuditLog.objects.filter(company=company).order_by('-created_at')[:5]
            recent_activities = []
            for log in recent_logs:
                recent_activities.append({
                    "id": str(log.id),
                    "type": "EMAIL" if "Quotation" in log.action or "Invoice" in log.action else "WHATSAPP",
                    "message": f"{log.action}: {log.details or ''}",
                    "timestamp": log.created_at
                })

            return Response({
                "role": role,
                "metrics": {
                    "active_listings": active_listings,
                    "total_booked_value": float(total_booked_value),
                    "site_visits_completed": site_visits_completed,
                    "collection_rate": collection_rate,
                    "total_leads": total_leads
                },
                "monthly_sales": monthly_sales,
                "team_performance": team_performance,
                "recent_activities": recent_activities
            })

        is_school = company.industry in ['Schools & Colleges', 'Training Institutes']
        school_won_statuses = ['WON', 'ADMISSION_APPROVED', 'STUDENT_CREATED', 'BATCH_ASSIGNED', 'ENROLLED']

        if role == 'SUPPORT_EXECUTIVE':
            # Support metrics (Personal support context)
            my_tickets = tickets.filter(assigned_to=user)
            total_tickets = my_tickets.count()
            open_tickets = my_tickets.exclude(status='RESOLVED').count()
            resolved_tickets = my_tickets.filter(status='RESOLVED').count()
            pending_tasks = tasks.filter(assigned_to=user, status='PENDING').count()
            
            # SLA compliance calculation
            sla_breaches = my_tickets.filter(status='OPEN', sla_deadline__lt=timezone.now()).count()
            sla_compliance = 100
            if total_tickets > 0:
                sla_compliance = round(((total_tickets - sla_breaches) / total_tickets) * 100, 1)

            # Ticket volume history
            ticket_volume = []
            for i in range(5, -1, -1):
                date_threshold = timezone.now() - datetime.timedelta(days=i*30)
                month_name = date_threshold.strftime("%b")
                month_tickets = my_tickets.filter(created_at__month=date_threshold.month).count()
                ticket_volume.append({"month": month_name, "tickets": month_tickets})

            # Recent activities for support
            if is_school:
                recent_logs = AuditLog.objects.filter(company=company, action__in=['Attendance Logging', 'Certificate Issuance']).order_by('-created_at')[:5]
                recent_activities = []
                for log in recent_logs:
                    recent_activities.append({
                        "id": str(log.id),
                        "type": "EMAIL",
                        "message": f"{log.action}: {log.details or ''}",
                        "timestamp": log.created_at
                    })
            else:
                recent_logs = CommunicationLog.objects.filter(company=company).order_by('-created_at')[:5]
                recent_activities = []
                for log in recent_logs:
                    recent_activities.append({
                        "id": str(log.id),
                        "type": log.type,
                        "message": f"Support contact to {log.recipient}",
                        "timestamp": log.created_at
                    })

            return Response({
                "role": role,
                "metrics": {
                    "total_tickets": total_tickets,
                    "open_tickets": open_tickets,
                    "resolved_tickets": resolved_tickets,
                    "pending_tasks": pending_tasks,
                    "sla_compliance": sla_compliance
                },
                "ticket_volume": ticket_volume,
                "recent_activities": recent_activities
            })

        elif role == 'SALES_EXECUTIVE':
            # Sales metrics (Personal sales context)
            my_leads = leads.filter(assigned_to=user)
            my_customers = customers.filter(lead__assigned_to=user)
            my_tasks = tasks.filter(assigned_to=user)
            my_invoices = invoices.filter(Q(customer__lead__assigned_to=user) | Q(lead__assigned_to=user))

            total_leads = my_leads.count()
            new_leads_today = my_leads.filter(created_at__date=datetime.date.today()).count()
            active_customers = my_customers.count()
            revenue = my_invoices.filter(status='PAID').aggregate(sum_total=Sum('total'))['sum_total'] or 0.0
            outstanding = my_invoices.filter(status='UNPAID').aggregate(sum_total=Sum('total'))['sum_total'] or 0.0

            if is_school:
                won_leads = my_leads.filter(status__in=school_won_statuses).count()
                new_applications = my_leads.filter(status__in=['NEW_LEAD', 'APPLICATION_SUBMITTED']).count()
                under_review = my_leads.filter(status__in=['ASSIGNED', 'FOLLOW_UP_PENDING']).count()
                docs_pending = my_leads.filter(status='DOCUMENTS_SUBMITTED').count()
                
                fee_pending_count = 0
                for cust in my_customers:
                    details = cust.company_details or {}
                    course_name = details.get('course_interested')
                    course_obj = Course.objects.filter(company=company, name=course_name).first()
                    total_fee = 54997.0
                    if course_obj:
                        total_fee = float(course_obj.tuitionFee or 0) + float(course_obj.admissionFee or 0) + float(course_obj.examinationFee or 0) + float(course_obj.otherFeeValue or 0)
                    paid = float(details.get('paid_fees', 0) or 0)
                    disc = float(details.get('scholarship', 0) or 0)
                    pending_bal = total_fee - paid - disc
                    if pending_bal > 0:
                        fee_pending_count += 1
                fee_pending = fee_pending_count
                
                admissions_this_month = my_leads.filter(
                    status__in=school_won_statuses,
                    created_at__month=timezone.now().month,
                    created_at__year=timezone.now().year
                ).count()
            else:
                won_leads = my_leads.filter(status='WON').count()
                new_applications = 0
                under_review = 0
                docs_pending = 0
                fee_pending = 0
                admissions_this_month = 0
            lost_leads = my_leads.filter(status='LOST').count()
            finished_leads = won_leads + lost_leads
            conversion_rate = round((won_leads / finished_leads * 100), 1) if finished_leads > 0 else 0.0

            pending_followups = my_tasks.filter(due_date__date=datetime.date.today(), status='PENDING').count()
            open_tasks = my_tasks.filter(status='PENDING').count()

            # Personal Sales Volume
            monthly_sales = []
            for i in range(5, -1, -1):
                date_threshold = timezone.now() - datetime.timedelta(days=i*30)
                month_name = date_threshold.strftime("%b")
                if is_school:
                    month_val = my_leads.filter(created_at__month=date_threshold.month).count()
                else:
                    month_revenue = my_invoices.filter(created_at__month=date_threshold.month, status='PAID').aggregate(sum_total=Sum('total'))['sum_total'] or 0.0
                    month_val = float(month_revenue)
                monthly_sales.append({"month": month_name, "revenue": month_val})

            is_travel = company.industry == 'Travel Agencies'
            if is_school or is_travel:
                recent_logs = AuditLog.objects.filter(company=company).order_by('-created_at')[:5]
                recent_activities = []
                for log in recent_logs:
                    recent_activities.append({
                        "id": str(log.id),
                        "type": "EMAIL",
                        "message": f"{log.action}: {log.details or ''}",
                        "timestamp": log.created_at
                    })
            else:
                recent_logs = AuditLog.objects.filter(company=company, actor_email=user.email).order_by('-created_at')[:5]
                recent_activities = []
                for log in recent_logs:
                    recent_activities.append({
                        "id": str(log.id),
                        "type": "EMAIL",
                        "message": f"{log.action}: {log.details or ''}",
                        "timestamp": log.created_at
                    })

            return Response({
                "role": role,
                "metrics": {
                    "total_leads": total_leads,
                    "new_leads_today": new_leads_today,
                    "active_customers": active_customers,
                    "revenue": float(revenue),
                    "outstanding": float(outstanding),
                    "conversion_rate": conversion_rate,
                    "pending_followups": pending_followups,
                    "open_tasks": open_tasks,
                    "new_applications": new_applications,
                    "under_review": under_review,
                    "docs_pending": docs_pending,
                    "fee_pending": fee_pending,
                    "admissions_this_month": admissions_this_month
                },
                "monthly_sales": monthly_sales,
                "recent_activities": recent_activities
            })

        else:
            # Company Admin / Manager: Company-wide metrics
            total_leads = leads.count()
            new_leads_today = leads.filter(created_at__date=datetime.date.today()).count()
            active_customers = customers.count()
            
            revenue = invoices.filter(status='PAID').aggregate(sum_total=Sum('total'))['sum_total'] or 0.0
            outstanding = invoices.filter(status='UNPAID').aggregate(sum_total=Sum('total'))['sum_total'] or 0.0

            if is_school:
                won_leads = leads.filter(status__in=school_won_statuses).count()
                new_applications = leads.filter(status__in=['NEW_LEAD', 'APPLICATION_SUBMITTED']).count()
                under_review = leads.filter(status__in=['ASSIGNED', 'FOLLOW_UP_PENDING']).count()
                docs_pending = leads.filter(status='DOCUMENTS_SUBMITTED').count()
                
                fee_pending_count = 0
                for cust in customers:
                    details = cust.company_details or {}
                    course_name = details.get('course_interested')
                    course_obj = Course.objects.filter(company=company, name=course_name).first()
                    total_fee = 54997.0
                    if course_obj:
                        total_fee = float(course_obj.tuitionFee or 0) + float(course_obj.admissionFee or 0) + float(course_obj.examinationFee or 0) + float(course_obj.otherFeeValue or 0)
                    paid = float(details.get('paid_fees', 0) or 0)
                    disc = float(details.get('scholarship', 0) or 0)
                    pending_bal = total_fee - paid - disc
                    if pending_bal > 0:
                        fee_pending_count += 1
                fee_pending = fee_pending_count
                
                admissions_this_month = leads.filter(
                    status__in=school_won_statuses,
                    created_at__month=timezone.now().month,
                    created_at__year=timezone.now().year
                ).count()
            else:
                won_leads = leads.filter(status='WON').count()
                new_applications = 0
                under_review = 0
                docs_pending = 0
                fee_pending = 0
                admissions_this_month = 0
            lost_leads = leads.filter(status='LOST').count()
            finished_leads = won_leads + lost_leads
            conversion_rate = round((won_leads / finished_leads * 100), 1) if finished_leads > 0 else 0.0

            pending_followups = tasks.filter(due_date__date=datetime.date.today(), status='PENDING').count()
            open_tasks = tasks.filter(status='PENDING').count()

            # Monthly Sales
            monthly_sales = []
            for i in range(5, -1, -1):
                date_threshold = timezone.now() - datetime.timedelta(days=i*30)
                month_name = date_threshold.strftime("%b")
                if is_school:
                    month_val = leads.filter(created_at__month=date_threshold.month).count()
                else:
                    month_revenue = invoices.filter(created_at__month=date_threshold.month, status='PAID').aggregate(sum_total=Sum('total'))['sum_total'] or 0.0
                    month_val = float(month_revenue)
                monthly_sales.append({"month": month_name, "revenue": month_val})

            # Team Performance
            if is_school:
                team_members = User.objects.filter(company=company, role='SALES_EXECUTIVE')
            else:
                team_members = User.objects.filter(company=company)
            team_performance = []
            for member in team_members:
                if is_school:
                    assigned_leads_won = leads.filter(assigned_to=member, status__in=school_won_statuses).count()
                else:
                    assigned_leads_won = leads.filter(assigned_to=member, status='WON').count()
                completed_tasks = tasks.filter(assigned_to=member, status='COMPLETED').count()
                team_performance.append({
                    "name": f"{member.first_name} {member.last_name}" if member.first_name else member.email,
                    "won_leads": assigned_leads_won,
                    "completed_tasks": completed_tasks
                })

            is_travel = company.industry == 'Travel Agencies'
            if is_school or is_travel:
                recent_logs = AuditLog.objects.filter(company=company).order_by('-created_at')[:5]
                recent_activities = []
                for log in recent_logs:
                    recent_activities.append({
                        "id": str(log.id),
                        "type": "EMAIL" if "Fee" not in log.action else "WHATSAPP",
                        "message": f"{log.action}: {log.details or ''}",
                        "timestamp": log.created_at
                    })
            else:
                recent_logs = AuditLog.objects.filter(company=company).order_by('-created_at')[:5]
                recent_activities = []
                for log in recent_logs:
                    recent_activities.append({
                        "id": str(log.id),
                        "type": "EMAIL" if "Quotation" in log.action or "Invoice" in log.action else "WHATSAPP",
                        "message": f"{log.action}: {log.details or ''}",
                        "timestamp": log.created_at
                    })

            return Response({
                "role": role,
                "metrics": {
                    "total_leads": total_leads,
                    "new_leads_today": new_leads_today,
                    "active_customers": active_customers,
                    "revenue": float(revenue),
                    "outstanding": float(outstanding),
                    "conversion_rate": conversion_rate,
                    "pending_followups": pending_followups,
                    "open_tasks": open_tasks,
                    "new_applications": new_applications,
                    "under_review": under_review,
                    "docs_pending": docs_pending,
                    "fee_pending": fee_pending,
                    "admissions_this_month": admissions_this_month
                },
                "monthly_sales": monthly_sales,
                "team_performance": team_performance,
                "recent_activities": recent_activities
            })


class LabReportViewSet(BaseTenantViewSet):
    model = LabReport
    serializer_class = LabReportSerializer


class AdmissionViewSet(BaseTenantViewSet):
    model = Admission
    serializer_class = AdmissionSerializer


class DischargeViewSet(BaseTenantViewSet):
    model = Discharge
    serializer_class = DischargeSerializer

