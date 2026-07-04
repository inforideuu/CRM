import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { 
  LifeBuoy, AlertTriangle, ShieldAlert, CheckCircle, Clock, Plus, 
  RefreshCw, Paperclip, User, FileText, Check, Send, AlertCircle, X, Eye
} from 'lucide-react';

const Support = () => {
  const { user, addNotification, activeRole } = useApp();
  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTicketForDetails, setSelectedTicketForDetails] = useState(null);

  // Form States
  const [customerId, setCustomerId] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [companyName, setCompanyName] = useState('');
  
  const [issueCategory, setIssueCategory] = useState('Technical Issue');
  const [productService, setProductService] = useState('SaaS Platform');
  const [issueSummary, setIssueSummary] = useState('');
  const [detailedDescription, setDetailedDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  
  // Attachments (Base64)
  const [screenshot, setScreenshot] = useState('');
  const [errorLog, setErrorLog] = useState('');
  const [documentAttachment, setDocumentAttachment] = useState('');
  
  // Assignment & Status
  const [assignedTo, setAssignedTo] = useState('');
  const [ticketStatus, setTicketStatus] = useState('OPEN');
  const [internalNotes, setInternalNotes] = useState('');
  
  // Timeline Comment State
  const [newComment, setNewComment] = useState('');

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const ticketsRes = await apiService.getTickets();
      setTickets(ticketsRes);

      const custRes = await apiService.getCustomers();
      setCustomers(custRes);

      const empRes = await apiService.getEmployees();
      // Filter strictly to support executives of the company
      setEmployees(empRes.filter(emp => emp.role === 'SUPPORT_EXECUTIVE'));
    } catch (err) {
      console.error("Error loading support repository data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Update selected ticket in real time if list updates
  useEffect(() => {
    if (selectedTicketForDetails) {
      const updated = tickets.find(t => t.id === selectedTicketForDetails.id);
      if (updated) setSelectedTicketForDetails(updated);
    }
  }, [tickets]);

  // Handle Customer Selection Auto-fill
  const handleCustomerSelection = (custVal) => {
    setCustomerId(custVal);
    const selected = customers.find(c => c.id === custVal);
    if (selected) {
      setCompanyName(selected.company_name || selected.name || '');
      setContactPerson(selected.contact_person || selected.name || '');
      setEmailAddress(selected.email || '');
      setMobileNumber(selected.phone || '');
    } else {
      setCompanyName('');
      setContactPerson('');
      setEmailAddress('');
      setMobileNumber('');
    }
  };

  // Convert File helper to base64
  const handleFileUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'screenshot') setScreenshot(reader.result);
        if (type === 'errorLog') setErrorLog(reader.result);
        if (type === 'document') setDocumentAttachment(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const calculateSLA = (deadlineStr, ticketStatus) => {
    if (ticketStatus === 'RESOLVED' || ticketStatus === 'CLOSED') {
      return { text: 'SLA MET', color: 'var(--accent-success)', isBreached: false };
    }
    if (!deadlineStr) {
      return { text: 'N/A', color: 'var(--text-secondary)', isBreached: false };
    }
    const diff = new Date(deadlineStr) - new Date();
    if (isNaN(diff)) {
      return { text: 'N/A', color: 'var(--text-secondary)', isBreached: false };
    }
    if (diff <= 0) {
      return { text: 'SLA BREACHED', color: 'var(--accent-danger)', isBreached: true };
    }
    const hours = Math.floor(diff / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    return {
      text: `${hours}h ${mins}m remaining`,
      color: hours < 2 ? 'var(--accent-danger)' : hours < 6 ? 'var(--accent-warning)' : 'var(--text-secondary)',
      isBreached: false
    };
  };

  const getSLADesc = (prio) => {
    if (prio === 'LOW') return 'Response within 24 Hours';
    if (prio === 'MEDIUM') return 'Response within 12 Hours';
    if (prio === 'HIGH') return 'Response within 4 Hours';
    if (prio === 'CRITICAL') return 'Response within 1 Hour';
    return '';
  };

  // Handle Raise Ticket (Open Ticket)
  const handleSubmitTicket = async (e, isDraftSubmit = false) => {
    if (e) e.preventDefault();
    if (!customerId || !issueSummary) {
      addNotification("Please pick a client and provide a summary.", "warning");
      return;
    }

    const payload = {
      customer: customerId,
      title: issueSummary,
      description: detailedDescription,
      priority,
      status: isDraftSubmit ? 'PENDING' : ticketStatus,
      issue_category: issueCategory,
      product_service: productService,
      contact_person: contactPerson,
      email_address: emailAddress,
      mobile_number: mobileNumber,
      attachment_screenshot: screenshot,
      attachment_error_log: errorLog,
      attachment_document: documentAttachment,
      assigned_to: assignedTo || null,
      internal_notes: internalNotes
    };

    try {
      const res = await apiService.createTicket(payload);
      addNotification(
        isDraftSubmit 
          ? `Draft ticket ${res.ticket_number || ''} saved successfully.`
          : `Support Ticket ${res.ticket_number || ''} successfully opened!`,
        'success'
      );
      setShowAddModal(false);
      resetForm();
      fetchAllData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to open support request", "danger");
    }
  };

  // Reset form helper
  const resetForm = () => {
    setCustomerId('');
    setCompanyName('');
    setContactPerson('');
    setEmailAddress('');
    setMobileNumber('');
    setIssueCategory('Technical Issue');
    setProductService('SaaS Platform');
    setIssueSummary('');
    setDetailedDescription('');
    setPriority('MEDIUM');
    setScreenshot('');
    setErrorLog('');
    setDocumentAttachment('');
    setAssignedTo('');
    setTicketStatus('OPEN');
    setInternalNotes('');
  };

  // Update Status / Assignment / Internal Notes & append to Timeline
  const handleUpdateTicket = async (fieldsToUpdate, actionMessage) => {
    if (!selectedTicketForDetails) return;
    
    // Prepare updated timeline array
    const currentTimeline = selectedTicketForDetails.timeline || [];
    const updatedTimeline = [
      ...currentTimeline,
      {
        timestamp: new Date().toISOString(),
        action: actionMessage,
        user: user?.email || 'System',
        detail: actionMessage
      }
    ];

    const payload = {
      ...fieldsToUpdate,
      timeline: updatedTimeline
    };

    try {
      const res = await apiService.updateTicket(selectedTicketForDetails.id, payload);
      setTickets(prev => prev.map(t => t.id === res.id ? res : t));
      addNotification("Ticket details updated successfully", "success");
    } catch (err) {
      console.error(err);
      addNotification("Failed to update ticket", "danger");
    }
  };

  // Add Comment to Timeline
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTicketForDetails) return;

    const currentTimeline = selectedTicketForDetails.timeline || [];
    const updatedTimeline = [
      ...currentTimeline,
      {
        timestamp: new Date().toISOString(),
        action: 'COMMENT_ADDED',
        user: user?.email || 'System',
        detail: newComment.trim()
      }
    ];

    try {
      const res = await apiService.updateTicket(selectedTicketForDetails.id, { timeline: updatedTimeline });
      setTickets(prev => prev.map(t => t.id === res.id ? res : t));
      setNewComment('');
      addNotification("Comment posted to ticket logs.", "success");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* SLA Metrics Header Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <LifeBuoy size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Open Tickets</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>
              {tickets.filter(t => ['OPEN', 'IN_PROGRESS', 'PENDING'].includes(t.status)).length}
            </h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlert size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Critical / High Priority</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>
              {tickets.filter(t => t.status !== 'RESOLVED' && t.status !== 'CLOSED' && ['HIGH', 'CRITICAL'].includes(t.priority)).length}
            </h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Resolved / Closed</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>
              {tickets.filter(t => ['RESOLVED', 'CLOSED'].includes(t.status)).length}
            </h3>
          </div>
        </div>
      </div>

      {/* Ticket List controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Client Support Tickets</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '4px' }}>Monitor live SLA thresholds, assign executives, and review logs.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-secondary" onClick={fetchAllData} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <RefreshCw size={14} />
            <span>Reload</span>
          </button>
          <button 
            onClick={() => setShowAddModal(true)} 
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} />
            <span>Raise Support Request</span>
          </button>
        </div>
      </div>

      {/* Support Table Panel */}
      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px 20px' }}>Ticket Code</th>
              <th style={{ padding: '16px 20px' }}>Summary & Product</th>
              <th style={{ padding: '16px 20px' }}>Client Info</th>
              <th style={{ padding: '16px 20px' }}>SLA Target Status</th>
              <th style={{ padding: '16px 20px' }}>Priority</th>
              <th style={{ padding: '16px 20px' }}>Status</th>
              <th style={{ padding: '16px 20px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>Loading support tickets repository...</td>
              </tr>
            ) : tickets.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No active support requests logged.</td>
              </tr>
            ) : tickets.map((t) => {
              const sla = calculateSLA(t.sla_deadline, t.status);
              return (
                <tr key={t.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'var(--transition-smooth)' }}>
                  <td style={{ padding: '16px 20px', fontWeight: 700 }}>
                    {t.ticket_number || `#${t.id.toString().slice(0, 5).toUpperCase()}`}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <p style={{ fontWeight: 600 }}>{t.title}</p>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', display: 'inline-block', marginTop: '4px' }}>
                      {t.product_service} • {t.issue_category}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <p style={{ fontWeight: 500 }}>{t.customer_name || 'Commercial Client'}</p>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{t.email_address || 'No contact email'}</span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ color: sla.color, fontWeight: 700, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} />
                      {sla.text}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      fontSize: '0.75rem', fontWeight: 'bold', padding: '4px 8px', borderRadius: '6px',
                      background: t.priority === 'CRITICAL' ? 'rgba(239,68,68,0.1)' : t.priority === 'HIGH' ? 'rgba(245,158,11,0.1)' : 'rgba(59,130,246,0.1)',
                      color: t.priority === 'CRITICAL' ? 'var(--accent-danger)' : t.priority === 'HIGH' ? 'var(--accent-warning)' : 'var(--accent-primary)'
                    }}>
                      {t.priority}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span className={`badge badge-${(t.status || 'OPEN').toLowerCase().replace('_', '')}`}>
                      {(t.status || 'OPEN').replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <button 
                      onClick={() => setSelectedTicketForDetails(t)}
                      className="btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Eye size={12} />
                      <span>Details / Logs</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Raise Ticket Modal Form */}
      {showAddModal && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '750px', padding: '28px', maxHeight: '90vh', overflowY: 'auto' }}>
            
            {/* Header info */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Raise Support Ticket</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Draft or open a new service request with SLA validation.</p>
              </div>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={(e) => handleSubmitTicket(e, false)} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Customer Information Card */}
              <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(255,255,255,0.01)' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px' }}>Customer Information</h4>
                
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Select Client Account *</label>
                  <select 
                    required 
                    value={customerId} 
                    onChange={(e) => handleCustomerSelection(e.target.value)} 
                    className="form-input"
                  >
                    <option value="">-- Choose Customer --</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.company_name || 'Corporate'})</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Company Name</label>
                    <input type="text" readOnly value={companyName} className="form-input" style={{ background: 'rgba(255,255,255,0.02)', cursor: 'not-allowed' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Contact Person</label>
                    <input type="text" readOnly value={contactPerson} className="form-input" style={{ background: 'rgba(255,255,255,0.02)', cursor: 'not-allowed' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email Address</label>
                    <input type="text" readOnly value={emailAddress} className="form-input" style={{ background: 'rgba(255,255,255,0.02)', cursor: 'not-allowed' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Mobile Number</label>
                    <input type="text" readOnly value={mobileNumber} className="form-input" style={{ background: 'rgba(255,255,255,0.02)', cursor: 'not-allowed' }} />
                  </div>
                </div>
              </div>

              {/* Issue Details Card */}
              <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(255,255,255,0.01)' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px' }}>Ticket & Issue Details</h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Issue Category *</label>
                    <select value={issueCategory} onChange={(e) => setIssueCategory(e.target.value)} className="form-input">
                      <option value="Technical Issue">Technical Issue</option>
                      <option value="Bug Report">Bug Report</option>
                      <option value="Feature Request">Feature Request</option>
                      <option value="Login Issue">Login Issue</option>
                      <option value="Performance Issue">Performance Issue</option>
                      <option value="Billing Issue">Billing Issue</option>
                      <option value="Account Access">Account Access</option>
                      <option value="Integration Issue">Integration Issue</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Product / Service *</label>
                    <select value={productService} onChange={(e) => setProductService(e.target.value)} className="form-input">
                      <option value="CRM">CRM</option>
                      <option value="ERP">ERP</option>
                      <option value="Mobile App">Mobile App</option>
                      <option value="Website">Website</option>
                      <option value="AI Solution">AI Solution</option>
                      <option value="SaaS Platform">SaaS Platform</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Issue Summary *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Short title of the complaint / issue" 
                    value={issueSummary} 
                    onChange={(e) => setIssueSummary(e.target.value)} 
                    className="form-input" 
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Detailed Description *</label>
                  <textarea 
                    required 
                    rows={4} 
                    placeholder="Provide specific details of the steps to reproduce or description of request" 
                    value={detailedDescription} 
                    onChange={(e) => setDetailedDescription(e.target.value)} 
                    className="form-input" 
                  />
                </div>

                {/* Priority Selection & Dynamic SLA Calculation */}
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Priority & Target Resolution SLA *</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                    {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => {
                      const active = priority === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPriority(p)}
                          style={{
                            padding: '12px 8px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600,
                            textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '4px',
                            border: active ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                            background: active ? 'rgba(59,130,246,0.1)' : 'transparent',
                            color: active ? '#fff' : 'var(--text-secondary)'
                          }}
                        >
                          <span>{p}</span>
                          <span style={{ fontSize: '0.62rem', fontWeight: 400, opacity: 0.8 }}>({getSLADesc(p)})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Attachments Section */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '4px' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Upload Screenshot</label>
                    <input type="file" onChange={(e) => handleFileUpload(e, 'screenshot')} className="form-input" style={{ fontSize: '0.75rem', padding: '6px' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Upload Error Log</label>
                    <input type="file" onChange={(e) => handleFileUpload(e, 'errorLog')} className="form-input" style={{ fontSize: '0.75rem', padding: '6px' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Upload Document</label>
                    <input type="file" onChange={(e) => handleFileUpload(e, 'document')} className="form-input" style={{ fontSize: '0.75rem', padding: '6px' }} />
                  </div>
                </div>
              </div>

              {/* Assignment & Internal Notes */}
              <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(255,255,255,0.01)' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px' }}>Assignment & Notes</h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Assign Support Executive</label>
                    <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} className="form-input">
                      <option value="">-- Auto Route / Unassigned --</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()} ({emp.email})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Ticket Status</label>
                    <select value={ticketStatus} onChange={(e) => setTicketStatus(e.target.value)} className="form-input">
                      <option value="OPEN">Open (Default)</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="PENDING">Waiting for Customer</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Internal Notes (Staff Eyes Only)</label>
                  <textarea rows={2} placeholder="Add private comments regarding configuration, client sensitivity, etc." value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} className="form-input" />
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifySelf: 'flex-end', gap: '12px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                <button type="button" onClick={() => handleSubmitTicket(null, true)} className="btn-secondary" style={{ border: '1px solid var(--accent-primary)', color: 'var(--accent-primary)' }}>Save Draft</button>
                <button type="submit" className="btn-primary">Open Ticket</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Details & Audit Trail Sidebar/Drawer Modal */}
      {selectedTicketForDetails && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex',
          justifyContent: 'flex-end'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', height: '100vh', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto', borderRadius: '16px 0 0 16px', borderLeft: '1px solid var(--border-color)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                  Ticket {selectedTicketForDetails.ticket_number || `#${selectedTicketForDetails.id.toString().slice(0, 5).toUpperCase()}`}
                </h3>
                <span className={`badge badge-${(selectedTicketForDetails.status || 'OPEN').toLowerCase().replace('_', '')}`} style={{ marginTop: '6px', display: 'inline-block' }}>
                  {selectedTicketForDetails.status || 'OPEN'}
                </span>
              </div>
              <button onClick={() => setSelectedTicketForDetails(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {/* Main Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Summary:</span>
                <p style={{ fontWeight: 600, fontSize: '0.92rem', marginTop: '4px' }}>{selectedTicketForDetails.title}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Description:</span>
                <p style={{ marginTop: '4px', whiteSpace: 'pre-line', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  {selectedTicketForDetails.description || 'No detailed description provided.'}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Client:</span>
                  <p style={{ fontWeight: 500, marginTop: '2px' }}>{selectedTicketForDetails.customer_name || 'Commercial Client'}</p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Assigned Owner:</span>
                  <p style={{ fontWeight: 500, marginTop: '2px' }}>
                    {selectedTicketForDetails.assigned_to_details 
                      ? `${selectedTicketForDetails.assigned_to_details.first_name || ''} ${selectedTicketForDetails.assigned_to_details.last_name || ''}`.trim() || selectedTicketForDetails.assigned_to_details.email
                      : 'Unassigned'}
                  </p>
                </div>
              </div>

              {/* Modify Status & Assignment Dropdowns */}
              <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                <h4 style={{ fontWeight: 600, fontSize: '0.85rem' }}>Update Status & Assignment</h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Modify Status</label>
                    <select 
                      value={selectedTicketForDetails.status} 
                      onChange={(e) => handleUpdateTicket({ status: e.target.value }, `Status changed to ${e.target.value}`)}
                      className="form-input" 
                      style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                    >
                      <option value="OPEN">Open</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="PENDING">Waiting for Customer</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Modify Assignment</label>
                    <select 
                      value={selectedTicketForDetails.assigned_to || ''} 
                      onChange={(e) => {
                        const val = e.target.value;
                        const emp = employees.find(x => x.id === val);
                        const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : 'Unassigned';
                        handleUpdateTicket({ assigned_to: val || null }, `Assigned owner changed to ${empName}`);
                      }}
                      className="form-input"
                      style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                    >
                      <option value="">Unassigned</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Internal Note</label>
                  <textarea 
                    value={selectedTicketForDetails.internal_notes || ''}
                    onChange={(e) => setSelectedTicketForDetails({...selectedTicketForDetails, internal_notes: e.target.value})}
                    onBlur={() => handleUpdateTicket({ internal_notes: selectedTicketForDetails.internal_notes }, "Internal notes updated")}
                    className="form-input"
                    rows={2}
                    style={{ fontSize: '0.8rem' }}
                    placeholder="Type notes and click outside to save..."
                  />
                </div>
              </div>

              {/* Attachments Display */}
              {(selectedTicketForDetails.attachment_screenshot || selectedTicketForDetails.attachment_error_log || selectedTicketForDetails.attachment_document) && (
                <div style={{ marginTop: '10px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '8px' }}>Uploaded Files & Logs</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {selectedTicketForDetails.attachment_screenshot && (
                      <a href={selectedTicketForDetails.attachment_screenshot} download={`screenshot_${selectedTicketForDetails.ticket_number}.png`} style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'underline' }}>
                        <Paperclip size={12} />
                        Screenshot
                      </a>
                    )}
                    {selectedTicketForDetails.attachment_error_log && (
                      <a href={selectedTicketForDetails.attachment_error_log} download={`error_log_${selectedTicketForDetails.ticket_number}.txt`} style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'underline' }}>
                        <Paperclip size={12} />
                        Error Log
                      </a>
                    )}
                    {selectedTicketForDetails.attachment_document && (
                      <a href={selectedTicketForDetails.attachment_document} download={`doc_${selectedTicketForDetails.ticket_number}.pdf`} style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'underline' }}>
                        <Paperclip size={12} />
                        Document
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Live Ticket Timeline & Comments History */}
              <div style={{ marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                <h4 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '12px' }}>Ticket Audit Trail & Timeline</h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '200px', overflowY: 'auto', paddingRight: '6px' }}>
                  {(selectedTicketForDetails.timeline || []).length === 0 ? (
                    <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>No audit actions logged yet.</p>
                  ) : (
                    selectedTicketForDetails.timeline.map((log, idx) => (
                      <div key={idx} style={{ padding: '8px 12px', background: log.action === 'COMMENT_ADDED' ? 'rgba(59,130,246,0.05)' : 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                          <span style={{ fontWeight: 600 }}>{log.user} ({(log.action || '').replace('_', ' ')})</span>
                          <span>{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>{log.detail}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Comment Input Form */}
                <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <input
                    type="text"
                    placeholder="Post a comment/reply..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="form-input"
                    style={{ fontSize: '0.8rem', height: '36px' }}
                  />
                  <button type="submit" className="btn-primary" style={{ padding: '0 12px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Send size={14} />
                  </button>
                </form>
              </div>

            </div>

          </div>
        </div>,
        document.body
      )}

    </div>
  );
};

export default Support;
