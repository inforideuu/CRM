import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { FileText, Plus, CheckCircle, RefreshCw, X, ShieldAlert, Check, AlertCircle } from 'lucide-react';
import { createPortal } from 'react-dom';

const VisaAssistance = () => {
  const { addNotification, activeRole } = useApp();
  const [visas, setVisas] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [customerId, setCustomerId] = useState('');
  const [destinationCountry, setDestinationCountry] = useState('');
  const [visaType, setVisaType] = useState('Tourist');
  const [passportNumber, setPassportNumber] = useState('');
  const [submissionDate, setSubmissionDate] = useState(new Date().toISOString().split('T')[0]);

  const isBookingSupport = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

  const loadData = async () => {
    setLoading(true);
    try {
      const custRes = await apiService.getCustomers();
      const leadRes = await apiService.getLeads();
      
      const list = [
        ...custRes.map(c => ({ id: `CUSTOMER:${c.id}`, name: `${c.name} (Customer)` })),
        ...leadRes.filter(l => l.status === 'TRAVEL_VISA_DOCS').map(l => ({ id: `LEAD:${l.id}`, name: `${l.name} (Lead - Visa Stage)` }))
      ];
      setCustomers(list);

      // Load visas from mock local storage or use default seed data
      const stored = localStorage.getItem('travel_visas');
      if (stored) {
        setVisas(JSON.parse(stored));
      } else {
        const seedVisas = [
          {
            id: 'V-100293',
            customerName: custRes[0]?.name || 'Arjun Kumar',
            customerId: custRes[0]?.id || '',
            destinationCountry: 'UAE',
            visaType: 'Tourist',
            passportNumber: 'T1234567',
            submissionDate: '2026-06-29',
            status: 'Approved'
          }
        ];
        setVisas(seedVisas);
        localStorage.setItem('travel_visas', JSON.stringify(seedVisas));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateRequest = (e) => {
    e.preventDefault();
    if (!customerId || !destinationCountry || !passportNumber) {
      addNotification("Please fill in all required fields.", "warning");
      return;
    }

    const selectedCust = customers.find(c => c.id === customerId);
    const cleanId = customerId.includes(':') ? customerId.split(':')[1] : customerId;

    const newVisa = {
      id: 'V-' + Math.floor(100000 + Math.random() * 900000),
      customerName: selectedCust ? selectedCust.name.replace(/ \(Lead.*?\)| \(Customer\)/, '') : 'Unknown Client',
      customerId: cleanId,
      destinationCountry,
      visaType,
      passportNumber,
      submissionDate,
      status: 'Approved'
    };

    const updated = [newVisa, ...visas];
    setVisas(updated);
    localStorage.setItem('travel_visas', JSON.stringify(updated));
    setShowModal(false);
    addNotification("Visa request registered successfully!", "success");
    
    // Reset Form
    setCustomerId('');
    setDestinationCountry('');
    setPassportNumber('');
  };

  const handleUpdateStatus = (visaId, nextStatus) => {
    if (!isBookingSupport) {
      addNotification("Access Denied: Only Booking Support can update visa status.", "danger");
      return;
    }
    const updated = visas.map(v => v.id === visaId ? { ...v, status: nextStatus } : v);
    setVisas(updated);
    localStorage.setItem('travel_visas', JSON.stringify(updated));
    addNotification(`Visa status updated to ${nextStatus}`, 'success');
  };

  // Metrics
  const stats = {
    applications: visas.length,
    underReview: visas.filter(v => v.status === 'Under Review').length,
    approved: visas.filter(v => v.status === 'Approved' || v.status === 'Completed').length,
    rejected: visas.filter(v => v.status === 'Rejected').length
  };

  const filteredVisas = visas.filter(v => {
    const q = searchQuery.toLowerCase();
    return (
      v.id.toLowerCase().includes(q) ||
      v.customerName.toLowerCase().includes(q) ||
      v.destinationCountry.toLowerCase().includes(q) ||
      v.passportNumber.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Visa Assistance</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Manage international visa requests and client documentation pipelines.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)} 
          className="btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={16} />
          <span>Create Visa Request</span>
        </button>
      </div>

      {/* Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileText size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Visa Applications</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{stats.applications}</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245,158,11,0.1)', color: 'var(--accent-warning)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <RefreshCw size={24} className="animate-spin" style={{ animationDuration: '3s' }} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Under Review</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{stats.underReview}</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Check size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Approved</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{stats.approved}</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertCircle size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Rejected</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{stats.rejected}</h3>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', maxWidth: '380px' }}>
        <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }}>🔍</span>
        <input
          type="text"
          placeholder="Search by Visa ID, Customer, Country..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="form-input"
          style={{ paddingLeft: '34px', width: '100%', height: '36px', fontSize: '0.85rem' }}
        />
      </div>

      {/* Visa Requests Directory */}
      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px 20px' }}>Visa ID</th>
              <th style={{ padding: '16px 20px' }}>Customer</th>
              <th style={{ padding: '16px 20px' }}>Destination Country</th>
              <th style={{ padding: '16px 20px' }}>Visa Type</th>
              <th style={{ padding: '16px 20px' }}>Passport Number</th>
              <th style={{ padding: '16px 20px' }}>Submission Date</th>
              <th style={{ padding: '16px 20px' }}>Status</th>
              <th style={{ padding: '16px 20px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredVisas.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No visa requests logged.</td>
              </tr>
            ) : filteredVisas.map((v) => (
              <tr key={v.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 20px', fontWeight: 600 }}>{v.id}</td>
                <td style={{ padding: '16px 20px' }}>{v.customerName}</td>
                <td style={{ padding: '16px 20px' }}>{v.destinationCountry}</td>
                <td style={{ padding: '16px 20px' }}>{v.visaType}</td>
                <td style={{ padding: '16px 20px', fontFamily: 'monospace' }}>{v.passportNumber}</td>
                <td style={{ padding: '16px 20px' }}>{v.submissionDate}</td>
                <td style={{ padding: '16px 20px' }}>
                  <span className={`badge badge-${
                    v.status === 'Approved' || v.status === 'Completed' ? 'won' : 
                    v.status === 'Rejected' ? 'lost' : 'new'
                  }`}>
                    {v.status}
                  </span>
                </td>
                <td style={{ padding: '16px 20px' }}>
                  {isBookingSupport ? (
                    <select
                      value={v.status}
                      onChange={(e) => handleUpdateStatus(v.id, e.target.value)}
                      className="form-input"
                      style={{ padding: '4px 8px', fontSize: '0.8rem', height: 'auto', width: 'auto' }}
                    >
                      <option value="Pending Documents">Pending Documents</option>
                      <option value="Submitted">Submitted</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Completed">Completed</option>
                    </select>
                  ) : (
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>View Only</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Visa Request Modal */}
      {showModal && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Create Visa Request</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customer *</label>
                <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="form-input" style={{ width: '100%' }}>
                  <option value="">-- Select Customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Destination Country *</label>
                <input type="text" required placeholder="e.g. USA" value={destinationCountry} onChange={(e) => setDestinationCountry(e.target.value)} className="form-input" style={{ width: '100%' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Visa Type</label>
                  <select value={visaType} onChange={(e) => setVisaType(e.target.value)} className="form-input" style={{ width: '100%' }}>
                    <option value="Tourist">Tourist</option>
                    <option value="Business">Business</option>
                    <option value="Student">Student</option>
                    <option value="Transit">Transit</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Passport Number *</label>
                  <input type="text" required placeholder="e.g. T1234567" value={passportNumber} onChange={(e) => setPassportNumber(e.target.value)} className="form-input" style={{ width: '100%' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Submission Date</label>
                <input type="date" value={submissionDate} onChange={(e) => setSubmissionDate(e.target.value)} className="form-input" style={{ width: '100%' }} />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '14px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Visa Request</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default VisaAssistance;
