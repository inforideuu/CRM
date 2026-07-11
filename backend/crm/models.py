import uuid
from django.db import models
from django.conf import settings
from core.models import Company

class Lead(models.Model):
    STATUS_CHOICES = [
        ('NEW', 'New'),
        ('CONTACTED', 'Contacted'),
        ('QUALIFIED', 'Qualified'),
        ('PROPOSAL_SENT', 'Proposal Sent'),
        ('NEGOTIATION', 'Negotiation'),
        ('WON', 'Won'),
        ('LOST', 'Lost'),
        # School CRM Admission Workflow
        ('NEW_LEAD', 'New Lead'),
        ('ASSIGNED', 'Assigned'),
        ('COUNSELOR_ASSIGNED', 'Counselor Assigned'),
        ('FOLLOW_UP_PENDING', 'Follow-Up Pending'),
        ('APPLICATION_SUBMITTED', 'Application Submitted'),
        ('DOCUMENTS_SUBMITTED', 'Documents Submitted'),
        ('DOCUMENTS_VERIFIED', 'Documents Verified'),
        ('FEE_PAID', 'Fee Paid'),
        ('ADMISSION_APPROVED', 'Admission Approved'),
        ('STUDENT_CREATED', 'Student Created'),
        ('BATCH_ASSIGNED', 'Batch Assigned'),
        ('ENROLLED', 'Enrolled'),
        # SaaS Customer Lifecycle Workflow
        ('LEAD_ASSIGNED', 'Lead Assigned'),
        ('DEMO_MEETING', 'Demo / Meeting'),
        ('QUOTATION_GENERATED', 'Quotation Generated'),
        ('DISCOUNT_APPROVAL', 'Discount Approval'),
        ('INVOICE_PAYMENT', 'Invoice & Payment'),
        ('CUSTOMER_ONBOARDING', 'Customer Onboarding'),
        ('SUPPORT_RENEWAL', 'Support & Renewal'),
        # Real Estate Sales Workflow
        ('PROPERTY_ENQUIRY', 'Property Enquiry'),
        ('RE_ALLOCATED', 'Lead Allocated'),
        ('REQUIREMENT_DISCUSSION', 'Requirement Discussion'),
        ('PROPERTY_RECOMMENDED', 'Property Recommended'),
        ('SITE_VISIT_SCHEDULED', 'Site Visit Scheduled'),
        ('SITE_VISIT_COMPLETED', 'Site Visit Completed'),
        ('BOOKING_REQUESTED', 'Booking Requested'),
        ('BOOKING_APPROVED', 'Booking Approved'),
        ('BOOKING_CONFIRMED', 'Booking Confirmed'),
        ('CUSTOMER_HANDOVER', 'Customer Handover'),
        # Travel Agency Customer Lifecycle Workflow
        ('TRAVEL_ENQUIRY', 'Travel Enquiry'),
        ('TRAVEL_ASSIGNED', 'Lead Assignment'),
        ('TRAVEL_DISCUSSION', 'Requirement Discussion'),
        ('TRAVEL_RECOMMENDED', 'Tour Package Recommendation'),
        ('TRAVEL_BOOKING_REQUESTED', 'Booking Request'),
        ('TRAVEL_BOOKING_APPROVED', 'Booking Approval'),
        ('TRAVEL_RESERVATIONS', 'Travel Reservations'),
        ('TRAVEL_VISA_DOCS', 'Visa & Travel Documents'),
        ('TRAVEL_TRIP_COMPLETED', 'Trip Completion & Customer Follow-up'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='leads')
    name = models.CharField(max_length=255)
    email = models.EmailField()
    phone = models.CharField(max_length=50, blank=True, null=True)
    company_name = models.CharField(max_length=255, blank=True, null=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='NEW')
    source = models.CharField(max_length=100, default='Website')
    score = models.IntegerField(default=10) # Out of 100
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        related_name='assigned_leads',
        null=True, 
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # School/College Industry Profile Specific Fields
    course_interested = models.CharField(max_length=255, blank=True, null=True)
    academic_year = models.CharField(max_length=50, blank=True, null=True)
    parent_name = models.CharField(max_length=255, blank=True, null=True)
    parent_mobile = models.CharField(max_length=50, blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    remarks = models.TextField(blank=True, null=True)

    # Workflow Fields
    submitted_documents = models.JSONField(default=dict, blank=True)
    admission_status = models.CharField(max_length=50, default='PENDING', blank=True, null=True)
    student_id = models.CharField(max_length=50, blank=True, null=True)

    # Real Estate Workflow Fields
    property_type_interest = models.CharField(max_length=100, blank=True, null=True)
    budget_range = models.CharField(max_length=100, blank=True, null=True)
    site_visit_date = models.DateTimeField(blank=True, null=True)
    site_visit_status = models.CharField(max_length=50, default='PENDING', blank=True, null=True)
    booking_approval_status = models.CharField(max_length=50, default='PENDING', blank=True, null=True)
    requirements = models.JSONField(default=dict, blank=True)
    batch = models.CharField(max_length=100, blank=True, null=True)
    section = models.CharField(max_length=50, blank=True, null=True)

    # AI Enhancements
    ai_priority = models.CharField(max_length=20, default='MEDIUM')
    ai_conversion_probability = models.IntegerField(default=50)
    best_time_to_contact = models.CharField(max_length=100, default='Anytime')
    temperature = models.CharField(max_length=20, default='WARM')
    qualification_status = models.CharField(max_length=255, default='Pending Review')

    def __str__(self):
        return f"{self.name} - {self.company_name or 'No Company'}"


class Customer(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='customers')
    lead = models.OneToOneField(Lead, on_delete=models.SET_NULL, null=True, blank=True, related_name='converted_customer')
    name = models.CharField(max_length=255)
    email = models.EmailField()
    phone = models.CharField(max_length=50, blank=True, null=True)
    company_details = models.JSONField(default=dict, blank=True)
    purchase_history = models.JSONField(default=list, blank=True)
    payment_records = models.JSONField(default=list, blank=True)
    # Real Estate Customer Fields
    handover_status = models.CharField(max_length=50, default='PENDING', blank=True, null=True)
    document_collection_status = models.JSONField(default=dict, blank=True)
    registration_date = models.DateField(blank=True, null=True)
    outstanding_balance = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # AI Enhancements
    health_score = models.IntegerField(default=80)
    churn_probability = models.IntegerField(default=15)
    relationship_strength = models.CharField(max_length=20, default='NEUTRAL')
    upsell_opportunity = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.name


class Task(models.Model):
    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('CRITICAL', 'Critical'),
    ]
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='tasks')
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    due_date = models.DateTimeField()
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='MEDIUM')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        related_name='assigned_tasks',
        null=True, 
        blank=True
    )
    related_lead = models.ForeignKey(Lead, on_delete=models.SET_NULL, null=True, blank=True, related_name='tasks')
    related_customer = models.ForeignKey(Customer, on_delete=models.SET_NULL, null=True, blank=True, related_name='tasks')
    created_at = models.DateTimeField(auto_now_add=True)

    # School follow-up specific fields
    follow_up_type = models.CharField(max_length=100, blank=True, null=True)
    purpose = models.CharField(max_length=100, blank=True, null=True)
    interest_level = models.CharField(max_length=100, blank=True, null=True)

    # Training CRM specific fields
    trainer_name = models.CharField(max_length=255, blank=True, null=True)
    classroom_or_link = models.CharField(max_length=255, blank=True, null=True)

    def __str__(self):
        return self.title


