import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { Upload, Check, AlertTriangle, Plus, X, Search, File } from 'lucide-react';
import { createPortal } from 'react-dom';

const TravelDocuments = () => {
  const { addNotification, activeRole } = useApp();
  const [docs, setDocs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [customerInfo, setCustomerInfo] = useState({});

  // Form State
  const [customerId, setCustomerId] = useState('');
  const [docType, setDocType] = useState('Passport');
  const [docName, setDocName] = useState('');
  const [fileUrl, setFileUrl] = useState('');

  const isBookingSupport = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

  const loadData = async () => {
    setLoading(true);
    try {
      const custRes = await apiService.getCustomers();
      const leadRes = await apiService.getLeads();

      const list = [
        ...custRes.map(c => ({ id: `CUSTOMER:${c.id}`, name: `${c.name} (Customer)` })),
        ...leadRes.filter(l => l.status === 'TRAVEL_VISA_DOCS').map(l => ({ id: `LEAD:${l.id}`, name: `${l.name} (Lead - Documents Stage)` }))
      ];
      setCustomers(list);

      const flightReservations = JSON.parse(localStorage.getItem('flight_reservations') || '[]');
      const infoMap = {};
      leadRes.forEach(l => {
        const matchedFlight = flightReservations.find(f => f.customerId === l.id);
        infoMap[l.id] = {
          travelType: l.requirements?.travel_type || 'Domestic',
          transportType: matchedFlight?.transportType || 'Flight'
        };
      });
      custRes.forEach(c => {
        const matchedFlight = flightReservations.find(f => f.customerId === c.id);
        infoMap[c.id] = {
          travelType: c.company_details?.travel_type || 'Domestic',
          transportType: matchedFlight?.transportType || 'Flight'
        };
      });
      setCustomerInfo(infoMap);

      const stored = localStorage.getItem('travel_docs');
      if (stored) {
        setDocs(JSON.parse(stored));
      } else {
        const seedDocs = [
          {
            id: 'D-390212',
            customerId: custRes[0]?.id || '',
            customerName: custRes[0]?.name || 'Arjun Kumar',
            passport: 'Verified',
            visa: 'Verified',
            flightTicket: 'Uploaded',
            hotelVoucher: 'Pending',
            travelInsurance: 'Pending',
            status: 'Pending Verification'
          }
        ];
        setDocs(seedDocs);
        localStorage.setItem('travel_docs', JSON.stringify(seedDocs));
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

  const handleUploadDoc = (e) => {
    e.preventDefault();
    if (!customerId || !docName || !fileUrl) {
      addNotification("Please fill in all required fields.", "warning");
      return;
    }

    const selectedCust = customers.find(c => c.id === customerId);
    const cleanId = customerId.includes(':') ? customerId.split(':')[1] : customerId;
    let updatedDocs = [...docs];
    let recordIndex = docs.findIndex(d => d.customerId === cleanId);

    if (recordIndex !== -1) {
      // Update existing record
      const record = { ...docs[recordIndex] };
      const field = docType === 'Passport' ? 'passport' :
                    docType === 'Visa' ? 'visa' :
                    docType === 'Flight Ticket' ? 'flightTicket' :
                    docType === 'Hotel Voucher' ? 'hotelVoucher' : 'travelInsurance';
      record[field] = 'Uploaded';
      record.status = 'Pending Verification';
      updatedDocs[recordIndex] = record;
    } else {
      // Create new record
      const newRecord = {
        id: 'D-' + Math.floor(100000 + Math.random() * 900000),
        customerId: cleanId,
        customerName: selectedCust ? selectedCust.name.replace(/ \(Lead.*?\)| \(Customer\)/, '') : 'Unknown Client',
        passport: docType === 'Passport' ? 'Uploaded' : 'Pending',
        visa: docType === 'Visa' ? 'Uploaded' : 'Pending',
        flightTicket: docType === 'Flight Ticket' ? 'Uploaded' : 'Pending',
        hotelVoucher: docType === 'Hotel Voucher' ? 'Uploaded' : 'Pending',
        travelInsurance: docType === 'Travel Insurance' ? 'Uploaded' : 'Pending',
        status: 'Pending Verification'
      };
      updatedDocs = [newRecord, ...updatedDocs];
    }

    setDocs(updatedDocs);
    localStorage.setItem('travel_docs', JSON.stringify(updatedDocs));
    setShowModal(false);
    addNotification("Document uploaded successfully!", "success");

    // Reset Form
    setCustomerId('');
    setDocName('');
    setFileUrl('');
  };

  const handleUpdateStatus = (recordId, nextStatus) => {
    if (!isBookingSupport) {
      addNotification("Access Denied: Only Booking Support can update document status.", "danger");
      return;
    }
    const updated = docs.map(d => d.id === recordId ? { ...d, status: nextStatus } : d);
    setDocs(updated);
    localStorage.setItem('travel_docs', JSON.stringify(updated));
    addNotification(`Document status updated to ${nextStatus}`, 'success');
  };

  const handleUpdateField = (recordId, field, nextVal) => {
    if (!isBookingSupport) {
      addNotification("Access Denied: Only Booking Support can update documents.", "danger");
      return;
    }
    const updated = docs.map(d => {
      if (d.id === recordId) {
        const nextDoc = { ...d, [field]: nextVal };
        // If all uploaded files are verified, mark status as Completed
        const fields = ['passport', 'visa', 'flightTicket', 'hotelVoucher', 'travelInsurance'];
        const hasUploaded = fields.some(f => nextDoc[f] === 'Uploaded');
        const allVerified = fields.every(f => nextDoc[f] === 'Verified' || nextDoc[f] === 'Pending');
        if (hasUploaded) {
          nextDoc.status = 'Pending Verification';
        } else if (allVerified && fields.some(f => nextDoc[f] === 'Verified')) {
          nextDoc.status = 'Verified';
        } else {
          nextDoc.status = 'Pending Documents';
        }
        return nextDoc;
      }
      return d;
    });

    setDocs(updated);
    localStorage.setItem('travel_docs', JSON.stringify(updated));
    addNotification(`${field.charAt(0).toUpperCase() + field.slice(1)} status updated to ${nextVal}`, 'success');
  };

  const filteredDocs = docs.filter(d => {
    const q = searchQuery.toLowerCase();
    return d.customerName.toLowerCase().includes(q) || d.id.toLowerCase().includes(q);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Travel Documents</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Upload, track, and audit visa scans, passport photocopies, and reservation vouchers.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)} 
          className="btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Upload size={16} />
          <span>Upload Document</span>
        </button>
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', maxWidth: '380px' }}>
        <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }}>🔍</span>
        <input
          type="text"
          placeholder="Search by Customer..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="form-input"
          style={{ paddingLeft: '34px', width: '100%', height: '36px', fontSize: '0.85rem' }}
        />
      </div>

      {/* Documents Grid Table */}
      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px 20px' }}>Customer</th>
              <th style={{ padding: '16px 20px' }}>Passport / ID Scan</th>
              <th style={{ padding: '16px 20px' }}>Visa Copy (If Required)</th>
              <th style={{ padding: '16px 20px' }}>Transport Ticket</th>
              <th style={{ padding: '16px 20px' }}>Hotel Voucher</th>
              <th style={{ padding: '16px 20px' }}>Travel Insurance</th>
              <th style={{ padding: '16px 20px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredDocs.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No customer documents logged.</td>
              </tr>
            ) : filteredDocs.map((d) => {
              const renderStatusDropdown = (field) => {
                const val = d[field];
                return (
                  <select
                    disabled={!isBookingSupport}
                    value={val}
                    onChange={(e) => handleUpdateField(d.id, field, e.target.value)}
                    className="form-input"
                    style={{ padding: '4px 6px', fontSize: '0.78rem', height: 'auto', width: '100%', minWidth: '95px' }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Uploaded">Uploaded</option>
                    <option value="Verified">Verified</option>
                    <option value="Not Needed">Not Needed</option>
                  </select>
                );
              };

              return (
                <tr key={d.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ fontWeight: 600 }}>{d.customerName}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      {customerInfo[d.customerId] 
                        ? `${customerInfo[d.customerId].travelType} | ${customerInfo[d.customerId].transportType}`
                        : 'Loading trip details...'}
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>{renderStatusDropdown('passport')}</td>
                  <td style={{ padding: '16px 20px' }}>{renderStatusDropdown('visa')}</td>
                  <td style={{ padding: '16px 20px' }}>{renderStatusDropdown('flightTicket')}</td>
                  <td style={{ padding: '16px 20px' }}>{renderStatusDropdown('hotelVoucher')}</td>
                  <td style={{ padding: '16px 20px' }}>{renderStatusDropdown('travelInsurance')}</td>
                  <td style={{ padding: '16px 20px' }}>
                    {isBookingSupport ? (
                      <select
                        value={d.status}
                        onChange={(e) => handleUpdateStatus(d.id, e.target.value)}
                        className="form-input"
                        style={{ padding: '4px 8px', fontSize: '0.8rem', height: 'auto', width: 'auto' }}
                      >
                        <option value="Pending Documents">Pending Documents</option>
                        <option value="Pending Verification">Pending Verification</option>
                        <option value="Verified">Verified</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    ) : (
                      <span className={`badge badge-${d.status === 'Verified' ? 'won' : 'new'}`}>
                        {d.status}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Upload Document Modal */}
      {showModal && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Upload Customer Document</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUploadDoc} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customer *</label>
                <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="form-input" style={{ width: '100%' }}>
                  <option value="">-- Select Customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Document Type *</label>
                <select value={docType} onChange={(e) => setDocType(e.target.value)} className="form-input" style={{ width: '100%' }}>
                  <option value="Passport">Passport / ID scan copy (Aadhar/License/etc.)</option>
                  <option value="Visa">Visa e-copy (International only)</option>
                  <option value="Flight Ticket">Transport Ticket PDF (Flight/Train/Bus/etc.)</option>
                  <option value="Hotel Voucher">Hotel Confirmation Voucher</option>
                  <option value="Travel Insurance">Travel Insurance Policy</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Document Name *</label>
                <input type="text" required placeholder="e.g. Passport Scan.pdf" value={docName} onChange={(e) => setDocName(e.target.value)} className="form-input" style={{ width: '100%' }} />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Document File URL / Link *</label>
                <input type="text" required placeholder="Paste cloud storage link or paste mock URL..." value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} className="form-input" style={{ width: '100%' }} />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '14px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Upload Document</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default TravelDocuments;
