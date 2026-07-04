import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('crm_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;  
}, (error) => {
  return Promise.reject(error);
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401 && !error.config.url.includes('/auth/login/')) {
      localStorage.removeItem('crm_access_token');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

// Initialize mock DB with complete SaaS dataset
const initMockDB = () => {
  const oldDb = localStorage.getItem('crm_mock_db');
  if (oldDb) {
    try {
      const parsed = JSON.parse(oldDb);
      if (parsed.industry_templates && 
          parsed.industry_templates.some(t => t.name === 'Training Institutes') && 
          parsed.industry_templates.some(t => t.name === 'Software Companies' && t.modules.includes('opportunities')) &&
          parsed.industry_templates.some(t => t.modules.includes('dashboard'))) {
        return; // Already upgraded to new industry templates
      }
    } catch (e) {}
  }

  // If DB exists but is old, clear to load fresh SaaS database with new industries
  localStorage.removeItem('crm_mock_db');

  const mockDb = {
    metrics: {
      total_leads: 124,
      new_leads_today: 4,
      active_customers: 42,
      revenue: 45200.0,
      outstanding: 8900.0,
      conversion_rate: 68.2,
      pending_followups: 3,
      open_tasks: 8
    },
    monthly_sales: [
      { month: 'Jan', revenue: 5200 },
      { month: 'Feb', revenue: 6800 },
      { month: 'Mar', revenue: 9500 },
      { month: 'Apr', revenue: 11000 },
      { month: 'May', revenue: 12700 }
    ],
    team_performance: [
      { name: 'Charlie Sales', won_leads: 18, completed_tasks: 45 },
      { name: 'Alice Admin', won_leads: 12, completed_tasks: 30 },
      { name: 'Bob Manager', won_leads: 5, completed_tasks: 12 }
    ],
    recent_activities: [
      { id: '1', type: 'EMAIL', message: 'Sent EMAIL to contact@apex.com', timestamp: new Date(Date.now() - 3600000).toISOString() },
      { id: '2', type: 'WHATSAPP', message: 'Sent WHATSAPP to +1-555-0122', timestamp: new Date(Date.now() - 7200000).toISOString() },
      { id: '3', type: 'SMS', message: 'Sent SMS to +1-555-0155', timestamp: new Date(Date.now() - 14400000).toISOString() }
    ],
    leads: [
      { id: 'l1', name: 'Apex Global', email: 'contact@apex.com', phone: '+1-555-0199', company_name: 'Apex Corp', status: 'NEW', source: 'Website', score: 80, course_interested: 'Science Dept', academic_year: '2026-2027', parent_name: 'Robert Global', parent_mobile: '+1-555-9988', city: 'San Francisco', remarks: 'Interested in STEM curriculum', created_at: new Date().toISOString() },
      { id: 'l2', name: 'ByteCode Tech', email: 'info@bytecode.io', phone: '+1-555-0122', company_name: 'ByteCode Inc', status: 'CONTACTED', source: 'Partner', score: 60, course_interested: 'Arts Dept', academic_year: '2026-2027', parent_name: 'Thomas Tech', parent_mobile: '+1-555-9977', city: 'New York', remarks: 'Requires hostel queries', created_at: new Date().toISOString() },
      { id: 'l3', name: 'Crestview Partners', email: 'crest@crestview.com', phone: '+1-555-0144', company_name: 'Crestview', status: 'QUALIFIED', source: 'Inbound Contact', score: 90, course_interested: 'Commerce Dept', academic_year: '2026-2027', parent_name: 'Linda Crest', parent_mobile: '+1-555-9966', city: 'Boston', remarks: 'Scholarship applicant', created_at: new Date().toISOString() }
    ],
    customers: [
      { id: 'c1', name: 'Future Builders', email: 'sales@future.com', phone: '+1-555-0155', company_details: { address: '123 Silicon Valley Way', industry: 'Technology', employee_count: 450 }, purchase_history: [{ item: 'Premium Cloud Server Setup', date: '2026-04-10', amount: 5000 }], payment_records: [{ invoice_no: 'INV-1001', date: '2026-04-10', amount: 5000, status: 'PAID' }], notes: 'Primary account. Expanding to enterprise tier.', created_at: new Date().toISOString() }
    ],
    tasks: [
      { id: 't1', title: 'Send Demo Video link', description: 'Email apex the link to the product demo video.', due_date: new Date(Date.now() + 86400000).toISOString(), priority: 'HIGH', status: 'PENDING', related_lead_name: 'Apex Global' }
    ],
    quotations: [
      { id: 'q1', quote_number: 'QT-2026-001', customer_name: 'Future Builders', lead_name: 'Future Builders', items: [{ name: 'CRM Custom Integration Module', qty: 1, price: 3000 }], subtotal: 4500.0, tax: 450.0, total: 4950.0, status: 'APPROVED', version: 1 }
    ],
    invoices: [
      { id: 'i1', invoice_number: 'INV-1001', customer_name: 'Future Builders', items: [{ name: 'CRM Custom Integration Module', qty: 1, price: 3000 }], subtotal: 4500.0, tax: 450.0, total: 4950.0, status: 'PAID', due_date: new Date().toISOString() }
    ],
    tickets: [
      { id: 'tk1', title: 'Unable to export billing records', description: 'The dashboard reports a 500 error when clicking the Export PDF button.', status: 'OPEN', priority: 'HIGH', sla_deadline: new Date(Date.now() + 14400000).toISOString(), customer_name: 'Future Builders', internal_notes: 'Investigating DB Index' }
    ],
    automation_rules: [
      { id: 'a1', name: 'Auto-Create Task on Lead Proposal', event_trigger: 'LEAD_STATUS_CHANGED', condition_field: 'status', condition_value: 'PROPOSAL_SENT', action_type: 'CREATE_TASK', action_payload: { task_title: 'Call Lead to Discuss Proposal' }, is_active: true }
    ],
    communications: [
      { id: 'c_log_1', type: 'EMAIL', sender: 'sales@acme.com', recipient: 'contact@apex.com', subject: 'Acme Pricing proposal', content: 'Here is the proposal PDF. Let us know your thoughts.', status: 'DELIVERED', created_at: new Date().toISOString() }
    ],
    documents: [
      { id: 'doc1', name: 'Standard Service SLA Agreement.pdf', file_url: '#', size: 250880, created_at: new Date().toISOString() }
    ],
    audit_logs: [
      { id: 1, company: 'comp1', action: 'User Login', user_email: 'admin@acme.com', details: 'Successful JWT authentication from IP 192.168.1.42', created_at: new Date(Date.now() - 10 * 60000).toISOString() },
      { id: 2, company: 'comp2', action: 'Lead Conversion', user_email: 'sales@acme.com', details: 'Promoted Future Builders lead to Customer 360 profile', created_at: new Date(Date.now() - 60 * 60000).toISOString() },
      { id: 3, company: 'comp3', action: 'Invoice Generation', user_email: 'sales@acme.com', details: 'Generated invoice INV-1002 (₹8,800)', created_at: new Date(Date.now() - 120 * 60000).toISOString() }
    ],

    // SaaS Super Admin Specific Tables
    saas_metrics: {
      total_companies: 8,
      active_companies: 6,
      trial_companies: 2,
      expired_subscriptions: 0,
      total_users: 28,
      monthly_revenue: 1450.0
    },
    companies: [
      { id: 'comp1', name: 'Acme Enterprise Solutions', domain: 'acme.com', subscription_plan: 'ENTERPRISE', subscription_status: 'ACTIVE', industry: 'Software Companies', created_at: new Date(Date.now() - 30 * 86400000).toISOString(), user_count: 4, lead_count: 7, customer_count: 1 },
      { id: 'comp2', name: 'Hooli Inc', domain: 'hooli.xyz', subscription_plan: 'PROFESSIONAL', subscription_status: 'ACTIVE', industry: 'Schools & Colleges', created_at: new Date(Date.now() - 15 * 86400000).toISOString(), user_count: 8, lead_count: 12, customer_count: 2 },
      { id: 'comp3', name: 'Initech Solutions', domain: 'initech.com', subscription_plan: 'BASIC', subscription_status: 'ACTIVE', industry: 'Real Estate', created_at: new Date(Date.now() - 5 * 86400000).toISOString(), user_count: 3, lead_count: 4, customer_count: 1 },
      { id: 'comp4', name: 'Pied Piper Startup', domain: 'piedpiper.io', subscription_plan: 'TRIAL', subscription_status: 'ACTIVE', industry: 'Hospitals', created_at: new Date().toISOString(), user_count: 2, lead_count: 1, customer_count: 0 },
      { id: 'comp5', name: 'Veer Industries', domain: 'veer.in', subscription_plan: 'BASIC', subscription_status: 'SUSPENDED', industry: 'Travel Agencies', created_at: new Date(Date.now() - 40 * 86400000).toISOString(), user_count: 4, lead_count: 22, customer_count: 3 }
    ],
    subscription_plans: [
      { id: 'p1', name: 'Trial Plan', price: 0, user_limit: 3, lead_limit: 100, customer_limit: 100, features: { core_crm: true, transactional: false, industry: false, automation: false, ai_features: 'No AI Features / Chatbots' }, duration_days: 30 },
      { id: 'p2', name: 'Basic Plan', price: 7900, user_limit: 5, lead_limit: 100, customer_limit: 50, features: { core_crm: true, transactional: false, industry: false, automation: false, ai_features: 'No AI Features / Chatbots' }, duration_days: 30 },
      { id: 'p3', name: 'Professional Plan', price: 19900, user_limit: 20, lead_limit: 1000, customer_limit: 500, features: { core_crm: true, transactional: true, industry: true, automation: false, ai_features: 'AI Chatbot Only' }, duration_days: 30 },
      { id: 'p4', name: 'Enterprise Plan', price: 39900, user_limit: 99999, lead_limit: 999999, customer_limit: 999999, features: { core_crm: true, transactional: true, industry: true, automation: true, ai_features: 'AI Chatbot + All AI Features' }, duration_days: 30 }
    ],
    saas_payments: [
      { id: 'pay1', company_name: 'Acme Enterprise Solutions', plan_name: 'Enterprise Plan', amount: 39900, payment_status: 'PAID', created_at: new Date().toISOString() },
      { id: 'pay2', company_name: 'Hooli Inc', plan_name: 'Professional Plan', amount: 19900, payment_status: 'PAID', created_at: new Date().toISOString() },
      { id: 'pay3', company_name: 'Initech Solutions', plan_name: 'Basic Plan', amount: 7900, payment_status: 'PAID', created_at: new Date(Date.now() - 5 * 86400000).toISOString() }
    ],
    announcements: [
      { id: 'ann1', title: 'Scheduled Database Maintenance', content: 'We will be performing a database maintenance migration on June 25th at 03:00 AM UTC. Expect up to 15 minutes of portal read delays.', type: 'MAINTENANCE', created_at: new Date().toISOString() },
      { id: 'ann2', title: 'ZenelaitCRM version 2.4.0 Released!', content: 'Check out the new visual Super Admin dashboard, dynamic plan limits warnings, and announcements broadcaster center!', type: 'BROADCAST', created_at: new Date(Date.now() - 1 * 86400000).toISOString() }
    ],
    industry_templates: [
      { id: 'it1', name: 'Training Institutes', modules: ['student_leads', 'admissions', 'training_programs', 'batch_management', 'student_follow_ups', 'fees_tracking', 'attendance', 'trainer_management', 'student_comms', 'certificates', 'dashboard', 'tasks', 'automation', 'settings'], is_custom: false },
      { id: 'it2', name: 'Schools & Colleges', modules: ['student_leads', 'admissions', 'courses', 'batch_management', 'student_follow_ups', 'fees_tracking', 'parent_contacts', 'attendance', 'student_comms', 'certificates', 'dashboard', 'tasks', 'automation', 'settings'], is_custom: false },
      { id: 'it3', name: 'Hospitals', modules: ['patients', 'appointments', 'doctors', 'medical_records', 'patient_follow_ups', 'billing', 'prescriptions', 'lab_reports', 'admission_mgmt', 'discharge_mgmt', 'dashboard', 'tasks', 'communications', 'automation', 'settings'], is_custom: false },
      { id: 'it4', name: 'Real Estate', modules: ['property_listings', 'property_leads', 'site_visits', 'brokers', 'projects', 'unit_availability', 'deal_management', 'property_documents', 'customer_follow_ups', 'booking_management', 'dashboard', 'tasks', 'communications', 'support', 'automation', 'settings'], is_custom: false },
      { id: 'it5', name: 'Travel Agencies', modules: ['travel_leads', 'customers', 'tour_packages', 'booking_mgmt', 'visa_assistance', 'travel_itineraries', 'hotel_reservations', 'flight_reservations', 'travel_documents', 'customer_follow_ups', 'invoices', 'dashboard', 'tasks', 'communications', 'support', 'automation', 'settings'], is_custom: false },
      { id: 'it9', name: 'Software Companies', modules: ['leads', 'customers', 'opportunities', 'quotations', 'invoices', 'subscriptions', 'contracts', 'renewals', 'customer_success', 'support', 'product_demos', 'account_management', 'dashboard', 'tasks', 'communications', 'automation', 'settings'], is_custom: false }
    ]
  };
  localStorage.setItem('crm_mock_db', JSON.stringify(mockDb));
};

initMockDB();

const getMockDB = () => JSON.parse(localStorage.getItem('crm_mock_db'));
const saveMockDB = (db) => localStorage.setItem('crm_mock_db', JSON.stringify(db));

const getActiveCompany = () => {
  const email = localStorage.getItem('crm_logged_in_email') || '';
  const domain = email.split('@')[1] || '';
  const db = getMockDB();
  return db.companies ? db.companies.find(c => c.domain.toLowerCase() === domain.toLowerCase()) : null;
};

const isNewTenant = () => {
  const comp = getActiveCompany();
  if (!comp) return true;
  const defaults = ['ACME ENTERPRISE SOLUTIONS', 'HOOLI INC', 'INITECH SOLUTIONS', 'VEER INDUSTRIES', 'PIED PIPER STARTUP', 'KSK COLLEGE', 'LASKHMIPATHY CLINIC', 'ZENELAIT', 'SRK REAL ESTATE', 'TRAVEL AGENCIES'];
  return !defaults.includes(comp.name.toUpperCase());
};

const filterMockList = (list) => {
  if (isNewTenant()) {
    const email = localStorage.getItem('crm_logged_in_email') || '';
    return (list || []).filter(item => item.created_by === email);
  }
  return list || [];
};

const requestWrapper = async (apiCall, mockFallback) => {
  try {
    const res = await apiCall();
    return res.data;
  } catch (err) {
    if (err.response && (err.response.status === 401 || err.response.status === 403)) {
      throw err;
    }
    console.warn("Backend request failed, falling back to mock database", err);
    return mockFallback();
  }
};

export const apiService = {
  // Authentication
  login: async (email, password) => {
    localStorage.setItem('crm_logged_in_email', email);
    try {
      const res = await api.post('/auth/login/', { email, password });
      localStorage.setItem('crm_access_token', res.data.access);
      return res.data;
    } catch (err) {
      if (err.response && (err.response.status === 400 || err.response.status === 401)) {
        localStorage.removeItem('crm_logged_in_email');
        throw new Error(err.response.data?.detail || "Invalid email or password.");
      }
      
      console.warn("Mock Auth Active");
      const db = getMockDB();
      const domain = email.split('@')[1] || '';
      const isSuper = email.toLowerCase().startsWith('super@') || email.toLowerCase() === 'admin@saas.com';
      
      const publicDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com', 'zoho.com', 'protonmail.com', 'icloud.com'];
      const isPublic = publicDomains.includes(domain.toLowerCase());
      
      const companyExists = db.companies.some(c => {
        if (isPublic) {
          return c.admin_email?.toLowerCase() === email.toLowerCase();
        }
        return c.domain === domain;
      });
      
      if (!isSuper && !companyExists) {
        localStorage.removeItem('crm_logged_in_email');
        throw new Error("Invalid credentials or your organization has been deleted.");
      }
      
      localStorage.setItem('crm_access_token', 'mock-jwt-token');
      return { access: 'mock-jwt-token', refresh: 'mock-refresh-token' };
    }
  },

  register: async (data) => {
    try {
      const res = await api.post('/auth/register/', data);
      return res.data;
    } catch (err) {
      console.warn("Mock Register Active");
      const db = getMockDB();
      const newComp = {
        id: 'comp_' + Math.random(),
        name: data.company_name,
        domain: data.email.split('@')[1] || '',
        admin_email: data.email,
        subscription_plan: 'TRIAL',
        subscription_status: 'ACTIVE',
        industry: data.industry || 'SaaS Company',
        created_at: new Date().toISOString(),
        user_count: 1,
        lead_count: 0,
        customer_count: 0
      };
      db.companies.push(newComp);
      saveMockDB(db);
      return { detail: "Mock Registration Successful", company: newComp };
    }
  },

  getProfile: () => requestWrapper(
    () => api.get('/auth/me/'),
    () => {
      const email = localStorage.getItem('crm_logged_in_email') || 'admin@acme.com';
      const db = getMockDB();
      const role = email.startsWith('super') ? 'SUPER_ADMIN' : email.startsWith('manager') ? 'MANAGER' : email.startsWith('sales') ? 'SALES_EXECUTIVE' : email.startsWith('support') ? 'SUPPORT_EXECUTIVE' : email.startsWith('doctor') ? 'DOCTOR' : 'COMPANY_ADMIN';
      
      const domain = email.split('@')[1] || '';
      const publicDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com', 'zoho.com', 'protonmail.com', 'icloud.com'];
      const isPublic = publicDomains.includes(domain.toLowerCase());
      const matchedCompany = db.companies.find(c => {
        if (isPublic) {
          return c.admin_email?.toLowerCase() === email.toLowerCase();
        }
        return c.domain === domain;
      });
      
      if (role !== 'SUPER_ADMIN' && !matchedCompany) {
        localStorage.removeItem('crm_access_token');
        localStorage.removeItem('crm_logged_in_email');
        throw new Error("Your organization has been deleted.");
      }
      
      const company = role === 'SUPER_ADMIN' ? null : matchedCompany;
      return {
        email: email,
        first_name: email.split('@')[0],
        last_name: 'User',
        role: role,
        company: company
      };
    }
  ),

  // Dashboard API
  getDashboardMetrics: () => requestWrapper(
    () => api.get('/dashboard/'),
    () => {
      const db = getMockDB();
      const email = localStorage.getItem('crm_logged_in_email') || 'admin@acme.com';
      const activeComp = db.companies ? db.companies.find(c => c.domain.toLowerCase() === email.split('@')[1]?.toLowerCase()) : null;
      const isSchools = activeComp && ['Schools & Colleges', 'Training Institutes'].includes(activeComp.industry);
      
      if (isSchools && db.customers) {
        const courses = db.courses || [];
        let feePendingCount = 0;
        db.customers.forEach(cust => {
          const details = cust.company_details || {};
          const courseName = details.course_interested;
          const courseObj = courses.find(c => c.name === courseName);
          let totalFee = 54997;
          if (courseObj) {
            totalFee = Math.round(
              parseFloat(courseObj.tuitionFee || 0) + 
              parseFloat(courseObj.admissionFee || 0) + 
              parseFloat(courseObj.examinationFee || 0) + 
              parseFloat(courseObj.otherFeeValue || 0)
            );
          }
          const paid = Number(details.paid_fees || 0);
          const disc = Number(details.scholarship || 0);
          const pendingBal = totalFee - paid - disc;
          if (pendingBal > 0) {
            feePendingCount++;
          }
        });
        db.metrics = {
          ...db.metrics,
          fee_pending: feePendingCount
        };
      }
      return {
        metrics: db.metrics,
        monthly_sales: db.monthly_sales,
        team_performance: db.team_performance,
        recent_activities: db.recent_activities
      };
    }
  ),

  // Leads API
  getLeads: () => requestWrapper(
    () => api.get('/leads/'),
    () => filterMockList(getMockDB().leads)
  ),
  createLead: (data) => requestWrapper(
    () => api.post('/leads/', data),
    () => {
      const db = getMockDB();
      // Check limits constraint if tenant mode is simulated
      const activePlan = db.subscription_plans.find(p => p.name.toUpperCase().includes('TRIAL')) || { lead_limit: 15 };
      if (db.leads.length >= activePlan.lead_limit) {
        throw new Error("Plan Limit Reached: You have reached the maximum number of leads permitted by your subscription plan.");
      }
      const email = localStorage.getItem('crm_logged_in_email') || '';
      const newLead = { id: 'l_' + Math.random(), created_by: email, ...data, score: 65, created_at: new Date().toISOString() };
      db.leads.unshift(newLead);
      db.metrics.total_leads += 1;
      db.metrics.new_leads_today += 1;
      saveMockDB(db);
      return newLead;
    }
  ),
  updateLead: (id, data) => requestWrapper(
    () => api.patch(`/leads/${id}/`, data),
    () => {
      const db = getMockDB();
      db.leads = db.leads.map(l => l.id === id ? { ...l, ...data } : l);
      const updatedLead = db.leads.find(l => l.id === id);
      if (updatedLead && updatedLead.status === 'WON') {
        if (!db.customers) db.customers = [];
        const alreadyExists = db.customers.some(c => c.leadId === id || c.email === updatedLead.email);
        if (!alreadyExists) {
          const newCust = {
            id: 'c_' + Math.random(),
            leadId: id,
            name: updatedLead.name,
            email: updatedLead.email,
            phone: updatedLead.phone || '9999999999',
            company_details: { address: 'Not provided', industry: 'Travel', employee_count: 1 },
            purchase_history: [],
            payment_records: [],
            notes: 'Auto-converted from converted Lead.',
            created_at: new Date().toISOString()
          };
          db.customers.push(newCust);
          db.metrics.active_customers += 1;
        }
      }
      saveMockDB(db);
      return { id, ...data };
    }
  ),
  deleteLead: (id) => requestWrapper(
    () => api.delete(`/leads/${id}/`),
    () => {
      const db = getMockDB();
      db.leads = db.leads.filter(l => l.id !== id);
      db.metrics.total_leads -= 1;
      saveMockDB(db);
      return { id };
    }
  ),
  importLeads: (leadsList) => requestWrapper(
    () => api.post('/leads/import_leads/', { leads: leadsList }),
    () => {
      const db = getMockDB();
      leadsList.forEach(lead => {
        db.leads.unshift({ id: 'l_' + Math.random(), score: 50, created_at: new Date().toISOString(), ...lead });
      });
      db.metrics.total_leads += leadsList.length;
      saveMockDB(db);
      return { count: leadsList.length };
    }
  ),

  getEmployees: () => requestWrapper(
    () => api.get('/employees/'),
    () => {
      const db = getMockDB();
      if (!db.employees) {
        db.employees = [
          { id: 'emp1', name: 'Alice Admin', role: 'COMPANY_ADMIN', email: 'admin@acme.com', status: 'ACTIVE' },
          { id: 'emp2', name: 'Bob Manager', role: 'MANAGER', email: 'manager@acme.com', status: 'ACTIVE' },
          { id: 'emp3', name: 'Charlie Sales', role: 'SALES_EXECUTIVE', email: 'sales@acme.com', status: 'ACTIVE' },
          { id: 'emp4', name: 'David Support', role: 'SUPPORT_EXECUTIVE', email: 'support@acme.com', status: 'ACTIVE' },
          { id: 'emp5', name: 'Dr. John Smith', role: 'DOCTOR', email: 'doctor@acme.com', status: 'ACTIVE' }
        ];
        saveMockDB(db);
      }
      return db.employees;
    }
  ),
  createEmployee: (data) => requestWrapper(
    () => api.post('/employees/', data),
    () => {
      const db = getMockDB();
      if (!db.employees) {
        db.employees = [
          { id: 'emp1', name: 'Alice Admin', role: 'COMPANY_ADMIN', email: 'admin@acme.com', status: 'ACTIVE' },
          { id: 'emp2', name: 'Bob Manager', role: 'MANAGER', email: 'manager@acme.com', status: 'ACTIVE' },
          { id: 'emp3', name: 'Charlie Sales', role: 'SALES_EXECUTIVE', email: 'sales@acme.com', status: 'ACTIVE' },
          { id: 'emp4', name: 'David Support', role: 'SUPPORT_EXECUTIVE', email: 'support@acme.com', status: 'ACTIVE' },
          { id: 'emp5', name: 'Dr. John Smith', role: 'DOCTOR', email: 'doctor@acme.com', status: 'ACTIVE' }
        ];
      }
      const newEmp = { id: 'emp_' + Math.random(), status: 'ACTIVE', ...data, name: `${data.first_name || ''} ${data.last_name || ''}`.trim() || data.email };
      db.employees.push(newEmp);
      saveMockDB(db);
      return newEmp;
    }
  ),
  deleteEmployee: (id) => requestWrapper(
    () => api.delete(`/employees/${id}/`),
    () => {
      const db = getMockDB();
      if (db.employees) {
        db.employees = db.employees.filter(emp => emp.id !== id);
        saveMockDB(db);
      }
      return { success: true };
    }
  ),

  // Customers API
  getCustomers: () => requestWrapper(
    () => api.get('/customers/'),
    () => {
      const db = getMockDB();
      if (!db.customers) db.customers = [];
      const wonLeads = (db.leads || []).filter(l => l.status === 'WON' || l.status === 'ENROLLED');
      let updated = false;
      wonLeads.forEach(wl => {
        const exists = db.customers.some(c => 
          (c.leadId && c.leadId === wl.id) || 
          (c.email && wl.email && c.email.toLowerCase() === wl.email.toLowerCase()) ||
          (c.phone && wl.phone && c.phone === wl.phone)
        );
        if (!exists) {
          db.customers.push({
            id: 'c_' + Math.random(),
            leadId: wl.id,
            name: wl.name,
            email: wl.email,
            phone: wl.phone || '9999999999',
            company_details: { 
              address: wl.city || 'Not provided', 
              industry: 'Schools & Colleges', 
              course_interested: wl.course_interested || 'Grade 11 Science',
              academic_year: wl.academic_year || '2026-2027',
              application_id: wl.application_id || 'APP-' + Math.floor(100000 + Math.random() * 900000),
              student_id: wl.student_id || 'STU-' + Math.floor(100000 + Math.random() * 900000),
              batch: wl.batch || 'Batch A',
              section: wl.section || 'Section A',
              parent_name: wl.parent_name || 'Guardian',
              parent_mobile: wl.parent_mobile || wl.phone || '9999999999'
            },
            purchase_history: [],
            payment_records: [],
            notes: 'Auto-converted from enrolled Lead.',
            created_at: new Date().toISOString()
          });
          db.metrics.active_customers += 1;
          updated = true;
        }
      });
      if (updated) {
        saveMockDB(db);
      }
      
      // Ensure unique list returned to prevent duplicates on UI
      const uniqueCustomers = [];
      const seenKeys = new Set();
      db.customers.forEach(c => {
        const emailKey = c.email ? c.email.toLowerCase().trim() : '';
        const phoneKey = c.phone ? c.phone.trim() : '';
        const nameKey = c.name ? c.name.toLowerCase().trim() : '';
        
        // Define a lookup key
        const lookupKey = emailKey || phoneKey || nameKey;
        if (lookupKey && !seenKeys.has(lookupKey)) {
          uniqueCustomers.push(c);
          seenKeys.add(lookupKey);
        } else if (!lookupKey) {
          uniqueCustomers.push(c);
        }
      });

      return filterMockList(uniqueCustomers);
    }
  ),
  createCustomer: (data) => requestWrapper(
    () => api.post('/customers/', data),
    () => {
      const db = getMockDB();
      const email = localStorage.getItem('crm_logged_in_email') || '';
      const newCust = { id: 'c_' + Math.random(), created_by: email, purchase_history: [], payment_records: [], created_at: new Date().toISOString(), ...data };
      db.customers.unshift(newCust);
      db.metrics.active_customers += 1;
      saveMockDB(db);
      return newCust;
    }
  ),
  updateCustomer: (id, data) => requestWrapper(
    () => api.patch(`/customers/${id}/`, data),
    () => {
      const db = getMockDB();
      db.customers = db.customers.map(c => c.id === id ? { ...c, ...data } : c);
      saveMockDB(db);
      return { id, ...data };
    }
  ),

  // Tasks API
  getTasks: () => requestWrapper(
    () => api.get('/tasks/'),
    () => filterMockList(getMockDB().tasks)
  ),
  createTask: (data) => requestWrapper(
    () => api.post('/tasks/', data),
    () => {
      const db = getMockDB();
      const email = localStorage.getItem('crm_logged_in_email') || '';
      const newTask = { id: 't_' + Math.random(), created_by: email, status: 'PENDING', ...data };
      db.tasks.push(newTask);
      db.metrics.open_tasks += 1;
      saveMockDB(db);
      return newTask;
    }
  ),
  updateTask: (id, data) => requestWrapper(
    () => api.patch(`/tasks/${id}/`, data),
    () => {
      const db = getMockDB();
      db.tasks = db.tasks.map(t => {
        if (t.id === id) {
          if (data.status === 'COMPLETED' && t.status !== 'COMPLETED') {
            db.metrics.open_tasks = Math.max(0, db.metrics.open_tasks - 1);
          }
          return { ...t, ...data };
        }
        return t;
      });
      saveMockDB(db);
      return { id, ...data };
    }
  ),

  // Quotations API
  getQuotations: () => requestWrapper(
    () => api.get('/quotations/'),
    () => filterMockList(getMockDB().quotations)
  ),
  createQuotation: (data) => requestWrapper(
    () => api.post('/quotations/', data),
    () => {
      const db = getMockDB();
      const email = localStorage.getItem('crm_logged_in_email') || '';
      const subtotal = data.items.reduce((sum, item) => sum + (item.qty * item.price), 0);
      const tax = subtotal * 0.1;
      const total = subtotal + tax;
      const newQuote = { id: 'q_' + Math.random(), created_by: email, subtotal, tax, total, status: 'DRAFT', version: 1, ...data };
      db.quotations.push(newQuote);
      saveMockDB(db);
      return newQuote;
    }
  ),
  updateQuotation: (id, data) => requestWrapper(
    () => api.patch(`/quotations/${id}/`, data),
    () => {
      const db = getMockDB();
      db.quotations = db.quotations.map(q => q.id === id ? { ...q, ...data } : q);
      saveMockDB(db);
      return { id, ...data };
    }
  ),
  deleteQuotation: (id) => requestWrapper(
    () => api.delete(`/quotations/${id}/`),
    () => {
      const db = getMockDB();
      if (db.quotations) {
        db.quotations = db.quotations.filter(q => q.id !== id);
        saveMockDB(db);
      }
      return { success: true };
    }
  ),

  // Invoices API
  getInvoices: () => requestWrapper(
    () => api.get('/invoices/'),
    () => filterMockList(getMockDB().invoices)
  ),
  createInvoice: (data) => requestWrapper(
    () => api.post('/invoices/', data),
    () => {
      const db = getMockDB();
      const email = localStorage.getItem('crm_logged_in_email') || '';
      const subtotal = data.items.reduce((sum, item) => sum + (item.qty * item.price), 0);
      const tax = subtotal * 0.1;
      const total = subtotal + tax;
      const newInvoice = { id: 'i_' + Math.random(), created_by: email, subtotal, tax, total, status: 'UNPAID', ...data };
      db.invoices.push(newInvoice);
      db.metrics.outstanding += total;
      saveMockDB(db);
      return newInvoice;
    }
  ),
  updateInvoice: (id, data) => requestWrapper(
    () => api.patch(`/invoices/${id}/`, data),
    () => {
      const db = getMockDB();
      db.invoices = db.invoices.map(inv => inv.id === id ? { ...inv, ...data } : inv);
      saveMockDB(db);
      return { id, ...data };
    }
  ),
  convertQuoteToInvoice: (quoteId) => requestWrapper(
    () => api.post('/invoices/convert_quote/', { quote_id: quoteId }),
    () => {
      const db = getMockDB();
      const quote = db.quotations.find(q => q.id === quoteId);
      if (!quote) throw new Error("Quote not found");
      quote.status = 'APPROVED';
      const newInv = {
        id: 'i_' + Math.random(),
        invoice_number: 'INV-' + Math.floor(1000 + Math.random() * 9000),
        customer_name: quote.customer_name,
        items: quote.items,
        subtotal: quote.subtotal,
        tax: quote.tax,
        total: quote.total,
        status: 'UNPAID',
        due_date: new Date(Date.now() + 15 * 86400000).toISOString()
      };
      db.invoices.push(newInv);
      db.metrics.outstanding += newInv.total;
      saveMockDB(db);
      return newInv;
    }
  ),

  // Support Tickets API
  getTickets: () => requestWrapper(
    () => api.get('/tickets/'),
    () => getMockDB().tickets
  ),
  createTicket: (data) => requestWrapper(
    () => api.post('/tickets/', data),
    () => {
      const db = getMockDB();
      const newTicket = { id: 'tk_' + Math.random(), status: 'OPEN', sla_deadline: new Date(Date.now() + 24 * 3600000).toISOString(), ...data };
      db.tickets.push(newTicket);
      saveMockDB(db);
      return newTicket;
    }
  ),
  updateTicket: (id, data) => requestWrapper(
    () => api.patch(`/tickets/${id}/`, data),
    () => {
      const db = getMockDB();
      db.tickets = db.tickets.map(t => t.id === id ? { ...t, ...data } : t);
      saveMockDB(db);
      return { id, ...data };
    }
  ),

  // Communications API
  getCommunications: () => requestWrapper(
    () => api.get('/communications/'),
    () => filterMockList(getMockDB().communications)
  ),
  simulateMessage: (data) => requestWrapper(
    () => api.post('/communications/simulate_message/', data),
    () => {
      const db = getMockDB();
      const email = localStorage.getItem('crm_logged_in_email') || '';
      const newComm = { id: 'c_log_' + Math.random(), created_by: email, created_at: new Date().toISOString(), status: 'DELIVERED', ...data };
      db.communications.unshift(newComm);

      const reply = {
        id: 'c_log_' + Math.random(),
        created_by: email,
        type: data.type,
        sender: data.recipient,
        recipient: 'sales@acme.com',
        subject: data.subject ? `Re: ${data.subject}` : 'Auto Response',
        content: `Thanks for writing to us. We will review your message shortly.`,
        status: 'DELIVERED',
        created_at: new Date().toISOString()
      };
      db.communications.unshift(reply);
      saveMockDB(db);
      return newComm;
    }
  ),

  // Documents API
  getDocuments: () => requestWrapper(
    () => api.get('/documents/'),
    () => filterMockList(getMockDB().documents)
  ),

  // ==========================================
  // SUPER ADMIN PORTAL APIS
  // ==========================================
  getSuperAdminDashboard: () => requestWrapper(
    () => api.get('/super-admin/dashboard/'),
    () => {
      const db = getMockDB();
      return {
        metrics: db.saas_metrics,
        recent_registrations: db.companies.slice(0, 5),
        revenue_history: [
          { month: 'Jan', sales: 420 },
          { month: 'Feb', sales: 680 },
          { month: 'Mar', sales: 900 },
          { month: 'Apr', sales: 1100 },
          { month: 'May', sales: 1450 }
        ],
        system_health: { cpu_load: 14, memory_usage: "38%", db_status: "Healthy", api_status: "Optimal", disk_free: "82%" }
      };
    }
  ),

  getSuperAdminCompanies: () => requestWrapper(
    () => api.get('/super-admin/companies/'),
    () => getMockDB().companies
  ),

  createCompany: (data) => requestWrapper(
    () => api.post('/super-admin/companies/', data),
    () => {
      const db = getMockDB();
      const newComp = { id: 'comp_' + Math.random(), subscription_status: 'ACTIVE', created_at: new Date().toISOString(), user_count: 1, lead_count: 0, customer_count: 0, ...data };
      db.companies.push(newComp);
      db.saas_metrics.total_companies += 1;
      db.saas_metrics.active_companies += 1;
      saveMockDB(db);
      return newComp;
    }
  ),
  updateSuperAdminCompany: (id, data) => requestWrapper(
    () => api.put(`/super-admin/companies/${id}/`, data),
    () => {
      const db = getMockDB();
      db.companies = db.companies.map(c => {
        if (c.id === id) {
          return { ...c, ...data };
        }
        return c;
      });
      saveMockDB(db);
      return db.companies.find(c => c.id === id);
    }
  ),

  toggleCompanySuspension: (id) => requestWrapper(
    () => api.post(`/super-admin/companies/${id}/toggle_suspension/`),
    () => {
      const db = getMockDB();
      let updatedStatus = 'ACTIVE';
      db.companies = db.companies.map(c => {
        if (c.id === id) {
          updatedStatus = c.subscription_status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
          return { ...c, subscription_status: updatedStatus };
        }
        return c;
      });
      if (updatedStatus === 'ACTIVE') {
        db.saas_metrics.active_companies += 1;
      } else {
        db.saas_metrics.active_companies = Math.max(0, db.saas_metrics.active_companies - 1);
      }
      saveMockDB(db);
      return { subscription_status: updatedStatus };
    }
  ),

  getCompanyUsage: (id) => requestWrapper(
    () => api.get(`/super-admin/companies/${id}/usage_stats/`),
    () => {
      const db = getMockDB();
      const comp = db.companies.find(c => c.id === id) || { name: 'Acme Solutions', user_count: 4, lead_count: 12, customer_count: 2, subscription_plan: 'TRIAL' };
      return {
        company_name: comp.name,
        users_used: comp.user_count,
        leads_used: comp.lead_count,
        customers_used: comp.customer_count,
        plan: comp.subscription_plan
      };
    }
  ),

  getAIInsights: (leadId, featureKey) => requestWrapper(
    () => api.get('/ai/insights/', { params: { lead_id: leadId, feature_key: featureKey } }),
    () => {
      const db = getMockDB();
      const lead = db.leads.find(l => l.id === leadId);
      if (!lead) return { output: "Lead not found." };
      
      const company = db.companies?.[0] || { industry: 'Software Companies' };
      const industry = company.industry;
      const isSchools = ['Schools & Colleges', 'Training Institutes'].includes(industry);
      const isHospitals = industry === 'Hospitals';
      const isRealEstate = industry === 'Real Estate';
      const isTravel = ['Travel Agencies', 'Travel Agency'].includes(industry);
      
      let output = "AI suggestion not available.";
      if (isSchools) {
        if (featureKey === "enrollment") {
          const prob = (lead.score || 50) > 60 ? '88%' : '45%';
          output = `High Enrollment Probability (${prob}) - Student ${lead.name} has matched background profile. Recommend following up.`;
        } else if (featureKey === "course") {
          output = `Primary Track Recommendation: ${lead.course_interested || "Computer Science"}. Secondary elective suggestion: AI & Machine Learning.`;
        } else if (featureKey === "dropout") {
          output = `Risk Status: Stable (12% Probability). High engagement tracked across ${lead.name}'s admissions portal.`;
        }
      } else if (isHospitals) {
        if (featureKey === "diagnosis") {
          output = `Recommended Clinic Track: Outpatient Care. Primary Symptoms: General Wellness checkup for patient ${lead.name}.`;
        } else if (featureKey === "noshow") {
          output = "No-Show Risk: Very Low (8% Probability). Patient historically confirms appointments on time.";
        } else if (featureKey === "billing") {
          output = "Suggested ICD-10 Code: Z00.00 (General adult medical examination). Compliance rating: 100%.";
        }
      } else if (isRealEstate) {
        if (featureKey === "valuation") {
          output = `Estimated Property Value: ₹1,24,00,000. Suggested purchase offer threshold: ₹1,18,00,000.`;
        } else if (featureKey === "matcher") {
          output = "Top Match: SRK Premium Flat, Sector 12 (94% Compatibility Match Score).";
        } else if (featureKey === "engagement") {
          output = `Sequence Strategy: Outbound Call on Day 1, WhatsApp Brochure on Day 3. Target: Investment buyer profile.`;
        }
      } else if (isTravel) {
        if (featureKey === "matcher") {
          output = `Recommended Vacation Package: 6D/5N Premium Dubai Getaway (92% budget-affinity match).`;
        } else if (featureKey === "visa") {
          output = `Visa Approval Probability: 95% (International Travel). Document checklist verified for ${lead.name}.`;
        } else if (featureKey === "cost") {
          output = "Estimated Custom Quote: ₹1,48,500. Expected margin: 18%. Ready to draft travel quotation.";
        }
      } else {
        if (featureKey === "win") {
          const prob = (lead.score || 50) > 60 ? '78%' : '35%';
          output = `Win Probability: ${prob} - Lead ${lead.name} shows high interaction velocity.`;
        } else if (featureKey === "pitch") {
          output = `"Hi ${lead.name}, I wanted to follow up on your enquiry regarding our software enterprise platform. I've prepared a customized sandbox demonstration..."`;
        } else if (featureKey === "forecast") {
          output = "Expected LTV: ₹4,50,000. High cross-sell affinity identified for Workflow Automation module extension.";
        }
      }
      return { output };
    }
  ),

  deleteCompany: (id) => requestWrapper(
    () => api.delete(`/super-admin/companies/${id}/`),
    () => {
      const db = getMockDB();
      db.companies = db.companies.filter(c => c.id !== id);
      db.saas_metrics.total_companies = Math.max(0, db.saas_metrics.total_companies - 1);
      saveMockDB(db);
      return { success: true };
    }
  ),

  getSubscriptionPlans: () => requestWrapper(
    () => api.get('/super-admin/plans/'),
    () => getMockDB().subscription_plans
  ),

  createSubscriptionPlan: (data) => requestWrapper(
    () => api.post('/super-admin/plans/', data),
    () => {
      const db = getMockDB();
      const newPlan = { id: 'p_' + Math.random(), ...data };
      db.subscription_plans.push(newPlan);
      saveMockDB(db);
      return newPlan;
    }
  ),

  updateSubscriptionPlan: (id, data) => requestWrapper(
    () => api.patch(`/super-admin/plans/${id}/`, data),
    () => {
      const db = getMockDB();
      db.subscription_plans = db.subscription_plans.map(p => p.id === id ? { ...p, ...data } : p);
      saveMockDB(db);
      return db.subscription_plans.find(p => p.id === id);
    }
  ),

  deleteSubscriptionPlan: (id) => requestWrapper(
    () => api.delete(`/super-admin/plans/${id}/`),
    () => {
      const db = getMockDB();
      db.subscription_plans = db.subscription_plans.filter(p => p.id !== id);
      saveMockDB(db);
      return { success: true };
    }
  ),

  getSubscriptionPayments: () => requestWrapper(
    () => api.get('/super-admin/payments/'),
    () => getMockDB().saas_payments
  ),

  getSubscriptionRequests: () => requestWrapper(
    () => api.get('/super-admin/subscription-requests/'),
    () => {
      const db = getMockDB();
      if (!db.subscription_requests) db.subscription_requests = [];
      return db.subscription_requests;
    }
  ),

  approveSubscriptionRequest: (id) => requestWrapper(
    () => api.post(`/super-admin/subscription-requests/${id}/approve/`),
    () => {
      const db = getMockDB();
      if (!db.subscription_requests) db.subscription_requests = [];
      const req = db.subscription_requests.find(r => r.id === id);
      if (req) {
        req.status = 'APPROVED';
        db.companies = db.companies.map(c => {
          if (c.name === req.company_name) {
            return { ...c, subscription_plan: req.requested_plan };
          }
          return c;
        });
      }
      saveMockDB(db);
      return { status: 'APPROVED' };
    }
  ),

  rejectSubscriptionRequest: (id) => requestWrapper(
    () => api.post(`/super-admin/subscription-requests/${id}/reject/`),
    () => {
      const db = getMockDB();
      if (!db.subscription_requests) db.subscription_requests = [];
      const req = db.subscription_requests.find(r => r.id === id);
      if (req) {
        req.status = 'REJECTED';
      }
      saveMockDB(db);
      return { status: 'REJECTED' };
    }
  ),

  getAnnouncements: () => requestWrapper(
    () => api.get('/super-admin/announcements/'),
    () => getMockDB().announcements
  ),

  createAnnouncement: (data) => requestWrapper(
    () => api.post('/super-admin/announcements/', data),
    () => {
      const db = getMockDB();
      const newAnn = { id: 'ann_' + Math.random(), created_at: new Date().toISOString(), ...data };
      db.announcements.unshift(newAnn);
      saveMockDB(db);
      return newAnn;
    }
  ),

  getMaintenanceMode: () => requestWrapper(
    () => api.get('/super-admin/maintenance/'),
    () => {
      const db = getMockDB();
      return { enabled: !!db.maintenance_mode };
    }
  ),

  setMaintenanceMode: (enabled) => requestWrapper(
    () => api.post('/super-admin/maintenance/', { enabled }),
    () => {
      const db = getMockDB();
      db.maintenance_mode = enabled;
      saveMockDB(db);
      return { enabled };
    }
  ),

  getIndustryTemplates: () => requestWrapper(
    () => api.get('/super-admin/industry-templates/'),
    () => getMockDB().industry_templates
  ),
  createIndustryTemplate: (data) => requestWrapper(
    () => api.post('/super-admin/industry-templates/', data),
    () => {
      const db = getMockDB();
      const newTemp = { id: 'it_' + Math.random(), is_custom: true, ...data };
      db.industry_templates.push(newTemp);
      saveMockDB(db);
      return newTemp;
    }
  ),
  updateIndustryTemplate: (id, data) => requestWrapper(
    () => api.put(`/super-admin/industry-templates/${id}/`, data),
    () => {
      const db = getMockDB();
      db.industry_templates = db.industry_templates.map(t => t.id === id ? { ...t, ...data } : t);
      saveMockDB(db);
      return { id, ...data };
    }
  ),
  cloneIndustryTemplate: (id, newName) => requestWrapper(
    () => api.post(`/super-admin/industry-templates/${id}/clone/`, { name: newName }),
    () => {
      const db = getMockDB();
      const temp = db.industry_templates.find(t => t.id === id);
      const cloned = { id: 'it_' + Math.random(), name: newName || `${temp.name} (Clone)`, modules: [...temp.modules], is_custom: true };
      db.industry_templates.push(cloned);
      saveMockDB(db);
      return cloned;
    }
  ),
  deleteIndustryTemplate: (id) => requestWrapper(
    () => api.delete(`/super-admin/industry-templates/${id}/`),
    () => {
      const db = getMockDB();
      db.industry_templates = db.industry_templates.filter(t => t.id !== id);
      saveMockDB(db);
      return { id };
    }
  ),
  getAuditLogs: () => requestWrapper(
    () => api.get('/audit-logs/'),
    () => getMockDB().audit_logs || []
  ),
  createAuditLog: (data) => requestWrapper(
    () => api.post('/audit-logs/', data),
    () => {
      const db = getMockDB();
      if (!db.audit_logs) db.audit_logs = [];
      const newLog = {
        id: 'audit_' + Date.now(),
        user_email: localStorage.getItem('crm_logged_in_email') || 'admin@acme.com',
        created_at: new Date().toISOString(),
        ...data
      };
      db.audit_logs.unshift(newLog);
      saveMockDB(db);
      return newLog;
    }
  ),
  getCourses: () => requestWrapper(
    () => api.get('/courses/'),
    () => getMockDB().courses || []
  ),
  createCourse: (data) => requestWrapper(
    () => api.post('/courses/', data),
    () => {
      const db = getMockDB();
      if (!db.courses) db.courses = [];
      const newCourse = { id: 'crs_' + Math.random(), ...data };
      db.courses.push(newCourse);
      saveMockDB(db);
      return newCourse;
    }
  ),
  updateCourse: (id, data) => requestWrapper(
    () => api.patch(`/courses/${id}/`, data),
    () => {
      const db = getMockDB();
      db.courses = (db.courses || []).map(c => c.id === id ? { ...c, ...data } : c);
      saveMockDB(db);
      return { id, ...data };
    }
  ),
  deleteCourse: (id) => requestWrapper(
    () => api.delete(`/courses/${id}/`),
    () => {
      const db = getMockDB();
      db.courses = (db.courses || []).filter(c => c.id !== id);
      saveMockDB(db);
      return { id };
    }
  ),
  getAttendanceLogs: () => requestWrapper(
    () => api.get('/attendance-logs/'),
    () => {
      const db = getMockDB();
      return Object.entries(db.attendance_logs || {}).map(([key, records]) => {
        const [batch, date] = key.split('_');
        return { id: key, batch, date, records };
      });
    }
  ),
  createAttendanceLog: (data) => requestWrapper(
    () => api.post('/attendance-logs/', data),
    () => {
      const db = getMockDB();
      if (!db.attendance_logs) db.attendance_logs = {};
      const key = `${data.batch}_${data.date}`;
      db.attendance_logs[key] = data.records;
      saveMockDB(db);
      return { id: key, ...data };
    }
  ),
  updateAttendanceLog: (id, data) => requestWrapper(
    () => api.patch(`/attendance-logs/${id}/`, data),
    () => {
      const db = getMockDB();
      if (!db.attendance_logs) db.attendance_logs = {};
      const key = `${data.batch || id.split('_')[0]}_${data.date || id.split('_')[1]}`;
      db.attendance_logs[key] = data.records;
      saveMockDB(db);
      return { id: key, ...data };
    }
  ),
  getAttendanceLog: (id) => requestWrapper(
    () => api.get(`/attendance-logs/${id}/`),
    () => {
      const db = getMockDB();
      const records = db.attendance_logs ? db.attendance_logs[id] : [];
      const [batch, date] = id.split('_');
      return { id, batch, date, records };
    }
  ),
  updateCompanySettings: (data) => requestWrapper(
    () => api.put('/company/', data),
    () => {
      const db = getMockDB();
      const email = localStorage.getItem('crm_logged_in_email') || 'admin@acme.com';
      const domain = email.split('@')[1] || '';
      
      const activeUser = db.employees ? db.employees.find(e => e.email === email) : null;
      const role = activeUser ? activeUser.role : 'COMPANY_ADMIN';
      
      let updateData = { ...data };
      let pending_plan_request = false;
      
      if (updateData.subscription_plan) {
        if (role === 'COMPANY_ADMIN') {
          const comp = db.companies.find(c => c.domain === domain) || db.companies[0];
          if (!db.subscription_requests) db.subscription_requests = [];
          db.subscription_requests.push({
            id: 'req_' + Math.random(),
            company_name: comp.name,
            current_plan: comp.subscription_plan,
            requested_plan: updateData.subscription_plan,
            status: 'PENDING',
            created_at: new Date().toISOString()
          });
          delete updateData.subscription_plan;
          pending_plan_request = true;
        }
      }

      db.companies = db.companies.map(c => {
        if (c.domain === domain) {
          return { ...c, ...updateData };
        }
        return c;
      });
      saveMockDB(db);
      const updatedCompany = db.companies.find(c => c.domain === domain) || db.companies[0];
      return { ...updatedCompany, pending_plan_request };
    }
  ),

  // Hospital CRM Endpoints
  getDoctors: () => requestWrapper(
    () => api.get('/doctors/'),
    () => getMockDB().doctors || []
  ),
  createDoctor: (data) => requestWrapper(
    () => api.post('/doctors/', data),
    () => {
      const db = getMockDB();
      if (!db.doctors) db.doctors = [];
      const newDoc = { id: 'doc_' + Math.random(), ...data };
      db.doctors.push(newDoc);
      saveMockDB(db);
      return newDoc;
    }
  ),
  updateDoctor: (id, data) => requestWrapper(
    () => api.patch(`/doctors/${id}/`, data),
    () => {
      const db = getMockDB();
      db.doctors = (db.doctors || []).map(d => d.id === id ? { ...d, ...data } : d);
      saveMockDB(db);
      return { id, ...data };
    }
  ),
  deleteDoctor: (id) => requestWrapper(
    () => api.delete(`/doctors/${id}/`),
    () => {
      const db = getMockDB();
      db.doctors = (db.doctors || []).filter(d => d.id !== id);
      saveMockDB(db);
      return { id };
    }
  ),

  getAppointments: () => requestWrapper(
    () => api.get('/appointments/'),
    () => getMockDB().appointments || []
  ),
  createAppointment: (data) => requestWrapper(
    () => api.post('/appointments/', data),
    () => {
      const db = getMockDB();
      if (!db.appointments) db.appointments = [];
      const newAppt = { id: 'appt_' + Math.random(), ...data };
      db.appointments.push(newAppt);
      saveMockDB(db);
      return newAppt;
    }
  ),
  updateAppointment: (id, data) => requestWrapper(
    () => api.patch(`/appointments/${id}/`, data),
    () => {
      const db = getMockDB();
      db.appointments = (db.appointments || []).map(a => a.id === id ? { ...a, ...data } : a);
      saveMockDB(db);
      return { id, ...data };
    }
  ),
  deleteAppointment: (id) => requestWrapper(
    () => api.delete(`/appointments/${id}/`),
    () => {
      const db = getMockDB();
      db.appointments = (db.appointments || []).filter(a => a.id !== id);
      saveMockDB(db);
      return { id };
    }
  ),

  getMedicalRecords: () => requestWrapper(
    () => api.get('/medical-records/'),
    () => getMockDB().medical_records || []
  ),
  createMedicalRecord: (data) => requestWrapper(
    () => api.post('/medical-records/', data),
    () => {
      const db = getMockDB();
      if (!db.medical_records) db.medical_records = [];
      const newRec = { id: 'mr_' + Math.random(), ...data };
      db.medical_records.push(newRec);
      saveMockDB(db);
      return newRec;
    }
  ),
  updateMedicalRecord: (id, data) => requestWrapper(
    () => api.patch(`/medical-records/${id}/`, data),
    () => {
      const db = getMockDB();
      db.medical_records = (db.medical_records || []).map(r => r.id === id ? { ...r, ...data } : r);
      saveMockDB(db);
      return { id, ...data };
    }
  ),
  deleteMedicalRecord: (id) => requestWrapper(
    () => api.delete(`/medical-records/${id}/`),
    () => {
      const db = getMockDB();
      db.medical_records = (db.medical_records || []).filter(r => r.id !== id);
      saveMockDB(db);
      return { id };
    }
  ),

  getHospitalBills: () => requestWrapper(
    () => api.get('/hospital-bills/'),
    () => getMockDB().hospital_bills || []
  ),
  createHospitalBill: (data) => requestWrapper(
    () => api.post('/hospital-bills/', data),
    () => {
      const db = getMockDB();
      if (!db.hospital_bills) db.hospital_bills = [];
      const newBill = { id: 'bill_' + Math.random(), ...data };
      db.hospital_bills.push(newBill);
      saveMockDB(db);
      return newBill;
    }
  ),
  updateHospitalBill: (id, data) => requestWrapper(
    () => api.patch(`/hospital-bills/${id}/`, data),
    () => {
      const db = getMockDB();
      db.hospital_bills = (db.hospital_bills || []).map(b => b.id === id ? { ...b, ...data } : b);
      saveMockDB(db);
      return { id, ...data };
    }
  ),

  getLabReports: () => requestWrapper(
    () => api.get('/lab-reports/'),
    () => {
      const db = getMockDB();
      if (!db.lab_reports) {
        db.lab_reports = [];
        saveMockDB(db);
      }
      return db.lab_reports;
    }
  ),
  createLabReport: (data) => requestWrapper(
    () => api.post('/lab-reports/', data),
    () => {
      const db = getMockDB();
      if (!db.lab_reports) db.lab_reports = [];
      const newReport = { 
        id: 'lr_' + Math.random(), 
        test_request_id: 'LAB-' + Math.floor(100000 + Math.random() * 900000),
        status: 'PENDING',
        created_at: new Date().toISOString(), 
        ...data 
      };
      db.lab_reports.push(newReport);
      saveMockDB(db);
      return newReport;
    }
  ),
  updateLabReport: (id, data) => requestWrapper(
    () => api.patch(`/lab-reports/${id}/`, data),
    () => {
      const db = getMockDB();
      db.lab_reports = (db.lab_reports || []).map(r => r.id === id ? { ...r, ...data } : r);
      saveMockDB(db);
      return { id, ...data };
    }
  ),

  getAdmissions: () => requestWrapper(
    () => api.get('/admissions/'),
    () => {
      const db = getMockDB();
      if (!db.admissions) {
        db.admissions = [];
        saveMockDB(db);
      }
      return db.admissions;
    }
  ),
  createAdmission: (data) => requestWrapper(
    () => api.post('/admissions/', data),
    () => {
      const db = getMockDB();
      if (!db.admissions) db.admissions = [];
      const newAdm = { 
        id: 'adm_' + Math.random(), 
        admission_id: 'ADM-' + Math.floor(100000 + Math.random() * 900000),
        created_at: new Date().toISOString(), 
        ...data 
      };
      db.admissions.push(newAdm);
      saveMockDB(db);
      return newAdm;
    }
  ),
  updateAdmission: (id, data) => requestWrapper(
    () => api.patch(`/admissions/${id}/`, data),
    () => {
      const db = getMockDB();
      db.admissions = (db.admissions || []).map(a => a.id === id ? { ...a, ...data } : a);
      saveMockDB(db);
      return { id, ...data };
    }
  ),

  getDischarges: () => requestWrapper(
    () => api.get('/discharges/'),
    () => {
      const db = getMockDB();
      if (!db.discharges) {
        db.discharges = [];
        saveMockDB(db);
      }
      return db.discharges;
    }
  ),
  createDischarge: (data) => requestWrapper(
    () => api.post('/discharges/', data),
    () => {
      const db = getMockDB();
      if (!db.discharges) db.discharges = [];
      const newDisc = { 
        id: 'disc_' + Math.random(), 
        discharge_id: 'DIS-' + Math.floor(100000 + Math.random() * 900000),
        created_at: new Date().toISOString(), 
        ...data 
      };
      db.discharges.push(newDisc);
      saveMockDB(db);
      return newDisc;
    }
  ),
  updateDischarge: (id, data) => requestWrapper(
    () => api.patch(`/discharges/${id}/`, data),
    () => {
      const db = getMockDB();
      db.discharges = (db.discharges || []).map(d => d.id === id ? { ...d, ...data } : d);
      saveMockDB(db);
      return { id, ...data };
    }
  ),
};