class Quotation(models.Model):
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('SENT', 'Sent'),
        ('APPROVED', 'Approved'),
        ('EXPIRED', 'Expired'),
        ('DECLINED', 'Declined'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='quotations')
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='quotations', null=True, blank=True)
    lead = models.ForeignKey(Lead, on_delete=models.CASCADE, related_name='quotations', null=True, blank=True)
    quote_number = models.CharField(max_length=50)
    items = models.JSONField(default=list) # e.g. [{"name": "Server Setup", "qty": 1, "price": 1200}]
    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    tax = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    version = models.IntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    
    # Custom fields for Software CRM
    client_email = models.EmailField(blank=True, null=True)
    contact_person = models.CharField(max_length=255, blank=True, null=True)
    phone = models.CharField(max_length=50, blank=True, null=True)
    company_address = models.TextField(blank=True, null=True)
    valid_until = models.DateField(blank=True, null=True)
    project_name = models.CharField(max_length=255, blank=True, null=True)
    project_type = models.CharField(max_length=100, blank=True, null=True)
    project_description = models.TextField(blank=True, null=True)
    discount_type = models.CharField(max_length=20, default='AMOUNT') # PERCENT or AMOUNT
    discount_value = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2, default=10.0)
    payment_terms = models.CharField(max_length=255, blank=True, null=True)
    delivery_timeline = models.CharField(max_length=100, blank=True, null=True)
    terms_conditions = models.TextField(blank=True, null=True)
    internal_notes = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.quote_number} - {self.status}"


