import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { MonitorPlay, Play, CheckCircle, RefreshCw, X, Trash2, Plus, Sparkles } from 'lucide-react';
import { createPortal } from 'react-dom';

const ProductDemo = () => {
  const { addNotification } = useApp();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);
  const [showDemoModal, setShowDemoModal] = useState(false);

  // Form Fields
  const [projectName, setProjectName] = useState('');
  const [projectType, setProjectType] = useState('SaaS Platform');
  const [projectDescription, setProjectDescription] = useState('');
  const [items, setItems] = useState([{ name: '', qty: 1, price: 0, description: '' }]);
  const [demoNotes, setDemoNotes] = useState('');

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await apiService.getLeads();
      setLeads(res || []);
    } catch (err) {
      console.error(err);
      addNotification('Failed to fetch leads for demo validation.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const demoLeads = leads.filter(l => l.status === 'DEMO_MEETING');

  const handleOpenDemoForm = (lead) => {
    setSelectedLead(lead);
    setProjectName(`${lead.company_name || lead.name} - Custom Solution`);
    setProjectType(lead.course_interested || 'SaaS Platform');
    setProjectDescription(lead.remarks || '');
    setItems([{ name: lead.course_interested || 'Enterprise CRM Suite Module', qty: 1, price: 50000, description: 'Core license implementation' }]);
    setDemoNotes('');
    setShowDemoModal(true);
  };

  // Line item handlers
  const handleAddItemRow = () => setItems([...items, { name: '', qty: 1, price: 0, description: '' }]);
  const handleRemoveItemRow = (idx) => setItems(items.filter((_, i) => i !== idx));
  const handleItemChange = (idx, field, val) => {
    setItems(items.map((item, i) => i === idx ? { ...item, [field]: field === 'name' || field === 'description' ? val : Number(val) } : item));
  };

  const calculateTotal = () => {
    const subtotal = items.reduce((sum, item) => sum + (item.qty * item.price), 0);
    const tax = subtotal * 0.1;
    return { subtotal, tax, total: subtotal + tax };
  };

  const { subtotal, tax, total } = calculateTotal();

  const handleDemoSubmit = async (e) => {
    e.preventDefault();
    if (!projectName || items.some(i => !i.name || i.price <= 0)) {
      addNotification('Please enter a project name and complete the estimated line items.', 'warning');
      return;
    }

    try {
      const existingRequirements = selectedLead.requirements || {};
      const updatedRequirements = {
        ...existingRequirements,
        demo_details: {
          project_name: projectName,
          project_type: projectType,
          project_description: projectDescription,
          items: items.map(item => ({
            name: item.name,
            qty: item.qty,
            price: item.price,
            description: item.description
          })),
          demo_notes: demoNotes,
          completed_at: new Date().toISOString()
        }
      };

      const updatedPayload = {
        ...selectedLead,
        status: 'QUOTATION_GENERATED', // Move to Stage 5
        requirements: updatedRequirements
      };

      await apiService.updateLead(selectedLead.id, updatedPayload);
      addNotification(`Demo logged successfully for "${selectedLead.name}". Deal moved to Price Quoting.`, 'success');
      
      setShowDemoModal(false);
      fetchLeads();
    } catch (err) {
      console.error(err);
      addNotification('Failed to complete product demo log.', 'danger');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MonitorPlay size={22} style={{ color: 'var(--accent-primary)' }} />
            <span>Product Demo Manager (Stage 4)</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Log and complete B2B SaaS product demos for qualified leads to prepare custom quotations.
          </p>
        </div>
        <button className="btn-secondary" onClick={fetchLeads} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Leads List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '60px', gap: '12px' }}>
          <RefreshCw className="animate-spin" style={{ color: 'var(--accent-primary)' }} />
          <span>Loading stage 4 leads...</span>
        </div>
      ) : demoLeads.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', borderRadius: '16px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
            <CheckCircle size={32} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>No Pending Demos</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto', lineHeight: '1.5' }}>
              All qualified leads have completed their product demos. Drag leads to "Product Demo" in the SaaS Deal Workflow Manager to begin a new demo.
            </p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '20px' }}>
          {demoLeads.map((lead) => (
            <div key={lead.id} className="glass-panel animate-fade-in" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', borderLeft: '4px solid var(--accent-primary)', borderRadius: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{lead.name}</h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{lead.company_name || 'Individual Lead'}</span>
                </div>
                <span className="badge badge-contacted" style={{ fontSize: '0.72rem', padding: '3px 8px' }}>
                  Stage 4: Product Demo
                </span>
              </div>

              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div><strong>Email:</strong> {lead.email || 'N/A'}</div>
                {lead.phone && <div><strong>Phone:</strong> {lead.phone}</div>}
                <div><strong>Product Interest:</strong> {lead.course_interested || 'Generic SaaS'}</div>
                {lead.academic_year && <div><strong>Est. Budget:</strong> {lead.academic_year}</div>}
              </div>

              {lead.remarks && (
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  "{lead.remarks}"
                </div>
              )}

              <button
                onClick={() => handleOpenDemoForm(lead)}
                className="btn-primary"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px', padding: '10px' }}
              >
                <Play size={14} fill="currentColor" />
                <span>Complete Product Demo Log</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Demo Completion Modal */}
      {showDemoModal && selectedLead && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '780px', padding: '28px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={20} style={{ color: 'var(--accent-primary)' }} />
                  <span>Complete Demo & Define Project Scope</span>
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Log demo notes and define estimated solution scopes for <strong>{selectedLead.name}</strong>.
                </p>
              </div>
              <button onClick={() => setShowDemoModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleDemoSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Project Info Section */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Project Name *</label>
                  <input type="text" required value={projectName} onChange={(e) => setProjectName(e.target.value)} className="form-input" style={{ width: '100%' }} placeholder="e.g. Enterprise HRMS Implementation" />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Project Type *</label>
                  <select value={projectType} onChange={(e) => setProjectType(e.target.value)} className="form-input" style={{ width: '100%' }}>
                    <option value="Website Development">Website Development</option>
                    <option value="Mobile App Development">Mobile App Development</option>
                    <option value="CRM Development">CRM Development</option>
                    <option value="ERP Software">ERP Software</option>
                    <option value="AI Solution">AI Solution</option>
                    <option value="SaaS Platform">SaaS Platform</option>
                    <option value="UI/UX Design">UI/UX Design</option>
                    <option value="Digital Marketing">Digital Marketing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Project Description / Scope of Work</label>
                <textarea rows={2} value={projectDescription} onChange={(e) => setProjectDescription(e.target.value)} className="form-input" style={{ width: '100%' }} placeholder="Outline core modules, user limits, and specific B2B SaaS integrations..." />
              </div>

              {/* Estimate Line Items */}
              <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Estimated Proposal Line Items</span>
                  <button type="button" onClick={handleAddItemRow} className="btn-secondary" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                    + Add Row
                  </button>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                  <thead>
                    <tr style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                      <th style={{ padding: '8px', width: '30%' }}>Item / Module Name *</th>
                      <th style={{ padding: '8px', width: '35%' }}>Description</th>
                      <th style={{ padding: '8px', width: '12%', textAlign: 'center' }}>Qty</th>
                      <th style={{ padding: '8px', width: '18%', textAlign: 'right' }}>Price (₹)</th>
                      <th style={{ padding: '8px', width: '40px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                        <td style={{ padding: '6px 4px' }}>
                          <input type="text" required value={item.name} onChange={(e) => handleItemChange(idx, 'name', e.target.value)} className="form-input" style={{ fontSize: '0.78rem' }} placeholder="e.g. User License Tier" />
                        </td>
                        <td style={{ padding: '6px 4px' }}>
                          <input type="text" value={item.description} onChange={(e) => handleItemChange(idx, 'description', e.target.value)} className="form-input" style={{ fontSize: '0.78rem' }} placeholder="Included features" />
                        </td>
                        <td style={{ padding: '6px 4px' }}>
                          <input type="number" required min={1} value={item.qty} onChange={(e) => handleItemChange(idx, 'qty', e.target.value)} className="form-input" style={{ fontSize: '0.78rem', textAlign: 'center' }} />
                        </td>
                        <td style={{ padding: '6px 4px' }}>
                          <input type="number" required min={0} value={item.price} onChange={(e) => handleItemChange(idx, 'price', e.target.value)} className="form-input" style={{ fontSize: '0.78rem', textAlign: 'right' }} />
                        </td>
                        <td style={{ padding: '6px 4px', textAlign: 'center' }}>
                          <button type="button" disabled={items.length === 1} onClick={() => handleRemoveItemRow(idx)} style={{ background: 'transparent', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer' }}>
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Subtotal summary inside card */}
                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', fontSize: '0.8rem' }}>
                  <div>Subtotal: <span style={{ fontWeight: 600 }}>₹{subtotal.toLocaleString('en-IN')}</span></div>
                  <div>Estimated GST (10%): <span style={{ fontWeight: 600 }}>₹{tax.toLocaleString('en-IN')}</span></div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-success)' }}>Total Est: ₹{total.toLocaleString('en-IN')}</div>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Demo Notes & Client Feedback</label>
                <textarea rows={3} value={demoNotes} onChange={(e) => setDemoNotes(e.target.value)} className="form-input" style={{ width: '100%' }} placeholder="Add key points, objections, timeline constraints discussed during the product walkthrough..." />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                <button type="button" onClick={() => setShowDemoModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Complete Demo & Advance Deal</button>
              </div>
            </form>

          </div>
        </div>,
        document.body
      )}

    </div>
  );
};

export default ProductDemo;
