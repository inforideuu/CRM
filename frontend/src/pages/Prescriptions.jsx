import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import {
  FileText, Plus, Trash2, Printer, Download, Eye,
  Search, Calendar, User, HeartPulse, ShieldAlert, FilePlus, Pencil
} from 'lucide-react';

const Prescriptions = () => {
  const { addNotification, activeRole, user } = useApp();
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [showDoctorDropdown, setShowDoctorDropdown] = useState(false);

  // Role checks
  const isDoctor = activeRole === 'DOCTOR' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
  const isViewOnly = activeRole === 'MANAGER' || activeRole === 'SUPPORT_EXECUTIVE'; // CMO & Coordinator
  const isRestricted = activeRole === 'SALES_EXECUTIVE'; // Front Desk

  // New Prescription Form State
  const [formData, setFormData] = useState({
    patient: '',
    doctor: '',
    visit_date: new Date().toISOString().split('T')[0],
    diagnosis: '',
    symptoms: '',
    treatment_notes: '',
    follow_up_date: '',
  });

  const [medicines, setMedicines] = useState([
    { name: '', dosage: '', frequency: 'Once daily', duration: '5 days', foodRelation: 'After Food' }
  ]);

  const loadData = async () => {
    setLoading(true);
    try {
      const records = await apiService.getMedicalRecords();
      const doctorsList = await apiService.getDoctors();
      const patientsList = await apiService.getCustomers();

      // Filter medical records that contain prescribed medicines
      const presData = records.filter(r => r.prescribed_medicines);
      setPrescriptions(presData);
      setDoctors(doctorsList);
      setPatients(patientsList);

      // Auto-assign doctor if logged-in user is a doctor
      if (activeRole === 'DOCTOR' && doctorsList.length > 0) {
        const loggedInDoctor = doctorsList.find(d => d.email === user?.email);
        if (loggedInDoctor) {
          setFormData(prev => ({ ...prev, doctor: loggedInDoctor.id }));
        }
      }
    } catch (err) {
      console.error(err);
      addNotification("Failed to load prescription ledger", "error");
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
    if (showCreateModal && activeRole === 'DOCTOR' && doctors.length > 0 && !editingId) {
      const loggedInDoctor = doctors.find(d => d.email === user?.email);
      if (loggedInDoctor) {
        setFormData(prev => ({ ...prev, doctor: loggedInDoctor.id }));
        setDoctorSearch(`Dr. ${loggedInDoctor.name} (${loggedInDoctor.specialization || 'Specialist'})`);
      }
    }
  }, [showCreateModal, activeRole, doctors, user, editingId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleMedicineChange = (index, field, value) => {
    const nextMed = [...medicines];
    nextMed[index][field] = value;
    setMedicines(nextMed);
  };

  const addMedicineRow = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: 'Once daily', duration: '5 days', foodRelation: 'After Food' }]);
  };

  const removeMedicineRow = (index) => {
    if (medicines.length === 1) return;
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isDoctor) {
      addNotification("Only Doctors are authorized to issue prescriptions.", "error");
      return;
    }
    if (!formData.patient) {
      addNotification("Please select a patient", "warning");
      return;
    }
    if (!formData.doctor) {
      addNotification("Please select an issuing doctor", "warning");
      return;
    }
    if (medicines.some(m => !m.name || !m.dosage)) {
      addNotification("Please fill in Medicine Name and Dosage for all rows", "warning");
      return;
    }

    try {
      const payload = {
        ...formData,
        prescribed_medicines: JSON.stringify(medicines)
      };
      if (!payload.follow_up_date) {
        payload.follow_up_date = '';
      }

      if (editingId) {
        await apiService.updateMedicalRecord(editingId, payload);
        addNotification("Prescription updated successfully", "success");
      } else {
        await apiService.createMedicalRecord(payload);
        addNotification("Prescription issued successfully", "success");
      }

      setShowCreateModal(false);
      setEditingId(null);
      setPatientSearch('');
      setDoctorSearch('');

      // Reset form
      setFormData({
        patient: '',
        doctor: '',
        visit_date: new Date().toISOString().split('T')[0],
        diagnosis: '',
        symptoms: '',
        treatment_notes: '',
        follow_up_date: '',
      });
      setMedicines([{ name: '', dosage: '', frequency: 'Once daily', duration: '5 days', foodRelation: 'After Food' }]);
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to record prescription", "error");
    }
  };

  const handleDeletePrescription = async () => {
    if (!window.confirm("Are you sure you want to delete this prescription?")) return;
    try {
      await apiService.deleteMedicalRecord(editingId);
      addNotification("Prescription deleted successfully", "success");
      setShowCreateModal(false);
      setEditingId(null);
      setPatientSearch('');
      setDoctorSearch('');
      setFormData({
        patient: '',
        doctor: '',
        visit_date: new Date().toISOString().split('T')[0],
        diagnosis: '',
        symptoms: '',
        treatment_notes: '',
        follow_up_date: '',
      });
      setMedicines([{ name: '', dosage: '', frequency: 'Once daily', duration: '5 days', foodRelation: 'After Food' }]);
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to delete prescription", "error");
    }
  };

  const parseMedicines = (medStr) => {
    try {
      return JSON.parse(medStr);
    } catch (e) {
      // Fallback for legacy plain text records
      return [{ name: medStr, dosage: 'N/A', frequency: 'N/A', duration: 'N/A', foodRelation: 'N/A' }];
    }
  };

  const handlePrint = (pres) => {
    const docObj = doctors.find(d => d.id === pres.doctor) || { name: 'Doctor Specialist', specialization: 'Healthcare Provider', license_number: 'N/A' };
    const patObj = patients.find(p => p.id === pres.patient) || { name: pres.patient_name || 'Patient', phone: 'N/A', email: 'N/A' };
    const medsList = parseMedicines(pres.prescribed_medicines);

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Prescription - ${patObj.name}</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1e293b; padding: 40px; line-height: 1.5; }
            .header { border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; }
            .hospital { font-size: 24px; font-weight: bold; color: #1d4ed8; }
            .doctor-info { text-align: right; font-size: 14px; }
            .section { margin-bottom: 25px; }
            .title { font-weight: bold; font-size: 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 10px; color: #475569; }
            .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px; font-size: 14px; }
            .rx { font-size: 28px; font-weight: bold; color: #3b82f6; margin-bottom: 15px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 14px; }
            th { background-color: #f8fafc; border-bottom: 2px solid #cbd5e1; text-align: left; padding: 10px; font-weight: bold; color: #475569; }
            td { border-bottom: 1px solid #e2e8f0; padding: 12px 10px; }
            .footer { margin-top: 80px; border-top: 1px solid #e2e8f0; padding-top: 20px; display: flex; justify-content: space-between; font-size: 12px; color: #64748b; }
            .signature { border-top: 1px dashed #94a3b8; width: 200px; text-align: center; padding-top: 8px; margin-top: 40px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="hospital">ZENELAIT HEALTHCARE CENTER</div>
              <div style="font-size: 12px; color: #64748b;">Clinical Operations & Consultation Desk</div>
            </div>
            <div class="doctor-info">
              <strong style="font-size: 16px;">Dr. ${docObj.name}</strong><br/>
              <span>${docObj.specialization || 'General Physician'}</span><br/>
              <span>License No: ${docObj.license_number || 'REG-498213'}</span>
            </div>
          </div>

          <div class="details-grid">
            <div>
              <strong>Patient Name:</strong> ${patObj.name}<br/>
              <strong>Contact:</strong> ${patObj.phone || 'N/A'}<br/>
              <strong>Email:</strong> ${patObj.email || 'N/A'}
            </div>
            <div style="text-align: right;">
              <strong>Prescription Date:</strong> ${pres.visit_date}<br/>
              <strong>Diagnosis:</strong> ${pres.diagnosis}<br/>
              ${pres.follow_up_date ? `<strong>Follow-Up Date:</strong> ${pres.follow_up_date}<br/>` : ''}
            </div>
          </div>

          <div class="rx">R<sub>x</sub></div>

          <div class="section">
            <table>
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                  <th>Instruction</th>
                </tr>
              </thead>
              <tbody>
                ${medsList.map(m => `
                  <tr>
                    <td><strong>${m.name}</strong></td>
                    <td>${m.dosage}</td>
                    <td>${m.frequency}</td>
                    <td>${m.duration}</td>
                    <td><span style="font-size: 12px; padding: 2px 6px; background-color: #f1f5f9; border-radius: 4px;">${m.foodRelation}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          ${pres.treatment_notes ? `
            <div class="section" style="margin-top: 30px;">
              <div class="title">Doctor Notes & Advice</div>
              <div style="font-size: 14px; white-space: pre-line; color: #334155; padding-left: 5px;">${pres.treatment_notes}</div>
            </div>
          ` : ''}

          <div class="footer">
            <div>
              <span>Generated on ${new Date().toLocaleDateString()}</span>
            </div>
            <div>
              <div class="signature">Authorized Signature</div>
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

  const filteredPrescriptions = prescriptions.filter(p => {
    const patObj = patients.find(pat => pat.id === p.patient) || { name: '' };
    const docObj = doctors.find(doc => doc.id === p.doctor) || { name: '' };
    return (
      patObj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.diagnosis.toLowerCase().includes(searchQuery.toLowerCase()) ||
      docObj.name.toLowerCase().includes(searchQuery.toLowerCase())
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
          Front Desk Officers do not have permission to view or print clinical patient prescriptions. Please contact the duty specialist.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>Prescription Ledger</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Manage, review, and print patient consultation prescriptions.</p>
        </div>
        {isDoctor && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <FilePlus size={16} />
            <span>Issue Prescription</span>
          </button>
        )}
      </div>

      {/* View Only Banner */}
      {isViewOnly && (
        <div className="glass-panel" style={{ padding: '12px 16px', borderLeft: '3px solid var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <HeartPulse size={18} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            You are logged in with clinical review clearance. Prescriptions list can be viewed and printed but creation is locked.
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
            placeholder="Search prescriptions by Patient, Doctor or Diagnosis..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Main Grid List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading prescriptions database...</div>
      ) : filteredPrescriptions.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
          No records match your query.
        </div>
      ) : (
        <div className="glass-panel" style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ padding: '12px', textAlign: 'left' }}>Patient Details</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Consultation Date</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Diagnosis</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Specialist Doctor</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Follow-up Date</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPrescriptions.map(pres => {
                const patObj = patients.find(p => p.id === pres.patient) || { name: pres.patient_name || 'Patient' };
                const docObj = doctors.find(d => d.id === pres.doctor) || { name: 'Dr. Specialist' };
                return (
                  <tr key={pres.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{patObj.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {patObj.id?.slice(0, 8)}</div>
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.85rem' }}>{pres.visit_date}</td>
                    <td style={{ padding: '12px', fontSize: '0.85rem' }}>
                      <span className="badge" style={{ backgroundColor: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)', fontSize: '0.78rem' }}>
                        {pres.diagnosis}
                      </span>
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.85rem' }}>Dr. {docObj.name}</td>
                    <td style={{ padding: '12px', fontSize: '0.85rem', color: pres.follow_up_date ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {pres.follow_up_date || 'None scheduled'}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => { setSelectedPrescription(pres); setShowViewModal(true); }}
                          className="btn-secondary"
                          style={{ padding: '6px' }}
                          title="View Details"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => handlePrint(pres)}
                          className="btn-secondary"
                          style={{ padding: '6px', color: 'var(--accent-primary)' }}
                          title="Print Rx"
                        >
                          <Printer size={14} />
                        </button>
                        {isDoctor && (
                          <button
                            onClick={() => {
                              setEditingId(pres.id);
                              setFormData({
                                patient: pres.patient,
                                doctor: pres.doctor,
                                visit_date: pres.visit_date,
                                diagnosis: pres.diagnosis,
                                symptoms: pres.symptoms || '',
                                treatment_notes: pres.treatment_notes || '',
                                follow_up_date: pres.follow_up_date || '',
                              });
                              setMedicines(parseMedicines(pres.prescribed_medicines));

                              const pat = patients.find(p => p.id === pres.patient);
                              if (pat) setPatientSearch(`${pat.name} (${pat.phone})`);
                              const doc = doctors.find(d => d.id === pres.doctor);
                              if (doc) setDoctorSearch(`Dr. ${doc.name} (${doc.specialization || 'Specialist'})`);

                              setShowCreateModal(true);
                            }}
                            className="btn-secondary"
                            style={{ padding: '6px', color: 'var(--accent-warning)' }}
                            title="Edit Prescription"
                          >
                            <Pencil size={14} />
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

      {/* CREATE/EDIT MODAL */}
      {showCreateModal && (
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
          <div className="glass-panel" style={{ width: '100%', maxWidth: '750px', padding: '24px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <HeartPulse style={{ color: 'var(--accent-primary)' }} />
                <span>{editingId ? 'Edit Patient Prescription Details' : 'Create New Patient Prescription'}</span>
              </h2>
              <button onClick={() => { setShowCreateModal(false); setEditingId(null); }} className="btn-close" style={{ background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                        setFormData(prev => ({ ...prev, doctor: '' }));
                      }
                    }}
                    required={!formData.doctor}
                    disabled={activeRole === 'DOCTOR'}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                  {showDoctorDropdown && activeRole !== 'DOCTOR' && (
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

                {/* Consultation Date */}
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Consultation Date *</label>
                  <input
                    type="date"
                    name="visit_date"
                    value={formData.visit_date}
                    onChange={handleInputChange}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                </div>

                {/* Diagnosis */}
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Diagnosis *</label>
                  <input
                    type="text"
                    name="diagnosis"
                    placeholder="e.g. Hypertension, Viral Fever"
                    value={formData.diagnosis}
                    onChange={handleInputChange}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                </div>
              </div>

              {/* Medicines Table (Dynamic List) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Medications List *</label>
                  <button
                    type="button"
                    onClick={addMedicineRow}
                    className="btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '4px 10px', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Plus size={12} />
                    <span>Add Medicine</span>
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {/* Table headers/labels for Medications List */}
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, paddingLeft: '4px' }}>
                    <div>Medicine Name *</div>
                    <div>Dosage *</div>
                    <div>Frequency *</div>
                    <div>Duration *</div>
                    <div>Instruction *</div>
                    <div style={{ width: '30px' }}></div>
                  </div>

                  {medicines.map((med, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="text"
                        placeholder="Medicine Name (e.g. Paracetamol)"
                        value={med.name}
                        onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                      />
                      <input
                        type="text"
                        placeholder="Dosage (e.g. 500mg)"
                        value={med.dosage}
                        onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                      />
                      <select
                        value={med.frequency}
                        onChange={(e) => handleMedicineChange(idx, 'frequency', e.target.value)}
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                      >
                        <option value="Once daily">Once daily</option>
                        <option value="Twice daily">Twice daily</option>
                        <option value="Three times daily">Three times daily</option>
                        <option value="Four times daily">Four times daily</option>
                        <option value="Every 4 hours">Every 4 hours</option>
                        <option value="As needed (SOS)">As needed (SOS)</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Duration (e.g. 5 days)"
                        value={med.duration}
                        onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                      />
                      <select
                        value={med.foodRelation}
                        onChange={(e) => handleMedicineChange(idx, 'foodRelation', e.target.value)}
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                      >
                        <option value="After Food">After Food</option>
                        <option value="Before Food">Before Food</option>
                        <option value="With Food">With Food</option>
                        <option value="No Preference">No Preference</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => removeMedicineRow(idx)}
                        disabled={medicines.length === 1}
                        className="btn-secondary"
                        style={{ padding: '8px', color: 'var(--accent-danger)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Doctor Notes & Advice</label>
                <textarea
                  name="treatment_notes"
                  rows={3}
                  placeholder="Enter lifestyle recommendations, diet chart, or special advice..."
                  value={formData.treatment_notes}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                />
              </div>

              {/* Follow-up Date */}
              <div style={{ maxWidth: '280px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Follow-up Consultation Date</label>
                <input
                  type="date"
                  name="follow_up_date"
                  value={formData.follow_up_date}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                />
              </div>

              {/* Footer Actions */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                {editingId && (
                  <button 
                    type="button" 
                    onClick={handleDeletePrescription} 
                    className="btn-secondary" 
                    style={{ marginRight: 'auto', color: 'var(--accent-danger)', borderColor: 'var(--accent-danger)' }}
                  >
                    Delete Prescription
                  </button>
                )}
                <button type="button" onClick={() => { setShowCreateModal(false); setEditingId(null); }} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editingId ? 'Update Prescription' : 'Save & Issue Rx'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MODAL (Previous prescriptions are read-only) */}
      {showViewModal && selectedPrescription && (
        <div className="modal-backdrop">
          <div className="modal-content glass-panel" style={{ width: '700px', maxWidth: '95%', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <HeartPulse style={{ color: 'var(--accent-primary)' }} />
                <span>Prescription Details</span>
              </h3>
              <button onClick={() => setShowViewModal(false)} className="btn-close">&times;</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Header Info */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.85rem', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div>
                  <strong>Patient Name:</strong> {patients.find(p => p.id === selectedPrescription.patient)?.name || selectedPrescription.patient_name || 'Patient'}<br />
                  <strong>Consultation Date:</strong> {selectedPrescription.visit_date}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <strong>Specialist Doctor:</strong> Dr. {doctors.find(d => d.id === selectedPrescription.doctor)?.name || 'Specialist'}<br />
                  <strong>Diagnosis:</strong> {selectedPrescription.diagnosis}
                </div>
              </div>

              {/* Medicines List */}
              <div>
                <label className="form-label" style={{ fontWeight: 600 }}>Prescribed Medicines</label>
                <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: '10px' }}>
                  <table className="table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border-color)' }}>
                        <th style={{ padding: '8px 12px', textAlign: 'left' }}>Medicine Name</th>
                        <th style={{ padding: '8px 12px', textAlign: 'left' }}>Dosage</th>
                        <th style={{ padding: '8px 12px', textAlign: 'left' }}>Frequency</th>
                        <th style={{ padding: '8px 12px', textAlign: 'left' }}>Duration</th>
                        <th style={{ padding: '8px 12px', textAlign: 'left' }}>Instruction</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parseMedicines(selectedPrescription.prescribed_medicines).map((med, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '8px 12px', fontWeight: 600 }}>{med.name}</td>
                          <td style={{ padding: '8px 12px' }}>{med.dosage}</td>
                          <td style={{ padding: '8px 12px' }}>{med.frequency}</td>
                          <td style={{ padding: '8px 12px' }}>{med.duration}</td>
                          <td style={{ padding: '8px 12px' }}>
                            <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.05)', fontSize: '0.75rem', padding: '2px 8px' }}>
                              {med.foodRelation}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {selectedPrescription.treatment_notes && (
                <div>
                  <label className="form-label" style={{ fontWeight: 600 }}>Doctor Notes & Advice</label>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', whiteSpace: 'pre-line' }}>
                    {selectedPrescription.treatment_notes}
                  </div>
                </div>
              )}

              {/* Followup Date */}
              {selectedPrescription.follow_up_date && (
                <div>
                  <label className="form-label" style={{ fontWeight: 600 }}>Follow-up Date</label>
                  <span style={{ fontSize: '0.85rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                    {selectedPrescription.follow_up_date}
                  </span>
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                <button
                  onClick={() => handlePrint(selectedPrescription)}
                  className="btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <Printer size={14} />
                  <span>Print Prescription</span>
                </button>
                <button onClick={() => setShowViewModal(false)} className="btn-secondary">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Prescriptions;
