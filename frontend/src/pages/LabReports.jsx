import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import { 
  FileText, Plus, FileSpreadsheet, Eye, 
  Search, Calendar, User, HeartPulse, ShieldAlert, Upload, CheckCircle, Clock, Download
} from 'lucide-react';

const LabReports = () => {
  const { addNotification, activeRole, user } = useApp();
  const [labReports, setLabReports] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [showDoctorDropdown, setShowDoctorDropdown] = useState(false);

  // Role Checks
  const isCoordinator = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN'; // Primary: Medical Coordinator
  const isDoctor = activeRole === 'DOCTOR'; // Review: Doctor / Specialist
  const isCMO = activeRole === 'MANAGER'; // View: Chief Medical Officer
  const isRestricted = activeRole === 'SALES_EXECUTIVE'; // Front Desk (No access)

  // Form State for Doctor (Requesting Lab Test)
  const [requestForm, setRequestForm] = useState({
    patient: '',
    doctor: '',
    test_name: '',
    expected_report_date: '',
  });

  // Form State for Coordinator / Doctor (Updating Report)
  const [updateForm, setUpdateForm] = useState({
    status: 'PENDING',
    sample_collection_date: '',
    report_file_url: '',
    doctor_review_notes: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const reportsData = await apiService.getLabReports();
      const doctorsList = await apiService.getDoctors();
      const patientsList = await apiService.getCustomers();

      setLabReports(reportsData);
      setDoctors(doctorsList);
      setPatients(patientsList);

      // Auto-assign doctor if logged-in user is doctor
      if (activeRole === 'DOCTOR' && doctorsList.length > 0) {
        const loggedInDoctor = doctorsList.find(d => d.email === user?.email);
        if (loggedInDoctor) {
          setRequestForm(prev => ({ ...prev, doctor: loggedInDoctor.id }));
        }
      }
    } catch (err) {
      console.error(err);
      addNotification("Failed to load laboratory reports database", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isRestricted) {
      loadData();
    }
  }, [activeRole]);

  useEffect(() => {
    if (showRequestModal && activeRole === 'DOCTOR' && doctors.length > 0) {
      const loggedInDoctor = doctors.find(d => d.email === user?.email);
      if (loggedInDoctor) {
        setRequestForm(prev => ({ ...prev, doctor: loggedInDoctor.id }));
        setDoctorSearch(`Dr. ${loggedInDoctor.name} (${loggedInDoctor.specialization || 'Specialist'})`);
      }
    }
  }, [showRequestModal, activeRole, doctors, user]);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    if (!isDoctor && activeRole !== 'COMPANY_ADMIN' && activeRole !== 'SUPER_ADMIN') {
      addNotification("Only Doctors are authorized to request new laboratory investigations.", "error");
      return;
    }
    if (!requestForm.patient) {
      addNotification("Please select a patient", "warning");
      return;
    }
    try {
      await apiService.createLabReport({
        ...requestForm,
        status: 'PENDING'
      });
      addNotification("Laboratory investigation requested successfully", "success");
      setShowRequestModal(false);
      setRequestForm({
        patient: '',
        doctor: isDoctor ? (doctors.find(d => d.email === user?.email)?.id || '') : '',
        test_name: '',
        expected_report_date: '',
      });
      setPatientSearch('');
      setDoctorSearch('');
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to request lab test", "error");
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {};
      if (isCoordinator) {
        payload.status = updateForm.status;
        payload.sample_collection_date = updateForm.sample_collection_date;
        payload.report_file_url = updateForm.report_file_url;
      }
      if (isDoctor) {
        payload.doctor_review_notes = updateForm.doctor_review_notes;
      }

      await apiService.updateLabReport(selectedReport.id, payload);
      addNotification("Laboratory investigation details updated", "success");
      setShowEditModal(false);
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to update laboratory record", "error");
    }
  };

  const startUpdate = (report) => {
    setSelectedReport(report);
    setUpdateForm({
      status: report.status || 'PENDING',
      sample_collection_date: report.sample_collection_date || new Date().toISOString().split('T')[0],
      report_file_url: report.report_file_url || '',
      doctor_review_notes: report.doctor_review_notes || '',
    });
    setShowEditModal(true);
  };

  // Mock Upload Handler
  const simulateFileUpload = () => {
    const mockUrls = [
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      'https://www.orimi.com/pdf-test.pdf',
      'https://www.africau.edu/images/default/sample.pdf'
    ];
    const randomUrl = mockUrls[Math.floor(Math.random() * mockUrls.length)];
    setUpdateForm(prev => ({ ...prev, report_file_url: randomUrl, status: 'COMPLETED' }));
    addNotification("Report document uploaded successfully", "success");
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'COMPLETED':
        return { backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-success)' };
      case 'PROCESSING':
        return { backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent-primary)' };
      case 'SAMPLE_COLLECTED':
        return { backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--accent-warning)' };
      default:
        return { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-danger)' };
    }
  };

  const downloadReportPDF = (report) => {
    const patObj = patients.find(p => p.id === report.patient) || { name: 'Patient' };
    const docObj = doctors.find(d => d.id === report.doctor) || { name: 'Specialist' };
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const testRequestID = report.test_request_id || 'LAB-N/A';
    const reportDate = new Date().toLocaleDateString();
    const patientName = patObj.name;
    const patientID = (() => {
      const rawId = patObj.company_details?.patient_id || patObj.id || '';
      if (rawId && rawId.includes('-') && rawId.length > 20) {
        return 'PAT-' + rawId.split('-')[0].toUpperCase();
      }
      return rawId || 'PAT-N/A';
    })();
    const sampleDate = report.sample_collection_date || 'Awaiting';
    const docName = docObj.name;
    const testName = report.test_name;
    const statusColor = report.status === 'COMPLETED' ? '#10b981' : '#f59e0b';
    const statusName = (report.status || '').replace('_', ' ');
    const fileUrl = report.report_file_url || '';
    
    let reviewNotesHtml = '<div style="margin-top: 20px; font-size: 13px; color: #94a3b8; font-style: italic;">Awaiting doctor specialist clinical review.</div>';
    if (report.doctor_review_notes) {
      reviewNotesHtml = `
        <div class="notes-box">
          <div class="label" style="font-style: normal; not-italic; margin-bottom: 4px;">Specialist Review Notes:</div>
          <div class="value" style="font-size: 13px; font-weight: normal; color: #334155;">"${report.doctor_review_notes}"</div>
        </div>
      `;
    }

    const htmlContent = `
      <html>
        <head>
          <title>Lab Report - ${testRequestID}</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              color: #333333;
              margin: 40px;
              line-height: 1.6;
            }
            .header {
              display: flex;
              justify-content: space-between;
              border-bottom: 3px solid #0f172a;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .hospital-name {
              font-size: 24px;
              font-weight: bold;
              color: #0f172a;
            }
            .title {
              font-size: 20px;
              text-transform: uppercase;
              letter-spacing: 1px;
              font-weight: 600;
              margin-bottom: 20px;
              color: #1e293b;
              border-bottom: 1px solid #e2e8f0;
              padding-bottom: 8px;
            }
            .grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              margin-bottom: 30px;
            }
            .info-item {
              margin-bottom: 10px;
            }
            .label {
              font-size: 11px;
              text-transform: uppercase;
              color: #64748b;
              font-weight: 600;
            }
            .value {
              font-size: 14px;
              font-weight: 500;
              color: #0f172a;
            }
            .results-box {
              border: 1px solid #cbd5e1;
              border-radius: 8px;
              padding: 20px;
              background-color: #f8fafc;
              margin-bottom: 30px;
            }
            .notes-box {
              border-left: 4px solid #3b82f6;
              padding-left: 15px;
              margin-top: 20px;
              font-style: italic;
            }
            .footer {
              margin-top: 50px;
              border-top: 1px solid #e2e8f0;
              padding-top: 20px;
              display: flex;
              justify-content: space-between;
              font-size: 12px;
              color: #64748b;
            }
            .btn-print {
              background-color: #0f172a;
              color: white;
              border: none;
              padding: 10px 20px;
              border-radius: 6px;
              font-weight: 600;
              cursor: pointer;
              margin-bottom: 20px;
            }
            @media print {
              .btn-print {
                display: none;
              }
              body {
                margin: 20px;
              }
            }
          </style>
        </head>
        <body>
          <button class="btn-print" onclick="window.print()">Print / Download PDF</button>
          
          <div class="header">
            <div>
              <div class="hospital-name">🏥 Apex Healthcare Labs</div>
              <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Apex Multi-Speciality Medical Hub & Diagnostics</div>
            </div>
            <div style="text-align: right; font-size: 13px; color: #475569;">
              <div><strong>Request ID:</strong> ${testRequestID}</div>
              <div><strong>Date:</strong> ${reportDate}</div>
            </div>
          </div>

          <div class="title">Lab Investigation Report</div>

          <div class="grid">
            <div>
              <div class="info-item">
                <div class="label">Patient Name</div>
                <div class="value">${patientName}</div>
              </div>
              <div class="info-item">
                <div class="label">Patient ID</div>
                <div class="value">${patientID}</div>
              </div>
              <div class="info-item">
                <div class="label">Sample Collection Date</div>
                <div class="value">${sampleDate}</div>
              </div>
            </div>
            <div>
              <div class="info-item">
                <div class="label">Prescribed By</div>
                <div class="value">Dr. ${docName}</div>
              </div>
              <div class="info-item">
                <div class="label">Investigation Test</div>
                <div class="value">${testName}</div>
              </div>
              <div class="info-item">
                <div class="label">Report Status</div>
                <div class="value" style="font-weight: bold; color: ${statusColor}">${statusName}</div>
              </div>
            </div>
          </div>

          <div class="title">Test Findings & Results</div>
          
          <div class="results-box">
            <div style="font-weight: 600; margin-bottom: 8px; color: #1e293b;">Uploaded Document Path / Reference:</div>
            <div style="font-family: monospace; font-size: 13px; color: #475569; margin-bottom: 20px; word-break: break-all;">${fileUrl}</div>
            
            <div class="label" style="margin-top: 15px;">Clinical Status</div>
            <div class="value" style="margin-top: 4px;">Investigation completed and sample processed. All vital statistics evaluated.</div>

            ${reviewNotesHtml}
          </div>

          <div class="footer">
            <div>Verified By: Apex Diagnostic Laboratory Service</div>
            <div>Generated automatically via Zenelait CRM Health System</div>
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 300);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const filteredReports = labReports.filter(r => {
    const patObj = patients.find(pat => pat.id === r.patient) || { name: '' };
    const docObj = doctors.find(doc => doc.id === r.doctor) || { name: '' };
    return (
      patObj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.test_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      docObj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.test_request_id && r.test_request_id.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  // Access Denied Render
  if (isRestricted) {
    return (
      <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', minHeight: '300px' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-danger)' }}>
          <ShieldAlert size={32} />
        </div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Access Restricted</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '380px', lineHeight: '1.5' }}>
          Front Desk Officers do not have clearance to access clinical laboratory report repositories. Please contact clinical administration.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>Lab Investigations & Reports</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Log patient requests, upload diagnostics documents, and enter specialist review notes.</p>
        </div>
        {(isDoctor || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN') && (
          <button 
            onClick={() => setShowRequestModal(true)} 
            className="btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} />
            <span>Request Investigation</span>
          </button>
        )}
      </div>

      {/* CMO / View Only banner */}
      {isCMO && (
        <div className="glass-panel" style={{ padding: '12px 16px', borderLeft: '3px solid var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Clock size={18} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            You are logged in with clinical review clearance. Laboratory databases are read-only.
          </span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '36px', width: '100%' }}
            placeholder="Search reports by Request ID, Patient, Doctor or Test Name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Main Table Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading laboratory database...</div>
      ) : filteredReports.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
          No records match your query.
        </div>
      ) : (
        <div className="glass-panel" style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ padding: '12px', textAlign: 'left' }}>Request ID</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Patient Details</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Test details</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Specialist Doctor</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Expected Date</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map(report => {
                const patObj = patients.find(p => p.id === report.patient) || { name: 'Patient' };
                const docObj = doctors.find(d => d.id === report.doctor) || { name: 'Specialist' };
                return (
                  <tr key={report.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>{report.test_request_id || 'LAB-N/A'}</td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{patObj.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {patObj.id?.slice(0, 8)}</div>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontWeight: 600 }}>{report.test_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sample: {report.sample_collection_date || 'Awaiting'}</div>
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.85rem' }}>Dr. {docObj.name}</td>
                    <td style={{ padding: '12px', fontSize: '0.85rem' }}>{report.expected_report_date || 'N/A'}</td>
                    <td style={{ padding: '12px' }}>
                      <span className="badge" style={getStatusBadgeStyle(report.status)}>
                        {report.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        {(isCoordinator || isDoctor) && (
                          <button 
                            onClick={() => startUpdate(report)}
                            className="btn-secondary" 
                            style={{ padding: '6px', color: 'var(--accent-primary)' }}
                            title={isCoordinator ? "Upload & Manage" : "Review Report"}
                          >
                            <FileSpreadsheet size={14} />
                          </button>
                        )}
                        {report.report_file_url && (
                          <button 
                            onClick={() => downloadReportPDF(report)}
                            className="btn-secondary" 
                            style={{ padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            title="Download PDF"
                          >
                            <Download size={14} />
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

      {/* REQUEST LAB TEST MODAL (DOCTORS ONLY) */}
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
                <HeartPulse style={{ color: 'var(--accent-primary)' }} />
                <span>Request Lab Investigation</span>
              </h2>
              <button onClick={() => setShowRequestModal(false)} className="btn-close" style={{ background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>

            <form onSubmit={handleRequestSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                
                {/* Select Patient (Searchable) */}
                <div style={{ position: 'relative' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Select Patient *</label>
                  <input
                    type="text"
                    placeholder="Type to search patient..."
                    value={patientSearch}
                    onFocus={() => setShowPatientDropdown(true)}
                    onChange={(e) => {
                      setPatientSearch(e.target.value);
                      setShowPatientDropdown(true);
                      if (!e.target.value) {
                        setRequestForm(prev => ({ ...prev, patient: '' }));
                      }
                    }}
                    required={!requestForm.patient}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                  {showPatientDropdown && (
                    <>
                      <div
                        onClick={() => setShowPatientDropdown(false)}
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
                        {patients.filter(p =>
                          p.name?.toLowerCase().includes(patientSearch.toLowerCase()) ||
                          p.phone?.includes(patientSearch)
                        ).length === 0 ? (
                          <div style={{ padding: '10px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No patients found</div>
                        ) : (
                          patients.filter(p =>
                            p.name?.toLowerCase().includes(patientSearch.toLowerCase()) ||
                            p.phone?.includes(patientSearch)
                          ).map(p => (
                            <div
                              key={p.id}
                              onClick={() => {
                                setRequestForm(prev => ({ ...prev, patient: p.id }));
                                setPatientSearch(`${p.name} (${p.phone})`);
                                setShowPatientDropdown(false);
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
                              {p.name} ({p.phone})
                            </div>
                          ))
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Select Doctor (Searchable) */}
                <div style={{ position: 'relative' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Specialist Doctor *</label>
                  <input
                    type="text"
                    placeholder="Type to search doctor..."
                    value={doctorSearch}
                    onFocus={() => !isDoctor && setShowDoctorDropdown(true)}
                    onChange={(e) => {
                      setDoctorSearch(e.target.value);
                      setShowDoctorDropdown(true);
                      if (!e.target.value) {
                        setRequestForm(prev => ({ ...prev, doctor: '' }));
                      }
                    }}
                    required={!requestForm.doctor}
                    disabled={isDoctor}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                  {showDoctorDropdown && !isDoctor && (
                    <>
                      <div
                        onClick={() => setShowDoctorDropdown(false)}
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
                        {doctors.filter(d =>
                          d.name?.toLowerCase().includes(doctorSearch.toLowerCase()) ||
                          d.specialization?.toLowerCase().includes(doctorSearch.toLowerCase())
                        ).length === 0 ? (
                          <div style={{ padding: '10px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No doctors found</div>
                        ) : (
                          doctors.filter(d =>
                            d.name?.toLowerCase().includes(doctorSearch.toLowerCase()) ||
                            d.specialization?.toLowerCase().includes(doctorSearch.toLowerCase())
                          ).map(d => (
                            <div
                              key={d.id}
                              onClick={() => {
                                setRequestForm(prev => ({ ...prev, doctor: d.id }));
                                setDoctorSearch(`Dr. ${d.name} (${d.specialization || 'Specialist'})`);
                                setShowDoctorDropdown(false);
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
                              Dr. {d.name} ({d.specialization || 'Specialist'})
                            </div>
                          ))
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Test Name */}
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Test Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Complete Blood Count (CBC), Thyroid Profile"
                    value={requestForm.test_name}
                    onChange={(e) => setRequestForm(prev => ({ ...prev, test_name: e.target.value }))}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                </div>

                {/* Expected Report Date */}
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Expected Report Date *</label>
                  <input
                    type="date"
                    value={requestForm.expected_report_date}
                    onChange={(e) => setRequestForm(prev => ({ ...prev, expected_report_date: e.target.value }))}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                </div>

              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowRequestModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT/UPDATE LAB REPORT MODAL */}
      {showEditModal && selectedReport && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', maxHeight: '85vh', overflowY: 'auto', padding: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>
              {isCoordinator ? "Manage Lab Record" : "Review Lab Report"}
            </h3>

            <form onSubmit={handleUpdateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              
              {/* Patient Card Info */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '4px' }}>
                <div>
                  <strong>Request ID:</strong> {selectedReport.test_request_id}<br/>
                  <strong>Patient:</strong> {patients.find(p => p.id === selectedReport.patient)?.name}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <strong>Test Name:</strong> {selectedReport.test_name}<br/>
                  <strong>Doctor:</strong> Dr. {doctors.find(d => d.id === selectedReport.doctor)?.name}
                </div>
              </div>

              {/* Coordinator Specific Inputs */}
              {isCoordinator && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '4px' }}>
                  <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-primary)', fontWeight: 600 }}>Lab Status & File Upload</h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Report Status *</label>
                      <select
                        className="form-input"
                        style={{ width: '100%' }}
                        value={updateForm.status}
                        onChange={(e) => setUpdateForm(prev => ({ ...prev, status: e.target.value }))}
                        required
                      >
                        <option value="PENDING">Pending</option>
                        <option value="SAMPLE_COLLECTED">Sample Collected</option>
                        <option value="PROCESSING">Processing</option>
                        <option value="COMPLETED">Completed</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Sample Collection Date</label>
                      <input
                        type="date"
                        className="form-input"
                        style={{ width: '100%' }}
                        value={updateForm.sample_collection_date}
                        onChange={(e) => setUpdateForm(prev => ({ ...prev, sample_collection_date: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Report PDF URL / Document Path</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        className="form-input"
                        style={{ flex: 1 }}
                        placeholder="http://domain.com/report.pdf"
                        value={updateForm.report_file_url}
                        onChange={(e) => setUpdateForm(prev => ({ ...prev, report_file_url: e.target.value }))}
                      />
                      <button 
                        type="button" 
                        onClick={simulateFileUpload}
                        className="btn-secondary" 
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}
                      >
                        <Upload size={14} />
                        <span>Mock Upload</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Doctor Specific Inputs (Review notes) */}
              {(isDoctor || isCoordinator) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-primary)', fontWeight: 600 }}>Doctor Review & Notes</h4>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Specialist Review Comments</label>
                    <textarea
                      className="form-input"
                      style={{ width: '100%' }}
                      rows={3}
                      placeholder={isDoctor ? "Write patient clinical evaluation of the report results..." : "Review notes can only be entered by clinical doctors."}
                      value={updateForm.doctor_review_notes}
                      onChange={(e) => setUpdateForm(prev => ({ ...prev, doctor_review_notes: e.target.value }))}
                      disabled={!isDoctor}
                    />
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowEditModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default LabReports;
