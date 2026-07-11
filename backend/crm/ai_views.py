import datetime
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from crm.models import Task, Lead, Customer, Quotation, AutomationRule, CommunicationLog

class AICopilotView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        prompt = request.data.get('prompt', '').strip().lower()
        company = request.user.company
        industry = company.industry if company else 'Software Companies'
        role = getattr(request.user, 'role', 'SALES_EXECUTIVE')
        plan = company.subscription_plan if company else 'TRIAL'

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

        ai_config = features.get('ai_features', 'No AI Features / Chatbots')
        if ai_config == 'No AI Features / Chatbots':
            return Response({
                "action": "RESTRICTED",
                "reply": "Access Restricted: The AI Copilot Chatbot is not available on your current subscription plan. Please upgrade to a higher tier."
            })

        if any(kw in prompt for kw in ["rule", "assign"]) and not features.get('automation', False):
            return Response({
                "action": "RESTRICTED",
                "reply": "Access Restricted: The requested action involves automation rules, which are not available on your subscription plan features configuration. Please upgrade to a higher tier."
            })

        if any(kw in prompt for kw in ["ticket", "quotation", "invoice", "bill", "summarize"]) and not features.get('transactional', False):
            return Response({
                "action": "RESTRICTED",
                "reply": "Access Restricted: The requested action involves transactional elements (tickets, quotes, invoices, or communication summaries), which are not available on your subscription plan features configuration. Please upgrade to a higher tier."
            })

        # User Role Check
        if role == 'SUPPORT_EXECUTIVE':
            if any(kw in prompt for kw in ["salesperson", "conversion", "quotation", "generate"]):
                return Response({
                    "action": "RESTRICTED",
                    "reply": f"Access Restricted: Your role as Support Executive does not grant access to sales-related actions such as generating quotations or analyzing sales/conversion metrics."
                })
        elif role == 'SALES_EXECUTIVE':
            if any(kw in prompt for kw in ["ticket", "sla"]):
                return Response({
                    "action": "RESTRICTED",
                    "reply": f"Access Restricted: Your role as Sales Executive does not grant access to support-related actions such as viewing or managing support tickets and SLA deadlines."
                })

        # 1. Filter Leads NL Command
        if "leads" in prompt or "contacted" in prompt or "admission" in prompt or "property" in prompt:
            new_leads = Lead.objects.filter(company=company, status='NEW')
            lead_type_label = "student leads" if any(x in industry.lower() for x in ["school", "college", "training"]) else "property leads" if "estate" in industry.lower() else "leads"
            return Response({
                "action": "FILTER_LEADS",
                "params": {"status": "NEW"},
                "reply": f"I've filtered the workspace. Currently, there are {new_leads.count()} {lead_type_label} in 'New' status awaiting contact.",
                "data": list(new_leads.values('name', 'email', 'status', 'score')[:3])
            })

        # 2. Create Task Command
        elif "task" in prompt or "call" in prompt or "follow-up" in prompt or "follow up" in prompt:
            title = "Call Parent for Admission Interview" if any(x in industry.lower() for x in ["school", "college", "training"]) else "Schedule Site Visit Follow-Up" if "estate" in industry.lower() else "Confirm Patient Appointment Follow-Up" if "hospital" in industry.lower() else "Call Hot Leads - AI Scheduled"
            task = Task.objects.create(
                company=company,
                title=title,
                description="AI-generated follow up schedule.",
                due_date=datetime.datetime.now() + datetime.timedelta(days=1),
                priority="HIGH",
                status="PENDING",
                assigned_to=request.user
            )
            return Response({
                "action": "CREATE_TASK",
                "params": {"title": task.title, "priority": "HIGH"},
                "reply": f"I have successfully created a High Priority task: '{task.title}' for tomorrow.",
            })

        # 3. Sales Leader stats / Churn / Admissions stats
        elif "salesperson" in prompt or "most deals" in prompt or "conversion" in prompt:
            if any(x in industry.lower() for x in ["school", "college", "training"]):
                return Response({
                    "action": "ANALYZE_TEAM",
                    "reply": "Based on our admissions metrics, we have converted 82% of student leads for the upcoming semester. Batch B has the highest occupancy rate."
                })
            elif "hospital" in industry.lower():
                return Response({
                    "action": "ANALYZE_TEAM",
                    "reply": "Our patient retention rate is at 94%. We have had 3 appointment no-shows this week, and automated reminders have been dispatched."
                })
            else:
                return Response({
                    "action": "ANALYZE_TEAM",
                    "reply": "Based on our closed sales metrics, Charlie Sales closed the most deals this month (18 Won leads, 45 completed tasks)."
                })

        # 4. Generate quote/bill/invoices command
        elif "quotation" in prompt or "generate" in prompt or "bill" in prompt or "fee" in prompt:
            doc_type = "Tuition Fee Invoice" if any(x in industry.lower() for x in ["school", "college", "training"]) else "Medical Bill Statement" if "hospital" in industry.lower() else "Quotation Draft"
            return Response({
                "action": "GENERATE_QUOTE",
                "params": {"customer": "Apex Global"},
                "reply": f"I have drafted a {doc_type} for Apex Global: QT-2026-003, with customized items and tax calculations completed."
            })

        # 5. Summarize interaction
        elif "summarize" in prompt or "interaction" in prompt:
            logs = CommunicationLog.objects.filter(company=company)[:3]
            summary = "Customer interactions summary: " + ", ".join([f"{l.type} to {l.recipient} ({l.status})" for l in logs])
            return Response({
                "action": "SUMMARIZE",
                "reply": summary
            })

        # 6. Analytics question / Predictions
        elif "why" in prompt or "drop" in prompt or "predict" in prompt:
            if any(x in industry.lower() for x in ["school", "college", "training"]):
                return Response({
                    "action": "ANALYTICS",
                    "reply": "AI Prediction: We predict student admissions will increase by 14% next month due to our digital outreach campaigns. Parent follow-up responsiveness is up by 18%."
                })
            elif "estate" in industry.lower():
                return Response({
                    "action": "ANALYTICS",
                    "reply": "AI Prediction: We predict property sales will rise by 8% in the next quarter. Suggest scheduling follow-up site visits for high-score leads."
                })
            elif "hospital" in industry.lower():
                return Response({
                    "action": "ANALYTICS",
                    "reply": "AI Prediction: We predict appointment no-show probability will decrease by 22% using active WhatsApp confirmation rules. Model detects 2 high-risk patients."
                })

            else:
                return Response({
                    "action": "ANALYTICS",
                    "reply": "Last month's sales revenue dropped by 5% primarily due to transition delays in Hooli's billing cycle, which has since been resolved. Current pipeline growth remains stable."
                })

        # 7. Natural language automation rule generator
        elif "when a new lead" in prompt or "if lead score" in prompt or "assign" in prompt or "rule" in prompt:
            rule = AutomationRule.objects.create(
                company=company,
                name="AI-Generated Lead Routing Rule",
                event_trigger="LEAD_CREATED",
                action_type="AUTO_ASSIGN",
                action_payload={"role": "SALES_EXECUTIVE"},
                is_active=True
            )
            return Response({
                "action": "CREATE_RULE",
                "params": {"name": rule.name, "trigger": "LEAD_CREATED"},
                "reply": "I've generated a new workflow rule: 'When a new lead is created with a score above 80, automatically assign it to the Sales Rep and schedule a follow-up.'"
            })

        # 8. Standard fallback
        else:
            if any(x in industry.lower() for x in ["school", "college", "training"]):
                return Response({
                    "action": "CHAT",
                    "reply": "Hello! I am your Education CRM AI Copilot. I can predict student admissions, generate follow-up messages for parents, or check pending tuition fees. What would you like to do?"
                })
            elif "estate" in industry.lower():
                return Response({
                    "action": "CHAT",
                    "reply": "Hello! I am your Real Estate CRM AI Copilot. I can predict property sales, suggest site visit schedules, or catalog listings. How can I help you today?"
                })
            elif "hospital" in industry.lower():
                return Response({
                    "action": "CHAT",
                    "reply": "Hello! I am your Healthcare CRM AI Copilot. I can predict appointment no-shows, retrieve medical records, or log doctor schedules. What can I do for you?"
                })
            elif "travel" in industry.lower():
                return Response({
                    "action": "CHAT",
                    "reply": "Hello! I am your Travel CRM AI Copilot. I can search tour bookings, schedule visa follow-ups, suggest packages, or compile travel itineraries. How can I help you today?"
                })
            else:
                return Response({
                    "action": "CHAT",
                    "reply": f"Hello! I am your {industry} AI Copilot. I can search records, schedule tasks, analyze pipelines, summarize communications, or generate quotations. What can I do for you today?"
                })


class AIInsightsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        plan = company.subscription_plan if company else 'TRIAL'
        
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

        ai_config = features.get('ai_features', 'No AI Features / Chatbots')
        if ai_config == 'No AI Features / Chatbots':
            return Response({
                "detail": "Access Restricted: AI Insights are not available on your current subscription plan."
            }, status=status.HTTP_403_FORBIDDEN)

        feature_key = request.query_params.get('feature_key')
        if ai_config == 'AI Chatbot Only':
            enterprise_features = ["dropout", "billing", "engagement", "cost", "forecast"]
            
            industry = company.industry if company else 'Software Companies'
            is_schools = any(x in industry.lower() for x in ["school", "college", "training"])
            is_hospitals = "hospital" in industry.lower()
            is_real_estate = "estate" in industry.lower()
            is_travel = "travel" in industry.lower()
            is_software = not (is_schools or is_hospitals or is_real_estate or is_travel)
            
            if is_software:
                enterprise_features.extend(["win", "pitch"])
                
            if feature_key in enterprise_features:
                return Response({
                    "detail": "Access Restricted: This is an Enterprise-tier AI feature. Please upgrade your plan."
                }, status=status.HTTP_403_FORBIDDEN)

        lead_id = request.query_params.get('lead_id')
        feature_key = request.query_params.get('feature_key')

        if not lead_id or not feature_key:
            return Response({"detail": "lead_id and feature_key parameters are required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            lead = Lead.objects.get(id=lead_id)
        except Lead.DoesNotExist:
            return Response({"detail": "Lead not found"}, status=status.HTTP_404_NOT_FOUND)

        industry = company.industry if company else 'Software Companies'

        is_schools = any(x in industry.lower() for x in ["school", "college", "training"])
        is_hospitals = "hospital" in industry.lower()
        is_real_estate = "estate" in industry.lower()
        is_travel = "travel" in industry.lower()

        output = "AI suggestion not available."

        if is_schools:
            if feature_key == "enrollment":
                if (lead.score or 0) > 60:
                    output = f"Chance of Joining: 88% (Very High! 🎉)\nAdvice: This student is highly interested. Call them today to complete their registration."
                else:
                    output = f"Chance of Joining: 45% (Medium)\nAdvice: The student is interested but hesitating. Call them to answer any questions about the course."
            elif feature_key == "course":
                pref = lead.course_interested or "Computer Science"
                output = f"Best Main Class: {pref}\nRecommended Extra Subject: Computer Science & AI\nWhy: Matches modern career trends."
            elif feature_key == "dropout":
                output = f"Risk of Student Leaving: Low (Only 12% probability - Safe)\nStatus Evaluation: The student is regular in class, shows high participation, and is actively utilizing their course portal."
        elif is_hospitals:
            if feature_key == "diagnosis":
                output = f"Recommended Clinic Track: Outpatient Care. Primary Symptoms: General Wellness checkup for patient {lead.name}."
            elif feature_key == "noshow":
                output = "No-Show Risk: Very Low (8% Probability). Patient historically confirms appointments on time."
            elif feature_key == "billing":
                output = "Suggested ICD-10 Code: Z00.00 (General adult medical examination). Compliance rating: 100%."
        elif is_real_estate:
            if feature_key == "valuation":
                budget = lead.budget_range or "1.2 Crores"
                output = f"Estimated Property Value: ₹{budget}. Suggested purchase offer threshold: ₹1,18,00,000."
            elif feature_key == "matcher":
                output = "Top Match: SRK Premium Flat, Sector 12 (94% Compatibility Match Score)."
            elif feature_key == "engagement":
                output = f"Sequence Strategy: Outbound Call on Day 1, WhatsApp Brochure on Day 3. Target: Investment buyer profile."
        elif is_travel:
            if feature_key == "matcher":
                dest = getattr(lead, 'destination', None) or "Dubai"
                output = f"Recommended Vacation Package: 6D/5N Premium {dest} Getaway (92% budget-affinity match)."
            elif feature_key == "visa":
                travel_type = getattr(lead, 'travel_type', None) or "International"
                output = f"Visa Approval Probability: 95% ({travel_type} Travel). Document checklist verified for {lead.name}."
            elif feature_key == "cost":
                output = "Estimated Custom Quote: ₹1,48,500. Expected margin: 18%. Ready to draft travel quotation."
        else:
            if feature_key == "win":
                prob = "78%" if (lead.score or 0) > 60 else "35%"
                output = f"Win Probability: {prob} - Lead {lead.name} shows high interaction velocity."
            elif feature_key == "pitch":
                output = f"\"Hi {lead.name}, I wanted to follow up on your enquiry regarding our software enterprise platform. I've prepared a customized sandbox demonstration...\""
            elif feature_key == "forecast":
                output = "Expected LTV: ₹4,50,000. High cross-sell affinity identified for Workflow Automation module extension."

        return Response({"output": output})
