import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import { Calendar, Clock, Plus, User, Search, CheckCircle, XCircle, Stethoscope, RefreshCw } from 'lucide-react';
import { createPortal } from 'react-dom';

const Appointments = () => {
  const { addNotification, activeRole } = useApp();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [showDoctorDropdown, setShowDoctorDropdown] = useState(false);
  
  // Reschedule States
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    patient: '',
    doctor: '',
    department: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    visit_type: activeRole === 'SUPPORT_EXECUTIVE' ? 'FOLLOW_UP' : 'NEW_CONSULTATION',
    symptoms: '',
    status: 'SCHEDULED'
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const apptsData = await apiService.getAppointments();
      const docsData = await apiService.getDoctors();
      const patientsData = await apiService.getCustomers(); // Customers are mapped to Patients
      setAppointments(apptsData);
      setDoctors(docsData);
      setPatients(patientsData);
    } catch (err) {
      console.error("Error loading appointment page data:", err);
      addNotification("Failed to load records", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      // Auto-set department when doctor is selected
      if (name === 'doctor') {
        const doc = doctors.find(d => d.id === value);
        if (doc) {
          updated.department = doc.department;
        }
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patient || !formData.doctor) {
      addNotification("Please select both a patient and a doctor", "error");
      return;
    }
    try {
      await apiService.createAppointment(formData);
      addNotification("Appointment booked successfully", "success");
      setShowAddModal(false);
      setFormData({
        patient: '',
        doctor: '',
        department: '',
        date: new Date().toISOString().split('T')[0],
        time: '09:00',
        visit_type: 'NEW_CONSULTATION',
        symptoms: '',
        status: 'SCHEDULED'
      });
      setPatientSearch('');
      setDoctorSearch('');
      loadData();

      // Create Audit Log
      await apiService.createAuditLog({
        action: 'Appointment Booking',
        details: `Booked appointment on ${formData.date} at ${formData.time}`
      });
    } catch (err) {
      console.error("Error booking appointment:", err);
      addNotification("Failed to book appointment", "error");
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await apiService.updateAppointment(id, { status: newStatus });
      addNotification(`Appointment updated to ${newStatus}`, "success");
      loadData();
      
      // Save audit log
      await apiService.createAuditLog({
        action: 'Appointment Update',
        details: `Updated appointment status to ${newStatus}`
      });
    } catch (err) {
      console.error("Error updating status:", err);
      addNotification("Failed to update status", "error");
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAppointment) return;
    try {
      await apiService.updateAppointment(selectedAppointment.id, {
        date: rescheduleDate,
        time: rescheduleTime
      });
      addNotification("Appointment rescheduled successfully", "success");
      setShowRescheduleModal(false);
      setSelectedAppointment(null);
      loadData();
      
      await apiService.createAuditLog({
        action: 'Appointment Rescheduled',
        details: `Rescheduled appointment to ${rescheduleDate} at ${rescheduleTime}`
      });
    } catch (err) {
      console.error("Error rescheduling:", err);
      addNotification("Failed to reschedule appointment", "error");
    }
  };

  const filteredAppointments = appointments.filter(appt => {
    const patName = appt.patient_name || '';
    const docName = appt.doctor_name || '';
    return patName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      docName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      appt.department?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const isReadOnly = ['SUPPORT_EXECUTIVE'].includes(activeRole) && false; // Allow changes if Coordinator

  return (
    <div style={{ padding: '24px', color: 'var(--text-primary)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>Appointments Scheduler</h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Track patient consultations, check-ins, and doctor calendars.</p>
        </div>
        {activeRole !== 'DOCTOR' && activeRole !== 'MANAGER' && (
          <button 
            onClick={() => {
              setFormData(prev => ({
                ...prev,
                visit_type: activeRole === 'SUPPORT_EXECUTIVE' ? 'FOLLOW_UP' : 'NEW_CONSULTATION'
              }));
              setShowAddModal(true);
            }}
            className="btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '12px' }}
          >
            <Plus size={18} />
            Book Appointment
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px', borderRadius: '16px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder="Search by patient, doctor, or department..." 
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

      {/* Grid List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading appointment schedule...</div>
      ) : filteredAppointments.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', borderRadius: '16px' }}>
          <Calendar size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 16px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px' }}>No Appointments Booked</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Schedule your first patient check-in.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
          {filteredAppointments.map(appt => (
            <div key={appt.id} className="glass-panel" style={{ padding: '20px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '14px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>{appt.patient_name || 'Loading patient...'}</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {appt.visit_type?.replace('_', ' ')}
                  </span>
                </div>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  background: 
                    appt.status === 'SCHEDULED' ? 'rgba(59, 130, 246, 0.15)' :
                    appt.status === 'CHECKED_IN' ? 'rgba(245, 158, 11, 0.15)' :
                    appt.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                  color: 
                    appt.status === 'SCHEDULED' ? '#3b82f6' :
                    appt.status === 'CHECKED_IN' ? '#f59e0b' :
                    appt.status === 'COMPLETED' ? '#10b981' : '#ef4444'
                }}>
                  {appt.status?.replace('_', ' ')}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Stethoscope size={14} style={{ color: 'var(--accent-primary)' }} />
                  <span><strong>Doctor:</strong> Dr. {appt.doctor_name || 'Assigned Specialist'} ({appt.department})</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Calendar size={14} style={{ color: 'var(--accent-primary)' }} />
                  <span><strong>Date:</strong> {appt.date}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={14} style={{ color: 'var(--accent-primary)' }} />
                  <span><strong>TimeSlot:</strong> {appt.time}</span>
                </div>
                {appt.symptoms && (
                  <div style={{ marginTop: '8px', background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: '8px', borderLeft: '3px solid var(--accent-primary)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>Symptoms / Chief Complaint</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)' }}>{appt.symptoms}</span>
                  </div>
                )}
              </div>

              {/* Status Action Buttons */}
              <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px', marginTop: 'auto' }}>
                {appt.status === 'SCHEDULED' && (activeRole === 'SALES_EXECUTIVE' || activeRole === 'ADMIN' || activeRole === 'SUPER_ADMIN' || activeRole === 'COMPANY_ADMIN') && (
                  <button 
                    onClick={() => handleStatusChange(appt.id, 'CHECKED_IN')}
                    className="btn-primary" 
                    style={{ flex: 1, padding: '6px 10px', fontSize: '0.78rem', borderRadius: '8px', background: '#f59e0b' }}
                  >
                    Check In
                  </button>
                )}
                {appt.status === 'SCHEDULED' && activeRole === 'SUPPORT_EXECUTIVE' && (
                  <button 
                    onClick={() => {
                      setSelectedAppointment(appt);
                      setRescheduleDate(appt.date);
                      setRescheduleTime(appt.time);
                      setShowRescheduleModal(true);
                    }}
                    className="btn-secondary" 
                    style={{ padding: '6px 10px', fontSize: '0.78rem', borderRadius: '8px', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.3)' }}
                  >
                    Reschedule
                  </button>
                )}
                {appt.status === 'CHECKED_IN' && (activeRole === 'DOCTOR' || activeRole === 'ADMIN' || activeRole === 'SUPER_ADMIN' || activeRole === 'COMPANY_ADMIN') && (
                  <button 
                    onClick={() => handleStatusChange(appt.id, 'COMPLETED')}
                    className="btn-primary" 
                    style={{ flex: 1, padding: '6px 10px', fontSize: '0.78rem', borderRadius: '8px', background: '#10b981' }}
                  >
                    Complete Consultation
                  </button>
                )}
                {appt.status !== 'COMPLETED' && appt.status !== 'CANCELLED' && (
                  <button 
                    onClick={() => handleStatusChange(appt.id, 'CANCELLED')}
                    className="btn-secondary" 
                    style={{ padding: '6px 10px', fontSize: '0.78rem', borderRadius: '8px', color: '#ef4444' }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && createPortal(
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
          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '24px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px' }}>Book Appointment Slot</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ position: 'relative' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Select Patient *</label>
                <input 
                  type="text"
                  placeholder="Type to search patient name or phone..."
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
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#cfd2deff', color: '#070606ff' }}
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
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Select Doctor Specialist *</label>
                <input 
                  type="text"
                  placeholder="Type to search doctor name or specialty..."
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
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#cfd2deff', color: '#0a0a0aff' }}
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
                              setFormData(prev => ({ ...prev, doctor: d.id, department: d.department }));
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Date *</label>
                  <input 
                    type="date" 
                    name="date" 
                    required 
                    value={formData.date} 
                    onChange={handleInputChange} 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#cfd2deff', color: '#070606ff' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Time *</label>
                  <input 
                    type="time" 
                    name="time" 
                    required 
                    value={formData.time} 
                    onChange={handleInputChange} 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#cfd2deff', color: '#0a0a0aff' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Visit Type</label>
                <select 
                  name="visit_type" 
                  value={formData.visit_type} 
                  onChange={handleInputChange} 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#cfd2deff', color: '#070606ff' }}
                >
                  {activeRole === 'SUPPORT_EXECUTIVE' ? (
                    <option value="FOLLOW_UP">Follow-Up Slot</option>
                  ) : activeRole === 'SALES_EXECUTIVE' ? (
                    <>
                      <option value="NEW_CONSULTATION">New Consultation</option>
                      <option value="EMERGENCY">Emergency Room</option>
                    </>
                  ) : (
                    <>
                      <option value="NEW_CONSULTATION">New Consultation</option>
                      <option value="FOLLOW_UP">Follow-Up Slot</option>
                      <option value="EMERGENCY">Emergency Room</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Symptoms / Notes</label>
                <textarea 
                  name="symptoms" 
                  rows="3" 
                  placeholder="e.g. Fever, body pain since 2 days" 
                  value={formData.symptoms} 
                  onChange={handleInputChange} 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#cfd2deff', color: '#070606ff', resize: 'vertical' }}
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
                  Schedule Slot
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Reschedule Modal */}
      {showRescheduleModal && createPortal(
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
          zIndex: 99999,
          padding: '20px'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '24px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px' }}>Reschedule Appointment</h2>
            <form onSubmit={handleRescheduleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>New Date *</label>
                <input 
                  type="date" 
                  required 
                  value={rescheduleDate} 
                  onChange={(e) => setRescheduleDate(e.target.value)} 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#cfd2deff', color: '#070606ff' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>New Time *</label>
                <input 
                  type="time" 
                  required 
                  value={rescheduleTime} 
                  onChange={(e) => setRescheduleTime(e.target.value)} 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#cfd2deff', color: '#0a0a0aff' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowRescheduleModal(false);
                    setSelectedAppointment(null);
                  }}
                  className="btn-secondary"
                  style={{ padding: '10px 16px', borderRadius: '10px' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary"
                  style={{ padding: '10px 20px', borderRadius: '10px', background: '#3b82f6' }}
                >
                  Update Slot
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Appointments;
