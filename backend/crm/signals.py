import datetime
from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from .models import Lead, SupportTicket, Task, CommunicationLog, AutomationRule
from core.models import User

@receiver(post_save, sender=Lead)
def lead_automation_trigger(sender, instance, created, **kwargs):
    # Find matching rules for this lead's company
    trigger_types = ['LEAD_CREATED' if created else 'LEAD_STATUS_CHANGED']
    if not created and instance.status:
        if instance.status == 'APPLICATION_SUBMITTED':
            trigger_types.append('APPLICATION_SUBMITTED')
        elif instance.status == 'DOCUMENTS_VERIFIED':
            trigger_types.append('DOCUMENTS_VERIFIED')
        elif instance.status == 'ADMISSION_APPROVED':
            trigger_types.append('ADMISSION_APPROVED')
        elif instance.status in ['STUDENT_CREATED', 'ENROLLED', 'BATCH_ASSIGNED']:
            trigger_types.append('STUDENT_ENROLLED')

    rules = AutomationRule.objects.filter(
        company=instance.company,
        event_trigger__in=trigger_types,
        is_active=True
    )
    
    for rule in rules:
        # Check condition
        if rule.condition_field == 'status' and rule.condition_value:
            if instance.status != rule.condition_value:
                continue
                
        # Execute Action
        if rule.action_type == 'CREATE_TASK':
            title = rule.action_payload.get('task_title', 'Follow-up Task')
            desc = rule.action_payload.get('task_description', 'Generated automatically by automation engine.')
            due_days = int(rule.action_payload.get('due_in_days', 2))
            
            Task.objects.create(
                company=instance.company,
                title=title,
                description=desc,
                due_date=datetime.datetime.now() + datetime.timedelta(days=due_days),
                priority='HIGH',
                status='PENDING',
                assigned_to=instance.assigned_to,
                related_lead=instance
            )
            
        elif rule.action_type == 'SEND_EMAIL':
            subject = rule.action_payload.get('subject', 'Introduction Email')
            content = rule.action_payload.get('content', 'Hello, let us connect.')
            
            CommunicationLog.objects.create(
                company=instance.company,
                lead=instance,
                type='EMAIL',
                sender='system@crm-enterprise.com',
                recipient=instance.email,
                subject=subject,
                content=content,
                status='SENT'
            )
            
        elif rule.action_type == 'AUTO_ASSIGN':
            # Load-balanced round robin: select the executive with the least leads
            executives = User.objects.filter(company=instance.company, role='SALES_EXECUTIVE')
            if executives.exists():
                from django.db.models import Count
                executives_sorted = executives.annotate(lead_count=Count('assigned_leads')).order_by('lead_count')
                chosen_exec = executives_sorted.first()
                instance.assigned_to = chosen_exec
                # Update without triggering save signal again to prevent recursion
                Lead.objects.filter(pk=instance.pk).update(assigned_to=chosen_exec)


@receiver(post_save, sender=SupportTicket)
def ticket_automation_trigger(sender, instance, created, **kwargs):
    if not created:
        return
        
    rules = AutomationRule.objects.filter(
        company=instance.company,
        event_trigger='TICKET_CREATED',
        is_active=True
    )
    
    for rule in rules:
        if rule.action_type == 'CREATE_TASK':
            title = rule.action_payload.get('task_title', 'Investigate SLA Ticket')
            due_days = int(rule.action_payload.get('due_in_days', 1))
            
            Task.objects.create(
                company=instance.company,
                title=title,
                description=f"Ticket reference: {instance.title}",
                due_date=datetime.datetime.now() + datetime.timedelta(days=due_days),
                priority='CRITICAL',
                status='PENDING',
                assigned_to=instance.assigned_to,
                related_customer=instance.customer
            )
        elif rule.action_type == 'SEND_EMAIL':
            CommunicationLog.objects.create(
                company=instance.company,
                customer=instance.customer,
                type='EMAIL',
                sender='support@crm-enterprise.com',
                recipient=instance.customer.email,
                subject=f"Ticket Opened: {instance.title}",
                content="Our support agent is reviewing your request.",
                status='SENT'
            )

@receiver(pre_save, sender=Lead)
def lead_ai_assessment_handler(sender, instance, **kwargs):
    status = instance.status
    
    if status in ['NEW', 'NEW_LEAD']:
        instance.score = 30
        instance.ai_conversion_probability = 30
        instance.temperature = 'COLD'
        instance.qualification_status = 'New inquiry received'
    elif status == 'CONTACTED':
        instance.score = 45
        instance.ai_conversion_probability = 45
        instance.temperature = 'COLD'
        instance.qualification_status = 'Contacted - Follow-up scheduled'
    elif status == 'COUNSELOR_ASSIGNED':
        instance.score = 60
        instance.ai_conversion_probability = 60
        instance.temperature = 'WARM'
        instance.qualification_status = 'Counselor Assigned - Engaging candidate'
    elif status == 'FOLLOW_UP_PENDING':
        instance.score = 65
        instance.ai_conversion_probability = 65
        instance.temperature = 'WARM'
        instance.qualification_status = 'Active outreach in progress'
    elif status == 'APPLICATION_SUBMITTED':
        instance.score = 80
        instance.ai_conversion_probability = 80
        instance.temperature = 'HOT'
        instance.qualification_status = 'Application submitted & reviewed'
    elif status == 'DOCUMENTS_SUBMITTED':
        instance.score = 85
        instance.ai_conversion_probability = 85
        instance.temperature = 'HOT'
        instance.qualification_status = 'Documents submitted & undergoing validation'
    elif status == 'DOCUMENTS_VERIFIED':
        instance.score = 90
        instance.ai_conversion_probability = 90
        instance.temperature = 'HOT'
        instance.qualification_status = 'Documents verified successfully'
    elif status == 'FEE_PENDING':
        instance.score = 92
        instance.ai_conversion_probability = 92
        instance.temperature = 'HOT'
        instance.qualification_status = 'Awaiting registration fee deposit'
    elif status in ['FEE_PAID', 'ADMISSION_APPROVED', 'CONFIRMED']:
        instance.score = 95
        instance.ai_conversion_probability = 95
        instance.temperature = 'HOT'
        instance.qualification_status = 'Admitted & Confirmed'
    elif status in ['STUDENT_CREATED', 'ENROLLED', 'BATCH_ASSIGNED']:
        instance.score = 98
        instance.ai_conversion_probability = 98
        instance.temperature = 'HOT'
        instance.qualification_status = 'Fully Enrolled'