class Invoice(models.Model):
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('UNPAID', 'Unpaid'),
        ('PAID', 'Paid'),
        ('OVERDUE', 'Overdue'),
        ('CANCELLED', 'Cancelled'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='invoices')
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='invoices', null=True, blank=True)
    lead = models.ForeignKey(Lead, on_delete=models.SET_NULL, null=True, blank=True, related_name='invoices')
    invoice_number = models.CharField(max_length=50)
    quotation = models.ForeignKey(Quotation, on_delete=models.SET_NULL, null=True, blank=True)
    items = models.JSONField(default=list)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    tax = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='UNPAID')
    due_date = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    # Custom fields mapping from Quotation
    project_name = models.CharField(max_length=255, blank=True, null=True)
    project_type = models.CharField(max_length=100, blank=True, null=True)
    payment_terms = models.CharField(max_length=255, blank=True, null=True)
    delivery_timeline = models.CharField(max_length=100, blank=True, null=True)
    terms_conditions = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.invoice_number} - {self.status}"


class CommunicationLog(models.Model):
    TYPE_CHOICES = [
        ('EMAIL', 'Email'),
        ('WHATSAPP', 'WhatsApp'),
        ('SMS', 'SMS'),
    ]
    STATUS_CHOICES = [
        ('SENT', 'Sent'),
        ('DELIVERED', 'Delivered'),
        ('FAILED', 'Failed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE)
    lead = models.ForeignKey(Lead, on_delete=models.CASCADE, null=True, blank=True, related_name='communications')
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, null=True, blank=True, related_name='communications')
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    sender = models.CharField(max_length=255)
    recipient = models.CharField(max_length=255)
    subject = models.CharField(max_length=255, blank=True, null=True)
    content = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='SENT')
    created_at = models.DateTimeField(auto_now_add=True)

    # AI Enhancements
    sentiment = models.CharField(max_length=20, default='NEUTRAL')
    ai_summary = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.type} to {self.recipient} - {self.status}"


class SupportTicket(models.Model):
    STATUS_CHOICES = [
        ('OPEN', 'Open'),
        ('IN_PROGRESS', 'In Progress'),
        ('PENDING', 'Pending'),
        ('RESOLVED', 'Resolved'),
        ('CLOSED', 'Closed'),
    ]
    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('URGENT', 'Urgent'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='tickets')
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='tickets')
    title = models.CharField(max_length=255)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='OPEN')
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='MEDIUM')
    sla_deadline = models.DateTimeField()
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name='assigned_tickets',
        null=True,
        blank=True
    )
    internal_notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Software Industry Custom Ticket Fields
    ticket_number = models.CharField(max_length=50, blank=True, null=True)
    issue_category = models.CharField(max_length=100, blank=True, null=True)
    product_service = models.CharField(max_length=100, blank=True, null=True)
    contact_person = models.CharField(max_length=255, blank=True, null=True)
    email_address = models.CharField(max_length=255, blank=True, null=True)
    mobile_number = models.CharField(max_length=50, blank=True, null=True)
    
    # Attachments (Stores base64 data URLs)
    attachment_screenshot = models.TextField(blank=True, null=True)
    attachment_error_log = models.TextField(blank=True, null=True)
    attachment_document = models.TextField(blank=True, null=True)
    
    # Audit log timeline containing status changes, notes, assignments, comments
    timeline = models.JSONField(default=list, blank=True)

    def __str__(self):
        return f"#{self.title[:20]}... - {self.status}"


class AutomationRule(models.Model):
    TRIGGER_CHOICES = [
        ('LEAD_CREATED', 'Lead Created'),
        ('LEAD_STATUS_CHANGED', 'Lead Status Changed'),
        ('APPLICATION_SUBMITTED', 'Application Submitted'),
        ('DOCUMENTS_VERIFIED', 'Documents Verified'),
        ('ADMISSION_APPROVED', 'Admission Approved'),
        ('STUDENT_ENROLLED', 'Student Enrolled'),
    ]
    ACTION_CHOICES = [
        ('SEND_EMAIL', 'Send Auto Email'),
        ('CREATE_TASK', 'Create Follow-up Task'),
        ('AUTO_ASSIGN', 'Auto Assign Round-Robin'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='automation_rules')
    name = models.CharField(max_length=255)
    event_trigger = models.CharField(max_length=50, choices=TRIGGER_CHOICES)
    condition_field = models.CharField(max_length=50, blank=True, null=True) # e.g. status
    condition_value = models.CharField(max_length=50, blank=True, null=True) # e.g. 'QUALIFIED'
    action_type = models.CharField(max_length=50, choices=ACTION_CHOICES)
    action_payload = models.JSONField(default=dict) # parameters like {"template_id": 1, "task_title": "Call Lead"}
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class Document(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='documents')
    name = models.CharField(max_length=255)
    file_url = models.CharField(max_length=512)
    size = models.IntegerField(default=0) # Bytes
    version = models.IntegerField(default=1)
    related_customer = models.ForeignKey(Customer, on_delete=models.SET_NULL, null=True, blank=True, related_name='documents')
    related_lead = models.ForeignKey(Lead, on_delete=models.SET_NULL, null=True, blank=True, related_name='documents')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class AuditLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='audit_logs')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    action = models.CharField(max_length=255)
    details = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user} {self.action} at {self.created_at}"


