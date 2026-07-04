import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import { Users, UserPlus, Phone, Mail, DollarSign, Calendar, Shield, Search, Edit2, Trash2 } from 'lucide-react';

const Trainers = () => {
  const { addNotification, activeRole } = useApp();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    department: '',
    specialization: '',
    qualification: '',
    experience: '',
    phone: '',
    email: '',
    consultation_fee: '',
    availability: 'Mon-Fri 9AM-5PM',
    status: 'ACTIVE'
  });

  const [employees, setEmployees] = useState([]);

  const loadTrainers = async () => {
    setLoading(true);
    try {
      const [data, emps] = await Promise.all([
        apiService.getDoctors(), // Reuses Doctors backend registry
        apiService.getEmployees()
      ]);
      setTrainers(data);
      setEmployees(emps);
    } catch (err) {
      console.error("Error fetching trainers:", err);
      addNotification("Failed to load trainers", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrainers();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTrainerSelect = (e) => {
    const email = e.target.value;
    const selectedEmp = employees.find(emp => emp.email === email);
    if (selectedEmp) {
      const fullName = selectedEmp.name || `${selectedEmp.first_name || ''} ${selectedEmp.last_name || ''}`.trim();
      setFormData(prev => ({
        ...prev,
        email: selectedEmp.email,
        name: fullName
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        email: '',
        name: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.createDoctor(formData); // Reuses createDoctor endpoint
      addNotification("Trainer added successfully", "success");
      setShowAddModal(false);
      // Reset form
      setFormData({
        name: '',
        department: '',
        specialization: '',
        qualification: '',
        experience: '',
        phone: '',
        email: '',
        consultation_fee: '',
        availability: 'Mon-Fri 9AM-5PM',
        status: 'ACTIVE'
      });
      loadTrainers();

      // Create Audit Log
      await apiService.createAuditLog({
        action: 'Trainer Registration',
        details: `Registered new trainer: ${formData.name}`
      });
    } catch (err) {
      console.error("Error creating trainer:", err);
      addNotification("Failed to add trainer", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this trainer from the registry?")) return;
    try {
      await apiService.deleteDoctor(id);
      addNotification("Trainer registry deleted", "success");
      loadTrainers();
    } catch (err) {
      console.error("Error deleting trainer:", err);
      addNotification("Failed to delete trainer", "error");
    }
  };

  const filteredTrainers = trainers.filter(t =>
    t.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.specialization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.department?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isReadOnly = ['SALES_EXECUTIVE', 'SUPPORT_EXECUTIVE'].includes(activeRole);

  return (
    <div style={{ padding: '24px', color: 'var(--text-primary)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>Trainer Registry</h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Manage institute instructors, credentials, and teaching schedules.</p>
        </div>
        {!isReadOnly && (
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '12px' }}
          >
            <UserPlus size={18} />
            Add Trainer
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px', borderRadius: '16px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search by trainer name, specialized program, or stream..."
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
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading registry records...</div>
      ) : filteredTrainers.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', borderRadius: '16px' }}>
          <Users size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 16px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px' }}>No Trainers Found</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Try broadening your search or register a new trainer.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {filteredTrainers.map(t => (
            <div key={t.id} className="glass-panel" style={{ padding: '20px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>{t.name}</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {t.specialization} • {t.department}
                  </span>
                </div>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  background: t.status === 'ACTIVE' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                  color: t.status === 'ACTIVE' ? '#10b981' : '#ef4444'
                }}>
                  {t.status}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Shield size={14} style={{ color: 'var(--accent-primary)' }} />
                  <span><strong>Qualifications:</strong> {t.qualification} ({t.experience} Experience)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Calendar size={14} style={{ color: 'var(--accent-primary)' }} />
                  <span><strong>Teaching Hours:</strong> {t.availability}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <DollarSign size={14} style={{ color: 'var(--accent-primary)' }} />
                  <span><strong>Salary / Hourly Rate:</strong> ₹{t.consultation_fee}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                  <Phone size={14} />
                  <span>{t.phone}</span>
                </div>
                {t.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Mail size={14} />
                    <span>{t.email}</span>
                  </div>
                )}
              </div>

              {!isReadOnly && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                  <button
                    onClick={() => handleDelete(t.id)}
                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '6px', borderRadius: '6px' }}
                    title="Remove Trainer"
                  >
                    <Trash2 size={16} />
                  </button>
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
          <div className="glass-panel" style={{ width: '100%', maxWidth: '540px', padding: '24px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px' }}>Register New Trainer</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Select Appointed Employee</label>
                  <select
                    name="employee_select"
                    value={formData.email}
                    onChange={handleTrainerSelect}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}
                  >
                    <option value="" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>-- Choose Appointed Member --</option>
                    {employees.filter(emp => emp.role === 'DOCTOR' || emp.role === 'SALES_EXECUTIVE' || emp.role === 'SUPPORT_EXECUTIVE').map(emp => (
                      <option key={emp.id} value={emp.email} style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
                        {emp.first_name ? `${emp.first_name} ${emp.last_name || ''}`.trim() : emp.name || emp.email}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Trainer Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Enter trainer name..."
                    value={formData.name}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Stream / Stream Type *</label>
                  <input
                    type="text"
                    name="department"
                    required
                    placeholder="e.g. Computer Science"
                    value={formData.department}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Specialization / Program *</label>
                  <input
                    type="text"
                    name="specialization"
                    required
                    placeholder="e.g. Python Developer"
                    value={formData.specialization}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Qualifications *</label>
                  <input
                    type="text"
                    name="qualification"
                    required
                    placeholder="e.g. M.Tech, MCA"
                    value={formData.qualification}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Experience *</label>
                  <input
                    type="text"
                    name="experience"
                    required
                    placeholder="e.g. 8 Years"
                    value={formData.experience}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Salary / Hourly Rate (₹) *</label>
                  <input
                    type="number"
                    name="consultation_fee"
                    required
                    value={formData.consultation_fee}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Phone *</label>
                  <input
                    type="text"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="Enter trainer email..."
                    value={formData.email}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Availability Hours</label>
                <input
                  type="text"
                  name="availability"
                  value={formData.availability}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}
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
                  Save Trainer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Trainers;
