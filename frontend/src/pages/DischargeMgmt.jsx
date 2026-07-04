import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import { 
  UserMinus, Plus, Printer, Eye, Search, Calendar, User, 
  HeartPulse, ShieldAlert, CheckCircle, Clock, FileText, CheckCircle2
} from 'lucide-react';

const DischargeMgmt = () => {
  const { addNotification, activeRole, user } = useApp();
  const [discharges, setDischarges] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedDischarge, setSelectedDischarge] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [admissionSearch, setAdmissionSearch] = useState('');
  const [showAdmissionDropdown, setShowAdmissionDropdown] = useState(false);

  // Role permissions
  const isCoordinator = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN'; // Primary: Medical Coordinator
  const isDoctor = activeRole === 'DOCTOR'; // Approval: Doctor / Specialist
  const isCMO = activeRole === 'MANAGER'; // View: Chief Medical Officer
  const isAdmin = activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN'; // View: Hospital Admin
  const isRestricted = activeRole === 'SALES_EXECUTIVE'; // Front Desk (No access)

  // Form State for Doctor requesting/approving discharge
  const [requestForm, setRequestForm] = useState({
    admission: '', // selected Admission ID
    final_diagnosis: '',
    treatment_summary: '',
    discharge_notes: '',
    prescribed_medicines: '',
    follow_up_date: '',
  });

  // Form State for Coordinator completing discharge
  const [completionForm, setCompletionForm] = useState({
    final_bill_status: 'PAID',
    discharge_status: 'APPROVED', // APPROVED -> DISCHARGED
    discharge_date: new Date().toISOString().split('T')[0]
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const discData = await apiService.getDischarges();
      const admsData = await apiService.getAdmissions();
      const docsData = await apiService.getDoctors();
      const patientsData = await apiService.getCustomers();

      setDischarges(discData);
      // Only admitted patients can be discharged
      setAdmissions(admsData);
      setDoctors(docsData);
      setPatients(patientsData);
    } catch (err) {
      console.error(err);
      addNotification("Failed to load discharge database", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isRestricted) {
      loadData();
    }
  }, [activeRole]);

  // Filter admissions that are currently ADMITTED and don't already have a discharge entry
  const eligibleAdmissions = admissions.filter(a => {
    return a.admission_status === 'ADMITTED' && !discharges.some(d => d.admission === a.id);
  });

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    if (!isDoctor && !isAdmin) {
      addNotification("Only Doctors are authorized to request & approve patient discharges.", "error");
      return;
    }
    if (!requestForm.admission) {
      addNotification("Please select an active inpatient admission", "warning");
      return;
    }

    const selectedAdmObj = admissions.find(a => a.id === requestForm.admission);
    if (!selectedAdmObj) return;

    try {
      await apiService.createDischarge({
        admission: selectedAdmObj.id,
        patient: selectedAdmObj.patient,
        doctor: selectedAdmObj.doctor,
        admission_date: selectedAdmObj.admission_date,
        final_diagnosis: requestForm.final_diagnosis,
        treatment_summary: requestForm.treatment_summary,
        discharge_notes: requestForm.discharge_notes,
        prescribed_medicines: requestForm.prescribed_medicines,
        follow_up_date: requestForm.follow_up_date || null,
        final_bill_status: 'PENDING',
        discharge_status: 'PENDING_APPROVAL' // Pending Doctor Approval
      });

      addNotification("Discharge request created. Pending doctor final approval.", "success");
      setShowRequestModal(false);
      setRequestForm({
        admission: '',
        final_diagnosis: '',
        treatment_summary: '',
        discharge_notes: '',
        prescribed_medicines: '',
        follow_up_date: '',
      });
      setAdmissionSearch('');
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to log discharge request", "error");
    }
  };

  const handleApproveDischarge = async (disc) => {
    if (!isDoctor && !isAdmin) {
      addNotification("Only specialist doctors can approve patient discharge clinical files.", "error");
      return;
    }
    try {
      await apiService.updateDischarge(disc.id, { discharge_status: 'APPROVED' });
      addNotification("Clinical discharge file approved successfully", "success");
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to approve discharge", "error");
    }
  };

  const handleCompleteDischarge = async (e) => {
    e.preventDefault();
    if (!isCoordinator) {
      addNotification("Only Medical Coordinators can sign off on discharge formalities.", "error");
      return;
    }

    try {
      // 1. Update Discharge Record status
      await apiService.updateDischarge(selectedDischarge.id, {
        discharge_status: 'DISCHARGED',
        final_bill_status: completionForm.final_bill_status,
        discharge_date: completionForm.discharge_date
      });

      // 2. Update Inpatient Admission record to COMPLETED/DISCHARGED
      await apiService.updateAdmission(selectedDischarge.admission, {
        admission_status: 'DISCHARGED'
      });

      addNotification("Discharge formalities completed. Patient has been checked out.", "success");
      setShowEditModal(false);
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to complete discharge", "error");
    }
  };

  const handlePrintSummary = (disc) => {
    const patObj = patients.find(p => p.id === disc.patient) || { name: 'Patient', phone: 'N/A' };
    const docObj = doctors.find(d => d.id === disc.doctor) || { name: 'Specialist Doctor', specialization: 'Provider' };

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Discharge Summary - ${patObj.name}</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1e293b; padding: 40px; line-height: 1.6; }
            .header { border-bottom: 2px solid #ef4444; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; }
            .hospital { font-size: 24px; font-weight: bold; color: #dc2626; }
            .doc-details { text-align: right; font-size: 14px; }
            .summary-title { text-align: center; font-size: 20px; font-weight: bold; margin-bottom: 30px; letter-spacing: 1px; text-transform: uppercase; color: #1e293b; }
            .section { margin-bottom: 25px; }
            .sec-title { font-weight: bold; font-size: 14px; text-transform: uppercase; color: #ef4444; border-bottom: 1px solid #f3f4f6; padding-bottom: 4px; margin-bottom: 10px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; font-size: 14px; }
            .text-block { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; font-size: 14px; color: #334155; }
            .footer { margin-top: 60px; border-top: 1px solid #e2e8f0; padding-top: 20px; display: flex; justify-content: space-between; font-size: 12px; color: #64748b; }
            .signature { border-top: 1px dashed #94a3b8; width: 200px; text-align: center; padding-top: 8px; margin-top: 40px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="hospital">ZENELAIT CLINICAL CARE</div>
              <div style="font-size: 12px; color: #64748b;">Clinical Operations & Discharge Registry</div>
            </div>
            <div class="doc-details">
              <strong>Dr. ${docObj.name}</strong><br/>
              <span>${docObj.specialization}</span>
            </div>
          </div>

          <div class="summary-title">Clinical Discharge Summary</div>

          <div class="grid">
            <div>
              <strong>Patient Name:</strong> ${patObj.name}<br/>
              <strong>Contact Number:</strong> ${patObj.phone || 'N/A'}<br/>
              <strong>Discharge ID:</strong> ${disc.discharge_id || 'DIS-N/A'}
            </div>
            <div style="text-align: right;">
              <strong>Admission Date:</strong> ${new Date(disc.admission_date).toLocaleDateString()}<br/>
              <strong>Discharge Date:</strong> ${disc.discharge_date ? new Date(disc.discharge_date).toLocaleDateString() : 'Pending final checkout'}<br/>
              <strong>Final Bill Status:</strong> ${disc.final_bill_status}
            </div>
          </div>

          <div class="section">
            <div class="sec-title">1. Final Diagnosis</div>
            <div class="text-block"><strong>${disc.final_diagnosis}</strong></div>
          </div>

          <div class="section">
            <div class="sec-title">2. Course in Hospital & Treatment Summary</div>
            <div class="text-block" style="white-space: pre-line;">${disc.treatment_summary}</div>
          </div>

          ${disc.discharge_notes ? `
            <div class="section">
              <div class="sec-title">3. Post-Discharge Advice & Notes</div>
              <div class="text-block" style="white-space: pre-line;">${disc.discharge_notes}</div>
            </div>
          ` : ''}

          ${disc.prescribed_medicines ? `
            <div class="section">
              <div class="sec-title">4. Discharge Medications</div>
              <div class="text-block" style="white-space: pre-line; font-family: monospace;">${disc.prescribed_medicines}</div>
            </div>
          ` : ''}

          ${disc.follow_up_date ? `
            <div class="section">
              <div class="sec-title">5. Follow-up consultation date</div>
              <div style="font-size: 14px; font-weight: bold; color: #dc2626;">Please visit our clinic on: ${new Date(disc.follow_up_date).toLocaleDateString()}</div>
            </div>
          ` : ''}

          <div class="footer">
            <div>Generated on ${new Date().toLocaleDateString()}</div>
            <div>
              <div class="signature">Attending Consultant Signature</div>
            </div>
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Dashboard calculations
  const pendingApprovals = discharges.filter(d => d.discharge_status === 'PENDING_APPROVAL').length;
  const completedDischarges = discharges.filter(d => d.discharge_status === 'DISCHARGED').length;
  
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const todayDischargesCount = discharges.filter(
    d => d.discharge_status === 'DISCHARGED' && new Date(d.discharge_date).getTime() >= todayStart
  ).length;

  const filteredDischarges = discharges.filter(d => {
    const patObj = patients.find(p => p.id === d.patient) || { name: '' };
    return (
      patObj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.final_diagnosis.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.discharge_id && d.discharge_id.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  // Restricted Access (Front Desk)
  if (isRestricted) {
    return (
      <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', minHeight: '300px' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-danger)' }}>
          <ShieldAlert size={32} />
        </div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Access Restricted</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '380px', lineHeight: '1.5' }}>
          Front Desk Officers do not have permission to manage patient clinical discharge directories. Please contact clinical administration.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>Discharge Management</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Log patient discharge summaries, collect medical signatures, and record checkouts.</p>
        </div>
        {(isDoctor || isAdmin) && (
          <button 
            onClick={() => setShowRequestModal(true)} 
            className="btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} />
            <span>Initiate Discharge</span>
          </button>
        )}
      </div>

      {/* KPI Stats Panel */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        
        {/* Today's Discharges */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-success)' }}>
            <Calendar size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Today's Discharges</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{todayDischargesCount}</div>
          </div>
        </div>

        {/* Pending approvals */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(245,158,11,0.1)', color: 'var(--accent-warning)' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pending Approvals</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{pendingApprovals}</div>
          </div>
        </div>

        {/* Completed discharges */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Completed Discharges</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{completedDischarges}</div>
          </div>
        </div>
      </div>

      {/* CMO & Admin Banner */}
      {(isCMO || isAdmin) && (
        <div className="glass-panel" style={{ padding: '12px 16px', borderLeft: '3px solid var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <HeartPulse size={18} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            You are logged in with clinical review clearance. Discharge entries can be inspected and printed but creation/modification is restricted.
          </span>
        </div>
      )}

      {/* Filter and Search */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '36px', width: '100%' }}
            placeholder="Search discharges by Patient, ID or Final Diagnosis..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Discharges Table List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading discharges database...</div>
      ) : filteredDischarges.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
          No patient discharge files logged.
        </div>
      ) : (
        <div className="glass-panel" style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ padding: '12px', textAlign: 'left' }}>Discharge ID</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Patient Details</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Specialist Doctor</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Final Diagnosis</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Bill Status</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Discharge Status</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDischarges.map(disc => {
                const patObj = patients.find(p => p.id === disc.patient) || { name: 'Patient' };
                const docObj = doctors.find(d => d.id === disc.doctor) || { name: 'Doctor Specialist' };
                return (
                  <tr key={disc.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>{disc.discharge_id || 'PENDING'}</td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{patObj.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Admitted: {disc.admission_date ? new Date(disc.admission_date).toLocaleDateString() : 'N/A'}</div>
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.85rem' }}>Dr. {docObj.name}</td>
                    <td style={{ padding: '12px', fontSize: '0.85rem' }}>{disc.final_diagnosis}</td>
                    <td style={{ padding: '12px' }}>
                      <span className="badge" style={{
                        backgroundColor: disc.final_bill_status === 'PAID' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        color: disc.final_bill_status === 'PAID' ? 'var(--accent-success)' : 'var(--accent-danger)'
                      }}>
                        {disc.final_bill_status}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span className="badge" style={{
                        backgroundColor: disc.discharge_status === 'DISCHARGED' ? 'rgba(16,185,129,0.1)' : disc.discharge_status === 'APPROVED' ? 'rgba(59,130,246,0.1)' : 'rgba(245,158,11,0.1)',
                        color: disc.discharge_status === 'DISCHARGED' ? 'var(--accent-success)' : disc.discharge_status === 'APPROVED' ? 'var(--accent-primary)' : 'var(--accent-warning)'
                      }}>
                        {disc.discharge_status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={() => { setSelectedDischarge(disc); setShowViewModal(true); }}
                          className="btn-secondary" 
                          style={{ padding: '6px' }}
                          title="View Discharge Details"
                        >
                          <Eye size={14} />
                        </button>
                        <button 
                          onClick={() => handlePrintSummary(disc)}
                          className="btn-secondary" 
                          style={{ padding: '6px', color: 'var(--accent-primary)' }}
                          title="Print Summary Sheet"
                        >
                          <Printer size={14} />
                        </button>
                        {isDoctor && disc.discharge_status === 'PENDING_APPROVAL' && (
                          <button 
                            onClick={() => handleApproveDischarge(disc)}
                            className="btn-secondary" 
                            style={{ padding: '6px', color: 'var(--accent-success)' }}
                            title="Approve Discharge File"
                          >
                            <CheckCircle size={14} />
                          </button>
                        )}
                        {isCoordinator && disc.discharge_status === 'APPROVED' && (
                          <button 
                            onClick={() => { setSelectedDischarge(disc); setCompletionForm({ final_bill_status: 'PAID', discharge_status: 'DISCHARGED', discharge_date: new Date().toISOString().split('T')[0] }); setShowEditModal(true); }}
                            className="btn-secondary" 
                            style={{ padding: '6px', color: 'var(--accent-warning)' }}
                            title="Complete Discharge Formalities"
                          >
                            <CheckCircle2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* DOCTOR INITIATING DISCHARGE FILE */}
      {showRequestModal && (
        <div style={{
          position: 'sticky',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', padding: '24px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserMinus style={{ color: 'var(--accent-primary)' }} />
                <span>Initiate Clinical Discharge File</span>
              </h2>
              <button onClick={() => setShowRequestModal(false)} className="btn-close" style={{ background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>

            <form onSubmit={handleRequestSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Select Admitted Patient (Searchable) */}
              <div style={{ position: 'relative' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Admitted Patient Inpatient Record *</label>
                <input
                  type="text"
                  placeholder="Type to search active admitted patient..."
                  value={admissionSearch}
                  onFocus={() => setShowAdmissionDropdown(true)}
                  onChange={(e) => {
                    setAdmissionSearch(e.target.value);
                    setShowAdmissionDropdown(true);
                    if (!e.target.value) {
                      setRequestForm(prev => ({ ...prev, admission: '' }));
                    }
                  }}
                  required={!requestForm.admission}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                />
                {showAdmissionDropdown && (
                  <>
                    <div
                      onClick={() => setShowAdmissionDropdown(false)}
                      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99998 }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      background: '#1e293b',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      marginTop: '4px',
                      maxHeight: '180px',
                      overflowY: 'auto',
                      zIndex: 99999,
                      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)'
                    }}>
                      {eligibleAdmissions.filter(a => {
                        const pat = patients.find(p => p.id === a.patient) || { name: '' };
                        return pat.name.toLowerCase().includes(admissionSearch.toLowerCase()) || 
                               (a.admission_id && a.admission_id.toLowerCase().includes(admissionSearch.toLowerCase()));
                      }).length === 0 ? (
                        <div style={{ padding: '10px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No admitted patients found</div>
                      ) : (
                        eligibleAdmissions.filter(a => {
                          const pat = patients.find(p => p.id === a.patient) || { name: '' };
                          return pat.name.toLowerCase().includes(admissionSearch.toLowerCase()) || 
                                 (a.admission_id && a.admission_id.toLowerCase().includes(admissionSearch.toLowerCase()));
                        }).map(a => {
                          const pat = patients.find(p => p.id === a.patient) || { name: 'Patient' };
                          return (
                            <div
                              key={a.id}
                              onClick={() => {
                                setRequestForm(prev => ({ ...prev, admission: a.id }));
                                setAdmissionSearch(`${pat.name} (ID: ${a.admission_id})`);
                                setShowAdmissionDropdown(false);
                              }}
                              style={{
                                padding: '10px 12px',
                                cursor: 'pointer',
                                borderBottom: '1px solid rgba(255,255,255,0.05)',
                                fontSize: '0.85rem',
                                color: '#fff',
                                transition: 'background 0.2s',
                                textAlign: 'left'
                              }}
                              onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.08)'}
                              onMouseLeave={(e) => e.target.style.background = 'transparent'}
                            >
                              {pat.name} (Admitted: {new Date(a.admission_date).toLocaleDateString()}) - Bed: {a.ward}/{a.bed_number}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {/* Final Diagnosis */}
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Final Diagnosis *</label>
                  <input
                    type="text"
                    placeholder="e.g. Recovered from Dengue Fever"
                    value={requestForm.final_diagnosis}
                    onChange={(e) => setRequestForm(prev => ({ ...prev, final_diagnosis: e.target.value }))}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                </div>

                {/* Follow-up Consultation Date */}
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Follow-up Consultation Date</label>
                  <input
                    type="date"
                    value={requestForm.follow_up_date}
                    onChange={(e) => setRequestForm(prev => ({ ...prev, follow_up_date: e.target.value }))}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                </div>
              </div>

              {/* Course Treatment Summary */}
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Hospital Treatment & Course Summary *</label>
                <textarea
                  rows={2}
                  placeholder="Summarize diagnostics course, administered iv drips, treatment timeline..."
                  value={requestForm.treatment_summary}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, treatment_summary: e.target.value }))}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                />
              </div>

              {/* Advice Notes */}
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Discharge Advice & Notes</label>
                <textarea
                  rows={2}
                  placeholder="Enter diet chart restrictions, activity guidelines..."
                  value={requestForm.discharge_notes}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, discharge_notes: e.target.value }))}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                />
              </div>

              {/* Discharge Medications */}
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Discharge Medications (Dosage & Instructions)</label>
                <textarea
                  rows={2}
                  style={{ fontFamily: 'monospace', width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  placeholder="e.g. Paracetamol 650mg -- 1-0-1 -- 5 days&#10;Amoxicillin 500mg -- 1-1-1 -- 7 days"
                  value={requestForm.prescribed_medicines}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, prescribed_medicines: e.target.value }))}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowRequestModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Initiate File</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COORDINATOR COMPLETING DISCHARGE FORMALITIES */}
      {showEditModal && selectedDischarge && (
        <div className="modal-backdrop">
          <div className="modal-content glass-panel" style={{ width: '500px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Complete Discharge Formalities</h3>
              <button onClick={() => setShowEditModal(false)} className="btn-close">&times;</button>
            </div>

            <form onSubmit={handleCompleteDischarge} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Review Card */}
              <div style={{ fontSize: '0.85rem', background: 'rgba(255,255,255,0.02)', padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                <strong>Patient:</strong> {patients.find(p => p.id === selectedDischarge.patient)?.name}<br/>
                <strong>Diagnosis:</strong> {selectedDischarge.final_diagnosis}<br/>
                <strong>Discharge Status:</strong> Approved by Clinical Specialist
              </div>

              <div>
                <label className="form-label">Final Billing Status *</label>
                <select
                  className="form-input"
                  value={completionForm.final_bill_status}
                  onChange={(e) => setCompletionForm(prev => ({ ...prev, final_bill_status: e.target.value }))}
                  required
                >
                  <option value="PAID">Paid / Cleared</option>
                  <option value="PENDING">Pending Insurance Clearance</option>
                  <option value="WAIVED">Waived / Complementary</option>
                </select>
              </div>

              <div>
                <label className="form-label">Discharge Checkout Date *</label>
                <input
                  type="date"
                  className="form-input"
                  value={completionForm.discharge_date}
                  onChange={(e) => setCompletionForm(prev => ({ ...prev, discharge_date: e.target.value }))}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                <button type="button" onClick={() => setShowEditModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Finalize Discharge</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* READ ONLY SUMMARY DETAILS MODAL */}
      {showViewModal && selectedDischarge && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '580px', padding: '24px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)', maxHeight: '90vh', overflowY: 'auto', marginTop: '200px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Discharge Summary Sheet</h2>
              <button onClick={() => setShowViewModal(false)} className="btn-close" style={{ background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.85rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div>
                  <strong>Discharge ID:</strong> {selectedDischarge.discharge_id}<br/>
                  <strong>Patient Name:</strong> {patients.find(p => p.id === selectedDischarge.patient)?.name}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <strong>Doctor:</strong> Dr. {doctors.find(d => d.id === selectedDischarge.doctor)?.name}<br/>
                  <strong>Bill Status:</strong> {selectedDischarge.final_bill_status}
                </div>
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 600 }}>Final Diagnosis</label>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                  {selectedDischarge.final_diagnosis}
                </div>
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 600 }}>Course Treatment Summary</label>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '6px', whiteSpace: 'pre-line' }}>
                  {selectedDischarge.treatment_summary}
                </div>
              </div>

              {selectedDischarge.discharge_notes && (
                <div>
                  <label className="form-label" style={{ fontWeight: 600 }}>Advice Notes</label>
                  <div style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '6px', whiteSpace: 'pre-line' }}>
                    {selectedDischarge.discharge_notes}
                  </div>
                </div>
              )}

              {selectedDischarge.prescribed_medicines && (
                <div>
                  <label className="form-label" style={{ fontWeight: 600 }}>Discharge Medications</label>
                  <pre style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '6px', margin: 0 }}>
                    {selectedDischarge.prescribed_medicines}
                  </pre>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '16px' }}>
              <button 
                onClick={() => handlePrintSummary(selectedDischarge)} 
                className="btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Printer size={14} />
                <span>Print Summary</span>
              </button>
              <button onClick={() => setShowViewModal(false)} className="btn-secondary">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DischargeMgmt;
