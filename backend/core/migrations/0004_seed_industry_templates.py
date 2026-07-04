from django.db import migrations

def seed_templates(apps, schema_editor):
    IndustryTemplate = apps.get_model('core', 'IndustryTemplate')
    
    templates = [
        {
            "name": "Software Companies",
            "modules": ["leads", "customers", "opportunities", "quotations", "invoices", "subscriptions", "contracts", "renewals", "customer_success", "support", "product_demos", "account_management", "dashboard", "tasks", "communications", "automation", "settings"]
        },
        {
            "name": "Schools & Colleges",
            "modules": ["student_leads", "admissions", "courses", "batch_management", "student_follow_ups", "fees_tracking", "parent_contacts", "attendance", "student_comms", "certificates", "dashboard", "tasks", "communications", "support", "automation", "settings"]
        },
        {
            "name": "Hospitals",
            "modules": ["patients", "appointments", "doctors", "medical_records", "patient_follow_ups", "billing", "prescriptions", "lab_reports", "admission_mgmt", "discharge_mgmt", "dashboard", "tasks", "communications", "support", "automation", "settings"]
        },
        {
            "name": "Training Institutes",
            "modules": ["student_leads", "admissions", "training_programs", "batch_management", "student_follow_ups", "fees_tracking", "attendance", "trainer_management", "student_comms", "certificates", "dashboard", "tasks", "communications", "support", "automation", "settings"]
        },
        {
            "name": "Real Estate",
            "modules": ["property_listings", "property_leads", "site_visits", "brokers", "projects", "unit_availability", "deal_management", "property_documents", "customer_follow_ups", "booking_management", "dashboard", "tasks", "communications", "support", "automation", "settings"]
        },
        {
            "name": "Travel Agencies",
            "modules": ["travel_leads", "customers", "tour_packages", "booking_mgmt", "visa_assistance", "travel_itineraries", "hotel_reservations", "flight_reservations", "travel_documents", "customer_follow_ups", "dashboard", "tasks", "communications", "support", "automation", "settings"]
        }
    ]
    
    for t in templates:
        IndustryTemplate.objects.get_or_create(
            name=t["name"],
            defaults={"modules": t["modules"], "is_custom": False}
        )

def remove_templates(apps, schema_editor):
    IndustryTemplate = apps.get_model('core', 'IndustryTemplate')
    names = ["Software Companies", "Schools & Colleges", "Hospitals", "Training Institutes", "Real Estate", "Travel Agencies"]
    IndustryTemplate.objects.filter(name__in=names).delete()

class Migration(migrations.Migration):

    dependencies = [
        ('core', '0003_alter_company_subscription_status'),
    ]

    operations = [
        migrations.RunPython(seed_templates, reverse_code=remove_templates),
    ]
