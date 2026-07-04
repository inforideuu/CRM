import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { CheckSquare, Star, Smile, MessageSquare, Award, AlertCircle, ShieldAlert } from 'lucide-react';

const CustomerFollowups = () => {
  const { addNotification, activeRole, user } = useApp();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);
  
  // Feedback Form State
  const [tripRating, setTripRating] = useState('5');
  const [tripFeedback, setTripFeedback] = useState('');

  const isAgent = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiService.getLeads();
      // Filter leads that are in TRAVEL_TRIP_COMPLETED stage
      const filtered = res.filter(l => l.status === 'TRAVEL_TRIP_COMPLETED');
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
    setTripRating(lead.requirements?.trip_rating || '5');
    setTripFeedback(lead.requirements?.trip_feedback || '');
  };

  const handleCompleteTrip = async (e) => {
    e.preventDefault();
    if (!isAgent) {
      addNotification("Access Denied: Only Travel Agents can complete trips and log feedback.", "danger");
      return;
    }
    if (!tripFeedback.trim()) {
      addNotification("Please enter customer feedback to complete the lifecycle.", "warning");
      return;
    }

    try {
      const updatedReqs = {
        ...(selectedLead.requirements || {}),
        trip_rating: tripRating,
        trip_feedback: tripFeedback,
        completed_at: new Date().toISOString()
      };

      await apiService.updateLead(selectedLead.id, {
        status: 'WON',
        requirements: updatedReqs
      });

      addNotification("Trip completed successfully! Feedback logged and lead marked as WON.", "success");
      setSelectedLead(null);
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to finalize trip completion.", "danger");
    }
  };

  if (loading) {
    return <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading active post-trip follow-ups...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Page Header */}
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Customer Follow-ups & Reviews</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Gather traveler post-trip review feedback, log satisfaction ratings, and complete client lifecycles.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px' }}>
        
        {/* Left Side: Active Follow-up list */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h4 style={{ fontWeight: 600, fontSize: '0.95rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', color: 'var(--text-primary)' }}>
            📬 Active Post-Trip Clients ({leads.length})
          </h4>
          {leads.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>
              No clients currently awaiting post-trip review follow-ups.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {leads.map(l => (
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
                    Destination: {l.requirements?.destination || 'N/A'} | Agent: {l.assigned_counselor || 'Unassigned'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Log Feedback Form */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          {selectedLead ? (
            <form onSubmit={handleCompleteTrip} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Award size={20} /> Log Review for {selectedLead.name}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>Submit traveler ratings and reviews to close this booking pipeline.</p>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', fontSize: '0.85rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div><strong>Destination:</strong> {selectedLead.requirements?.destination || 'N/A'}</div>
                <div><strong>Travel Dates:</strong> {selectedLead.requirements?.start_date || 'N/A'}</div>
                <div><strong>Travelers Count:</strong> {selectedLead.requirements?.travelers_count || 'N/A'} Guests</div>
                <div><strong>Quoted Cost:</strong> ₹{parseFloat(selectedLead.requirements?.quoted_price || 0).toLocaleString('en-IN')}</div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Trip Rating *</label>
                <select 
                  disabled={!isAgent}
                  value={tripRating} 
                  onChange={(e) => setTripRating(e.target.value)} 
                  className="form-input" 
                  style={{ width: '100%' }}
                >
                  <option value="5">⭐⭐⭐⭐⭐ (Excellent / Highly Satisfied)</option>
                  <option value="4">⭐⭐⭐⭐ (Good / Satisfied)</option>
                  <option value="3">⭐⭐⭐ (Average / Neutral)</option>
                  <option value="2">⭐⭐ (Poor / Unsatisfied)</option>
                  <option value="1">⭐ (Unsatisfactory / Critical)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Customer Feedback & Review Notes *</label>
                <textarea 
                  disabled={!isAgent}
                  value={tripFeedback} 
                  onChange={(e) => setTripFeedback(e.target.value)} 
                  className="form-input" 
                  rows={4}
                  style={{ width: '100%' }}
                  placeholder="Describe traveler review notes, accommodation feedback, guide rating, etc..."
                />
              </div>

              {isAgent ? (
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ alignSelf: 'flex-start' }}
                >
                  Complete Trip & Log Review
                </button>
              ) : (
                <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', padding: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                  <ShieldAlert size={16} style={{ color: 'var(--accent-danger)' }} />
                  <span>Access Denied: Only Travel Agents can submit trip reviews and complete follow-ups.</span>
                </div>
              )}
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '200px', color: 'var(--text-secondary)', textAlign: 'center' }}>
              <Smile size={32} style={{ marginBottom: '8px', color: 'var(--text-muted)' }} />
              <p style={{ fontSize: '0.85rem' }}>Select an active client from the left pane to log reviews and complete the trip lifecycle.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default CustomerFollowups;