class SubscriptionPlan(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    user_limit = models.IntegerField(default=5)
    lead_limit = models.IntegerField(default=100)
    customer_limit = models.IntegerField(default=50)
    features = models.JSONField(default=dict) # e.g. {"leads": true, "sales": true, "support": true}
    duration_days = models.IntegerField(default=30)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class SubscriptionPayment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='subscription_payments')
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.SET_NULL, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_status = models.CharField(max_length=20, default='PAID') # PAID, FAILED
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.company.name} - {self.amount} ({self.payment_status})"


class Announcement(models.Model):
    TYPE_CHOICES = [
        ('BROADCAST', 'Broadcast Announcement'),
        ('MAINTENANCE', 'Scheduled Maintenance'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    content = models.TextField()
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='BROADCAST')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Course(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='courses')
    name = models.CharField(max_length=255)
    courseCode = models.CharField(max_length=100, blank=True, null=True)
    department = models.CharField(max_length=255, blank=True, null=True)
    duration = models.CharField(max_length=100)
    feeStructure = models.CharField(max_length=255, blank=True, null=True)
    eligibility = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    intakeCapacity = models.IntegerField(default=60)
    availableSeats = models.IntegerField(default=60)
    syllabus_photo = models.TextField(blank=True, null=True)
    
    # New Educational & Fee fields
    educationLevel = models.CharField(max_length=50, blank=True, null=True)
    category = models.CharField(max_length=50, blank=True, null=True)
    academicYear = models.CharField(max_length=50, blank=True, null=True)
    admissionStatus = models.CharField(max_length=50, blank=True, null=True, default='Open')
    tuitionFee = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    admissionFee = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    examinationFee = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    otherFeeDetails = models.CharField(max_length=255, blank=True, null=True)
    otherFeeValue = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    subjects = models.JSONField(default=list, blank=True, null=True, help_text="List of subjects with their syllabus photo")
    
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.courseCode or 'No Code'})"


class AttendanceLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='attendance_logs')
    batch = models.CharField(max_length=100)
    date = models.DateField()
    records = models.JSONField(default=dict) # studentId -> status ('PRESENT', 'ABSENT', etc)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Attendance for {self.batch} on {self.date}"


class Doctor(models.Model):
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('INACTIVE', 'Inactive'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='doctors')
    name = models.CharField(max_length=255)
    department = models.CharField(max_length=100)
    specialization = models.CharField(max_length=255)
    qualification = models.CharField(max_length=255)
    experience = models.CharField(max_length=100)
    phone = models.CharField(max_length=50)
    email = models.EmailField(blank=True, null=True)
    consultation_fee = models.DecimalField(max_digits=10, decimal_places=2)
    availability = models.CharField(max_length=255, default='Mon-Fri 9AM-5PM')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Dr. {self.name} ({self.specialization})"


class Appointment(models.Model):
    STATUS_CHOICES = [
        ('SCHEDULED', 'Scheduled'),
        ('CHECKED_IN', 'Checked In'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]
    VISIT_CHOICES = [
        ('NEW_CONSULTATION', 'New Consultation'),
        ('FOLLOW_UP', 'Follow-Up'),
        ('EMERGENCY', 'Emergency'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='appointments')
    patient = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='appointments')
    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='appointments')
    department = models.CharField(max_length=100)
    date = models.DateField()
    time = models.TimeField()
    visit_type = models.CharField(max_length=50, choices=VISIT_CHOICES, default='NEW_CONSULTATION')
    symptoms = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='SCHEDULED')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Appt for {self.patient.name} with Dr. {self.doctor.name} on {self.date}"


