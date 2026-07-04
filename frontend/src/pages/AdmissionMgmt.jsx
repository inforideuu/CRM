import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import { 
  UserCheck, Plus, Printer, Eye, Search, Calendar, User, 
  HeartPulse, ShieldAlert, CheckCircle, XCircle, AlertCircle, Bed, Clock
} from 'lucide-react';

const AdmissionMgmt = () => {
  const { addNotification, activeRole, user } = useApp();
  const [admissions, setAdmissions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [selectedAdmission, setSelectedAdmission] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [isRecommendationMode, setIsRecommendationMode] = useState(false);
  const [patientSearch, setPatientSearch] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [showDoctorDropdown, setShowDoctorDropdown] = useState(false);
  const [recommendedId, setRecommendedId] = useState(null);

  // Bed configuration
  const TOTAL_BEDS = Number(localStorage.getItem('crm_total_beds')) || 50;

  // Roles control
  const isFrontDesk = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN'; // Primary
  const isCoordinator = activeRole === 'SUPPORT_EXECUTIVE'; // Review
  const isCMO = activeRole === 'MANAGER'; // View Only
  const isDoctor = activeRole === 'DOCTOR'; // View Only / Doctor check

  // Form State
  const [formData, setFormData] = useState({
    patient: '',
    admission_date: new Date().toISOString().slice(0, 16), // datetime-local format
    department: 'General Medicine',
    doctor: '',
    ward: 'General Ward A',
    room: '101',
    bed_number: '12',
    admission_reason: '',
    admission_status: 'PENDING',
    emergency_admission: false
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const admsData = await apiService.getAdmissions();
      const docsData = await apiService.getDoctors();
      const patientsData = await apiService.getCustomers();

      setAdmissions(admsData);
      setDoctors(docsData);
      setPatients(patientsData);
    } catch (err) {
      console.error(err);
      addNotification("Failed to load admissions database", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  useEffect(() => {
    if (showAdmitModal && isRecommendationMode && activeRole === 'DOCTOR' && doctors.length > 0) {
      const loggedInDoctor = doctors.find(d => d.email === user?.email);
      if (loggedInDoctor) {
        setFormData(prev => ({ ...prev, doctor: loggedInDoctor.id }));
        setDoctorSearch(`Dr. ${loggedInDoctor.name} (${loggedInDoctor.specialization || 'Specialist'})`);
      }
    }
  }, [showAdmitModal, isRecommendationMode, activeRole, doctors, user]);

  const handleAdmitSubmit = async (e) => {
    e.preventDefault();
    if (!isFrontDesk && !isDoctor) {
      addNotification("Only authorised staff can log clinical admissions.", "error");
      return;
    }

    // Business Rule: One patient cannot have multiple active admissions
    const activeAdmission = admissions.find(
      a => a.patient === formData.patient && a.admission_status === 'ADMITTED' && a.id !== recommendedId
    );
    if (activeAdmission) {
      addNotification("Patient already has an active inpatient admission.", "error");
      return;
    }

    try {
      const payload = {
        ...formData,
        admission_status: isRecommendationMode ? 'RECOMMENDED' : 'ADMITTED'
      };
      
      if (isRecommendationMode) {
        payload.ward = '';
        payload.room = '';
        payload.bed_number = '';
      }

      if (recommendedId) {
        await apiService.updateAdmission(recommendedId, {
          ...payload,
          admission_status: 'ADMITTED'
        });
        addNotification("Clinical recommendation processed to active admission successfully", "success");
      } else {
        await apiService.createAdmission(payload);
        addNotification(
          isRecommendationMode 
            ? "Admission recommendation submitted successfully" 
            : "Patient admission registered successfully", 
          "success"
        );
      }

      setShowAdmitModal(false);
      setIsRecommendationMode(false);
      setRecommendedId(null);
      setPatientSearch('');
      setDoctorSearch('');
      setFormData({
        patient: '',
        admission_date: new Date().toISOString().slice(0, 16),
        department: 'General Medicine',
        doctor: '',
        ward: 'General Ward A',
        room: '101',
        bed_number: '12',
        admission_reason: '',
        admission_status: 'PENDING',
        emergency_admission: false
      });
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to submit admission file", "error");
    }
  };

  const handleStatusUpdate = async (admissionId, newStatus) => {
    try {
      await apiService.updateAdmission(admissionId, { admission_status: newStatus });
      addNotification(`Admission status updated to ${newStatus}`, "success");
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to update status", "error");
    }
  };

  const handlePrintSlip = (adm) => {
    const patObj = patients.find(p => p.id === adm.patient) || { name: 'Patient', phone: 'N/A' };
    const docObj = doctors.find(d => d.id === adm.doctor) || { name: 'Doctor' };

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Admission Slip - ${adm.admission_id || 'Slip'}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #333; padding: 30px; line-height: 1.6; }
            .slip { border: 2px solid #333; padding: 25px; max-width: 600px; margin: 0 auto; border-radius: 8px; }
            .header { text-align: center; border-bottom: 2px double #333; padding-bottom: 12px; margin-bottom: 20px; }
            .title { font-size: 20px; font-weight: bold; letter-spacing: 1px; }
            .row { display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px dashed #eee; padding-bottom: 4px; }
            .label { font-weight: bold; }
            .value { text-align: right; }
            .emergency { color: red; font-weight: bold; text-align: center; border: 1px solid red; padding: 4px; margin: 10px 0; border-radius: 4px; }
            .footer { text-align: center; margin-top: 40px; font-size: 11px; color: #777; border-top: 1px solid #ccc; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="slip">
            <div class="header">
              <div class="title">ZENELAIT HEALTHCARE CENTER</div>
              <div style="font-size: 12px;">Inpatient Admission Slip</div>
            </div>
            
            ${adm.emergency_admission ? '<div class="emergency">CRITICAL: EMERGENCY ADMISSION</div>' : ''}

            <div class="row">
              <span class="label">Admission ID:</span>
              <span class="value">${adm.admission_id || 'AWAITING'}</span>
            </div>
            <div class="row">
              <span class="label">Patient Name:</span>
              <span class="value">${patObj.name}</span>
            </div>
            <div class="row">
              <span class="label">Admission Time:</span>
              <span class="value">${new Date(adm.admission_date).toLocaleString()}</span>
            </div>
            <div class="row">
              <span class="label">Department:</span>
              <span class="value">${adm.department}</span>
            </div>
            <div class="row">
              <span class="label">Admitting Doctor:</span>
              <span class="value">Dr. ${docObj.name}</span>
            </div>
            <div class="row">
              <span class="label">Location:</span>
              <span class="value">${adm.ward} - Room ${adm.room} (Bed ${adm.bed_number})</span>
            </div>
            <div class="row">
              <span class="label">Reason for Admission:</span>
              <span class="value">${adm.admission_reason || 'Under Evaluation'}</span>
            </div>
            
            <div class="footer">
              Thank you. Zenelait Clinical Reception Desk.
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

  // Dashboard Metrics Calculation
  const occupiedBeds = admissions.filter(a => a.admission_status === 'ADMITTED').length;
  const availableBeds = TOTAL_BEDS - occupiedBeds;
  const pendingAdmissions = admissions.filter(a => a.admission_status === 'PENDING').length;
  
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const todayAdmissions = admissions.filter(a => new Date(a.admission_date).getTime() >= todayStart).length;

  const filteredAdmissions = admissions.filter(a => a.admission_status !== 'RECOMMENDED' && a.admission_status !== 'DISCHARGED' && a.admission_status !== 'CANCELLED').filter(a => {
    const patObj = patients.find(p => p.id === a.patient) || { name: '' };
    return (
      patObj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.admission_id && a.admission_id.toLowerCase().includes(searchQuery.toLowerCase())) ||
      a.department.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>Inpatient Admissions Management</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Manage patient check-ins, allocate beds, and issue medical admission slips.</p>
        </div>
        {isFrontDesk && (
          <button 
            onClick={() => {
              setIsRecommendationMode(false);
              setRecommendedId(null);
              setShowAdmitModal(true);
            }} 
            className="btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} />
            <span>Admit Patient</span>
          </button>
        )}
        {isDoctor && (
          <button 
            onClick={() => {
              setIsRecommendationMode(true);
              setRecommendedId(null);
              setShowAdmitModal(true);
            }} 
            className="btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} />
            <span>Recommend Admission</span>
          </button>
        )}
      </div>

      {/* Grid Dashboard Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        
        {/* Today's Admissions */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)' }}>
            <Calendar size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Today's Admissions</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{todayAdmissions}</div>
          </div>
        </div>

        {/* Occupied Beds */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', color: 'var(--accent-danger)' }}>
            <Bed size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Occupied Beds</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{occupiedBeds} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>/ {TOTAL_BEDS}</span></div>
          </div>
        </div>

        {/* Available Beds */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-success)' }}>
            <Bed size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Available Beds</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{availableBeds}</div>
          </div>
        </div>

        {/* Pending Admissions */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(245,158,11,0.1)', color: 'var(--accent-warning)' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pending Admissions</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{pendingAdmissions}</div>
          </div>
        </div>
      </div>

      {/* Recommended Admissions Section */}
      {admissions.filter(a => a.admission_status === 'RECOMMENDED').length > 0 && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', borderLeft: '4px solid var(--accent-warning)', borderRadius: '16px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={20} style={{ color: 'var(--accent-warning)' }} />
            <span>Doctor Admission Recommendations Queue ({admissions.filter(a => a.admission_status === 'RECOMMENDED').length})</span>
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            The following patients have been clinically recommended for inpatient admission by consulting specialist doctors. Front desk officers must allocate beds and process their admissions.
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '10px', textAlign: 'left', fontSize: '0.8rem' }}>Patient</th>
                  <th style={{ padding: '10px', textAlign: 'left', fontSize: '0.8rem' }}>Recommending Doctor</th>
                  <th style={{ padding: '10px', textAlign: 'left', fontSize: '0.8rem' }}>Department</th>
                  <th style={{ padding: '10px', textAlign: 'left', fontSize: '0.8rem' }}>Clinical Reason</th>
                  <th style={{ padding: '10px', textAlign: 'left', fontSize: '0.8rem' }}>Classification</th>
                  {isFrontDesk && <th style={{ padding: '10px', textAlign: 'right', fontSize: '0.8rem' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {admissions.filter(a => a.admission_status === 'RECOMMENDED').map(a => {
                  const pat = patients.find(p => p.id === a.patient) || { name: 'Unknown' };
                  const doc = doctors.find(d => d.id === a.doctor) || { name: 'Unknown' };
                  return (
                    <tr key={a.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '10px' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{pat.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{pat.phone}</div>
                      </td>
                      <td style={{ padding: '10px', fontSize: '0.85rem' }}>Dr. {doc.name}</td>
                      <td style={{ padding: '10px', fontSize: '0.85rem' }}>{a.department}</td>
                      <td style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{a.admission_reason}</td>
                      <td style={{ padding: '10px' }}>
                        {a.emergency_admission ? (
                          <span style={{ fontSize: '0.72rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-danger)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>EMERGENCY</span>
                        ) : (
                          <span style={{ fontSize: '0.72rem', background: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-muted)', padding: '2px 8px', borderRadius: '4px' }}>ROUTINE</span>
                        )}
                      </td>
                      {isFrontDesk && (
                        <td style={{ padding: '10px', textAlign: 'right' }}>
                          <button
                            className="btn-primary"
                            style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px' }}
                            onClick={() => {
                              setFormData({
                                patient: a.patient,
                                admission_date: a.admission_date ? a.admission_date.slice(0, 16) : new Date().toISOString().slice(0, 16),
                                department: a.department,
                                doctor: a.doctor,
                                ward: 'General Ward A',
                                room: '101',
                                bed_number: '12',
                                admission_reason: a.admission_reason,
                                admission_status: 'PENDING',
                                emergency_admission: a.emergency_admission
                              });
                              setPatientSearch(`${pat.name} (${pat.phone || ''})`);
                              const docObj = doctors.find(d => d.id === a.doctor);
                              if (docObj) {
                                setDoctorSearch(`Dr. ${docObj.name} (${docObj.specialization || ''})`);
                              }
                              setRecommendedId(a.id);
                              setIsRecommendationMode(false);
                              setShowAdmitModal(true);
                            }}
                          >
                            Assign Bed & Admit
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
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
            placeholder="Search admissions by Patient, ID or Department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Admissions Table List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading admissions list...</div>
      ) : filteredAdmissions.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
          No admissions logged matching query.
        </div>
      ) : (
        <div className="glass-panel" style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ padding: '12px', textAlign: 'left' }}>Admission ID</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Patient Details</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Date & Time</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Location Allocated</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Classification</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAdmissions.map(adm => {
                const patObj = patients.find(p => p.id === adm.patient) || { name: 'Patient' };
                return (
                  <tr key={adm.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>{adm.admission_id || 'PENDING'}</td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{patObj.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Dept: {adm.department}</div>
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.85rem' }}>
                      {new Date(adm.admission_date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.85rem' }}>
                      {adm.ward} (R: {adm.room}, B: {adm.bed_number})
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span className="badge" style={{
                        backgroundColor: adm.admission_status === 'ADMITTED' ? 'rgba(16,185,129,0.1)' : adm.admission_status === 'CANCELLED' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                        color: adm.admission_status === 'ADMITTED' ? 'var(--accent-success)' : adm.admission_status === 'CANCELLED' ? 'var(--accent-danger)' : 'var(--accent-warning)'
                      }}>
                        {adm.admission_status}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      {adm.emergency_admission ? (
                        <span className="badge" style={{ backgroundColor: 'rgba(239,68,68,0.15)', color: 'var(--accent-danger)', fontSize: '0.72rem', border: '1px solid rgba(239,68,68,0.3)' }}>
                          EMERGENCY
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Routine</span>
                      )}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={() => { setSelectedAdmission(adm); setShowViewModal(true); }}
                          className="btn-secondary" 
                          style={{ padding: '6px' }}
                          title="View Info"
                        >
                          <Eye size={14} />
                        </button>
                        <button 
                          onClick={() => handlePrintSlip(adm)}
                          className="btn-secondary" 
                          style={{ padding: '6px', color: 'var(--accent-primary)' }}
                          title="Print Admission Slip"
                        >
                          <Printer size={14} />
                        </button>
                        {(isCoordinator || isFrontDesk) && adm.admission_status === 'PENDING' && (
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button 
                              onClick={() => handleStatusUpdate(adm.id, 'ADMITTED')}
                              className="btn-secondary" 
                              style={{ padding: '6px', color: 'var(--accent-success)' }}
                              title="Confirm Check-in"
                            >
                              <CheckCircle size={14} />
                            </button>
                            <button 
                              onClick={() => handleStatusUpdate(adm.id, 'CANCELLED')}
                              className="btn-secondary" 
                              style={{ padding: '6px', color: 'var(--accent-danger)' }}
                              title="Cancel Admission"
                            >
                              <XCircle size={14} />
                            </button>
                          </div>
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

      {showAdmitModal && (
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
                <UserCheck style={{ color: 'var(--accent-primary)' }} />
                <span>{isRecommendationMode ? 'Recommend Clinical Inpatient Admission' : 'Register Patient Inpatient Admission'}</span>
              </h2>
              <button onClick={() => setShowAdmitModal(false)} className="btn-close" style={{ background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>

            <form onSubmit={handleAdmitSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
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
                        setFormData(prev => ({ ...prev, patient: '' }));
                      }
                    }}
                    required={!formData.patient}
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
                                setFormData(prev => ({ ...prev, patient: p.id }));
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

                {/* Admission Date & Time */}
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Admission Date & Time *</label>
                  <input
                    type="datetime-local"
                    name="admission_date"
                    value={formData.admission_date}
                    onChange={handleInputChange}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                </div>

                {/* Department */}
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Department *</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  >
                    <option value="General Medicine">General Medicine</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="ICU / CCU">ICU / CCU</option>
                  </select>
                </div>

                {/* Select Doctor (Searchable) */}
                <div style={{ position: 'relative' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Doctor Assigned *</label>
                  <input
                    type="text"
                    placeholder="Type to search doctor..."
                    value={doctorSearch}
                    onFocus={() => !(isRecommendationMode && isDoctor) && setShowDoctorDropdown(true)}
                    onChange={(e) => {
                      setDoctorSearch(e.target.value);
                      setShowDoctorDropdown(true);
                      if (!e.target.value) {
                        setFormData(prev => ({ ...prev, doctor: '' }));
                      }
                    }}
                    required={!formData.doctor}
                    disabled={isRecommendationMode && isDoctor}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                  {showDoctorDropdown && !(isRecommendationMode && isDoctor) && (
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
                                setFormData(prev => ({ ...prev, doctor: d.id }));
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

                {/* Ward and Room Allocation (Hidden for Recommendation mode) */}
                {!isRecommendationMode && (
                  <>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Ward *</label>
                      <select
                        name="ward"
                        value={formData.ward}
                        onChange={handleInputChange}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                      >
                        <option value="General Ward A">General Ward A</option>
                        <option value="General Ward B">General Ward B</option>
                        <option value="ICU Unit 1">ICU Unit 1</option>
                        <option value="Pediatric Wing">Pediatric Wing</option>
                        <option value="Special Private Rooms">Special Private Rooms</option>
                      </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Room *</label>
                        <input
                          type="text"
                          name="room"
                          value={formData.room}
                          onChange={handleInputChange}
                          required
                          style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Bed No. *</label>
                        <input
                          type="text"
                          name="bed_number"
                          value={formData.bed_number}
                          onChange={handleInputChange}
                          required
                          style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                        />
                      </div>
                    </div>
                  </>
                )}

              </div>

              {/* Reason for Admission */}
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Reason for Admission *</label>
                <textarea
                  name="admission_reason"
                  rows={2}
                  placeholder="Clinical diagnostic symptoms demanding admission..."
                  value={formData.admission_reason}
                  onChange={handleInputChange}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                />
              </div>

              {/* Emergency Switch */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <input
                  type="checkbox"
                  id="emergency_admission"
                  name="emergency_admission"
                  checked={formData.emergency_admission}
                  onChange={handleInputChange}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <label htmlFor="emergency_admission" style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--accent-danger)', cursor: 'pointer' }}>
                  This is a critical Emergency Admission
                </label>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowAdmitModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{isRecommendationMode ? 'Submit Recommendation' : 'Register Admission'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW DETAILS MODAL */}
      {showViewModal && selectedAdmission && (
        <div className="modal-backdrop">
          <div className="modal-content glass-panel" style={{ width: '500px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Inpatient Admission Summary</h3>
              <button onClick={() => setShowViewModal(false)} className="btn-close">&times;</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Admission ID:</span>
                <strong>{selectedAdmission.admission_id || 'PENDING'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Patient Name:</span>
                <strong>{patients.find(p => p.id === selectedAdmission.patient)?.name}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Assigned Doctor:</span>
                <strong>Dr. {doctors.find(d => d.id === selectedAdmission.doctor)?.name}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Department:</span>
                <strong>{selectedAdmission.department}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Allocated Location:</span>
                <strong>{selectedAdmission.ward} (Room {selectedAdmission.room}, Bed {selectedAdmission.bed_number})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Status:</span>
                <span className="badge" style={{
                  backgroundColor: selectedAdmission.admission_status === 'ADMITTED' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                  color: selectedAdmission.admission_status === 'ADMITTED' ? 'var(--accent-success)' : 'var(--accent-warning)'
                }}>
                  {selectedAdmission.admission_status}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Admission Reason:</span>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  {selectedAdmission.admission_reason}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <button 
                onClick={() => handlePrintSlip(selectedAdmission)} 
                className="btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Printer size={14} />
                <span>Print Slip</span>
              </button>
              <button onClick={() => setShowViewModal(false)} className="btn-secondary">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdmissionMgmt;
