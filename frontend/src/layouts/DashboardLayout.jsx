import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AICopilot } from '../components/AICopilot';
import {
  LayoutDashboard, Users, UserCheck, Layers, FileText, CreditCard,
  CheckSquare, MessageSquare, LifeBuoy, Zap, Settings as SettingsIcon,
  Sun, Moon, Bell, User, ShieldAlert, LogOut, ChevronRight,
  Globe, Shield, Megaphone, Terminal, Video, Menu
} from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const {
    currentTab, setCurrentTab, darkMode, toggleTheme,
    notifications, activeRole, setActiveRole, company,
    portalView, setPortalView, logout, t, user, industryProfile,
    announcements
  } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const getIndustryModules = (industryName) => {
    let modulesList = [];
    // Pull local storage config to support Super Admin toggling modules
    try {
      const db = JSON.parse(localStorage.getItem('crm_mock_db'));
      if (db && db.industry_templates) {
        const found = db.industry_templates.find(t => t.name.toLowerCase() === industryName.toLowerCase());
        if (found) modulesList = found.modules;
      }
    } catch (e) {
      console.warn("Unable to fetch custom templates, falling back to static config");
    }

    if (!modulesList || modulesList.length === 0) {
      const templates = {
        'Training Institutes': ['student_leads', 'admissions', 'training_programs', 'batch_management', 'student_follow_ups', 'fees_tracking', 'attendance', 'trainer_management', 'student_comms', 'certificates', 'dashboard', 'tasks', 'automation', 'settings'],
        'Schools & Colleges': ['student_leads', 'admissions', 'courses', 'batch_management', 'student_follow_ups', 'fees_tracking', 'parent_contacts', 'attendance', 'student_comms', 'certificates', 'dashboard', 'tasks', 'automation', 'settings'],
        'Hospitals': ['patients', 'appointments', 'doctors', 'medical_records', 'patient_follow_ups', 'billing', 'prescriptions', 'lab_reports', 'admission_mgmt', 'discharge_mgmt', 'dashboard', 'tasks', 'communications', 'support', 'automation', 'settings', 'reports', 'patient_lifecycle'],
        'Real Estate': ['property_listings', 'property_leads', 'site_visits', 'brokers', 'projects', 'unit_availability', 'deal_management', 'property_documents', 'customer_follow_ups', 'booking_management', 'customers', 'dashboard', 'tasks', 'communications', 'support', 'automation', 'settings'],
        'Travel Agencies': ['travel_leads', 'customers', 'tour_packages', 'booking_mgmt', 'visa_assistance', 'travel_itineraries', 'hotel_reservations', 'flight_reservations', 'travel_documents', 'customer_follow_ups', 'invoices', 'dashboard', 'tasks', 'communications', 'support', 'automation', 'settings'],
        'Software Companies': ['dashboard', 'leads', 'opportunities', 'customers', 'products_services', 'tasks', 'quotations', 'invoices', 'payments', 'customer_success', 'reports', 'settings']
      };
      modulesList = templates[industryName] || templates['Software Companies'];
    }

    // Force remove 'support' and 'communications' from school/college templates
    if (industryName === 'Schools & Colleges' || industryName === 'Training Institutes') {
      modulesList = modulesList.filter(m => m !== 'support' && m !== 'communications');
    }

    return modulesList;
  };

  const activeIndustry = company?.industry || 'Software Companies';
  const isSoftware = activeIndustry === 'Software Companies' || activeIndustry === 'SaaS Company';
  let activeModuleIds = company?.industry_template_details?.modules || getIndustryModules(activeIndustry);
  if (activeIndustry === 'Real Estate' && !activeModuleIds.includes('customers')) {
    activeModuleIds = [...activeModuleIds, 'customers'];
  }
  if (activeIndustry === 'Travel Agencies' || activeIndustry === 'Travel Agency' || industryProfile === 'travel') {
    if (!activeModuleIds.includes('customers')) {
      activeModuleIds = [...activeModuleIds, 'customers'];
    }
    if (!activeModuleIds.includes('customer_follow_ups')) {
      activeModuleIds = [...activeModuleIds, 'customer_follow_ups'];
    }
    if (!activeModuleIds.includes('invoices')) {
      activeModuleIds = [...activeModuleIds, 'invoices'];
    }
  }

  // Dynamic Industry Template System Module Definitions
  const moduleDefinitions = {
    // Software Company Template
    leads: { moduleKey: 'leads', id: 'leads', label: isSoftware ? 'Lead Management' : 'Leads', icon: Users },
    customers: { moduleKey: 'customers', id: 'customers', label: isSoftware ? 'Customer Directory' : 'Customers', icon: UserCheck },
    opportunities: { moduleKey: 'opportunities', id: 'pipeline', label: isSoftware ? 'SaaS Deal Workflow Manager' : 'Opportunities', icon: Layers },
    product_demos: { moduleKey: 'product_demos', id: 'product_demo', label: 'Product Demo', icon: Video },
    quotations: { moduleKey: 'quotations', id: 'quotations', label: 'Quotations', icon: FileText },
    invoices: { moduleKey: 'invoices', id: 'invoices', label: 'Invoices', icon: CreditCard },
    products_services: { moduleKey: 'products_services', id: 'products_services', label: 'Products & Services', icon: FileText },
    payments: { moduleKey: 'payments', id: 'billing', label: 'Payments', icon: CreditCard },
    customer_success: { moduleKey: 'customer_success', id: 'support', label: 'Customer Success', icon: LifeBuoy },

    // Education / Training Institutes CRM Template
    student_leads: { moduleKey: 'student_leads', id: 'leads', label: 'Student Leads', icon: Users },
    admissions: { moduleKey: 'admissions', id: 'customers', label: 'Admissions Hub', icon: UserCheck },
    courses: { moduleKey: 'courses', id: 'quotations', label: 'Course Catalog', icon: FileText },
    training_programs: { moduleKey: 'training_programs', id: 'quotations', label: 'Training Programs', icon: FileText },
    batch_management: { moduleKey: 'batch_management', id: 'pipeline', label: 'Batch Management', icon: Layers },
    student_follow_ups: { moduleKey: 'student_follow_ups', id: 'tasks', label: 'Student Follow-Ups', icon: CheckSquare },
    fees_tracking: { moduleKey: 'fees_tracking', id: 'invoices', label: 'Fees Tracking', icon: CreditCard },
    parent_contacts: { moduleKey: 'parent_contacts', id: 'parent_contacts', label: 'Parent Contacts', icon: Users },
    attendance: { moduleKey: 'attendance', id: 'attendance', label: 'Attendance Register', icon: CheckSquare },
    trainer_management: { moduleKey: 'trainer_management', id: 'trainer_management', label: 'Trainer Management', icon: UserCheck },
    student_comms: { moduleKey: 'student_comms', id: 'communications', label: 'Student Communications', icon: MessageSquare },
    certificates: { moduleKey: 'certificates', id: 'certificates', label: 'Certificate Manager', icon: FileText },

    // Real Estate CRM Template
    property_listings: { moduleKey: 'property_listings', id: 'quotations', label: 'Property Listings', icon: FileText },
    property_leads: { moduleKey: 'property_leads', id: 'leads', label: 'Property Leads', icon: Users },
    site_visits: { moduleKey: 'site_visits', id: 'tasks', label: 'Site Visits', icon: CheckSquare },
    brokers: { moduleKey: 'brokers', id: 'customers', label: 'Brokers Directory', icon: UserCheck },
    projects: { moduleKey: 'projects', id: 'pipeline', label: 'Projects', icon: Layers },
    unit_availability: { moduleKey: 'unit_availability', id: 'pipeline', label: 'Unit Availability', icon: Layers },
    deal_management: { moduleKey: 'deal_management', id: 'pipeline', label: 'Deal Management', icon: Layers },
    property_documents: { moduleKey: 'property_documents', id: 'settings', label: 'Property Documents', icon: SettingsIcon },
    customer_follow_ups: { moduleKey: 'customer_follow_ups', id: 'tasks', label: 'Customer Follow-Ups', icon: CheckSquare },
    booking_management: { moduleKey: 'booking_management', id: 'invoices', label: 'Booking Management', icon: CreditCard },

    // Healthcare CRM Template
    patients: { moduleKey: 'patients', id: 'customers', label: 'Patients Directory', icon: UserCheck },
    appointments: { moduleKey: 'appointments', id: 'appointments', label: 'Appointments', icon: CheckSquare },
    doctors: { moduleKey: 'doctors', id: 'doctors', label: 'Doctors Register', icon: UserCheck },
    medical_records: { moduleKey: 'medical_records', id: 'medical_records', label: 'Medical Records', icon: SettingsIcon },
    patient_follow_ups: { moduleKey: 'patient_follow_ups', id: 'tasks', label: 'Patient Follow-Ups', icon: CheckSquare },
    billing: { moduleKey: 'billing', id: 'billing', label: 'Billing & Payments', icon: CreditCard },
    prescriptions: { moduleKey: 'prescriptions', id: 'prescriptions', label: 'Prescriptions', icon: FileText },
    lab_reports: { moduleKey: 'lab_reports', id: 'lab_reports', label: 'Lab Reports', icon: FileText },
    admission_mgmt: { moduleKey: 'admission_mgmt', id: 'admission_mgmt', label: 'Admission Management', icon: UserCheck },
    discharge_mgmt: { moduleKey: 'discharge_mgmt', id: 'discharge_mgmt', label: 'Discharge Management', icon: UserCheck },
    patient_lifecycle: { moduleKey: 'patient_lifecycle', id: 'leads', label: 'Patient Lifecycle', icon: Layers },

    // Travel Agency CRM Template
    travel_leads: { moduleKey: 'travel_leads', id: 'leads', label: 'Travel Leads', icon: Users },
    tour_packages: { moduleKey: 'tour_packages', id: 'quotations', label: 'Tour Packages', icon: FileText },
    booking_mgmt: { moduleKey: 'booking_mgmt', id: 'booking_mgmt', label: 'Booking Management', icon: CreditCard },
    visa_assistance: { moduleKey: 'visa_assistance', id: 'visa_assistance', label: 'Visa Assistance', icon: SettingsIcon },
    travel_itineraries: { moduleKey: 'travel_itineraries', id: 'travel_itineraries', label: 'Travel Itineraries', icon: SettingsIcon },
    hotel_reservations: { moduleKey: 'hotel_reservations', id: 'hotel_reservations', label: 'Hotel Reservations', icon: CheckSquare },
    flight_reservations: { moduleKey: 'flight_reservations', id: 'flight_reservations', label: 'Transport Reservations', icon: CheckSquare },
    travel_documents: { moduleKey: 'travel_documents', id: 'travel_documents', label: 'Travel Documents', icon: SettingsIcon },
    customer_follow_ups: { moduleKey: 'customer_follow_ups', id: 'customer_follow_ups', label: 'Customer Follow-ups', icon: CheckSquare },

    // Universal / Core Modules
    dashboard: { moduleKey: 'dashboard', id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    reports: { moduleKey: 'reports', id: 'dashboard', label: isSoftware ? 'Reports & Analytics' : 'Reports & Analytics', icon: LayoutDashboard },
    tasks: { moduleKey: 'tasks', id: 'tasks', label: isSoftware ? 'Meetings & Tasks' : 'Tasks & Calendar', icon: CheckSquare },
    communications: { moduleKey: 'communications', id: 'communications', label: 'Communications', icon: MessageSquare },
    support: { moduleKey: 'support', id: 'support', label: 'Support Tickets', icon: LifeBuoy },
    automation: { moduleKey: 'automation', id: 'automation', label: 'Automation Rules', icon: Zap },
    settings: { moduleKey: 'settings', id: 'settings', label: isSoftware ? 'Settings' : 'Settings & Logs', icon: SettingsIcon }
  };

  // Generate resolved crmMenuItems dynamically
  let resolvedCRMMenuItems = [];
  if (!activeModuleIds.includes('dashboard') && activeIndustry !== 'Custom Industry') {
    resolvedCRMMenuItems.push({ moduleKey: 'dashboard', id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard });
  }
  activeModuleIds.forEach(modId => {
    const def = moduleDefinitions[modId];
    if (def) {
      if (def.id === 'dashboard' && resolvedCRMMenuItems.some(m => m.id === 'dashboard')) return;
      resolvedCRMMenuItems.push(def);
    }
  });
  if (!resolvedCRMMenuItems.some(m => m.id === 'settings')) {
    resolvedCRMMenuItems.push({ moduleKey: 'settings', id: 'settings', label: 'Settings & Logs', icon: SettingsIcon });
  }

  const isSchools = activeIndustry === 'Schools & Colleges' || activeIndustry === 'Training Institutes' || industryProfile === 'schools';
  const isHospitals = activeIndustry === 'Hospitals';
  const isRealEstate = activeIndustry === 'Real Estate';
  const isTravel = activeIndustry === 'Travel Agencies' || activeIndustry === 'Travel Agency' || industryProfile === 'travel';

  // Filter based on user's functional role constraints
  if (isHospitals) {
    if (activeRole === 'SALES_EXECUTIVE') {
      // Front Desk Officer: Patients Directory, Appointments, Billing & Payments, Patient Lifecycle, Admission Management
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['patients', 'appointments', 'billing', 'patient_lifecycle', 'admission_mgmt'].includes(m.moduleKey));
    } else if (activeRole === 'MANAGER') {
      // Chief Medical Officer (CMO): Doctors Register, Medical Records, Reports & Analytics, Prescriptions, Lab Reports, Admission Management, Discharge Management
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['doctors', 'medical_records', 'reports', 'prescriptions', 'lab_reports', 'admission_mgmt', 'discharge_mgmt'].includes(m.moduleKey));
    } else if (activeRole === 'SUPPORT_EXECUTIVE') {
      // Medical Coordinator: Appointments, Medical Records, Billing & Payments, Patient Follow-Ups, Prescriptions, Lab Reports, Admission Management, Discharge Management
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['appointments', 'medical_records', 'billing', 'patient_follow_ups', 'prescriptions', 'lab_reports', 'admission_mgmt', 'discharge_mgmt'].includes(m.moduleKey));
    } else if (activeRole === 'DOCTOR') {
      // Doctor: Appointments, Medical Records, Patient Follow-Ups, Prescriptions, Lab Reports, Admission Management, Discharge Management
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['appointments', 'medical_records', 'patient_follow_ups', 'prescriptions', 'lab_reports', 'admission_mgmt', 'discharge_mgmt'].includes(m.moduleKey));
    }
  } else if (isSoftware) {
    if (activeRole === 'MANAGER') {
      // Sales Manager
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'leads', 'opportunities', 'product_demos', 'customers', 'tasks', 'quotations', 'invoices', 'reports'].includes(m.moduleKey));
    } else if (activeRole === 'SALES_EXECUTIVE') {
      // Sales Executive
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'leads', 'opportunities', 'product_demos', 'customers', 'tasks', 'quotations'].includes(m.moduleKey));
    } else if (activeRole === 'SUPPORT_EXECUTIVE') {
      // Customer Success Executive
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'leads', 'opportunities', 'customers', 'tasks', 'customer_success', 'reports'].includes(m.moduleKey));
    } else if (activeRole === 'DOCTOR') {
      // Finance Executive
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'leads', 'opportunities', 'customers', 'quotations', 'invoices', 'payments', 'reports'].includes(m.moduleKey));
    }
  } else if (isRealEstate) {
    if (activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN') {
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'property_listings', 'property_leads', 'booking_management', 'customers', 'reports', 'settings'].includes(m.moduleKey));
    } else if (activeRole === 'MANAGER') {
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'property_listings', 'property_leads', 'site_visits', 'deal_management', 'booking_management', 'customers', 'reports'].includes(m.moduleKey));
    } else if (activeRole === 'SALES_EXECUTIVE') {
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'property_listings', 'property_leads', 'site_visits', 'deal_management', 'customers', 'reports'].includes(m.moduleKey));
    } else if (activeRole === 'SUPPORT_EXECUTIVE') {
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'property_listings', 'property_leads', 'customers', 'reports'].includes(m.moduleKey));
    } else if (activeRole === 'DOCTOR') {
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'property_listings', 'property_leads', 'booking_management', 'customers', 'reports'].includes(m.moduleKey));
    }
  } else if (isTravel) {
    if (activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN') {
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'travel_leads', 'customers', 'tour_packages', 'booking_mgmt', 'visa_assistance', 'flight_reservations', 'hotel_reservations', 'travel_itineraries', 'travel_documents', 'customer_follow_ups', 'invoices', 'tasks', 'communications', 'automation', 'settings'].includes(m.moduleKey));
    } else if (activeRole === 'MANAGER') {
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'travel_leads', 'customers', 'tour_packages', 'booking_mgmt', 'visa_assistance', 'flight_reservations', 'hotel_reservations', 'travel_itineraries', 'travel_documents', 'customer_follow_ups', 'invoices', 'tasks', 'communications'].includes(m.moduleKey));
    } else if (activeRole === 'SALES_EXECUTIVE') {
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'travel_leads', 'customers', 'tour_packages', 'booking_mgmt', 'visa_assistance', 'flight_reservations', 'hotel_reservations', 'travel_itineraries', 'travel_documents', 'customer_follow_ups', 'invoices', 'tasks', 'communications'].includes(m.moduleKey));
    } else if (activeRole === 'SUPPORT_EXECUTIVE') {
      resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'travel_leads', 'customers', 'tour_packages', 'booking_mgmt', 'visa_assistance', 'flight_reservations', 'hotel_reservations', 'travel_itineraries', 'travel_documents', 'customer_follow_ups', 'invoices', 'tasks', 'communications'].includes(m.moduleKey));
    } else if (activeRole === 'DOCTOR') {
      resolvedCRMMenuItems = [];
    }
  } else if (activeRole === 'SUPPORT_EXECUTIVE') {
    resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => {
      if (isSchools && m.moduleKey === 'courses') return true;
      if (isSchools && m.moduleKey === 'fees_tracking') return true;
      return !['pipeline', 'quotations', 'invoices'].includes(m.id);
    });
  } else if (activeRole === 'SALES_EXECUTIVE') {
    resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => !['support'].includes(m.id));
  } else if (isSchools && activeRole === 'DOCTOR') {
    resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => ['dashboard', 'tasks', 'attendance'].includes(m.moduleKey) || ['dashboard', 'tasks', 'attendance'].includes(m.id));
  }

  // Filter based on subscription plan features
  let plan = company?.subscription_plan || 'BASIC';
  plan = plan.toUpperCase();
  if (plan.includes('BASIC') || plan === 'P2') plan = 'BASIC';
  else if (plan.includes('PREMIUM') || plan.includes('PROFESSIONAL') || plan === 'P3') plan = 'PREMIUM';
  else if (plan.includes('TRIAL') || plan === 'P1') plan = 'TRIAL';
  else if (plan.includes('ENTERPRISE') || plan === 'P4') plan = 'ENTERPRISE';

  const planFeatures = company?.subscription_plan_details?.features || {
    core_crm: true,
    transactional: plan === 'ENTERPRISE' || plan === 'PREMIUM',
    industry: plan === 'ENTERPRISE' || plan === 'PREMIUM',
    automation: plan === 'ENTERPRISE',
    ai_features: plan === 'ENTERPRISE' ? 'AI Chatbot + All AI Features' : plan === 'PREMIUM' ? 'AI Chatbot Only' : 'No AI Features / Chatbots'
  };

  resolvedCRMMenuItems = resolvedCRMMenuItems.filter(m => {
    // Check Core CRM
    if (!planFeatures.core_crm) {
      if (['leads', 'tasks', 'communications', 'customers', 'parent_contacts'].includes(m.moduleKey) || ['leads', 'tasks', 'communications', 'customers'].includes(m.id)) {
        return false;
      }
    }
    // Check Transactional
    if (!planFeatures.transactional) {
      if (['quotations', 'invoices', 'support', 'payments', 'customer_success', 'booking_mgmt'].includes(m.moduleKey) || ['quotations', 'invoices', 'support'].includes(m.id)) {
        return false;
      }
    }
    // Check Industry Specific
    if (!planFeatures.industry) {
      if (['visa_assistance', 'travel_itineraries', 'hotel_reservations', 'flight_reservations', 'travel_documents', 'courses', 'training_programs', 'batch_management', 'attendance', 'certificates', 'doctors', 'appointments', 'medical_records', 'billing', 'patient_lifecycle'].includes(m.moduleKey) || ['attendance'].includes(m.id)) {
        return false;
      }
    }
    // Check Workflow Automation
    if (!planFeatures.automation) {
      if (m.moduleKey === 'automation' || m.id === 'automation') {
        return false;
      }
    }
    return true;
  });

  // Super Admin SaaS Menu Items
  const superAdminMenuItems = [
    { moduleKey: 'sa_dashboard', id: 'dashboard', label: 'SaaS Telemetry', icon: LayoutDashboard },
    { moduleKey: 'sa_companies', id: 'companies', label: 'Companies Directory', icon: Globe },
    { moduleKey: 'sa_plans', id: 'plans', label: 'Subscription Plans', icon: Shield },
    { moduleKey: 'sa_billing', id: 'billing', label: 'SaaS Invoices', icon: CreditCard },
    { moduleKey: 'sa_announcements', id: 'announcements', label: 'Global Announcement', icon: Megaphone },
    { moduleKey: 'sa_settings', id: 'settings', label: 'System Settings & Logs', icon: SettingsIcon },
  ];

  const visibleMenuItems = portalView === 'super_admin' ? superAdminMenuItems : resolvedCRMMenuItems;

  const handlePortalSwitch = () => {
    const nextView = portalView === 'super_admin' ? 'crm' : 'super_admin';
    setPortalView(nextView);
    setCurrentTab('dashboard');
  };



  const getRoleDisplayName = (role) => {
    if (!role) return '';
    if (isHospitals) {
      const mapping = {
        'SUPER_ADMIN': 'Hospital Owner / Super Admin',
        'COMPANY_ADMIN': 'Hospital Admin',
        'MANAGER': 'Chief Medical Officer (CMO)',
        'SALES_EXECUTIVE': 'Front Desk Officer',
        'SUPPORT_EXECUTIVE': 'Medical Coordinator'
      };
      return mapping[role] || role.replace('_', ' ');
    }
    if (activeIndustry === 'Training Institutes') {
      const mapping = {
        'SUPER_ADMIN': 'Institute Director / Super Admin',
        'COMPANY_ADMIN': 'Institute Director',
        'MANAGER': 'Training Manager',
        'SALES_EXECUTIVE': 'Training Counselor',
        'SUPPORT_EXECUTIVE': 'Student Co-ordinator',
        'DOCTOR': 'Trainer'
      };
      return mapping[role] || role.replace('_', ' ');
    }
    if (isSchools) {
      const mapping = {
        'SUPER_ADMIN': 'Principal / Super Admin',
        'COMPANY_ADMIN': 'Principal',
        'MANAGER': 'Admission Head',
        'SALES_EXECUTIVE': 'Admission Counselor',
        'SUPPORT_EXECUTIVE': 'Registrar'
      };
      return mapping[role] || role.replace('_', ' ');
    }
    if (activeIndustry === 'Software Companies') {
      const mapping = {
        'SUPER_ADMIN': 'Company Owner / Super Admin',
        'COMPANY_ADMIN': 'Company Admin',
        'MANAGER': 'Sales Manager',
        'SALES_EXECUTIVE': 'Sales Executive',
        'SUPPORT_EXECUTIVE': 'Customer Success Executive',
        'DOCTOR': 'Finance Executive'
      };
      return mapping[role] || role.replace('_', ' ');
    }
    if (activeIndustry === 'Real Estate') {
      const mapping = {
        'SUPER_ADMIN': 'Company Owner / Super Admin',
        'COMPANY_ADMIN': 'Company Admin',
        'MANAGER': 'Sales Manager',
        'SALES_EXECUTIVE': 'Property Consultant',
        'SUPPORT_EXECUTIVE': 'Customer Relationship Executive',
        'DOCTOR': 'Accounts Executive'
      };
      return mapping[role] || role.replace('_', ' ');
    }
    if (isTravel) {
      const mapping = {
        'SUPER_ADMIN': 'Super Admin',
        'COMPANY_ADMIN': 'Agency Director',
        'MANAGER': 'Tour Manager',
        'SALES_EXECUTIVE': 'Travel Agent',
        'SUPPORT_EXECUTIVE': 'Booking Support'
      };
      return mapping[role] || role.replace('_', ' ');
    }
    return role.replace('_', ' ');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div 
          onClick={() => setIsMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15, 23, 42, 0.4)',
            backdropFilter: 'blur(4px)',
            zIndex: 999
          }}
        />
      )}

      {/* Sidebar */}
      <aside className={`glass-panel sidebar-aside ${isMobileMenuOpen ? 'open' : ''}`} style={{
        width: 'var(--sidebar-width)',
        position: 'fixed',
        top: '16px',
        bottom: '16px',
        left: '16px',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 16px',
        borderRadius: '20px'
      }}>
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', paddingLeft: '8px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: portalView === 'super_admin' ? 'linear-gradient(135deg, #8b5cf6, #6d28d9)' : 'linear-gradient(135deg, var(--accent-primary), #1d4ed8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: '1.2rem',
            boxShadow: portalView === 'super_admin' ? '0 4px 12px rgba(139, 92, 246, 0.4)' : '0 4px 12px rgba(59, 130, 246, 0.4)'
          }}>
            Ω
          </div>
          <div>
            <h2 style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>ZenelaitCRM</h2>
            <span style={{ fontSize: '0.72rem', color: portalView === 'super_admin' ? '#a78bfa' : 'var(--accent-primary)', fontWeight: 600, letterSpacing: '0.05em' }}>
              {portalView === 'super_admin' ? 'SAAS CONSOLE' : 'WORKSPACE'}
            </span>
          </div>
        </div>



        {/* Navigation Menu */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, overflowY: 'auto' }}>
          {visibleMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            const itemColor = portalView === 'super_admin' ? '#8b5cf6' : 'var(--accent-primary)';
            return (
              <button
                key={item.moduleKey || item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '12px 14px',
                  background: isActive ? `rgba(${portalView === 'super_admin' ? '139, 92, 246' : '59, 130, 246'}, 0.12)` : 'transparent',
                  color: isActive ? (portalView === 'super_admin' ? '#c084fc' : 'var(--accent-primary)') : 'var(--text-secondary)',
                  border: isActive ? `1px solid rgba(${portalView === 'super_admin' ? '139, 92, 246' : '59, 130, 246'}, 0.2)` : '1px solid transparent',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.92rem',
                  textAlign: 'left',
                  transition: 'var(--transition-smooth)'
                }}
              >
                <Icon size={18} style={{ color: isActive ? (portalView === 'super_admin' ? '#c084fc' : 'var(--accent-primary)') : 'var(--text-muted)' }} />
                <span>{item.label}</span>
                {isActive && <ChevronRight size={14} style={{ marginLeft: 'auto' }} />}
              </button>
            );
          })}
        </nav>

        {/* Active Company / SaaS Plan Indicator */}
        <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {portalView === 'super_admin' ? (
            <>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>System Administrator</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>System Operations</span>
            </>
          ) : (
            <>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Tenant Organization</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {company?.name || 'Acme Solutions'}
              </span>
              <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                <span className="badge badge-qualified" style={{ fontSize: '0.65rem', padding: '2px 8px' }}>
                  {company?.subscription_plan || 'ENTERPRISE'}
                </span>
              </div>
            </>
          )}
        </div>
      </aside>

      {/* Main Container */}
      <div className="main-content-container" style={{
        marginLeft: 'calc(var(--sidebar-width) + 32px)',
        flex: 1,
        minWidth: 0,
        padding: '16px 24px 40px 24px'
      }}>
        {/* Top Header */}
        <header className="glass-panel" style={{
          height: 'var(--header-height)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          borderRadius: '16px',
          marginBottom: '24px',
          position: 'sticky',
          top: '16px',
          zIndex: 40
        }}>
          {/* Header Left (Tab Title) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="mobile-toggle-btn"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px',
              }}
            >
              <Menu size={24} />
            </button>
            <h1 style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>
              {(() => {
                const activeItem = visibleMenuItems.find(item => item.id === currentTab);
                if (portalView === 'super_admin') {
                  return `SaaS: ${activeItem ? activeItem.label : (currentTab || 'dashboard')}`;
                }
                return activeItem ? activeItem.label : ((currentTab || 'dashboard').replace('-', ' '));
              })()}
            </h1>
          </div>

          {/* Header Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Authenticated User Role Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
              <Shield size={14} style={{ color: activeRole === 'SUPER_ADMIN' ? '#c084fc' : 'var(--accent-primary)' }} />
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {getRoleDisplayName(activeRole)}
              </span>
            </div>

            {/* Dark/Light Mode toggle */}
            <button
              onClick={toggleTheme}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-color)',
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-primary)',
                transition: 'var(--transition-smooth)'
              }}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notification Trigger */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false); }}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                  position: 'relative'
                }}
              >
                <Bell size={18} />
                {((notifications && notifications.length > 0) || (announcements && announcements.length > 0)) && (
                  <span style={{
                    position: 'absolute',
                    top: '2px',
                    right: '2px',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: 'var(--accent-danger)'
                  }} />
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="glass-panel animate-fade-in" style={{
                  position: 'absolute',
                  right: 0,
                  top: '46px',
                  width: '340px',
                  padding: '16px',
                  borderRadius: '12px',
                  boxShadow: 'var(--shadow-lg)'
                }}>
                  <h3 style={{ fontSize: '0.95rem', marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Global alerts & Notifications</span>
                    <span style={{ color: 'var(--accent-primary)', fontSize: '0.75rem', cursor: 'pointer' }}>Mark all read</span>
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '280px', overflowY: 'auto' }}>
                    {/* Global System Announcements */}
                    {announcements && announcements.map(ann => (
                      <div key={ann.id} style={{ padding: '8px', borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '3px', borderLeft: ann.type === 'MAINTENANCE' ? '3px solid var(--accent-danger)' : '3px solid #8b5cf6', paddingLeft: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.65rem', fontWeight: 'bold', color: ann.type === 'MAINTENANCE' ? 'var(--accent-danger)' : '#a78bfa' }}>
                            {ann.type === 'MAINTENANCE' ? 'MAINTENANCE' : 'GLOBAL ALERT'}
                          </span>
                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                            {new Date(ann.created_at || Date.now()).toLocaleDateString()}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.82rem', fontWeight: 'bold', color: 'var(--text-primary)', margin: 0 }}>{ann.title}</p>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: 0 }}>{ann.content}</p>
                      </div>
                    ))}
                    
                    {/* Local context notifications */}
                    {notifications && notifications.map(n => (
                      <div key={n.id} style={{ padding: '8px', borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', margin: 0 }}>{n.message}</p>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown Trigger */}
            <div style={{ position: 'relative' }}>
              <div
                onClick={() => { setShowProfile(!showProfile); setShowNotifications(false); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer'
                }}
              >
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: portalView === 'super_admin' ? '#8b5cf6' : 'var(--accent-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontWeight: 600
                }}>
                  <User size={16} />
                </div>
              </div>

              {showProfile && (
                <div className="glass-panel animate-fade-in" style={{
                  position: 'absolute',
                  right: 0,
                  top: '46px',
                  width: '200px',
                  padding: '12px',
                  borderRadius: '12px',
                  boxShadow: 'var(--shadow-lg)'
                }}>
                  <div style={{ borderBottom: '1px solid var(--border-color)', pb: '8px', marginBottom: '8px' }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      {user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email || 'User' : 'Alice Admin'}
                    </p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                      {user ? user.email : 'admin@acme.com'}
                    </p>
                  </div>
                  <button
                    onClick={logout}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      width: '100%',
                      padding: '8px 10px',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--accent-danger)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      textAlign: 'left'
                    }}
                  >
                    <LogOut size={14} />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="animate-fade-in">
          {children}
        </main>
      </div>
      {/* Global AI Copilot Floating Interface */}
      {planFeatures.ai_features !== "No AI Features / Chatbots" && <AICopilot />}
    </div>
  );
};

export default DashboardLayout;
