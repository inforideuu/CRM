import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import { Shield, Key, Users, RefreshCw, CreditCard, Award, FileText, Settings as SettingsIcon, BookOpen, Bed } from 'lucide-react';

const Settings = () => {
  const { company, activeRole, industryProfile, setIndustryProfile, refreshProfile, addNotification } = useApp();
  const isSchools = industryProfile === 'schools';
  const isHospitals = company?.industry === 'Hospitals' || industryProfile === 'healthcare';

  const [employees, setEmployees] = useState([]);

  const getRoleLabel = (role) => {
    const industry = company?.industry || 'Software Companies';
    const lowerRole = role?.toUpperCase();

    if (industry === 'Training Institutes') {
      switch (lowerRole) {
        case 'SUPER_ADMIN': return 'Super Admin';
        case 'COMPANY_ADMIN': return 'Institute Director';
        case 'MANAGER': return 'Training Manager';
        case 'SALES_EXECUTIVE': return 'Training Counselor';
        case 'SUPPORT_EXECUTIVE': return 'Student Co-ordinator';
        case 'DOCTOR': return 'Trainer';
        default: return role;
      }
    }
    if (industry === 'Schools & Colleges' || isSchools) {
      switch (lowerRole) {
        case 'SUPER_ADMIN': return 'Super Admin';
        case 'COMPANY_ADMIN': return 'Principal / Registrar';
        case 'MANAGER': return 'Admissions Head';
        case 'SALES_EXECUTIVE': return 'Admissions Counselor';
        case 'SUPPORT_EXECUTIVE': return 'Registrar Staff';
        default: return role;
      }
    }
    if (industry === 'Hospitals' || industryProfile === 'healthcare') {
      switch (lowerRole) {
        case 'SUPER_ADMIN': return 'Super Admin';
        case 'COMPANY_ADMIN': return 'Hospital Admin';
        case 'MANAGER': return 'Chief Medical Officer';
        case 'SALES_EXECUTIVE': return 'Front Desk Officer';
        case 'SUPPORT_EXECUTIVE': return 'Medical Coordinator';
        case 'DOCTOR': return 'Doctor / Specialist';
        default: return role;
      }
    }
    if (industry === 'Real Estate' || industryProfile === 'real_estate') {
      switch (lowerRole) {
        case 'SUPER_ADMIN': return 'Super Admin';
        case 'COMPANY_ADMIN': return 'Company Admin';
        case 'MANAGER': return 'Sales Manager';
        case 'SALES_EXECUTIVE': return 'Property Consultant';
        case 'SUPPORT_EXECUTIVE': return 'Customer Relationship Executive';
        case 'DOCTOR': return 'Accounts Executive';
        default: return role;
      }
    }
    if (industry === 'Travel Agencies' || industryProfile === 'travel') {
      switch (lowerRole) {
        case 'SUPER_ADMIN': return 'Super Admin';
        case 'COMPANY_ADMIN': return 'Agency Director';
        case 'MANAGER': return 'Tour Manager';
        case 'SALES_EXECUTIVE': return 'Travel Agent';
        case 'SUPPORT_EXECUTIVE': return 'Booking Support';
        default: return role;
      }
    }
    // Default (Software Companies)
    switch (lowerRole) {
      case 'SUPER_ADMIN': return 'Company Owner / Super Admin';
      case 'COMPANY_ADMIN': return 'Company Admin';
      case 'MANAGER': return 'Sales Manager';
      case 'SALES_EXECUTIVE': return 'Sales Executive';
      case 'SUPPORT_EXECUTIVE': return 'Customer Success Executive';
      case 'DOCTOR': return 'Finance Executive';
      default: return role ? role.replace('_', ' ') : '';
    }
  };
  const [customersCount, setCustomersCount] = useState(0);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [updatingSettings, setUpdatingSettings] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [requestedSeats, setRequestedSeats] = useState(5);
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);

  // Employee form state
  const [empFirstName, setEmpFirstName] = useState('');
  const [empLastName, setEmpLastName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empRole, setEmpRole] = useState('SALES_EXECUTIVE');


  // School Academic configuration
  const [academicYear, setAcademicYear] = useState('2026-2027');
  const [admissionThreshold, setAdmissionThreshold] = useState('150');
  const [departments, setDepartments] = useState('Information Technology, Business Management, Bio-Sciences');
  const [selectedLogCategory, setSelectedLogCategory] = useState('ALL'); // ALL, ADMISSIONS, FEES, ATTENDANCE, COMMS

  // Hospital configuration
  const [totalBeds, setTotalBeds] = useState('50');

  useEffect(() => {
    // Load academic settings
    const savedYear = localStorage.getItem('crm_academic_year');
    const savedThreshold = localStorage.getItem('crm_admission_threshold');
    const savedDepts = localStorage.getItem('crm_academic_departments');
    const savedBeds = localStorage.getItem('crm_total_beds');
    if (savedYear) setAcademicYear(savedYear);
    if (savedThreshold) setAdmissionThreshold(savedThreshold);
    if (savedDepts) setDepartments(savedDepts);
    if (savedBeds) setTotalBeds(savedBeds);
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setLoadingLogs(true);
      setLoadingEmployees(true);
      setLoadingCustomers(true);
      try {
        const [logs, emps, custs] = await Promise.all([
          apiService.getAuditLogs(),
          apiService.getEmployees(),
          apiService.getCustomers()
        ]);
        setAuditLogs(logs);
        setEmployees(emps);
        setCustomersCount(custs ? custs.length : 0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingLogs(false);
        setLoadingEmployees(false);
        setLoadingCustomers(false);
      }
    };
    loadData();
  }, []);

  const handleIndustryChange = async (e) => {
    const selectedValue = e.target.value;
    let backendName = 'Software Companies';
    let profileKey = 'software';

    switch (selectedValue) {
      case 'software':
        backendName = 'Software Companies';
        profileKey = 'software';
        break;
      case 'schools':
        backendName = 'Schools & Colleges';
        profileKey = 'schools';
        break;
      case 'training':
        backendName = 'Training Institutes';
        profileKey = 'schools';
        break;
      case 'healthcare':
        backendName = 'Hospitals';
        profileKey = 'healthcare';
        break;
      case 'real_estate':
        backendName = 'Real Estate';
        profileKey = 'real_estate';
        break;
      case 'travel':
        backendName = 'Travel Agencies';
        profileKey = 'software';
        break;
      default:
        backendName = 'Software Companies';
        profileKey = 'software';
    }

    setUpdatingSettings(true);
    try {
      await apiService.updateCompanySettings({ industry: backendName });
      setIndustryProfile(profileKey);
      if (refreshProfile) {
        await refreshProfile();
      }
    } catch (err) {
      console.error("Failed to persist industry settings", err);
    } finally {
      setUpdatingSettings(false);
    }
  };

  const handleSaveAcademicSettings = (e) => {
    e.preventDefault();
    localStorage.setItem('crm_academic_year', academicYear);
    localStorage.setItem('crm_admission_threshold', admissionThreshold);
    localStorage.setItem('crm_academic_departments', departments);
    addNotification("Academic settings profile saved successfully!", "success");
  };

  const handleSaveHospitalSettings = (e) => {
    e.preventDefault();
    localStorage.setItem('crm_total_beds', totalBeds);
    addNotification("Hospital ward and bed capacity saved successfully!", "success");
  };

  const handleUpgradePlan = async (e) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setUpdatingSettings(true);
    try {
      const res = await apiService.updateCompanySettings({
        subscription_plan: selectedPlan,
        requested_seats: parseInt(requestedSeats, 10)
      });
      if (res && res.pending_plan_request) {
        addNotification(`Subscription plan & seats change request sent to Super Admin for approval.`, 'info');
      } else {
        addNotification(`Successfully updated subscription plan to ${selectedPlan} and seats to ${requestedSeats}`, 'success');
      }
      setShowUpgradeModal(false);
      if (refreshProfile) {
        await refreshProfile();
      }
    } catch (err) {
      console.error("Failed to upgrade subscription plan", err);
      addNotification("Failed to update subscription plan.", "danger");
    } finally {
      setUpdatingSettings(false);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    if (!empFirstName || !empEmail || !empPassword) return;

    // Check plan limits
    const planDetails = getPlanDetails();
    const limit = parseInt(planDetails.seatsLimit, 10);
    if (!isNaN(limit) && employees.length >= limit) {
      const errorMsg = `Plan limit reached: Your subscription plan restricts you to a maximum of ${limit} seats.`;
      alert(errorMsg);
      addNotification(errorMsg, 'warning');
      return;
    }

    setUpdatingSettings(true);
    try {
      const newEmp = await apiService.createEmployee({
        first_name: empFirstName,
        last_name: empLastName,
        email: empEmail,
        password: empPassword,
        role: empRole
      });
      setEmployees([...employees, newEmp]);
      addNotification(`Successfully created employee account for ${empFirstName}`, 'success');
      setShowAddEmployeeModal(false);
      setEmpFirstName('');
      setEmpLastName('');
      setEmpEmail('');
      setEmpPassword('');
      setEmpRole('SALES_EXECUTIVE');
    } catch (err) {
      console.error("Failed to create employee", err);
      addNotification("Failed to create employee account.", "danger");
    } finally {
      setUpdatingSettings(false);
    }
  };

  const handleDeleteEmployee = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete employee ${name}?`)) {
      setUpdatingSettings(true);
      try {
        await apiService.deleteEmployee(id);
        setEmployees(employees.filter(emp => emp.id !== id));
        addNotification(`Deleted employee ${name}`, 'info');
      } catch (err) {
        console.error("Failed to delete employee", err);
        addNotification("Failed to delete employee account.", "danger");
      } finally {
        setUpdatingSettings(false);
      }
    }
  };



  const getSelectValue = () => {
    const ind = company?.industry || 'Software Companies';
    if (ind === 'Software Companies') return 'software';
    if (ind === 'Schools & Colleges') return 'schools';
    if (ind === 'Training Institutes') return 'training';
    if (ind === 'Hospitals') return 'healthcare';
    if (ind === 'Real Estate') return 'real_estate';
    if (ind === 'Travel Agencies') return 'travel';
    return 'software';
  };

  // Log filter logic for school audits
  const getFilteredLogs = () => {
    if (selectedLogCategory === 'ALL') return auditLogs;
    return auditLogs.filter(log => {
      const act = log.action.toUpperCase();
      const det = log.details.toUpperCase();
      if (selectedLogCategory === 'ADMISSIONS') {
        return act.includes('LEAD') || act.includes('ENQUIRY') || act.includes('ADMISSION') || det.includes('STUDENT');
      }
      if (selectedLogCategory === 'FEES') {
        return act.includes('FEE') || act.includes('PAYMENT') || det.includes('FEE');
      }
      if (selectedLogCategory === 'ATTENDANCE') {
        return act.includes('ATTENDANCE');
      }
      if (selectedLogCategory === 'COMMS') {
        return act.includes('COMMUNICATION') || act.includes('NOTICE') || act.includes('MESSAGE') || act.includes('CERTIFICATE');
      }
      return true;
    });
  };

  const getPlanDetails = () => {
    let plan = company?.subscription_plan || 'TRIAL';
    plan = plan.toUpperCase();
    if (plan.includes('BASIC') || plan === 'P2') plan = 'BASIC';
    else if (plan.includes('PREMIUM') || plan.includes('PROFESSIONAL') || plan === 'P3') plan = 'PREMIUM';
    else if (plan.includes('TRIAL') || plan === 'P1') plan = 'TRIAL';
    else if (plan.includes('ENTERPRISE') || plan === 'P4') plan = 'ENTERPRISE';

    switch (plan) {
      case 'TRIAL':
        return {
          rate: 'Free',
          seatsLimit: String(company?.license_count || '3'),
          customersLimit: '100',
          durationDays: 5,
          features: ['Leads Cap: 100', 'Customer Accounts Cap: 100', 'Core CRM Modules']
        };
      case 'BASIC':
        return {
          rate: '₹7,900 / mo',
          seatsLimit: String(company?.license_count || '5'),
          customersLimit: '50',
          durationDays: 30,
          features: ['Leads Cap: 100', 'Customer Accounts Cap: 50', 'Core CRM Modules']
        };
      case 'PREMIUM':
      case 'PROFESSIONAL':
        return {
          rate: '₹19,900 / mo',
          seatsLimit: String(company?.license_count || '20'),
          customersLimit: '500',
          durationDays: 30,
          features: ['Leads Cap: 1,000', 'Customer Cap: 500', 'All Core Features', 'Transactional Modules', 'Industry Modules', 'Limited AI (2/3 features)']
        };
      case 'ENTERPRISE':
        return {
          rate: '₹39,900 / mo',
          seatsLimit: company?.license_count ? String(company.license_count) : 'Unlimited',
          customersLimit: 'Unlimited',
          durationDays: 30,
          features: ['Unlimited Leads & Customers', 'All Core Features', 'Transactional Modules', 'Industry Modules', 'Workflow Rules Engine', 'Complete AI (All features)']
        };
      default:
        return {
          rate: 'Free',
          seatsLimit: '3',
          customersLimit: '100',
          durationDays: 30,
          features: ['Leads Cap: 100', 'Customer Accounts Cap: 100', 'Core CRM Modules']
        };
    }
  };

  const planDetails = getPlanDetails();

  const remainingDays = (() => {
    if (!company?.created_at) return 30;
    const createdDate = new Date(company.created_at);
    const duration = planDetails.durationDays;
    const expiryDate = new Date(createdDate.getTime() + duration * 24 * 60 * 60 * 1000);
    const diffTime = expiryDate.getTime() - Date.now();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  })();

  const filteredLogsList = getFilteredLogs();

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '20px', alignItems: 'start' }}>

      {/* Left Column Settings Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Tenant Profile Settings */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={18} style={{ color: 'var(--accent-primary)' }} />
            <span>Workspace Security & Tenant Profile</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Workspace Name</label>
                <input type="text" disabled value={company?.name || ''} className="form-input" style={{ opacity: 0.7 }} />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Verified Domain</label>
                <input type="text" disabled value={company?.domain || ''} className="form-input" style={{ opacity: 0.7 }} />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Current Domain Subscription Tier</label>
              <input type="text" disabled value={`${company?.subscription_plan || 'TRIAL'} PLAN`} className="form-input" style={{ opacity: 0.7, fontWeight: 'bold' }} />
            </div>

            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Active Industry Vertical</label>
              <select
                value={getSelectValue()}
                onChange={handleIndustryChange}
                disabled={updatingSettings || activeRole !== 'SUPER_ADMIN'}
                className="form-input"
              >
                <option value="software">Software Companies (Generic SaaS)</option>
                <option value="schools">Schools & Colleges</option>
                <option value="training">Training & Admissions Institutes</option>
                <option value="healthcare">Hospitals & Clinics</option>
                <option value="real_estate">Real Estate & Property Agencies</option>
                <option value="travel">Travel Agencies</option>
              </select>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                Changing vertical adapts leads, forms, metrics, audit filters and AI recommendations.
              </span>
            </div>
          </div>
        </div>



        {/* Hospital Configuration Settings (Hospital Industry Only) */}
        {isHospitals && (
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bed size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Inpatient Ward & Bed Capacity Configuration</span>
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Configure the total inpatient bed capacity for the hospital ward. This dynamically sets the available beds count.
            </p>
            <form onSubmit={handleSaveHospitalSettings} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Total Inpatient Beds *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={totalBeds}
                  onChange={(e) => setTotalBeds(e.target.value)}
                  disabled={activeRole !== 'COMPANY_ADMIN' && activeRole !== 'SUPER_ADMIN'}
                  className="form-input"
                />
              </div>
              {['COMPANY_ADMIN', 'SUPER_ADMIN'].includes(activeRole) && (
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ fontSize: '0.8rem', width: 'fit-content' }}
                >
                  Save Ward Configuration
                </button>
              )}
            </form>
          </div>
        )}



        {/* Staff Management Panel */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <Users size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Staff & Team Management</span>
            </h3>
            {['COMPANY_ADMIN', 'SUPER_ADMIN'].includes(activeRole) && (
              <button
                onClick={() => setShowAddEmployeeModal(true)}
                className="btn-primary"
                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
              >
                + Add Staff
              </button>
            )}
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table" style={{ width: '100%', fontSize: '0.8rem' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '10px' }}>Name</th>
                  <th style={{ textAlign: 'left', padding: '10px' }}>Email</th>
                  <th style={{ textAlign: 'left', padding: '10px' }}>Role</th>
                  {['COMPANY_ADMIN', 'SUPER_ADMIN'].includes(activeRole) && <th style={{ textAlign: 'right', padding: '10px' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {loadingEmployees ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '16px', color: 'var(--text-secondary)' }}>Syncing staff ledger...</td>
                  </tr>
                ) : employees.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '16px', color: 'var(--text-secondary)' }}>No staff members registered.</td>
                  </tr>
                ) : employees.map(emp => (
                  <tr key={emp.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '10px' }}>{emp.first_name} {emp.last_name}</td>
                    <td style={{ padding: '10px' }}>{emp.email}</td>
                    <td style={{ padding: '10px' }}>
                      <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
                        {getRoleLabel(emp.role)}
                      </span>
                    </td>
                    {['COMPANY_ADMIN', 'SUPER_ADMIN'].includes(activeRole) && (
                      <td style={{ padding: '10px', textAlign: 'right' }}>
                        <button
                          onClick={() => handleDeleteEmployee(emp.id, `${emp.first_name} ${emp.last_name}`)}
                          className="btn-secondary"
                          style={{ padding: '2px 8px', fontSize: '0.7rem', color: 'var(--accent-danger)' }}
                        >
                          Revoke
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Right Column: Billing & Audit log */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Billing Plan Info */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CreditCard size={18} style={{ color: 'var(--accent-primary)' }} />
            <span>SaaS Plan & Seats</span>
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
            {remainingDays <= 0 && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--accent-danger)', borderRadius: '8px', padding: '10px', color: 'var(--accent-danger)', fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '8px' }}>
                <span style={{ fontWeight: 'bold' }}>⚠️ Subscription Expired</span>
                <span>Your workspace license has expired. Please upgrade or renew your plan to restore full operations.</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Current Plan:</span>
              <span style={{ fontWeight: 'bold', color: 'var(--accent-success)' }}>{company?.subscription_plan || 'ENTERPRISE'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Rate Plan:</span>
              <span>{planDetails.rate}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Active Seats:</span>
              <span>
                {loadingEmployees ? '...' : `${employees.length} / ${planDetails.seatsLimit}`}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Active customers:</span>
              <span>
                {loadingCustomers ? '...' : `${customersCount} / ${planDetails.customersLimit}`}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Remaining Days:</span>
              <span style={{ fontWeight: 'bold', color: remainingDays <= 0 ? 'var(--accent-danger)' : 'var(--text-primary)' }}>
                {remainingDays <= 0 ? 'Expired' : `${remainingDays} days`}
              </span>
            </div>
            <div style={{ marginTop: '8px', borderTop: '1px solid var(--border-color)', paddingTop: '8px' }}>
              <span style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontSize: '0.8rem', fontWeight: 600 }}>Plan Features:</span>
              <ul style={{ paddingLeft: '16px', margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {planDetails.features.map((feat, idx) => (
                  <li key={idx}>{feat}</li>
                ))}
              </ul>
            </div>
            {['COMPANY_ADMIN', 'SUPER_ADMIN'].includes(activeRole) && (
              <button
                onClick={() => {
                  setSelectedPlan(company?.subscription_plan || 'TRIAL');
                  setRequestedSeats(company?.license_count || 5);
                  setShowUpgradeModal(true);
                }}
                className="btn-primary"
                style={{ width: '100%', marginTop: '12px', fontSize: '0.82rem' }}
              >
                Change Subscription Plan & Seats
              </button>
            )}
          </div>
        </div>

        {/* Security / Academic Audit Log */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={18} style={{ color: 'var(--accent-primary)' }} />
            <span>Audit Logging Ledger</span>
          </h3>

          {/* School Log Category Filter Tabs */}
          {isSchools && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px', borderBottom: '1px solid var(--border-color)', pb: '10px', paddingBottom: '10px' }}>
              {['ALL', 'ADMISSIONS', 'FEES', 'ATTENDANCE', 'COMMS'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedLogCategory(cat)}
                  style={{
                    padding: '4px 8px',
                    fontSize: '0.68rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    background: selectedLogCategory === cat ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)',
                    color: selectedLogCategory === cat ? '#fff' : 'var(--text-secondary)',
                    border: '1px solid transparent'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '420px', overflowY: 'auto' }}>
            {loadingLogs ? (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Syncing secure transactions audit stream...</span>
            ) : filteredLogsList.length === 0 ? (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>No audit events logged.</span>
            ) : filteredLogsList.map(log => (
              <div key={log.id} style={{ paddingBottom: '8px', borderBottom: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                  <span style={{ fontWeight: 'bold' }}>{log.action}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                    {new Date(log.created_at || Date.now()).toLocaleTimeString()}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>{log.details}</p>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Actor: {log.user_email || 'System'}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Plan Modal */}
      {showUpgradeModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Change Plan Request</h3>
            <form onSubmit={handleUpgradePlan} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Select Plan Tier</label>
                <select value={selectedPlan} onChange={(e) => setSelectedPlan(e.target.value)} className="form-input">
                  <option value="TRIAL">Trial Plan (Free)</option>
                  <option value="BASIC">Basic Plan (₹7,900 / mo)</option>
                  <option value="PROFESSIONAL">Professional Plan (₹19,900 / mo)</option>
                  <option value="ENTERPRISE">Enterprise Plan (₹39,900 / mo)</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '14px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowUpgradeModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Send Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff Modal */}
      {showAddEmployeeModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Add New Staff Member</h3>
            <form onSubmit={handleAddEmployee} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>First Name</label>
                <input type="text" required value={empFirstName} onChange={(e) => setEmpFirstName(e.target.value)} className="form-input" />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Last Name</label>
                <input type="text" required value={empLastName} onChange={(e) => setEmpLastName(e.target.value)} className="form-input" />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email Address</label>
                <input type="email" required value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} className="form-input" />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Password</label>
                <input type="password" required value={empPassword} onChange={(e) => setEmpPassword(e.target.value)} className="form-input" />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>System Access Role</label>
                <select value={empRole} onChange={(e) => setEmpRole(e.target.value)} className="form-input">
                  <option value="MANAGER">{getRoleLabel('MANAGER')}</option>
                  <option value="SALES_EXECUTIVE">{getRoleLabel('SALES_EXECUTIVE')}</option>
                  <option value="SUPPORT_EXECUTIVE">{getRoleLabel('SUPPORT_EXECUTIVE')}</option>
                  {(company?.industry === 'Hospitals' || company?.industry === 'Software Companies' || company?.industry === 'Real Estate' || company?.industry === 'Training Institutes') && (
                    <option value="DOCTOR">{getRoleLabel('DOCTOR')}</option>
                  )}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '14px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowAddEmployeeModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Settings;