class MedicalRecord(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='medical_records')
    patient = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='medical_records')
    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='medical_records')
    visit_date = models.DateField()
    diagnosis = models.CharField(max_length=255)
    symptoms = models.TextField(blank=True, null=True)
    prescribed_medicines = models.TextField(blank=True, null=True)
    lab_tests = models.TextField(blank=True, null=True)
    treatment_notes = models.TextField(blank=True, null=True)
    follow_up_date = models.DateField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Record for {self.patient.name} - {self.diagnosis} ({self.visit_date})"


class HospitalBill(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('PARTIALLY_PAID', 'Partially Paid'),
        ('PAID', 'Paid'),
    ]
    PAYMENT_CHOICES = [
        ('CASH', 'Cash'),
        ('UPI', 'UPI'),
        ('CARD', 'Card'),
        ('BANK_TRANSFER', 'Bank Transfer'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='hospital_bills')
    patient = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='hospital_bills')
    appointment = models.ForeignKey(Appointment, on_delete=models.SET_NULL, null=True, blank=True, related_name='hospital_bills')
    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='hospital_bills')
    consultation_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    lab_charges = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    medicine_charges = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    procedure_charges = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    other_charges = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    discount = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    pending_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    payment_method = models.CharField(max_length=50, choices=PAYMENT_CHOICES, default='CASH')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Bill for {self.patient.name} - Total: ₹{self.total_amount} ({self.status})"


class LabReport(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('SAMPLE_COLLECTED', 'Sample Collected'),
        ('PROCESSING', 'Processing'),
        ('COMPLETED', 'Completed'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='lab_reports')
    test_request_id = models.CharField(max_length=50, blank=True, null=True)
    patient = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='lab_reports')
    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='lab_reports')
    test_name = models.CharField(max_length=255)
    sample_collection_date = models.DateField(blank=True, null=True)
    expected_report_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='PENDING')
    report_file_url = models.CharField(max_length=512, blank=True, null=True)
    doctor_review_notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.test_name} for {self.patient.name} ({self.status})"

    def save(self, *args, **kwargs):
        if not self.test_request_id:
            import random
            self.test_request_id = f"LAB-{random.randint(100000, 999999)}"
        super().save(*args, **kwargs)


class Admission(models.Model):
    STATUS_CHOICES = [
        ('RECOMMENDED', 'Recommended'),
        ('PENDING', 'Pending'),
        ('ADMITTED', 'Admitted'),
        ('CANCELLED', 'Cancelled'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='admissions')
    admission_id = models.CharField(max_length=50, blank=True, null=True)
    patient = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='admissions')
    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='admissions')
    admission_date = models.DateTimeField()
    department = models.CharField(max_length=100)
    ward = models.CharField(max_length=100, blank=True, null=True)
    room = models.CharField(max_length=50, blank=True, null=True)
    bed_number = models.CharField(max_length=50, blank=True, null=True)
    admission_reason = models.TextField(blank=True, null=True)
    admission_status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='RECOMMENDED')
    emergency_admission = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Admission {self.admission_id} - {self.patient.name} ({self.admission_status})"

    def save(self, *args, **kwargs):
        if not self.admission_id:
            import random
            self.admission_id = f"ADM-{random.randint(100000, 999999)}"
        super().save(*args, **kwargs)


class Discharge(models.Model):
    STATUS_CHOICES = [
        ('PENDING_APPROVAL', 'Pending Approval'),
        ('APPROVED', 'Approved'),
        ('DISCHARGED', 'Discharged'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='discharges')
    discharge_id = models.CharField(max_length=50, blank=True, null=True)
    patient = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='discharges')
    admission = models.ForeignKey(Admission, on_delete=models.CASCADE, related_name='discharges')
    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='discharges')
    admission_date = models.DateTimeField()
    discharge_date = models.DateField(blank=True, null=True)
    final_diagnosis = models.CharField(max_length=255, blank=True, null=True)
    treatment_summary = models.TextField(blank=True, null=True)
    discharge_notes = models.TextField(blank=True, null=True)
    prescribed_medicines = models.TextField(blank=True, null=True)
    final_bill_status = models.CharField(max_length=30, default='PENDING') # PENDING, PAID
    discharge_status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='PENDING_APPROVAL')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Discharge {self.discharge_id} - {self.patient.name} ({self.discharge_status})"

    def save(self, *args, **kwargs):
        if not self.discharge_id:
            import random
            self.discharge_id = f"DIS-{random.randint(100000, 999999)}"
        super().save(*args, **kwargs)


