import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { Megaphone, Plus, Calendar, RefreshCw } from 'lucide-react';

const SuperAdminAnnouncements = () => {
  const { addNotification } = useApp();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState('BROADCAST');

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await apiService.getAnnouncements();
      setAnnouncements(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content) return;

    try {
      const payload = { title, content, type };
      const newAnn = await apiService.createAnnouncement(payload);
      setAnnouncements([newAnn, ...announcements]);
      setShowAddForm(false);
      addNotification(`Global Announcement: "${title}" published system-wide!`, 'success');
      
      // Reset
      setTitle('');
      setContent('');
      setType('BROADCAST');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Publish global alerts and announcements to the header notification feeds of all company CRM instances.</p>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary"
          style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={16} />
          <span>Create Announcement</span>
        </button>
      </div>

      {/* Global Announcement Creator */}
      {showAddForm && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Megaphone size={18} />
            <span>Publish Global Announcement</span>
          </h3>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Announcement Title</label>
              <input type="text" required placeholder="e.g. Maintenance Scheduled" value={title} onChange={(e) => setTitle(e.target.value)} className="form-input" />
            </div>
            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Broadcast Message</label>
              <textarea required placeholder="Write the announcement content..." value={content} onChange={(e) => setContent(e.target.value)} className="form-input" rows={4} />
            </div>
            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Category</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="form-input">
                <option value="BROADCAST">Platform Announcement</option>
                <option value="MAINTENANCE">Scheduled System Maintenance</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' }}>Publish Alert</button>
            </div>
          </form>
        </div>
      )}

      {/* Announcements List Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {loading ? (
          <p style={{ textAlign: 'center', padding: '40px' }}>Syncing announcement feeds...</p>
        ) : announcements.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No global announcements published yet.</p>
        ) : announcements.map((ann) => (
          <div key={ann.id} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px', borderLeft: ann.type === 'MAINTENANCE' ? '4px solid var(--accent-danger)' : '4px solid #8b5cf6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-proposal" style={{ fontSize: '0.65rem', background: ann.type === 'MAINTENANCE' ? 'rgba(239,68,68,0.15)' : 'rgba(139,92,246,0.15)', color: ann.type === 'MAINTENANCE' ? 'var(--accent-danger)' : '#a78bfa' }}>
                {ann.type}
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={12} />
                {new Date(ann.created_at).toLocaleDateString()}
              </span>
            </div>
            <h3 style={{ fontSize: '1rem', marginTop: '4px' }}>{ann.title}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{ann.content}</p>
          </div>
        ))}
      </div>

    </div>
  );
};

export default SuperAdminAnnouncements;
