import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import { FileText, Plus, Search, Calendar, User, Clipboard, Pill, AlertTriangle } from 'lucide-react';

const MedicalRecords = () => {
  const { addNotification, activeRole } = useApp();
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [showDoctorDropdown, setShowDoctorDropdown] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    patient: '',
    doctor: '',
    visit_date: new Date().toISOString().split('T')[0],
    diagnosis: '',
    symptoms: '',
    prescribed_medicines: '',
    lab_tests: '',
    treatment_notes: '',
    follow_up_date: ''
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const recsData = await apiService.getMedicalRecords();
      const docsData = await apiService.getDoctors();
      const patientsData = await apiService.getCustomers();
      setRecords(recsData);
      setDoctors(docsData);
      setPatients(patientsData);
    } catch (err) {
      console.error("Error loading medical records:", err);
      addNotification("Failed to load medical records", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (activeRole === 'SUPPORT_EXECUTIVE') {
      addNotification("Medical Coordinators are not authorized to log clinical records.", "error");
      return;
    }
    if (!formData.patient || !formData.doctor) {
      addNotification("Please select both a patient and a doctor", "error");
      return;
    }
    try {
      const dataToSubmit = { ...formData };
      if (!dataToSubmit.follow_up_date) {
        delete dataToSubmit.follow_up_date;
      }
      await apiService.createMedicalRecord(dataToSubmit);
      addNotification("Medical record registered successfully", "success");
      setShowAddModal(false);
      setFormData({
        patient: '',
        doctor: '',
        visit_date: new Date().toISOString().split('T')[0],
        diagnosis: '',
        symptoms: '',
        prescribed_medicines: '',
        lab_tests: '',
        treatment_notes: '',
        follow_up_date: ''
      });
      setPatientSearch('');
      setDoctorSearch('');
      loadData();

      // Create Audit Log
      await apiService.createAuditLog({
        action: 'Clinical Record Entry',
        details: `Saved medical record for patient: ${formData.diagnosis}`
      });
    } catch (err) {
      console.error("Error saving medical record:", err);
      addNotification("Failed to save clinical record", "error");
    }
  };

  const filteredRecords = records.filter(rec => {
    const patName = rec.patient_name || '';
    const docName = rec.doctor_name || '';
    return patName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      docName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.diagnosis?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const isReadOnly = !['DOCTOR', 'ADMIN', 'SUPER_ADMIN', 'COMPANY_ADMIN'].includes(activeRole);

  return (
    <div style={{ padding: '24px', color: 'var(--text-primary)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>Clinical Medical Records</h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Log diagnoses, treatment notes, prescriptions, and lab workflows.</p>
        </div>
        {!isReadOnly && (
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '12px' }}
          >
            <Plus size={18} />
            New Record Entry
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px', borderRadius: '16px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search by patient, doctor, or diagnosis..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 16px 10px 40px',
              borderRadius: '10px',
              border: '1px solid var(--border-color)',
              background: 'rgba(255,255,255,0.03)',
              color: 'var(--text-primary)',
              fontSize: '0.9rem'
            }}
          />
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading clinical records...</div>
      ) : filteredRecords.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', borderRadius: '16px' }}>
          <FileText size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 16px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px' }}>No Medical Records Found</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Log diagnostics and prescriptions for treated patients.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredRecords.map(rec => (
            <div key={rec.id} className="glass-panel" style={{ padding: '24px', borderRadius: '16px', borderLeft: '4px solid var(--accent-primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                    Patient: {rec.patient_name || 'Loading Patient...'}
                  </h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                    Diagnosis: {rec.diagnosis}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <span><strong>Consultant:</strong> Dr. {rec.doctor_name || 'Assigned Doctor'}</span>
                  <span><strong>Visit Date:</strong> {rec.visit_date}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', fontSize: '0.875rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '12px', borderRadius: '10px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem', marginBottom: '6px', textTransform: 'uppercase' }}>Symptoms</span>
                  <p style={{ margin: 0, color: 'var(--text-primary)' }}>{rec.symptoms || 'None recorded'}</p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '12px', borderRadius: '10px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem', marginBottom: '6px', textTransform: 'uppercase' }}>Prescription</span>
                  <div style={{ margin: 0, color: '#10b981', fontWeight: 500 }}>
                    {(() => {
                      if (!rec.prescribed_medicines) return 'No medications prescribed';
                      try {
                        const parsed = JSON.parse(rec.prescribed_medicines);
                        if (Array.isArray(parsed)) {
                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem', marginTop: '4px' }}>
                              {parsed.map((m, idx) => (
                                <div key={idx} style={{ background: 'rgba(16,185,129,0.06)', padding: '6px 10px', borderRadius: '6px', border: '1px solid rgba(16,185,129,0.15)' }}>
                                  <strong>💊 {m.name}</strong> - {m.dosage || 'N/A'} ({m.frequency || 'N/A'} for {m.duration || 'N/A'} - <span style={{ fontStyle: 'italic' }}>{m.foodRelation || 'N/A'}</span>)
                                </div>
                              ))}
                            </div>
                          );
                        }
                      } catch (e) {
                        // Fallback to text rendering
                      }
                      return <span>{rec.prescribed_medicines}</span>;
                    })()}
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '12px', borderRadius: '10px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem', marginBottom: '6px', textTransform: 'uppercase' }}>Lab Tests Ordered</span>
                  <p style={{ margin: 0, color: '#f59e0b', fontWeight: 500 }}>{rec.lab_tests || 'No tests requested'}</p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '12px', borderRadius: '10px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem', marginBottom: '6px', textTransform: 'uppercase' }}>Treatment Notes</span>
                  <p style={{ margin: 0, color: 'var(--text-primary)' }}>{rec.treatment_notes || 'No general notes'}</p>
                </div>
              </div>

              {rec.follow_up_date && (
                <div style={{ marginTop: '16px', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '8px', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', fontSize: '0.8rem' }}>
                  <Calendar size={14} />
                  <span><strong>Follow-Up Consultation Scheduled:</strong> {rec.follow_up_date}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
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
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px' }}>Create Clinical Medical Record</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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
                                transition: 'background 0.2s'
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

                <div style={{ position: 'relative' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Attending Specialist *</label>
                  <input
                    type="text"
                    placeholder="Type to search doctor..."
                    value={doctorSearch}
                    onFocus={() => setShowDoctorDropdown(true)}
                    onChange={(e) => {
                      setDoctorSearch(e.target.value);
                      setShowDoctorDropdown(true);
                      if (!e.target.value) {
                        setFormData(prev => ({ ...prev, doctor: '' }));
                      }
                    }}
                    required={!formData.doctor}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                  {showDoctorDropdown && (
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
                                setDoctorSearch(`Dr. ${d.name} (${d.specialization})`);
                                setShowDoctorDropdown(false);
                              }}
                              style={{
                                padding: '10px 12px',
                                cursor: 'pointer',
                                borderBottom: '1px solid rgba(255,255,255,0.05)',
                                fontSize: '0.85rem',
                                color: '#fff',
                                transition: 'background 0.2s'
                              }}
                              onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.08)'}
                              onMouseLeave={(e) => e.target.style.background = 'transparent'}
                            >
                              Dr. {d.name} ({d.specialization})
                            </div>
                          ))
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Visit Date *</label>
                  <input
                    type="date"
                    name="visit_date"
                    required
                    value={formData.visit_date}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Diagnosis Summary *</label>
                  <input
                    type="text"
                    name="diagnosis"
                    required
                    placeholder="e.g. Acute Gastritis"
                    value={formData.diagnosis}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Chief Symptoms</label>
                <textarea
                  name="symptoms"
                  rows="2"
                  placeholder="Describe patient symptoms..."
                  value={formData.symptoms}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624', resize: 'vertical' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Prescribed Medicines (e.g. Dosage, Days)</label>
                <textarea
                  name="prescribed_medicines"
                  rows="2"
                  placeholder="e.g. Paracetamol 650mg TDS x 3 days"
                  value={formData.prescribed_medicines}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lab Tests Ordered</label>
                  <input
                    type="text"
                    name="lab_tests"
                    placeholder="e.g. CBC, Lipid Profile"
                    value={formData.lab_tests}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Next Follow-Up Date</label>
                  <input
                    type="date"
                    name="follow_up_date"
                    value={formData.follow_up_date}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Clinical / Treatment Notes</label>
                <textarea
                  name="treatment_notes"
                  rows="3"
                  placeholder="Log specific treatment or clinical directives..."
                  value={formData.treatment_notes}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#d5d5d5ff', color: '#121624', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary"
                  style={{ padding: '10px 16px', borderRadius: '10px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '10px 20px', borderRadius: '10px' }}
                >
                  Log Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalRecords;
