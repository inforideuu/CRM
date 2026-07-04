import datetime
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Lead, SupportTicket, Task, CommunicationLog, AutomationRule
from core.models import User

@receiver(post_save, sender=Lead)
def lead_automation_trigger(sender, instance, created, **kwargs):
    # Find matching rules for this lead's company
    trigger_type = 'LEAD_CREATED' if created else 'LEAD_STATUS_CHANGED'
    
    rules = AutomationRule.objects.filter(
        company=instance.company,
        event_trigger=trigger_type,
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
            # Simple round robin or assign to first manager / executive found
            executives = User.objects.filter(company=instance.company, role='SALES_EXECUTIVE')
            if executives.exists():
                # Assign to the first available executive for simplicity
                instance.assigned_to = executives.first()
                # Update without triggering save signal again to prevent recursion
                Lead.objects.filter(pk=instance.pk).update(assigned_to=executives.first())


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
