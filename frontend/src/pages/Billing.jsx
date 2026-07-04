import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import { FileText, Plus, Search, DollarSign, User, Activity, CreditCard, Sparkles } from 'lucide-react';

const Billing = () => {
  const { addNotification, activeRole } = useApp();
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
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
    appointment: '',
    consultation_fee: 0,
    lab_charges: 0,
    medicine_charges: 0,
    procedure_charges: 0,
    other_charges: 0,
    discount: 0,
    amount_paid: 0,
    payment_method: 'CASH',
    status: 'PENDING'
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const billsData = await apiService.getHospitalBills();
      const docsData = await apiService.getDoctors();
      const patientsData = await apiService.getCustomers();
      const apptsData = await apiService.getAppointments();
      setBills(billsData);
      setDoctors(docsData);
      setPatients(patientsData);
      setAppointments(apptsData);
    } catch (err) {
      console.error("Error loading billing details:", err);
      addNotification("Failed to load billing ledger", "error");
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

      // Auto pre-populate doctor fee and patient appointment when doctor is selected
      if (name === 'doctor') {
        const doc = doctors.find(d => d.id === value);
        if (doc) {
          updated.consultation_fee = parseFloat(doc.consultation_fee) || 0;
        }
      }
      return updated;
    });
  };

  // Computations
  const getCalculatedTotal = (data) => {
    const con = parseFloat(data.consultation_fee) || 0;
    const lab = parseFloat(data.lab_charges) || 0;
    const med = parseFloat(data.medicine_charges) || 0;
    const prc = parseFloat(data.procedure_charges) || 0;
    const oth = parseFloat(data.other_charges) || 0;
    const dis = parseFloat(data.discount) || 0;

    return Math.max(0, con + lab + med + prc + oth - dis);
  };

  const getCalculatedPending = (data, total) => {
    const paid = parseFloat(data.amount_paid) || 0;
    return Math.max(0, total - paid);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patient || !formData.doctor) {
      addNotification("Please select both a patient and a doctor", "error");
      return;
    }

    const total = getCalculatedTotal(formData);
    const pending = getCalculatedPending(formData, total);
    let autoStatus = 'PENDING';
    if (pending === 0) {
      autoStatus = 'PAID';
    } else if (parseFloat(formData.amount_paid) > 0) {
      autoStatus = 'PARTIALLY_PAID';
    }

    try {
      const payload = {
        ...formData,
        consultation_fee: parseFloat(formData.consultation_fee) || 0,
        lab_charges: parseFloat(formData.lab_charges) || 0,
        medicine_charges: parseFloat(formData.medicine_charges) || 0,
        procedure_charges: parseFloat(formData.procedure_charges) || 0,
        other_charges: parseFloat(formData.other_charges) || 0,
        discount: parseFloat(formData.discount) || 0,
        amount_paid: parseFloat(formData.amount_paid) || 0,
        total_amount: total,
        pending_amount: pending,
        status: autoStatus
      };

      if (!payload.appointment) {
        delete payload.appointment;
      }

      await apiService.createHospitalBill(payload);
      addNotification("Bill generated successfully", "success");
      setShowAddModal(false);
      setFormData({
        patient: '',
        doctor: '',
        appointment: '',
        consultation_fee: 0,
        lab_charges: 0,
        medicine_charges: 0,
        procedure_charges: 0,
        other_charges: 0,
        discount: 0,
        amount_paid: 0,
        payment_method: 'CASH',
        status: 'PENDING'
      });
      setPatientSearch('');
      setDoctorSearch('');
      loadData();

      // Create Audit Log
      await apiService.createAuditLog({
        action: 'Invoice Settlement',
        details: `Generated clinical bill of ₹${total} (Paid: ₹${payload.amount_paid})`
      });
    } catch (err) {
      console.error("Error generating bill:", err);
      addNotification("Failed to generate bill", "error");
    }
  };

  const handleQuickPay = async (id, bill) => {
    try {
      const total = parseFloat(bill.total_amount);
      await apiService.updateHospitalBill(id, {
        amount_paid: total,
        pending_amount: 0,
        status: 'PAID'
      });
      addNotification("Bill marked as PAID", "success");
      loadData();

      await apiService.createAuditLog({
        action: 'Payment Settlement',
        details: `Settled bill ID: ${id} to PAID`
      });
    } catch (err) {
      console.error("Error processing quick-pay:", err);
      addNotification("Payment process failed", "error");
    }
  };

  const filteredBills = bills.filter(b => {
    const patName = b.patient_name || '';
    const docName = b.doctor_name || '';
    return patName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      docName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.status?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const canGenerateInvoice = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'ADMIN' || activeRole === 'SUPER_ADMIN' || activeRole === 'COMPANY_ADMIN';
  const canCollectPayment = activeRole === 'SALES_EXECUTIVE' || activeRole === 'ADMIN' || activeRole === 'SUPER_ADMIN' || activeRole === 'COMPANY_ADMIN';

  const formTotal = getCalculatedTotal(formData);
  const formPending = getCalculatedPending(formData, formTotal);

  return (
    <div style={{ padding: '24px', color: 'var(--text-primary)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>Billing & Payments Ledger</h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Track invoices, doctor consultation fees, pharmacy/lab charges, and settlements.</p>
        </div>
        {canGenerateInvoice && (
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '12px' }}
          >
            <Plus size={18} />
            Generate Invoice
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px', borderRadius: '16px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search by patient name, doctor, or payment status..."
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

      {/* Table List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading billing records...</div>
      ) : filteredBills.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', borderRadius: '16px' }}>
          <FileText size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 16px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px' }}>No Billing History Found</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Log patient checkouts and treatment charges.</p>
        </div>
      ) : (
        <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '16px' }}>Patient Name</th>
                <th style={{ padding: '16px' }}>Consulting Doctor</th>
                <th style={{ padding: '16px' }}>Payment Mode</th>
                <th style={{ padding: '16px' }}>Total Amount</th>
                <th style={{ padding: '16px' }}>Status</th>
                {canCollectPayment && <th style={{ padding: '16px', textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredBills.map(bill => (
                <tr key={bill.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '16px', fontWeight: 600 }}>{bill.patient_name || 'Loading Patient...'}</td>
                  <td style={{ padding: '16px' }}>Dr. {bill.doctor_name || 'Staff'}</td>
                  <td style={{ padding: '16px' }}>{bill.payment_method}</td>
                  <td style={{ padding: '16px', color: 'var(--text-primary)' }}>₹{bill.total_amount}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      background:
                        bill.status === 'PAID' ? 'rgba(16, 185, 129, 0.15)' :
                          bill.status === 'PARTIALLY_PAID' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      color:
                        bill.status === 'PAID' ? '#10b981' :
                          bill.status === 'PARTIALLY_PAID' ? '#f59e0b' : '#ef4444'
                    }}>
                      {bill.status?.replace('_', ' ')}
                    </span>
                  </td>
                  {canCollectPayment && (
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      {bill.status !== 'PAID' && (
                        <button
                          onClick={() => handleQuickPay(bill.id, bill)}
                          className="btn-primary"
                          style={{ padding: '4px 8px', fontSize: '0.75rem', borderRadius: '6px', background: '#10b981' }}
                        >
                          Mark Paid
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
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
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px' }}>Generate Clinical Invoice</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ position: 'relative' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Patient Profile *</label>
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
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#e2e2e2ff', color: '#121624' }}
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
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Consulting Doctor *</label>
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
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#e2e2e2ff', color: '#121624' }}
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
                                setFormData(prev => ({
                                  ...prev,
                                  doctor: d.id,
                                  consultation_fee: parseFloat(d.consultation_fee) || 0
                                }));
                                setDoctorSearch(`Dr. ${d.name} (Fee: ₹${d.consultation_fee})`);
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
                              Dr. {d.name} (Fee: ₹{d.consultation_fee})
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
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Consultation Fee (₹)</label>
                  <input
                    type="number"
                    name="consultation_fee"
                    value={formData.consultation_fee}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#e2e2e2ff', color: '#121624' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lab Diagnostics Charges (₹)</label>
                  <input
                    type="number"
                    name="lab_charges"
                    value={formData.lab_charges}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#e2e2e2ff', color: '#121624' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Pharmacy / Medicine Fee (₹)</label>
                  <input
                    type="number"
                    name="medicine_charges"
                    value={formData.medicine_charges}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#e2e2e2ff', color: '#121624' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Procedure Charges (₹)</label>
                  <input
                    type="number"
                    name="procedure_charges"
                    value={formData.procedure_charges}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#e2e2e2ff', color: '#121624' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Other Utility Charges (₹)</label>
                  <input
                    type="number"
                    name="other_charges"
                    value={formData.other_charges}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#e2e2e2ff', color: '#121624' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Discount (₹)</label>
                  <input
                    type="number"
                    name="discount"
                    value={formData.discount}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#e2e2e2ff', color: '#121624' }}
                  />
                </div>
              </div>

              {activeRole !== 'SUPPORT_EXECUTIVE' ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Payment Mode</label>
                      <select
                        name="payment_method"
                        value={formData.payment_method}
                        onChange={handleInputChange}
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#e2e2e2ff', color: '#121624' }}
                      >
                        <option value="CASH">Cash Payment</option>
                        <option value="UPI">UPI Transfer</option>
                        <option value="CARD">Debit / Credit Card</option>
                        <option value="BANK_TRANSFER">Bank Transfer</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Amount Collected Now (₹)</label>
                      <input
                        type="number"
                        name="amount_paid"
                        value={formData.amount_paid}
                        onChange={handleInputChange}
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#e2e2e2ff', color: '#121624' }}
                      />
                    </div>
                    {/* <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '10px' }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Calculated Total: ₹{formTotal}</span>
                      <span style={{ fontSize: '0.78rem', color: formPending > 0 ? '#ef4444' : '#10b981', fontWeight: 600 }}>Balance Due: ₹{formPending}</span>
                    </div> */}
                  </div>
                </>
              ) : (
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-secondary)' }}>Invoice Summary</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span>Calculated Total:</span>
                    <strong style={{ color: 'var(--text-primary)' }}>₹{formTotal}</strong>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px', margin: 0 }}>
                    * Invoices are generated as PENDING. Payment collection is handled at Checkout by the Front Desk.
                  </p>
                </div>
              )}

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
                  Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
