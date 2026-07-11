import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { RefreshCw, Layout, Layers, Users, GraduationCap, Compass, Sparkles, Award, X } from 'lucide-react';

const Pipeline = () => {
  const { addNotification, industryProfile, t, activeRole, company } = useApp();
  
  let activePlan = company?.subscription_plan || 'BASIC';
  activePlan = activePlan.toUpperCase();
  if (activePlan.includes('BASIC') || activePlan === 'P2') activePlan = 'BASIC';
  else if (activePlan.includes('PREMIUM') || activePlan.includes('PROFESSIONAL') || activePlan === 'P3') activePlan = 'PREMIUM';
  else if (activePlan.includes('TRIAL') || activePlan === 'P1') activePlan = 'TRIAL';
  else if (activePlan.includes('ENTERPRISE') || activePlan === 'P4') activePlan = 'ENTERPRISE';

  const planFeatures = company?.subscription_plan_details?.features || {
    core_crm: true,
    transactional: activePlan === 'ENTERPRISE' || activePlan === 'PREMIUM',
    industry: activePlan === 'ENTERPRISE' || activePlan === 'PREMIUM',
    automation: activePlan === 'ENTERPRISE',
    ai_features: activePlan === 'ENTERPRISE' ? 'AI Chatbot + All AI Features' : activePlan === 'PREMIUM' ? 'AI Chatbot Only' : 'No AI Features / Chatbots'
  };

  const isSchools = industryProfile === 'schools' || company?.industry === 'Schools & Colleges' || company?.industry === 'Training Institutes';
  const isRealEstate = company?.industry === 'Real Estate';
  const isReadOnly = (activeRole !== 'SUPER_ADMIN' && activeRole !== 'COMPANY_ADMIN') && (
    !planFeatures.automation || (isRealEstate
      ? (activeRole !== 'MANAGER' && activeRole !== 'SALES_EXECUTIVE' && activeRole !== 'COMPANY_ADMIN' && activeRole !== 'SUPER_ADMIN')
      : (isSchools && (activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'SALES_EXECUTIVE'))));

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [counselors, setCounselors] = useState([]);

  // Workflow Modal States
  const [selectedLeadForWorkflow, setSelectedLeadForWorkflow] = useState(null);
  const [workflowLoading, setWorkflowLoading] = useState(false);

  // SaaS Customer Lifecycle & Responsibility Workflow Stages
  const saasStages = [
    { key: 'NEW', label: 'Lead Intake', color: 'rgba(16, 185, 129, 0.15)', textColor: '#10b981', role: 'SALES_EXECUTIVE', roleLabel: 'Sales Executive' },
    { key: 'LEAD_ASSIGNED', label: 'Lead Allocation', color: 'rgba(14, 165, 233, 0.15)', textColor: '#0ea5e9', role: 'MANAGER', roleLabel: 'Sales Manager' },
    { key: 'CONTACTED', label: 'Lead Qualification', color: 'rgba(16, 185, 129, 0.15)', textColor: '#10b981', role: 'SALES_EXECUTIVE', roleLabel: 'Sales Executive' },
    { key: 'DEMO_MEETING', label: 'Product Demo', color: 'rgba(16, 185, 129, 0.15)', textColor: '#10b981', role: 'SALES_EXECUTIVE', roleLabel: 'Sales Executive' },
    { key: 'QUOTATION_GENERATED', label: 'Price Quoting', color: 'rgba(139, 92, 246, 0.15)', textColor: '#a78bfa', role: 'DOCTOR', roleLabel: 'Finance Executive' },
    { key: 'DISCOUNT_APPROVAL', label: 'Discount Audit', color: 'rgba(14, 165, 233, 0.15)', textColor: '#0ea5e9', role: 'MANAGER', roleLabel: 'Sales Manager' },
    { key: 'INVOICE_PAYMENT', label: 'Invoicing & Payments', color: 'rgba(139, 92, 246, 0.15)', textColor: '#a78bfa', role: 'DOCTOR', roleLabel: 'Finance Executive' },
    { key: 'CUSTOMER_ONBOARDING', label: 'Onboarding & Training', color: 'rgba(249, 115, 22, 0.15)', textColor: '#f97316', role: 'SUPPORT_EXECUTIVE', roleLabel: 'Customer Success Executive' },
    { key: 'SUPPORT_RENEWAL', label: 'SLA Support & Renewals', color: 'rgba(249, 115, 22, 0.15)', textColor: '#f97316', role: 'SUPPORT_EXECUTIVE', roleLabel: 'Customer Success Executive' }
  ];

  // School/College Admission Pipeline Stages
  const schoolStages = [
    { key: 'NEW', label: 'New Enquiry', color: 'rgba(59, 130, 246, 0.15)', textColor: '#60a5fa' },
    { key: 'CONTACTED', label: 'Contacted', color: 'rgba(245, 158, 11, 0.15)', textColor: '#fbbf24' },
    { key: 'APPLICATION_SUBMITTED', label: 'App Submitted', color: 'rgba(16, 185, 129, 0.15)', textColor: '#34d399' },
    { key: 'DOCUMENTS_SUBMITTED', label: 'Docs Submitted', color: 'rgba(139, 92, 246, 0.15)', textColor: '#a78bfa' },
    { key: 'DOCUMENTS_VERIFIED', label: 'Docs Verified', color: 'rgba(236, 72, 153, 0.15)', textColor: '#f472b6' },
    { key: 'FEE_PENDING', label: 'Fee Pending', color: 'rgba(245, 158, 11, 0.2)', textColor: '#f59e0b' },
    { key: 'CONFIRMED', label: 'Confirmed', color: 'rgba(16, 185, 129, 0.25)', textColor: '#10b981' },
    { key: 'ENROLLED', label: 'Enrolled Complete', color: 'rgba(139, 92, 246, 0.25)', textColor: '#8b5cf6' }
  ];
  const realEstateStages = [
    { key: 'PROPERTY_ENQUIRY', label: 'Property Enquiry', color: 'rgba(16, 185, 129, 0.15)', textColor: '#10b981', role: 'SALES_EXECUTIVE', roleLabel: 'Property Consultant' },
    { key: 'RE_ALLOCATED', label: 'Lead Assignment', color: 'rgba(14, 165, 233, 0.15)', textColor: '#0ea5e9', role: 'MANAGER', roleLabel: 'Sales Manager' },
    { key: 'REQUIREMENT_DISCUSSION', label: 'Requirement Discussion', color: 'rgba(16, 185, 129, 0.15)', textColor: '#10b981', role: 'SALES_EXECUTIVE', roleLabel: 'Property Consultant' },
    { key: 'PROPERTY_RECOMMENDED', label: 'Property Recommendation', color: 'rgba(16, 185, 129, 0.15)', textColor: '#10b981', role: 'SALES_EXECUTIVE', roleLabel: 'Property Consultant' },
    { key: 'SITE_VISIT_SCHEDULED', label: 'Schedule Site Visit', color: 'rgba(16, 185, 129, 0.15)', textColor: '#10b981', role: 'SALES_EXECUTIVE', roleLabel: 'Property Consultant' },
    { key: 'SITE_VISIT_COMPLETED', label: 'Site Visit & Feedback', color: 'rgba(16, 185, 129, 0.15)', textColor: '#10b981', role: 'SALES_EXECUTIVE', roleLabel: 'Property Consultant' },
    { key: 'BOOKING_REQUESTED', label: 'Negotiation & Booking Request', color: 'rgba(16, 185, 129, 0.15)', textColor: '#10b981', role: 'SALES_EXECUTIVE', roleLabel: 'Property Consultant' },
    { key: 'BOOKING_APPROVED', label: 'Booking Approval', color: 'rgba(14, 165, 233, 0.15)', textColor: '#0ea5e9', role: 'MANAGER', roleLabel: 'Sales Manager' },
    { key: 'BOOKING_CONFIRMED', label: 'Booking Payment', color: 'rgba(139, 92, 246, 0.15)', textColor: '#a78bfa', role: 'DOCTOR', roleLabel: 'Accounts Executive' },
    { key: 'CUSTOMER_HANDOVER', label: 'Customer Onboarding & Handover', color: 'rgba(249, 115, 22, 0.15)', textColor: '#f97316', role: 'SUPPORT_EXECUTIVE', roleLabel: 'Customer Relationship Executive' }
  ];

  const stages = isSchools ? schoolStages : isRealEstate ? realEstateStages : saasStages;

  const fetchPipelineLeads = async () => {
    setLoading(true);
    try {
      const res = await apiService.getLeads();
      setLeads(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPipelineLeads();
    
    const loadCounselors = async () => {
      try {
        const empRes = await apiService.getEmployees();
        setCounselors(empRes);
      } catch (err) {
        console.error(err);
      }
    };
    if (!isSchools) loadCounselors();
  }, [isSchools]);

  // HTML5 Drag and Drop events
  const handleDragStart = (e, leadId) => {
    if (isReadOnly) return;
    e.dataTransfer.setData('text/plain', leadId);
    e.currentTarget.style.opacity = '0.5';
  };
 
  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = '1';
  };
 
  const handleDragOver = (e) => {
    e.preventDefault();
  };
 
  const handleDrop = async (e, stageKey) => {
    e.preventDefault();
    if (isReadOnly) return;
    const leadId = e.dataTransfer.getData('text/plain');
    if (!leadId) return;
 
    const leadToMove = leads.find(l => l.id.toString() === leadId.toString());
    if (!leadToMove || leadToMove.status === stageKey) return;

    // Role validation for SaaS stages
    if (!isSchools) {
      const targetStage = stages.find(s => s.key === stageKey);
      if (activeRole !== 'SUPER_ADMIN' && activeRole !== 'COMPANY_ADMIN' && targetStage && targetStage.role !== activeRole) {
        addNotification(`Permission Denied: Only ${targetStage.roleLabel} can move deals to ${targetStage.label}`, 'warning');
        return;
      }
    }

    // Optimistic Update
    const prevLeads = [...leads];
    setLeads(leads.map(l => l.id.toString() === leadId.toString() ? { ...l, status: stageKey } : l));

    try {
      await apiService.updateLead(leadToMove.id, { ...leadToMove, status: stageKey });
      addNotification(`Moved ${leadToMove.name} to ${stageKey.replace('_', ' ')}`, 'success');
      
      // If ENROLLED/INVOICE_PAYMENT, trigger success alerts
      if (isSchools && stageKey === 'ENROLLED') {
        addNotification(`Student ${leadToMove.name} enrollment process complete!`, 'success');
      } else if (!isSchools && stageKey === 'INVOICE_PAYMENT') {
        addNotification(`Promoted ${leadToMove.name} to Active Customer status!`, 'success');
      }
    } catch (err) {
      console.error(err);
      // Rollback
      setLeads(prevLeads);
    }
  };

  // Workflow Modal Actions
  const handleWorkflowAction = async (nextStatus, extraData = {}) => {
    if (!selectedLeadForWorkflow) return;
    setWorkflowLoading(true);
    try {
      let updatedData = { ...extraData, status: nextStatus };

      // Step 7: Payment -> Create Customer Record
      if (!isSchools && nextStatus === 'CUSTOMER_ONBOARDING') {
        const custs = await apiService.getCustomers();
        const exists = custs.find(c => 
          (c.lead && c.lead === selectedLeadForWorkflow.id) ||
          (c.email && c.email.toLowerCase() === selectedLeadForWorkflow.email?.toLowerCase())
        );
        let customerId = null;
        if (!exists) {
          const newCust = await apiService.createCustomer({
            lead: selectedLeadForWorkflow.id,
            name: selectedLeadForWorkflow.name,
            email: selectedLeadForWorkflow.email,
            phone: selectedLeadForWorkflow.phone || '9999999999',
            company_details: {
              address: selectedLeadForWorkflow.city || 'San Francisco, CA',
              industry: 'Technology',
              website: 'https://acme.com',
              license_count: '10',
              subscription_tier: 'Standard',
              active_status: 'ACTIVE',
              primary_contact: selectedLeadForWorkflow.name
            },
            notes: selectedLeadForWorkflow.remarks || 'Lead converted via SaaS Deal Workflow'
          });
          customerId = newCust.id;
          addNotification(`Successfully created Customer Profile for ${selectedLeadForWorkflow.name}!`, 'success');
        } else {
          customerId = exists.id;
        }

        // Create PAID Invoice if it doesn't already exist
        const allInvoices = await apiService.getInvoices();
        const existingInvoice = allInvoices.find(i => i.lead === selectedLeadForWorkflow.id || i.customer === customerId);
        if (!existingInvoice) {
          await apiService.createInvoice({
            lead: selectedLeadForWorkflow.id,
            customer: customerId,
            customer_name: selectedLeadForWorkflow.name,
            invoice_number: "INV-" + Math.floor(100000 + Math.random() * 900000),
            items: [{ name: "Standard SaaS Subscription License (10 Seats)", qty: 1, price: 20000 }],
            subtotal: 20000,
            tax: 0,
            total: 20000,
            status: 'PAID',
            due_date: new Date().toISOString()
          });
        }
      }

      const res = await apiService.updateLead(selectedLeadForWorkflow.id, updatedData);

      // Update local states
      setLeads(prev => prev.map(l => l.id === selectedLeadForWorkflow.id ? { ...l, ...res } : l));
      setSelectedLeadForWorkflow(prev => ({ ...prev, ...res }));
      addNotification(`Workflow Stage updated to: ${nextStatus.replace('_', ' ')}`, 'success');
    } catch (err) {
      console.error(err);
      addNotification("Workflow update failed", "danger");
    } finally {
      setWorkflowLoading(false);
    }
  };

  const getStepIndex = (status) => {
    if (status === 'NEW' || status === 'NEW_LEAD') return 0;
    const idx = stages.findIndex(s => s.key === status);
    return idx === -1 ? 0 : idx;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', gap: '12px' }}>
        <RefreshCw className="animate-spin" style={{ color: 'var(--accent-primary)' }} />
        <span>{isSchools ? 'Loading admissions board...' : 'Loading deal workflow board...'}</span>
      </div>
    );
  }

  // Count batch / enrollment details
  const totalEnrols = leads.filter(l => l.status === 'ENROLLED' || l.status === 'CONFIRMED' || l.status === 'WON').length;
  const activeBatchesCount = Array.from(new Set(leads.map(l => l.course_interested || l.course).filter(Boolean))).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Board Summary Widgets (Only for School template) */}
      {isSchools && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(139,92,246,0.1)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Layers size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Batches</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>
                {activeBatchesCount} Active {activeBatchesCount === 1 ? 'Batch' : 'Batches'}
              </h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GraduationCap size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Confirmed Enrollments</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{totalEnrols} Students</h3>
            </div>
          </div>
        </div>
      )}

      {/* Board Description */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            {isSchools 
              ? "Drag and drop student enquiry cards through admission pipeline stages." 
              : `Drag and drop card widgets to advance ${t('Leads').toLowerCase()} through stages.`}
          </p>
        </div>
        <button className="btn-secondary" onClick={fetchPipelineLeads} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <RefreshCw size={14} />
          <span>Sync Board</span>
        </button>
      </div>

      {/* Board Columns container */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${stages.length}, minmax(220px, 1fr))`,
        gap: '12px',
        overflowX: 'auto',
        paddingBottom: '20px',
        alignItems: 'start'
      }}>
        {stages.map((stage) => {
          const stageLeads = leads.filter(l => {
            const status = l.status ? l.status.toUpperCase() : '';
            const key = stage.key.toUpperCase();
            if (isSchools) {
              if (key === 'NEW') {
                return status === 'NEW' || status === 'NEW_LEAD';
              }
              if (key === 'CONTACTED') {
                return status === 'CONTACTED' || status === 'ASSIGNED' || status === 'FOLLOW_UP_PENDING';
              }
              if (key === 'FEE_PENDING') {
                return status === 'FEE_PENDING' || status === 'FEE_PAID';
              }
              if (key === 'CONFIRMED') {
                return status === 'CONFIRMED' || status === 'ADMISSION_APPROVED' || status === 'STUDENT_CREATED';
              }
              if (key === 'ENROLLED') {
                return status === 'ENROLLED' || status === 'BATCH_ASSIGNED' || status === 'WON';
              }
              return status === key;
            } else {
              if (key === 'NEW') {
                return status === 'NEW' || status === 'NEW_LEAD';
              }
              return status === key;
            }
          });

          return (
            <div
              key={stage.key}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage.key)}
              style={{
                background: 'rgba(255,255,255,0.01)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                padding: '12px',
                minHeight: '400px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              {/* Stage Title Header */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                padding: '10px',
                borderRadius: '8px',
                background: stage.color,
                marginBottom: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: stage.textColor }}>
                    {stage.label}
                  </span>
                  <span style={{ fontSize: '0.75rem', padding: '2px 6px', background: 'rgba(0,0,0,0.1)', borderRadius: '4px', color: 'var(--text-primary)', fontWeight: 'bold' }}>
                    {stageLeads.length}
                  </span>
                </div>
                {!isSchools && stage.roleLabel && (
                  <span style={{ fontSize: '0.68rem', opacity: 0.8, color: 'var(--text-secondary)', fontWeight: 500 }}>
                    Responsibility: {stage.roleLabel}
                  </span>
                )}
              </div>

              {/* Stage Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                {stageLeads.map((lead) => (
                  <div
                    key={lead.id}
                    draggable={!isReadOnly}
                    onDragStart={(e) => handleDragStart(e, lead.id)}
                    onDragEnd={handleDragEnd}
                    className="glass-panel"
                    style={{
                      background: 'var(--bg-primary)',
                      padding: '12px',
                      borderRadius: '8px',
                      cursor: isReadOnly ? 'default' : 'grab',
                      boxShadow: 'var(--shadow-sm)',
                      borderLeft: `4px solid ${stage.textColor}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {lead.name}
                        </p>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {isSchools ? (lead.course_interested || 'General Stream') : (lead.company_name || 'No Company')}
                        </span>
                      </div>
                      {!isSchools && (
                        <button
                          onClick={() => setSelectedLeadForWorkflow(lead)}
                          style={{ background: 'transparent', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', padding: '2px' }}
                          title="SaaS Deal Workflow Actions"
                        >
                          <Award size={15} />
                        </button>
                      )}
                    </div>

                    {isSchools ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                        <span>Parent: {lead.parent_name || 'N/A'}</span>
                        <span>Phone: {lead.phone}</span>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                        <Sparkles size={12} style={{ color: '#8b5cf6' }} />
                        <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#8b5cf6' }}>
                          {lead.ai_conversion_probability || 50}% Win Prob.
                        </span>
                      </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                        Year: {lead.academic_year || '2026-2027'}
                      </span>
                      <span style={{ fontSize: '0.7rem', padding: '2px 6px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                        {lead.source}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* 9-Stage SaaS Deal Workflow Modal (Portal) */}
      {selectedLeadForWorkflow && !isSchools && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '850px', padding: '28px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '24px' }}>

            {!planFeatures.automation ? (
              <div style={{
                textAlign: 'center', padding: '40px 20px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px'
              }}>
                <div style={{
                  width: '60px', height: '60px', borderRadius: '50%',
                  background: 'rgba(239, 68, 68, 0.1)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', color: 'var(--accent-danger)'
                }}>
                  <AlertTriangle size={30} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
                    Workflow Manager Blocked
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto', lineHeight: '1.6' }}>
                    The Workflow Manager is only available on subscription plans configured with Workflow Automation. Please ask your administrator to upgrade.
                  </p>
                </div>
                <button
                  onClick={() => setSelectedLeadForWorkflow(null)}
                  className="btn-secondary"
                  style={{ padding: '8px 24px', fontSize: '0.85rem', marginTop: '10px' }}
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                {/* Modal Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Award size={24} style={{ color: 'var(--accent-primary)' }} />
                      <span>SaaS Deal Workflow Manager</span>
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Progress B2B SaaS deal lifecycle: {selectedLeadForWorkflow.name} ({selectedLeadForWorkflow.company_name || 'No Company'})
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedLeadForWorkflow(null)}
                    className="btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  >
                    Close
                  </button>
                </div>

            {/* Step-by-Step Progress Tracker */}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', overflowX: 'auto', padding: '16px 8px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
              {stages.map((step, idx) => {
                const currentIdx = getStepIndex(selectedLeadForWorkflow.status);
                const isCompleted = idx < currentIdx;
                const isActive = idx === currentIdx;

                return (
                  <div key={step.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, minWidth: '70px', textAlign: 'center' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: isCompleted ? 'var(--accent-success)' : isActive ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)',
                      color: isCompleted || isActive ? '#fff' : 'var(--text-secondary)',
                      border: isActive ? '2px solid #fff' : '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.82rem',
                      fontWeight: 'bold',
                      boxShadow: isActive ? '0 0 10px rgba(59,130,246,0.5)' : 'none',
                      transition: 'var(--transition-smooth)'
                    }}>
                      {isCompleted ? '✓' : idx + 1}
                    </div>
                    <span style={{
                      fontSize: '0.62rem',
                      marginTop: '8px',
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                      maxWidth: '90px',
                      lineHeight: '1.1',
                      textAlign: 'center',
                      wordBreak: 'break-word',
                      display: 'block'
                    }}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Current Status Banner */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Current Stage:</span>
                <span className="badge badge-new" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                  {selectedLeadForWorkflow.status.replace('_', ' ')}
                </span>
              </div>

              {/* Action UI Component based on Step */}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '4px' }}>
                {(() => {
                  const status = selectedLeadForWorkflow.status;

                  if (workflowLoading) {
                    return <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Processing workflow transition...</div>;
                  }

                  if (status === 'NEW' || status === 'NEW_LEAD') {
                    const isSalesExec = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 1: Lead Intake</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Log and register new incoming deal inquiry details.</p>
                        {isSalesExec ? (
                          <button
                            onClick={() => handleWorkflowAction('LEAD_ASSIGNED')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Mark Intake Complete
                          </button>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Only Sales Executives can perform this step.
                          </p>
                        )}
                      </div>
                    );
                  }

                  if (status === 'LEAD_ASSIGNED') {
                    const canAssign = activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 2: Lead Allocation</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Assign a Sales Representative to allocate this lead.</p>
                        {canAssign ? (
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <select
                              id="workflow_rep_select"
                              className="form-input"
                              style={{ maxWidth: '280px' }}
                              onChange={(e) => {
                                const val = e.target.value;
                                const emp = counselors.find(c => c.id === val);
                                const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                                handleWorkflowAction('CONTACTED', {
                                  assigned_to: val,
                                  assigned_counselor: empName
                                });
                              }}
                              defaultValue=""
                            >
                              <option value="" disabled>Select Representative</option>
                              {counselors.filter(c => c.role === 'SALES_EXECUTIVE').map(c => {
                                const cName = c.name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.email;
                                return <option key={c.id} value={c.id}>{cName}</option>;
                              })}
                            </select>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>(Select name to assign & contact)</span>
                          </div>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Only Sales Managers or Admins can allocate leads.
                          </p>
                        )}
                      </div>
                    );
                  }

                  if (status === 'CONTACTED') {
                    const isSalesExec = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 3: Lead Qualification</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Verify deal details, budget constraints, and purchase timeline requirements.</p>
                        {isSalesExec ? (
                          <button
                            onClick={() => handleWorkflowAction('DEMO_MEETING')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Proceed to Product Demo
                          </button>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Only Sales Executives can perform this step.
                          </p>
                        )}
                      </div>
                    );
                  }

                  if (status === 'DEMO_MEETING') {
                    const isSalesExec = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 4: Product Demo</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Demonstrate product capabilities and verify functional feature alignment.</p>
                        {isSalesExec ? (
                          <button
                            onClick={() => handleWorkflowAction('QUOTATION_GENERATED')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Complete Demo & Generate Proposal
                          </button>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Only Sales Executives can perform this step.
                          </p>
                        )}
                      </div>
                    );
                  }

                  if (status === 'QUOTATION_GENERATED') {
                    const isFinance = activeRole === 'DOCTOR' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 5: Price Quoting</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Review pricing models and calculate initial service quotes.</p>
                        {isFinance ? (
                          <button
                            onClick={() => handleWorkflowAction('DISCOUNT_APPROVAL')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Submit Proposal for Discount Audit
                          </button>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Only Finance Executives can perform this step.
                          </p>
                        )}
                      </div>
                    );
                  }

                  if (status === 'DISCOUNT_APPROVAL') {
                    const isManager = activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 6: Discount Audit</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Authorize final quotation discount policies.</p>
                        {isManager ? (
                          <button
                            onClick={() => handleWorkflowAction('INVOICE_PAYMENT')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Approve Discount & Move to Invoicing
                          </button>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Only Sales Managers can perform this step.
                          </p>
                        )}
                      </div>
                    );
                  }

                  if (status === 'INVOICE_PAYMENT') {
                    const isFinance = activeRole === 'DOCTOR' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 7: Invoicing & Payments</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Generate invoicing records and verify license payment status.</p>
                        {isFinance ? (
                          <button
                            onClick={async () => {
                              try {
                                const custs = await apiService.getCustomers();
                                const exists = custs.find(c => 
                                  (c.lead && c.lead === selectedLeadForWorkflow.id) ||
                                  (c.email && c.email.toLowerCase() === selectedLeadForWorkflow.email?.toLowerCase())
                                );
                                let customerId = null;
                                if (!exists) {
                                  const newCust = await apiService.createCustomer({
                                    lead: selectedLeadForWorkflow.id,
                                    name: selectedLeadForWorkflow.name,
                                    email: selectedLeadForWorkflow.email,
                                    phone: selectedLeadForWorkflow.phone || '9999999999',
                                    company_details: {
                                      address: selectedLeadForWorkflow.city || 'San Francisco, CA',
                                      industry: 'Technology',
                                      website: 'https://acme.com',
                                      license_count: '10',
                                      subscription_tier: 'Standard',
                                      active_status: 'ACTIVE',
                                      primary_contact: selectedLeadForWorkflow.name
                                    },
                                    notes: selectedLeadForWorkflow.remarks || 'Lead converted via SaaS Deal Workflow'
                                  });
                                  customerId = newCust.id;
                                  addNotification(`Successfully created Customer Profile for ${selectedLeadForWorkflow.name}!`, 'success');
                                } else {
                                  customerId = exists.id;
                                }

                                // Create PAID Invoice linked to the customer
                                await apiService.createInvoice({
                                  lead: selectedLeadForWorkflow.id,
                                  customer: customerId,
                                  customer_name: selectedLeadForWorkflow.name,
                                  invoice_number: "INV-" + Math.floor(100000 + Math.random() * 900000),
                                  items: [{ name: "Standard SaaS Subscription License (10 Seats)", qty: 1, price: 20000 }],
                                  subtotal: 20000,
                                  tax: 0,
                                  total: 20000,
                                  status: 'PAID',
                                  due_date: new Date().toISOString()
                                });

                                handleWorkflowAction('CUSTOMER_ONBOARDING');
                              } catch (err) {
                                console.error(err);
                                addNotification('Failed to promote lead and record invoice.', 'danger');
                              }
                            }}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Collect Payment & Onboard Customer
                          </button>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Only Finance Executives can perform this step.
                          </p>
                        )}
                      </div>
                    );
                  }

                  if (status === 'CUSTOMER_ONBOARDING') {
                    const isCS = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 8: Onboarding & Training</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Configure user accounts and perform system training workshops.</p>
                        {isCS ? (
                          <button
                            onClick={() => handleWorkflowAction('SUPPORT_RENEWAL')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Complete Onboarding & Move to SLA Support
                          </button>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Only Customer Success Executives can perform this step.
                          </p>
                        )}
                      </div>
                    );
                  }

                  if (status === 'SUPPORT_RENEWAL') {
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--accent-success)' }}>🎉 SLA Support & Renewals Active!</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          This lead has been successfully onboarded and is now managed under active customer support & renewals.
                        </p>
                      </div>
                    );
                  }

                  return null;
                })()}
              </div>
            </div>

            {/* Client metadata summary */}
            <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.82rem', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Email:</span> <span style={{ fontWeight: 500 }}>{selectedLeadForWorkflow.email || 'N/A'}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Phone:</span> <span style={{ fontWeight: 500 }}>{selectedLeadForWorkflow.phone || 'N/A'}</span>
              </div>
              {selectedLeadForWorkflow.company_name && (
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Company:</span> <span style={{ fontWeight: 500 }}>{selectedLeadForWorkflow.company_name}</span>
                </div>
              )}
            </div>
          </>
        )}
          </div>
        </div>,
        document.body
      )}

    </div>
  );
};

export default Pipeline;
