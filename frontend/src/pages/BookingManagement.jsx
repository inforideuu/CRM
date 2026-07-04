import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { ClipboardCheck, CheckCircle2, XCircle, AlertTriangle, ShieldCheck, Send } from 'lucide-react';

const BookingManagement = () => {
  const { addNotification, activeRole, user } = useApp();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);
  const [activeTab, setActiveTab] = useState('requests'); // 'requests' (Step 5) or 'approvals' (Step 6)

  // Step 5 Form State
  const [travelerNames, setTravelerNames] = useState('');
  const [bookingRemarks, setBookingRemarks] = useState('');

  // Step 6 Approval Form State
  const [managerComments, setManagerComments] = useState('');

  const isManager = activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
  const isAgent = activeRole === 'SALES_EXECUTIVE' || activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiService.getLeads();
      // Filter leads in Step 5 (TRAVEL_BOOKING_REQUESTED) or Step 6 (TRAVEL_BOOKING_APPROVED) statuses
      const filtered = res.filter(l => l.status === 'TRAVEL_BOOKING_REQUESTED' || l.status === 'TRAVEL_BOOKING_APPROVED');
      setLeads(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectLead = (lead) => {
    setSelectedLead(lead);
    setTravelerNames(lead.requirements?.traveler_names || '');
    setBookingRemarks(lead.requirements?.booking_remarks || '');
    setManagerComments(lead.requirements?.manager_comments || '');
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedLead(null);
  };

  const handleRequestSubmit = async () => {
    if (!travelerNames.trim()) {
      addNotification('Traveler names list is required.', 'warning');
      return;
    }
    try {
      const updatedReqs = {
        ...(selectedLead.requirements || {}),
        traveler_names: travelerNames,
        booking_remarks: bookingRemarks,
        booking_details: {
          travelers: travelerNames,
          package: selectedLead.requirements?.recommended_package?.project_name || 'Custom package',
          cost: selectedLead.requirements?.quoted_price || '0',
          agent: user ? `${user.first_name} ${user.last_name}` : 'Tour Agent',
          requested_at: new Date().toISOString().split('T')[0]
        }
      };

      await apiService.updateLead(selectedLead.id, {
        status: 'TRAVEL_BOOKING_APPROVED',
        requirements: updatedReqs
      });

      addNotification("Booking request submitted to Tour Manager for approval!", "success");
      setSelectedLead(null);
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to submit booking request.", "danger");
    }
  };

  const handleApprove = async () => {
    if (!isManager) {
      addNotification("Access Denied: Only Tour Managers can approve bookings.", "danger");
      return;
    }
    try {
      const updatedReqs = {
        ...(selectedLead.requirements || {}),
        manager_comments: managerComments,
        approved: true,
        approved_at: new Date().toISOString()
      };

      await apiService.updateLead(selectedLead.id, {
        status: 'TRAVEL_RESERVATIONS',
        requirements: updatedReqs
      });

      addNotification("Booking request approved! Passed to Booking Support for reservations.", "success");
      setSelectedLead(null);
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to approve booking.", "danger");
    }
  };

  const handleReject = async () => {
    if (!isManager) {
      addNotification("Access Denied: Only Tour Managers can reject bookings.", "danger");
      return;
    }
    if (!managerComments.trim()) {
      addNotification("Please enter comments explaining the rejection reason.", "warning");
      return;
    }
    try {
      const updatedReqs = {
        ...(selectedLead.requirements || {}),
        manager_comments: managerComments,
        approved: false,
        rejected_at: new Date().toISOString()
      };

      // Reset back to TRAVEL_BOOKING_REQUESTED (Step 5) so travel agent can fix details
      await apiService.updateLead(selectedLead.id, {
        status: 'TRAVEL_BOOKING_REQUESTED',
        requirements: updatedReqs
      });

      addNotification("Booking request rejected and returned to Travel Agent.", "warning");
      setSelectedLead(null);
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to reject booking.", "danger");
    }
  };

  const currentTabLeads = leads.filter(l => 
    activeTab === 'requests' ? l.status === 'TRAVEL_BOOKING_REQUESTED' : l.status === 'TRAVEL_BOOKING_APPROVED'
  );

  if (loading) {
    return <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading pending bookings...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Page Header */}
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Booking Management & Approvals</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Review passenger details, itineraries, fare quotations, and issue final booking clearance.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px' }}>
        
        {/* Left Side: Tabbed Requests List */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          
          {/* Tab Navigation */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '8px' }}>
            <button
              onClick={() => handleTabChange('requests')}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === 'requests' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                color: activeTab === 'requests' ? 'var(--text-primary)' : 'var(--text-muted)',
                padding: '8px 12px',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'var(--transition-smooth)'
              }}
            >
              ✍️ Step 5: Requests ({leads.filter(l => l.status === 'TRAVEL_BOOKING_REQUESTED').length})
            </button>
            <button
              onClick={() => handleTabChange('approvals')}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === 'approvals' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                color: activeTab === 'approvals' ? 'var(--text-primary)' : 'var(--text-muted)',
                padding: '8px 12px',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'var(--transition-smooth)'
              }}
            >
              👮 Step 6: Approvals ({leads.filter(l => l.status === 'TRAVEL_BOOKING_APPROVED').length})
            </button>
          </div>

          {currentTabLeads.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>
              {activeTab === 'requests' 
                ? 'No booking requests currently awaiting passenger detail logging.' 
                : 'No booking requests currently awaiting manager approval.'}
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {currentTabLeads.map(l => (
                <div 
                  key={l.id} 
                  onClick={() => handleSelectLead(l)}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                    background: selectedLead?.id === l.id ? 'rgba(59,130,246,0.1)' : 'rgba(255,255,255,0.02)',
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{l.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Dest: {l.requirements?.destination || 'N/A'} | Fare: ₹{parseFloat(l.requirements?.quoted_price || 0).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Detail & Action Panel */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          {selectedLead ? (
            activeTab === 'requests' ? (
              /* Step 5 detail view */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    ✍️ Log Traveler Details: {selectedLead.name}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>Log traveler passenger names and submit booking for Tour Manager approval.</p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', fontSize: '0.85rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div><strong>Lead ID:</strong> {selectedLead.id}</div>
                  <div><strong>Destination:</strong> {selectedLead.requirements?.destination || 'N/A'}</div>
                  <div><strong>Travel Dates:</strong> {selectedLead.requirements?.start_date || 'N/A'}</div>
                  <div><strong>Duration:</strong> {selectedLead.requirements?.duration || 'N/A'} Days</div>
                  <div><strong>Travelers count:</strong> {selectedLead.requirements?.travelers_count || 'N/A'} Guests</div>
                  <div><strong>Quoted Price:</strong> ₹{parseFloat(selectedLead.requirements?.quoted_price || 0).toLocaleString('en-IN')}</div>
                  {selectedLead.requirements?.recommended_package && (
                    <div style={{ gridColumn: 'span 2' }}>
                      <strong>Selected Package:</strong> {selectedLead.requirements.recommended_package.project_name || 'N/A'}
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Traveler Names (CSV format) *</label>
                  <textarea 
                    disabled={!isAgent}
                    value={travelerNames} 
                    onChange={(e) => setTravelerNames(e.target.value)} 
                    className="form-input" 
                    rows={3}
                    style={{ width: '100%' }}
                    placeholder="e.g. Arjun Kumar, Priya Kumar"
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Booking Remarks</label>
                  <textarea 
                    disabled={!isAgent}
                    value={bookingRemarks} 
                    onChange={(e) => setBookingRemarks(e.target.value)} 
                    className="form-input" 
                    rows={2}
                    style={{ width: '100%' }}
                    placeholder="e.g. Window seats preferred for flights, extra room bed requested"
                  />
                </div>

                {isAgent ? (
                  <button
                    onClick={handleRequestSubmit}
                    className="btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', alignSelf: 'flex-start' }}
                  >
                    <Send size={16} /> Submit Booking Request
                  </button>
                ) : (
                  <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', padding: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                    <AlertTriangle size={16} style={{ color: 'var(--accent-danger)' }} />
                    <span>Access Denied: Only Travel Agents/Managers can submit booking requests.</span>
                  </div>
                )}
              </div>
            ) : (
              /* Step 6 detail view */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ClipboardCheck size={20} /> Review Request: {selectedLead.name}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>Review operational parameters and submit your audit approval status.</p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', fontSize: '0.85rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div><strong>Lead ID:</strong> {selectedLead.id}</div>
                  <div><strong>Destination:</strong> {selectedLead.requirements?.destination || 'N/A'}</div>
                  <div><strong>Travel Dates:</strong> {selectedLead.requirements?.start_date || 'N/A'}</div>
                  <div><strong>Travelers count:</strong> {selectedLead.requirements?.travelers_count || 'N/A'} Guests</div>
                  <div><strong>Passenger Names:</strong> {selectedLead.requirements?.traveler_names || 'N/A'}</div>
                  <div><strong>Quoted Price:</strong> ₹{parseFloat(selectedLead.requirements?.quoted_price || 0).toLocaleString('en-IN')}</div>
                  <div style={{ gridColumn: 'span 2' }}><strong>Agent Remarks:</strong> {selectedLead.requirements?.booking_remarks || 'None'}</div>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Comments / Audit Notes</label>
                  <textarea 
                    disabled={!isManager}
                    value={managerComments} 
                    onChange={(e) => setManagerComments(e.target.value)} 
                    className="form-input" 
                    rows={4}
                    style={{ width: '100%' }}
                    placeholder="e.g. Approved. Verified hotel room quota and flight fares. Proceed with reservations."
                  />
                </div>

                {isManager ? (
                  <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                    <button
                      onClick={handleReject}
                      className="btn-danger"
                      style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <XCircle size={16} /> Reject Request
                    </button>
                    <button
                      onClick={handleApprove}
                      className="btn-primary"
                      style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <CheckCircle2 size={16} /> Approve Booking
                    </button>
                  </div>
                ) : (
                  <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', padding: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                    <AlertTriangle size={16} style={{ color: 'var(--accent-danger)' }} />
                    <span>Access Denied: Only Tour Managers can approve or reject booking requests.</span>
                  </div>
                )}
              </div>
            )
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '200px', color: 'var(--text-secondary)', textAlign: 'center' }}>
              <ShieldCheck size={32} style={{ marginBottom: '8px', color: 'var(--text-muted)' }} />
              <p style={{ fontSize: '0.85rem' }}>Select a pending request from the left pane to review, approve, or reject.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default BookingManagement;
