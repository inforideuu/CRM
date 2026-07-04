import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { 
  Shield, Plus, Check, X, RefreshCw, Copy, Sliders, Layers, 
  GraduationCap, Activity, Home, FileText, Briefcase, Eye, Edit2, Globe, Trash2 
} from 'lucide-react';

const SuperAdminPlans = () => {
  const { addNotification } = useApp();
  const [activeSubTab, setActiveSubTab] = useState('plans'); // 'plans', 'templates', 'approvals'
  const [plans, setPlans] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Plan Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState(7900);
  const [userLimit, setUserLimit] = useState(5);
  const [leadLimit, setLeadLimit] = useState(100);
  const [customerLimit, setCustomerLimit] = useState(50);
  const [durationDays, setDurationDays] = useState(30);
  const [coreCrm, setCoreCrm] = useState(true);
  const [transactional, setTransactional] = useState(false);
  const [industry, setIndustry] = useState(false);
  const [automation, setAutomation] = useState(false);
  const [aiFeatures, setAiFeatures] = useState('None');

  // Edit Plan State
  const [editingPlan, setEditingPlan] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState(7900);
  const [editUserLimit, setEditUserLimit] = useState(5);
  const [editLeadLimit, setEditLeadLimit] = useState(100);
  const [editCustomerLimit, setEditCustomerLimit] = useState(50);
  const [editDurationDays, setEditDurationDays] = useState(30);
  const [editCoreCrm, setEditCoreCrm] = useState(true);
  const [editTransactional, setEditTransactional] = useState(false);
  const [editIndustry, setEditIndustry] = useState(false);
  const [editAutomation, setEditAutomation] = useState(false);
  const [editAiFeatures, setEditAiFeatures] = useState('None');

  // Template States
  const [showAddTemplate, setShowAddTemplate] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [selectedModules, setSelectedModules] = useState([]);
  
  // Edit & Preview States
  const [editingTemplateId, setEditingTemplateId] = useState(null);
  const [previewTemplateId, setPreviewTemplateId] = useState(null);

  const allAvailableModules = [
    // Software Company Modules
    { key: 'leads', label: 'Leads (Software)' },
    { key: 'customers', label: 'Customers (Software)' },
    { key: 'opportunities', label: 'Opportunities (Software)' },
    { key: 'quotations', label: 'Quotations (Software)' },
    { key: 'invoices', label: 'Invoices (Software)' },
    { key: 'subscriptions', label: 'Subscription Management (Software)' },
    { key: 'contracts', label: 'Contracts (Software)' },
    { key: 'renewals', label: 'Renewals (Software)' },
    { key: 'customer_success', label: 'Customer Success (Software)' },
    { key: 'product_demos', label: 'Product Demos (Software)' },
    { key: 'account_management', label: 'Account Management (Software)' },

    // Education / Training Modules
    { key: 'student_leads', label: 'Student Leads (Education)' },
    { key: 'admissions', label: 'Admissions Hub (Education)' },
    { key: 'courses', label: 'Course Catalog (Education)' },
    { key: 'training_programs', label: 'Training Programs (Education)' },
    { key: 'batch_management', label: 'Batch Management (Education)' },
    { key: 'student_follow_ups', label: 'Student Follow-Ups (Education)' },
    { key: 'fees_tracking', label: 'Fees Tracking (Education)' },
    { key: 'parent_contacts', label: 'Parent Contacts (Education)' },
    { key: 'attendance', label: 'Attendance Register (Education)' },
    { key: 'trainer_management', label: 'Trainer Management (Education)' },
    { key: 'student_comms', label: 'Student Communications (Education)' },
    { key: 'certificates', label: 'Certificate Manager (Education)' },

    // Real Estate Modules
    { key: 'property_listings', label: 'Property Listings (Real Estate)' },
    { key: 'property_leads', label: 'Property Leads (Real Estate)' },
    { key: 'site_visits', label: 'Site Visits (Real Estate)' },
    { key: 'brokers', label: 'Brokers Directory (Real Estate)' },
    { key: 'projects', label: 'Projects (Real Estate)' },
    { key: 'unit_availability', label: 'Unit Availability (Real Estate)' },
    { key: 'deal_management', label: 'Deal Management (Real Estate)' },
    { key: 'property_documents', label: 'Property Documents (Real Estate)' },
    { key: 'customer_follow_ups', label: 'Customer Follow-Ups (Real Estate)' },
    { key: 'booking_management', label: 'Booking Management (Real Estate)' },

    // Healthcare Modules
    { key: 'patients', label: 'Patients Directory (Healthcare)' },
    { key: 'appointments', label: 'Appointments (Healthcare)' },
    { key: 'doctors', label: 'Doctors Register (Healthcare)' },
    { key: 'medical_records', label: 'Medical Records (Healthcare)' },
    { key: 'patient_follow_ups', label: 'Patient Follow-Ups (Healthcare)' },
    { key: 'billing', label: 'Billing & Payments (Healthcare)' },
    { key: 'prescriptions', label: 'Prescriptions (Healthcare)' },
    { key: 'lab_reports', label: 'Lab Reports (Healthcare)' },
    { key: 'admission_mgmt', label: 'Admission Management (Healthcare)' },
    { key: 'discharge_mgmt', label: 'Discharge Management (Healthcare)' },

    // Travel Agency Modules
    { key: 'travel_leads', label: 'Travel Leads (Travel)' },
    { key: 'tour_packages', label: 'Tour Packages (Travel)' },
    { key: 'booking_mgmt', label: 'Booking Management (Travel)' },
    { key: 'visa_assistance', label: 'Visa Assistance (Travel)' },
    { key: 'travel_itineraries', label: 'Travel Itineraries (Travel)' },
    { key: 'hotel_reservations', label: 'Hotel Reservations (Travel)' },
    { key: 'flight_reservations', label: 'Transport Reservations (Travel)' },
    { key: 'travel_documents', label: 'Travel Documents (Travel)' },

    // Universal / Core Modules
    { key: 'dashboard', label: 'Dashboard Panel' },
    { key: 'reports', label: 'Reports & Analytics' },
    { key: 'tasks', label: 'Tasks & Calendar' },
    { key: 'communications', label: 'Communications' },
    { key: 'support', label: 'Support Tickets' },
    { key: 'automation', label: 'Automation Rules' },
    { key: 'settings', label: 'Settings & Logs' }
  ];

  const getTemplateIcon = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('school') || lower.includes('college')) return GraduationCap;
    if (lower.includes('hospital') || lower.includes('health') || lower.includes('medical')) return Activity;
    if (lower.includes('real estate') || lower.includes('property')) return Home;
    if (lower.includes('training') || lower.includes('institute')) return Briefcase;
    if (lower.includes('travel') || lower.includes('tour')) return Globe;
    return FileText;
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const pRes = await apiService.getSubscriptionPlans();
      setPlans(pRes);
      const tRes = await apiService.getIndustryTemplates();
      setTemplates(tRes);
      const rRes = await apiService.getSubscriptionRequests();
      setRequests(rRes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getPlanDetails = (p) => {
    const name = String(p.name || '').toUpperCase();
    const id = String(p.id || '').toUpperCase();
    const code = String(p.code || '').toUpperCase();
    
    const feats = p.features || {};
    
    const coreCrmVal = feats.core_crm !== undefined 
      ? (feats.core_crm ? 'YES' : 'NO') 
      : null;
    const transactionalVal = feats.transactional !== undefined 
      ? (feats.transactional ? 'YES' : 'NO') 
      : null;
    const industryVal = feats.industry !== undefined 
      ? (feats.industry ? 'YES' : 'NO') 
      : null;
    const automationVal = feats.automation !== undefined 
      ? (feats.automation ? 'YES' : 'NO') 
      : null;
    const aiFeaturesVal = feats.ai_features || null;

    const isTrial = name.includes('TRIAL') || id.includes('TRIAL') || code.includes('TRIAL') || id === 'P1';
    const isBasic = name.includes('BASIC') || id.includes('BASIC') || code.includes('BASIC') || id === 'P2';
    const isProf = name.includes('PROFESSIONAL') || name.includes('PREMIUM') || id.includes('PROF') || id.includes('PREM') || code.includes('PROF') || code.includes('PREM') || id === 'P3';

    if (isTrial) {
      return {
        seats: 'Max 3 seats',
        leads: 'Max 100 leads',
        customers: 'Max 100 customers',
        coreCrm: coreCrmVal || 'YES (Leads, Contacts, Tasks)',
        transactional: transactionalVal || 'NO',
        industry: industryVal || 'NO',
        automation: automationVal || 'NO',
        aiFeatures: aiFeaturesVal || 'No AI Features / Chatbots'
      };
    }
    if (isBasic) {
      return {
        seats: 'Max 5 seats',
        leads: 'Max 100 leads',
        customers: 'Max 50 customers',
        coreCrm: coreCrmVal || 'YES (Leads, Contacts, Tasks, settings)',
        transactional: transactionalVal || 'NO',
        industry: industryVal || 'NO',
        automation: automationVal || 'NO',
        aiFeatures: aiFeaturesVal || 'No AI Features / Chatbots'
      };
    }
    if (isProf) {
      return {
        seats: 'Max 20 seats',
        leads: 'Max 1,000 leads',
        customers: 'Max 500 customers',
        coreCrm: coreCrmVal || 'YES (All Core Features)',
        transactional: transactionalVal || 'YES (Invoices, Quotes, Bills, Tickets, etc.)',
        industry: industryVal || 'YES (Courses, Appts, Flight/Hotels, Visas)',
        automation: automationVal || 'NO',
        aiFeatures: aiFeaturesVal || 'AI Chatbot Only'
      };
    }
    // Enterprise or default
    return {
      seats: p.user_limit >= 99999 ? 'Unlimited' : `Max ${p.user_limit} seats`,
      leads: p.lead_limit >= 99999 ? 'Unlimited' : `Max ${p.lead_limit?.toLocaleString()} leads`,
      customers: p.customer_limit >= 99999 ? 'Unlimited' : `Max ${p.customer_limit?.toLocaleString()} customers`,
      coreCrm: coreCrmVal || 'YES (All Core Features)',
      transactional: transactionalVal || 'YES (All Features)',
      industry: industryVal || 'YES (All Features)',
      automation: automationVal || 'YES (Rules Engine)',
      aiFeatures: aiFeaturesVal || 'AI Chatbot + All AI Features'
    };
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;

    try {
      const payload = {
        name,
        price,
        user_limit: userLimit,
        lead_limit: leadLimit,
        customer_limit: customerLimit,
        duration_days: durationDays,
        features: {
          core_crm: coreCrm,
          transactional: transactional,
          industry: industry,
          automation: automation,
          ai_features: aiFeatures
        }
      };

      const newPlan = await apiService.createSubscriptionPlan(payload);
      setPlans([...plans, newPlan]);
      setShowAddForm(false);
      addNotification(`New Plan package "${name}" successfully designed!`, 'success');
      
      // Reset
      setName('');
      setPrice(7900);
      setUserLimit(5);
      setLeadLimit(100);
      setCustomerLimit(50);
      setDurationDays(30);
      setCoreCrm(true);
      setTransactional(false);
      setIndustry(false);
      setAutomation(false);
      setAiFeatures('None');
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditPlanClick = (plan) => {
    setEditingPlan(plan);
    setEditName(plan.name);
    setEditPrice(plan.price);
    setEditUserLimit(plan.user_limit);
    setEditLeadLimit(plan.lead_limit);
    setEditCustomerLimit(plan.customer_limit);
    setEditDurationDays(plan.duration_days);
    
    const feats = plan.features || {};
    setEditCoreCrm(feats.core_crm !== false);
    setEditTransactional(!!feats.transactional);
    setEditIndustry(!!feats.industry);
    setEditAutomation(!!feats.automation);
    setEditAiFeatures(feats.ai_features || 'None');
  };

  const handleEditPlanSubmit = async (e) => {
    e.preventDefault();
    if (!editName) return;

    try {
      const payload = {
        name: editName,
        price: editPrice,
        user_limit: editUserLimit,
        lead_limit: editLeadLimit,
        customer_limit: editCustomerLimit,
        duration_days: editDurationDays,
        features: {
          core_crm: editCoreCrm,
          transactional: editTransactional,
          industry: editIndustry,
          automation: editAutomation,
          ai_features: editAiFeatures
        }
      };

      const updated = await apiService.updateSubscriptionPlan(editingPlan.id, payload);
      setPlans(plans.map(p => p.id === editingPlan.id ? updated : p));
      setEditingPlan(null);
      addNotification(`SaaS package "${editName}" successfully updated!`, 'success');
    } catch (err) {
      console.error(err);
      addNotification("Failed to update subscription plan.", "error");
    }
  };

  const handleDeletePlan = async (id, planName) => {
    if (!window.confirm(`Are you sure you want to delete the plan "${planName}"?`)) {
      return;
    }

    try {
      await apiService.deleteSubscriptionPlan(id);
      setPlans(plans.filter(p => p.id !== id));
      addNotification(`Subscription plan "${planName}" successfully deleted!`, "success");
    } catch (err) {
      console.error(err);
      addNotification("Failed to delete subscription plan.", "error");
    }
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    if (!newTemplateName) return;

    try {
      const payload = {
        name: newTemplateName,
        modules: selectedModules,
        is_custom: true
      };
      const newTemp = await apiService.createIndustryTemplate(payload);
      setTemplates([...templates, newTemp]);
      setShowAddTemplate(false);
      setNewTemplateName('');
      setSelectedModules([]);
      addNotification(`Industry Template "${payload.name}" successfully created!`, 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCloneTemplate = async (id, originalName) => {
    const newName = prompt("Enter name for the cloned template:", `${originalName} (Clone)`);
    if (!newName) return;

    try {
      const cloned = await apiService.cloneIndustryTemplate(id, newName);
      setTemplates([...templates, cloned]);
      addNotification(`Cloned template to "${newName}"`, 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTemplate = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete the template "${name}"?`)) {
      return;
    }

    try {
      await apiService.deleteIndustryTemplate(id);
      setTemplates(templates.filter(t => t.id !== id));
      addNotification(`Industry template "${name}" successfully deleted!`, "success");
    } catch (err) {
      console.error(err);
      addNotification("Failed to delete the industry template.", "error");
    }
  };

  const handleModuleToggle = async (templateId, moduleKey, currentlyEnabled) => {
    const template = templates.find(t => t.id === templateId);
    if (!template) return;

    const newModules = currentlyEnabled
      ? template.modules.filter(m => m !== moduleKey)
      : [...template.modules, moduleKey];

    try {
      await apiService.updateIndustryTemplate(templateId, {
        modules: newModules
      });
      setTemplates(templates.map(t => t.id === templateId ? { ...t, modules: newModules } : t));
      addNotification(`Updated modules for template "${template.name}"`, 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const handleModuleSelectToggle = (moduleKey) => {
    setSelectedModules(prev => 
      prev.includes(moduleKey) 
        ? prev.filter(m => m !== moduleKey) 
        : [...prev, moduleKey]
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Sub-Tab Navigation Header */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
        <button
          onClick={() => setActiveSubTab('plans')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: 'none',
            background: activeSubTab === 'plans' ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
            color: activeSubTab === 'plans' ? '#c084fc' : 'var(--text-secondary)',
            fontWeight: 700,
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          Subscription Packages
        </button>
        <button
          onClick={() => setActiveSubTab('templates')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: 'none',
            background: activeSubTab === 'templates' ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
            color: activeSubTab === 'templates' ? '#c084fc' : 'var(--text-secondary)',
            fontWeight: 700,
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          Industry Modular Templates
        </button>
        <button
          onClick={() => setActiveSubTab('approvals')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: 'none',
            background: activeSubTab === 'approvals' ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
            color: activeSubTab === 'approvals' ? '#c084fc' : 'var(--text-secondary)',
            fontWeight: 700,
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          Plan Approvals ({requests.filter(r => r.status === 'PENDING').length})
        </button>
      </div>

      {activeSubTab === 'plans' ? (
        <>
          {/* Header Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Create subscription packages, configure record locks, and restrict module features (Rates in ₹).</p>
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="btn-primary"
              style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              <span>Design Plan</span>
            </button>
          </div>

          {/* Plan Creator Wizard */}
          {showAddForm && (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Shield size={18} />
                <span>Design Subscription Plan Wizard</span>
              </h3>

              <form onSubmit={handlePlanSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Plan Name</label>
                    <input type="text" required placeholder="e.g. Starter Pro" value={name} onChange={(e) => setName(e.target.value)} className="form-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Price (₹ / month)</label>
                    <input type="number" required min={0} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="form-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Duration (Days)</label>
                    <input type="number" required min={1} value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))} className="form-input" />
                  </div>
                </div>

                {/* Resource Caps */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>User Limits (Seats)</label>
                    <input type="number" required min={1} value={userLimit} onChange={(e) => setUserLimit(Number(e.target.value))} className="form-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Leads Limits (Max)</label>
                    <input type="number" required min={1} value={leadLimit} onChange={(e) => setLeadLimit(Number(e.target.value))} className="form-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customer Limits (Max)</label>
                    <input type="number" required min={1} value={customerLimit} onChange={(e) => setCustomerLimit(Number(e.target.value))} className="form-input" />
                  </div>
                </div>

                {/* Modules & Feature Swaps */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '14px', marginTop: '6px' }}>
                  <h4 style={{ fontSize: '0.85rem', marginBottom: '10px', color: '#c084fc', fontWeight: 600 }}>Configure Features & Modules</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={coreCrm} onChange={(e) => setCoreCrm(e.target.checked)} />
                        <span>Core CRM Modules (Leads, Tasks, Contacts)</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={transactional} onChange={(e) => setTransactional(e.target.checked)} />
                        <span>Transactional (Invoices, Quotes, Tickets)</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={industry} onChange={(e) => setIndustry(e.target.checked)} />
                        <span>Industry Specific (Appointments, Flights, Visas)</span>
                      </label>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={automation} onChange={(e) => setAutomation(e.target.checked)} />
                        <span>Workflow Automation (Rules Engine)</span>
                      </label>
                      <div>
                        <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>AI Features Configuration</label>
                        <select value={aiFeatures} onChange={(e) => setAiFeatures(e.target.value)} className="form-input" style={{ padding: '6px', fontSize: '0.8rem' }}>
                          <option value="No AI Features / Chatbots">No AI Features / Chatbots</option>
                          <option value="AI Chatbot Only">AI Chatbot Only</option>
                          <option value="AI Chatbot + All AI Features">AI Chatbot + All AI Features</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' }}>Create SaaS Package</button>
                </div>
              </form>
            </div>
          )}

          {/* Plans List Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
            {loading ? (
              <p style={{ textAlign: 'center', gridColumn: '1/-1', padding: '40px' }}>Loading subscription configurations...</p>
            ) : plans.map((plan) => (
              <div key={plan.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative', border: plan.name.includes('Enterprise') ? '1px solid #c084fc' : '1px solid var(--border-glass)' }}>
                <div>
                  <span className="badge badge-proposal" style={{ fontSize: '0.65rem', marginBottom: '8px' }}>{plan.duration_days} DAYS LICENSE</span>
                  <h3 style={{ fontSize: '1.2rem', marginTop: '4px' }}>{plan.name}</h3>
                  <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#c084fc', marginTop: '10px' }}>
                    ₹{plan.price?.toLocaleString('en-IN')}
                    <span style={{ fontSize: '0.9rem', fontWeight: 'normal', color: 'var(--text-secondary)' }}>/mo</span>
                  </p>
                </div>

                <div style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '14px 0', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem' }}>
                  {(() => {
                    const details = getPlanDetails(plan);
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '5px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>User Seat Limit:</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{details.seats}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '5px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Leads Cap:</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{details.leads}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '5px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Customer Cap:</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{details.customers}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '5px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Core CRM:</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.75rem', textAlign: 'right' }}>{details.coreCrm}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '5px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Transactional:</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.75rem', textAlign: 'right' }}>{details.transactional}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '5px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Industry Modules:</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.75rem', textAlign: 'right' }}>{details.industry}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '5px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Workflow Automation:</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{details.automation}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>AI Features:</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{details.aiFeatures}</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  <button 
                    onClick={() => handleEditPlanClick(plan)} 
                    className="btn-secondary" 
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.78rem', padding: '6px' }}
                  >
                    <Edit2 size={14} />
                    <span>Edit</span>
                  </button>
                  <button 
                    onClick={() => handleDeletePlan(plan.id, plan.name)} 
                    className="btn-secondary" 
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.78rem', padding: '6px', color: 'var(--accent-danger)' }}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Edit Plan Modal */}
          {editingPlan && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
              <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '450px', padding: '24px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: '#c084fc' }}>Edit Subscription Package</h3>
                <form onSubmit={handleEditPlanSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Plan Name</label>
                      <input type="text" required value={editName} onChange={(e) => setEditName(e.target.value)} className="form-input" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Price (₹ / mo)</label>
                      <input type="number" required min={0} value={editPrice} onChange={(e) => setEditPrice(Number(e.target.value))} className="form-input" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Duration (Days)</label>
                      <input type="number" required min={1} value={editDurationDays} onChange={(e) => setEditDurationDays(Number(e.target.value))} className="form-input" />
                    </div>
                  </div>

                  {/* Resource Caps */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Seats Limit</label>
                      <input type="number" required min={1} value={editUserLimit} onChange={(e) => setEditUserLimit(Number(e.target.value))} className="form-input" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Leads Cap</label>
                      <input type="number" required min={1} value={editLeadLimit} onChange={(e) => setEditLeadLimit(Number(e.target.value))} className="form-input" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customers Cap</label>
                      <input type="number" required min={1} value={editCustomerLimit} onChange={(e) => setEditCustomerLimit(Number(e.target.value))} className="form-input" />
                    </div>
                  </div>

                  {/* Modules & Feature Swaps */}
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '14px', marginTop: '6px' }}>
                    <h4 style={{ fontSize: '0.85rem', marginBottom: '10px', color: '#c084fc', fontWeight: 600 }}>Configure Features & Modules</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.8rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input type="checkbox" checked={editCoreCrm} onChange={(e) => setEditCoreCrm(e.target.checked)} />
                          <span>Core CRM Modules (Leads, Tasks, Contacts)</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input type="checkbox" checked={editTransactional} onChange={(e) => setEditTransactional(e.target.checked)} />
                          <span>Transactional (Invoices, Quotes, Tickets)</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input type="checkbox" checked={editIndustry} onChange={(e) => setEditIndustry(e.target.checked)} />
                          <span>Industry Specific (Appointments, Flights, Visas)</span>
                        </label>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input type="checkbox" checked={editAutomation} onChange={(e) => setEditAutomation(e.target.checked)} />
                          <span>Workflow Automation (Rules Engine)</span>
                        </label>
                        <div>
                          <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>AI Features Configuration</label>
                          <select value={editAiFeatures} onChange={(e) => setEditAiFeatures(e.target.value)} className="form-input" style={{ padding: '6px', fontSize: '0.8rem' }}>
                            <option value="No AI Features / Chatbots">No AI Features / Chatbots</option>
                            <option value="AI Chatbot Only">AI Chatbot Only</option>
                            <option value="AI Chatbot + All AI Features">AI Chatbot + All AI Features</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
                    <button type="button" onClick={() => setEditingPlan(null)} className="btn-secondary">Cancel</button>
                    <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' }}>Save Changes</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      ) : activeSubTab === 'templates' ? (
        <>
          {/* Industry Modular Template Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Manage Industry Packages, toggle modular feature groups, and preview sidebars globally.</p>
            <button 
              onClick={() => setShowAddTemplate(!showAddTemplate)}
              className="btn-primary"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              <span>Create Template</span>
            </button>
          </div>

          {/* Add Template Wizard */}
          {showAddTemplate && (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sliders size={18} />
                <span>Initialize Custom Industry Package</span>
              </h3>

              <form onSubmit={handleCreateTemplate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Template Name</label>
                  <input type="text" required placeholder="e.g. Travel Agency Premium" value={newTemplateName} onChange={(e) => setNewTemplateName(e.target.value)} className="form-input" />
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '12px' }}>Include Modules:</span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                    {allAvailableModules.map((mod) => (
                      <label key={mod.key} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', cursor: 'pointer' }}>
                        <input type="checkbox" checked={selectedModules.includes(mod.key)} onChange={() => handleModuleSelectToggle(mod.key)} />
                        <span>{mod.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setShowAddTemplate(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}>Create Package</button>
                </div>
              </form>
            </div>
          )}

          {/* Industry Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
            {loading ? (
              <p style={{ textAlign: 'center', padding: '40px' }}>Loading industry modular profiles...</p>
            ) : templates.map((temp) => {
              const IconComponent = getTemplateIcon(temp.name);
              const activeCount = temp.modules.length;
              const hiddenCount = allAvailableModules.length - activeCount;
              const isEditing = editingTemplateId === temp.id;
              const isPreviewing = previewTemplateId === temp.id;

              return (
                <div key={temp.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <IconComponent size={24} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{temp.name}</h3>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {temp.is_custom ? 'CUSTOM INDUSTRY PACKAGE' : 'SYSTEM DEFAULT PATTERN'}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => {
                          setPreviewTemplateId(isPreviewing ? null : temp.id);
                          setEditingTemplateId(null);
                        }}
                        className="btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <Eye size={14} />
                        <span>{isPreviewing ? 'Close Preview' : 'Preview Layout'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setEditingTemplateId(isEditing ? null : temp.id);
                          setPreviewTemplateId(null);
                        }}
                        className="btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <Edit2 size={14} />
                        <span>{isEditing ? 'Close Editor' : 'Edit Template'}</span>
                      </button>

                      <button
                        onClick={() => handleCloneTemplate(temp.id, temp.name)}
                        className="btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <Copy size={12} />
                        <span>Clone</span>
                      </button>

                      <button
                        onClick={() => handleDeleteTemplate(temp.id, temp.name)}
                        className="btn-secondary"
                        style={{ 
                          padding: '6px 12px', 
                          fontSize: '0.78rem', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '6px',
                          color: '#ef4444',
                          border: '1px solid rgba(239, 68, 68, 0.2)',
                          background: 'rgba(239, 68, 68, 0.05)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)';
                        }}
                      >
                        <Trash2 size={12} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Active/Hidden telemetry metrics */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', fontSize: '0.85rem' }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Active Sidebar Modules:</span>
                      <strong style={{ marginLeft: '8px', color: 'var(--accent-success)' }}>{activeCount}</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Hidden / Excluded Modules:</span>
                      <strong style={{ marginLeft: '8px', color: 'var(--accent-danger)' }}>{hiddenCount}</strong>
                    </div>
                  </div>

                  {/* Sidebar Preview Layout */}
                  {isPreviewing && (
                    <div style={{ background: '#0b0f19', padding: '16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>Simulated Sidebar Navigation Preview:</span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {temp.modules.map(modKey => {
                          const matchingModule = allAvailableModules.find(m => m.key === modKey);
                          return (
                            <span 
                              key={modKey} 
                              style={{ 
                                padding: '4px 10px', 
                                background: 'rgba(59, 130, 246, 0.15)', 
                                border: '1px solid rgba(59, 130, 246, 0.2)', 
                                borderRadius: '6px', 
                                fontSize: '0.75rem',
                                color: '#60a5fa' 
                              }}
                            >
                              {matchingModule ? matchingModule.label.split(' (')[0] : modKey}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Edit Template Modules list */}
                  {isEditing && (
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                      <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px' }}>
                        Configure Modular Active State Settings:
                      </p>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                        {allAvailableModules.map((mod) => {
                          const isEnabled = temp.modules.includes(mod.key);
                          return (
                            <div 
                              key={mod.key} 
                              onClick={() => handleModuleToggle(temp.id, mod.key, isEnabled)}
                              style={{
                                padding: '10px',
                                borderRadius: '8px',
                                background: isEnabled ? 'rgba(59, 130, 246, 0.08)' : 'rgba(255,255,255,0.01)',
                                border: `1px solid ${isEnabled ? 'rgba(59, 130, 246, 0.2)' : 'var(--border-color)'}`,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                transition: 'all 0.2s ease'
                              }}
                            >
                              <div style={{
                                width: '18px', height: '18px', borderRadius: '4px',
                                background: isEnabled ? '#3b82f6' : 'transparent',
                                border: `1px solid ${isEnabled ? '#3b82f6' : 'var(--text-muted)'}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
                              }}>
                                {isEnabled && <Check size={12} />}
                              </div>
                              <span style={{ fontSize: '0.8rem', color: isEnabled ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: isEnabled ? 600 : 400 }}>
                                {mod.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : activeSubTab === 'approvals' ? (
        <div className="glass-panel animate-fade-in" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', fontWeight: 600 }}>Pending Plan Approval Requests ({requests.filter(r => r.status === 'PENDING').length})</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
            Review, approve or reject plan change requests from company administrators.
          </p>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '12px 16px' }}>Company Name</th>
                  <th style={{ padding: '12px 16px' }}>Current Plan</th>
                  <th style={{ padding: '12px 16px' }}>Requested Plan</th>
                  {/* <th style={{ padding: '12px 16px' }}>Current Seats</th>
                  <th style={{ padding: '12px 16px' }}>Requested Seats</th> */}
                  <th style={{ padding: '12px 16px' }}>Request Date</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      No subscription plan request records found.
                    </td>
                  </tr>
                ) : (
                  requests.map(r => {
                    return (
                      <tr key={r.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 600 }}>{r.company_name}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>{r.current_plan}</span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span className="badge badge-new" style={{ fontSize: '0.75rem', background: 'rgba(139, 92, 246, 0.15)', color: '#c084fc' }}>{r.requested_plan}</span>
                        </td>
                        {/* <td style={{ padding: '12px 16px', textAlign: 'center' }}>{r.current_seats || 'N/A'}</td>
                        <td style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 700, color: 'var(--accent-primary)' }}>{r.requested_seats || 'N/A'}</td> */}
                        <td style={{ padding: '12px 16px', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                          {new Date(r.created_at).toLocaleDateString()} {new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span className={`badge badge-${r.status.toLowerCase().replace(' ', '')}`} style={{ fontSize: '0.75rem' }}>
                            {r.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {r.status === 'PENDING' ? (
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                onClick={async () => {
                                  try {
                                    await apiService.approveSubscriptionRequest(r.id);
                                    addNotification(`Approved ${r.company_name}'s upgrade to ${r.requested_plan}!`, 'success');
                                    fetchData();
                                  } catch (err) {
                                    console.error(err);
                                    addNotification('Failed to approve subscription plan request.', 'danger');
                                  }
                                }}
                                className="btn-primary"
                                style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                              >
                                Approve
                              </button>
                              <button
                                onClick={async () => {
                                  try {
                                    await apiService.rejectSubscriptionRequest(r.id);
                                    addNotification(`Rejected ${r.company_name}'s request for ${r.requested_plan}.`, 'warning');
                                    fetchData();
                                  } catch (err) {
                                    console.error(err);
                                    addNotification('Failed to reject subscription plan request.', 'danger');
                                  }
                                }}
                                className="btn-danger"
                                style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Resolved</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

    </div>
  );
};

export default SuperAdminPlans;
