import datetime
from django.core.management.base import BaseCommand
from django.utils import timezone
from core.models import Company, User
from crm.models import (
    Lead, Customer, Task, Quotation, Invoice, 
    CommunicationLog, SupportTicket, AutomationRule, Document,
    SubscriptionPlan, SubscriptionPayment, Announcement
)

class Command(BaseCommand):
    help = "Seeds the database with rich mock CRM data for demonstration"

    def handle(self, *args, **options):
        self.stdout.write("Seeding data...")

        # 1. Clean existing data
        User.objects.all().delete()
        Company.objects.all().delete()
        SubscriptionPlan.objects.all().delete()
        Announcement.objects.all().delete()
        
        # 2. Create Subscription Plans
        plan_trial = SubscriptionPlan.objects.create(
            name="Trial Plan", price=0.0, user_limit=3, lead_limit=100, customer_limit=100,
            features={"core_crm": True, "transactional": False, "industry": False, "automation": False, "ai_features": "No AI Features / Chatbots"}, duration_days=30
        )
        plan_basic = SubscriptionPlan.objects.create(
            name="Basic Plan", price=7900.0, user_limit=5, lead_limit=100, customer_limit=50,
            features={"core_crm": True, "transactional": False, "industry": False, "automation": False, "ai_features": "No AI Features / Chatbots"}, duration_days=30
        )
        plan_prof = SubscriptionPlan.objects.create(
            name="Professional Plan", price=19900.0, user_limit=20, lead_limit=1000, customer_limit=500,
            features={"core_crm": True, "transactional": True, "industry": True, "automation": False, "ai_features": "AI Chatbot Only"}, duration_days=30
        )
        plan_ent = SubscriptionPlan.objects.create(
            name="Enterprise Plan", price=39900.0, user_limit=99999, lead_limit=999999, customer_limit=999999,
            features={"core_crm": True, "transactional": True, "industry": True, "automation": True, "ai_features": "AI Chatbot + All AI Features"}, duration_days=30
        )
        self.stdout.write("Created subscription plans")

        # 3. Create Companies and Users
        companies_data = [
            {
                "name": "Acme Enterprise Solutions",
                "domain": "acme.com",
                "plan": "ENTERPRISE",
                "industry": "Software Companies",
                "users": [
                    ("admin@acme.com", "Password123!", "COMPANY_ADMIN", "Alice", "Admin"),
                    ("manager@acme.com", "Password123!", "MANAGER", "Bob", "Manager"),
                    ("sales@acme.com", "Password123!", "SALES_EXECUTIVE", "Charlie", "Sales"),
                    ("support@acme.com", "Password123!", "SUPPORT_EXECUTIVE", "David", "Support")
                ]
            },
            {
                "name": "ksk college",
                "domain": "ksk.edu",
                "plan": "BASIC",
                "industry": "Schools & Colleges",
                "users": [
                    ("venkatesh@gmail.com", "venkatesh123", "COMPANY_ADMIN", "Venkatesh", "K"),
                    ("kskheaad@gmail.com", "ksk123", "COMPANY_ADMIN", "Head", "KSK"),
                    ("kskcounselor@gmail.com", "ksk123", "MANAGER", "Counselor", "KSK"),
                    ("kskregistrar@gmail.com", "ksk123", "SALES_EXECUTIVE", "Registrar", "KSK")
                ]
            },
            {
                "name": "laskhmipathy clinic",
                "domain": "laskhmipathy.com",
                "plan": "PROFESSIONAL",
                "industry": "Hospitals",
                "users": [
                    ("doctor@gmail.com", "doctor123", "COMPANY_ADMIN", "Dr. Lakshmipathy", "Clinic"),
                    ("frontdesk@gmail.com", "frontdesk123", "SUPPORT_EXECUTIVE", "Front", "Desk"),
                    ("dhanush@gmail.com", "dhanush123", "SALES_EXECUTIVE", "Dhanush", "R"),
                    ("chiefmedical@gmail.com", "chiefmedical123", "MANAGER", "Chief", "Medical"),
                    ("medical@gmail.com", "medical123", "SUPPORT_EXECUTIVE", "Medical", "Coord")
                ]
            },
            {
                "name": "zenelait",
                "domain": "zenelait.com",
                "plan": "TRIAL",
                "industry": "Software Companies",
                "users": [
                    ("zenelait@gmail.com", "zenelait123", "COMPANY_ADMIN", "Zenelait", "Admin"),
                    ("salesmanager@gmail.com", "zenelait123", "MANAGER", "Sales", "Manager"),
                    ("salesexecutive@gmail.com", "zenelait123", "SALES_EXECUTIVE", "Sales", "Exec"),
                    ("financeexecutive@gmail.com", "zenelait123", "SALES_EXECUTIVE", "Finance", "Exec"),
                    ("customer@gmail.com", "zenelait123", "SUPPORT_EXECUTIVE", "Customer", "Success")
                ]
            },
            {
                "name": "SRK Real Estate",
                "domain": "srkrealestate.com",
                "plan": "BASIC",
                "industry": "Real Estate",
                "users": [
                    ("realestate@gmail.com", "realestate123", "COMPANY_ADMIN", "SRK", "Admin"),
                    ("realsales@gmail.com", "real123", "MANAGER", "Real", "Sales"),
                    ("propertyconsultant@gmail.com", "real123", "SALES_EXECUTIVE", "Property", "Consultant"),
                    ("acctexecutive@gmail.com", "real123", "SALES_EXECUTIVE", "Account", "Exec"),
                    ("realcustomer@gmail.com", "real123", "SUPPORT_EXECUTIVE", "Customer", "Relationship")
                ]
            },
            {
                "name": "Travel Agencies",
                "domain": "travelagencies.com",
                "plan": "PROFESSIONAL",
                "industry": "Travel Agencies",
                "users": [
                    ("travelagencies@gmail.com", "travel123", "COMPANY_ADMIN", "Travel", "Admin"),
                    ("travelagent@gmail.com", "travel123", "SALES_EXECUTIVE", "Travel", "Agent"),
                    ("tourmanager@gmail.com", "travel123", "MANAGER", "Tour", "Manager"),
                    ("bookingsupport@gmail.com", "travel123", "SUPPORT_EXECUTIVE", "Booking", "Support")
                ]
            }
        ]

        # Create Global Super Admin First
        super_user = User.objects.create_superuser(
            email="super@acme.com",
            password="Password123!",
            first_name="Sam",
            last_name="Super",
            phone="Super Admin Access"
        )
        self.stdout.write("Created Super Admin user super@acme.com")

        for c_info in companies_data:
            comp = Company.objects.create(
                name=c_info["name"],
                domain=c_info["domain"],
                subscription_plan=c_info["plan"],
                subscription_status="ACTIVE",
                industry=c_info["industry"]
            )
            self.stdout.write(f"Created company: {comp.name}")

            for email, password, role, first, last in c_info["users"]:
                User.objects.create_user(
                    email=email,
                    password=password,
                    role=role,
                    first_name=first,
                    last_name=last,
                    company=comp
                )
                self.stdout.write(f"Created user: {email} for {comp.name}")

            # Create default subscription payment logs for each company
            amount_val = 39900.00
            p_plan = plan_ent
            if c_info["plan"] == "BASIC":
                amount_val = 7900.00
                p_plan = plan_basic
            elif c_info["plan"] == "PROFESSIONAL":
                amount_val = 19900.00
                p_plan = plan_prof
            elif c_info["plan"] == "TRIAL":
                amount_val = 0.0
                p_plan = plan_trial

            SubscriptionPayment.objects.create(
                company=comp, plan=p_plan, amount=amount_val, payment_status="PAID"
            )
        self.stdout.write("Created subscription payment logs")
        
        company = Company.objects.get(name="Acme Enterprise Solutions")
        users = {
            "COMPANY_ADMIN": User.objects.get(email="admin@acme.com"),
            "MANAGER": User.objects.get(email="manager@acme.com"),
            "SALES_EXECUTIVE": User.objects.get(email="sales@acme.com"),
            "SUPPORT_EXECUTIVE": User.objects.get(email="support@acme.com")
        }

        # 6. Create Announcements
        Announcement.objects.create(
            title="Scheduled Database Maintenance",
            content="We will be performing a database maintenance migration on June 25th at 03:00 AM UTC. Expect up to 15 minutes of portal read delays.",
            type="MAINTENANCE"
        )
        Announcement.objects.create(
            title="ZenelaitCRM version 2.4.0 Released!",
            content="Check out the new visual Super Admin dashboard, dynamic plan limits warnings, and announcements broadcaster center!",
            type="BROADCAST"
        )
        self.stdout.write("Created announcements")

        # 7. Create Automation Rules
        rules = [
            AutomationRule.objects.create(
                company=company,
                name="Auto-Create Task on Lead Proposal",
                event_trigger="LEAD_STATUS_CHANGED",
                condition_field="status",
                condition_value="PROPOSAL_SENT",
                action_type="CREATE_TASK",
                action_payload={"task_title": "Call Lead to Discuss Proposal", "due_in_days": 2, "task_description": "Auto-created reminder: Client received proposal, schedule a call."},
                is_active=True
            ),
            AutomationRule.objects.create(
                company=company,
                name="Auto Welcome Email to New Leads",
                event_trigger="LEAD_CREATED",
                action_type="SEND_EMAIL",
                action_payload={"subject": "Welcome to Acme Solutions", "content": "Hello, thank you for reaching out to us. We will connect with you soon!"},
                is_active=True
            )
        ]

        # 8. Create Leads
        leads_data = [
            ("Apex Global", "contact@apex.com", "+1-555-0199", "Apex Corp", "NEW", "Website", 80, "HIGH", 85, "Tuesday 2 PM", "HOT", "Qualified by AI"),
            ("ByteCode Tech", "info@bytecode.io", "+1-555-0122", "ByteCode Inc", "CONTACTED", "Partner", 60, "MEDIUM", 62, "Thursday 4 PM", "WARM", "Needs verification"),
            ("Crestview Partners", "crest@crestview.com", "+1-555-0144", "Crestview", "QUALIFIED", "Inbound Contact", 90, "HIGH", 92, "Monday 10 AM", "HOT", "Qualified by AI"),
            ("Delta Aero", "delta@delta.aero", "+1-555-0177", "Delta Aviation", "PROPOSAL_SENT", "Referral", 85, "HIGH", 88, "Friday 11 AM", "HOT", "Negotiating terms"),
            ("Echo Logistics", "echo@echolog.com", "+1-555-0188", "Echo Logistics Ltd", "NEGOTIATION", "Cold Call", 50, "LOW", 45, "Wednesday 9 AM", "COLD", "Objections raised"),
            ("Future Builders", "sales@future.com", "+1-555-0155", "Future Builders", "WON", "Website", 95, "HIGH", 98, "Monday 2 PM", "HOT", "Successfully converted"),
            ("Giga Corp", "admin@giga.com", "+1-555-0166", "Giga Corp", "LOST", "Conference", 20, "LOW", 12, "Thursday 3 PM", "COLD", "Budget mismatch"),
        ]

        leads = []
        for name, email, phone, company_name, status_str, source, score, ai_p, ai_prob, contact_t, temp, qual in leads_data:
            lead = Lead.objects.create(
                company=company,
                name=name,
                email=email,
                phone=phone,
                company_name=company_name,
                status=status_str,
                source=source,
                score=score,
                assigned_to=users["SALES_EXECUTIVE"],
                ai_priority=ai_p,
                ai_conversion_probability=ai_prob,
                best_time_to_contact=contact_t,
                temperature=temp,
                qualification_status=qual
            )
            leads.append(lead)

        # 9. Create Customers
        customers_data = [
            ("Future Builders", "sales@future.com", "+1-555-0155", leads[5], 92, 6, "STRONG", "Cross-sell: cloud support tier upgrade"),
            ("Hooli Corp", "gavin@hooli.xyz", "+1-555-9822", None, 75, 24, "NEUTRAL", "Upsell: Dedicated cluster hosting license"),
            ("Initech Corp", "bill@initech.com", "+1-555-0922", None, 45, 62, "WEAK", "Objection: High support latency reports")
        ]

        customers = []
        for name, email, phone, lead_obj, health, churn, rel, upsell in customers_data:
            customer = Customer.objects.create(
                company=company,
                lead=lead_obj,
                name=name,
                email=email,
                phone=phone,
                company_details={"address": "123 Silicon Valley Way", "industry": "Technology", "employee_count": 450},
                purchase_history=[
                    {"item": "Premium Cloud Server Setup", "date": "2026-04-10", "amount": 5000.00}
                ],
                health_score=health,
                churn_probability=churn,
                relationship_strength=rel,
                upsell_opportunity=upsell
            )
            customers.append(customer)

        # 10. Communication Logs
        CommunicationLog.objects.create(
            company=company,
            type='EMAIL',
            sender='sales@acme.com',
            recipient='contact@apex.com',
            subject='Acme Pricing proposal',
            content='Here is the proposal PDF. Let us know your thoughts.',
            status='DELIVERED',
            sentiment='POSITIVE',
            ai_summary='Sent custom cloud quote. Customer requested follow up next Tuesday.'
        )

        self.stdout.write(self.style.SUCCESS("Database seeded successfully!"))
