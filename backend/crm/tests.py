from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase
from core.models import Company

User = get_user_model()

class AICopilotTestCase(APITestCase):
    def setUp(self):
        # Create a company with TRIAL plan
        self.trial_company = Company.objects.create(
            name="Trial Comp",
            subscription_plan="TRIAL"
        )
        
        # Create a company with BASIC plan
        self.basic_company = Company.objects.create(
            name="Basic Comp",
            subscription_plan="BASIC"
        )

        # Create a company with PREMIUM plan
        self.premium_company = Company.objects.create(
            name="Premium Comp",
            subscription_plan="PREMIUM"
        )

        # Create Sales Executive (Trial)
        self.sales_trial = User.objects.create_user(
            email="sales_trial@acme.com",
            password="Password123!",
            company=self.trial_company,
            role="SALES_EXECUTIVE"
        )

        # Create Support Executive (Premium)
        self.support_premium = User.objects.create_user(
            email="support_premium@acme.com",
            password="Password123!",
            company=self.premium_company,
            role="SUPPORT_EXECUTIVE"
        )

        # URL for AI Copilot
        self.url = "/api/ai/copilot/"

    def test_trial_subscription_blocks(self):
        self.client.force_authenticate(user=self.sales_trial)
        
        # Trial plan blocks: "rule", "summarize", "ticket"
        prompts = [
            "generate a routing rule",
            "summarize recent customer interactions",
            "view support ticket info"
        ]
        
        for prompt in prompts:
            response = self.client.post(self.url, {"prompt": prompt}, format="json")
            self.assertEqual(response.status_code, status.HTTP_200_OK)
            self.assertEqual(response.data["action"], "RESTRICTED")
            self.assertIn("Access Restricted", response.data["reply"])

    def test_sales_executive_role_blocks(self):
        self.client.force_authenticate(user=self.sales_trial)
        
        # Sales Executive blocks: "ticket", "sla"
        prompts = [
            "show support ticket details",
            "check my SLA deadlines"
        ]
        
        for prompt in prompts:
            response = self.client.post(self.url, {"prompt": prompt}, format="json")
            self.assertEqual(response.status_code, status.HTTP_200_OK)
            self.assertEqual(response.data["action"], "RESTRICTED")
            self.assertIn("Access Restricted", response.data["reply"])

    def test_support_executive_role_blocks(self):
        self.client.force_authenticate(user=self.support_premium)
        
        # Support Executive blocks: "salesperson", "conversion", "quotation", "generate"
        prompts = [
            "generate a quotation",
            "which salesperson closed the most deals?",
            "check conversion rates"
        ]
        
        for prompt in prompts:
            response = self.client.post(self.url, {"prompt": prompt}, format="json")
            self.assertEqual(response.status_code, status.HTTP_200_OK)
            self.assertEqual(response.data["action"], "RESTRICTED")
            self.assertIn("Access Restricted", response.data["reply"])
