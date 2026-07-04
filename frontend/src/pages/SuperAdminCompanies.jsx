import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { Globe, ShieldAlert, Plus, Search, CheckCircle, Ban, RefreshCw, X, ChartPie, Trash2, Edit } from 'lucide-react';

const SuperAdminCompanies = () => {
  const { addNotification } = useApp();
  const [companies, setCompanies] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('ALL');

  // Modals & stats drawers
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [selectedUsage, setSelectedUsage] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [plan, setPlan] = useState('BASIC');
  const [industry, setIndustry] = useState('Software Companies');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await apiService.getSuperAdminCompanies();
      setCompanies(res);
      const temps = await apiService.getIndustryTemplates();
      setTemplates(temps);
      if (temps && temps.length > 0) {
        setIndustry(temps[0].name);
      }
      const fetchedPlans = await apiService.getSubscriptionPlans();
      setPlans(fetchedPlans || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleToggleSuspension = async (id, compName) => {
    try {
      const res = await apiService.toggleCompanySuspension(id);
      setCompanies(companies.map(c => c.id === id ? { ...c, subscription_status: res.subscription_status } : c));
      addNotification(`Suspension status toggled to ${res.subscription_status} for ${compName}`, 'info');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCompany = async (id, compName) => {
    if (window.confirm(`Are you sure you want to permanently delete company ${compName}? All associated users and data will be removed.`)) {
      try {
        await apiService.deleteCompany(id);
        setCompanies(companies.filter(c => c.id !== id));
        addNotification(`Company ${compName} deleted successfully.`, 'success');
      } catch (err) {
        console.error(err);
        addNotification(`Failed to delete company.`, 'danger');
      }
    }
  };

  const handleInspectUsage = async (id) => {
    try {
      const stats = await apiService.getCompanyUsage(id);
      setSelectedUsage(stats);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartEdit = (company) => {
    setEditingCompany(company);
    setName(company.name);
    setDomain(company.domain || '');
    setPlan(company.subscription_plan || 'BASIC');
    setIndustry(company.industry || 'Software Companies');
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!name || !domain) return;

    try {
      const updated = await apiService.updateSuperAdminCompany(editingCompany.id, {
        name,
        domain,
        subscription_plan: plan,
        industry: industry
      });
      setCompanies(companies.map(c => c.id === editingCompany.id ? { ...c, ...updated } : c));
      setShowEditModal(false);
      addNotification(`Company ${name} updated successfully!`, 'success');

      // Reset
      setName('');
      setDomain('');
      setPlan('BASIC');
      setIndustry('Software Companies');
      setEditingCompany(null);
    } catch (err) {
      console.error(err);
      addNotification(`Failed to update company.`, 'danger');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !domain || !adminEmail || !adminPassword) return;

    try {
      const newComp = await apiService.createCompany({
        name,
        domain,
        subscription_plan: plan,
        industry: industry,
        admin_name: adminName,
        admin_email: adminEmail,
        admin_password: adminPassword
      });
      setCompanies([...companies, newComp]);
      setShowAddModal(false);
      addNotification(`Company ${name} onboarded successfully!`, 'success');

      // Reset
      setName('');
      setDomain('');
      setPlan('BASIC');
      setIndustry('Software Companies');
      setAdminName('');
      setAdminEmail('');
      setAdminPassword('');
    } catch (err) {
      console.error(err);
    }
  };

  const filteredCompanies = (Array.isArray(companies) ? companies : []).filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.domain && c.domain.toLowerCase().includes(search.toLowerCase()));
    const matchesIndustry = selectedIndustry === 'ALL' || c.industry === selectedIndustry;
    return matchesSearch && matchesIndustry;
  });

  const uniqueIndustries = ['ALL', ...new Set((Array.isArray(companies) ? companies : []).map(c => c.industry).filter(Boolean))];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Search and onboarding triggers */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ position: 'relative', width: '250px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search tenant or domain..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '36px' }}
            />
          </div>
          <div>
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="form-input"
              style={{ minWidth: '180px', height: '42px', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
            >
              {uniqueIndustries.map(ind => (
                <option key={ind} value={ind} style={{ background: '#f7f7f7ff' }}>
                  {ind === 'ALL' ? 'All Industries' : ind}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary"
          style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={16} />
          <span>Onboard Company</span>
        </button>
      </div>

      {/* Tenants Table */}
      <div className="glass-panel" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px 20px' }}>Company Title</th>
              <th style={{ padding: '16px 20px' }}>Domain</th>
              <th style={{ padding: '16px 20px' }}>Industry</th>
              <th style={{ padding: '16px 20px' }}>Plan Tier</th>
              <th style={{ padding: '16px 20px' }}>Tenant Status</th>
              <th style={{ padding: '16px 20px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>Loading client databases...</td>
              </tr>
            ) : filteredCompanies.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No tenants registered.</td>
              </tr>
            ) : filteredCompanies.map((c) => (
              <tr key={c.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 20px', fontWeight: 600 }}>{c.name}</td>
                <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>{c.domain}</td>
                <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>{c.industry || 'SaaS Company'}</td>
                <td style={{ padding: '16px 20px' }}>
                  <span className="badge badge-proposal">{c.subscription_plan}</span>
                </td>
                <td style={{ padding: '16px 20px' }}>
                  <span className={`badge ${c.subscription_status === 'ACTIVE' ? 'badge-won' : 'badge-lost'}`}>
                    {c.subscription_status}
                  </span>
                </td>
                <td style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleToggleSuspension(c.id, c.name)}
                      className="btn-secondary"
                      style={{
                        padding: '4px 8px', fontSize: '0.78rem',
                        color: c.subscription_status === 'ACTIVE' ? 'var(--accent-danger)' : 'var(--accent-success)',
                        display: 'flex', alignItems: 'center', gap: '4px'
                      }}
                    >
                      {c.subscription_status === 'ACTIVE' ? <Ban size={12} /> : <CheckCircle size={12} />}
                      <span>{c.subscription_status === 'ACTIVE' ? 'Suspend' : 'Activate'}</span>
                    </button>

                    <button
                      onClick={() => handleInspectUsage(c.id)}
                      className="btn-secondary"
                      style={{ padding: '4px 8px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <ChartPie size={12} />
                      <span>Usage Stats</span>
                    </button>

                    <button
                      onClick={() => handleStartEdit(c)}
                      className="btn-secondary"
                      style={{ padding: '4px 8px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Edit size={12} />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => handleDeleteCompany(c.id, c.name)}
                      className="btn-secondary"
                      style={{ padding: '4px 8px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-danger)' }}
                    >
                      <Trash2 size={12} />
                      <span>Delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Onboard Company Modal */}
      {showAddModal && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '450px', padding: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', color: '#c084fc' }}>Onboard New Client Tenant</h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Company Title</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="form-input" />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Domain Namespace</label>
                <input type="text" required placeholder="e.g. hooli.xyz" value={domain} onChange={(e) => setDomain(e.target.value)} className="form-input" />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Subscription Plan</label>
                <select value={plan} onChange={(e) => setPlan(e.target.value)} className="form-input">
                  {plans.length > 0 ? (
                    plans.map(p => {
                      let code = 'BASIC';
                      const nameUpper = (p.name || '').toUpperCase();
                      if (nameUpper.includes('TRIAL')) code = 'TRIAL';
                      else if (nameUpper.includes('BASIC')) code = 'BASIC';
                      else if (nameUpper.includes('PREMIUM') || nameUpper.includes('PROFESSIONAL')) code = 'PREMIUM';
                      else if (nameUpper.includes('ENTERPRISE')) code = 'ENTERPRISE';
                      return (
                        <option key={p.id} value={code}>{p.name}</option>
                      );
                    })
                  ) : (
                    <>
                      <option value="TRIAL">Trial Plan</option>
                      <option value="BASIC">Basic Plan</option>
                      <option value="PREMIUM">Premium Plan</option>
                      <option value="ENTERPRISE">Enterprise Plan</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Industry Sector</label>
                <select value={industry} onChange={(e) => setIndustry(e.target.value)} className="form-input">
                  {templates.map(t => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </select>
              </div>

              {/* Admin Account Fields */}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '14px', marginTop: '6px' }}>
                <h4 style={{ fontSize: '0.9rem', marginBottom: '10px', color: '#c084fc', fontWeight: 600 }}>Create Admin Account</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Admin Full Name</label>
                    <input type="text" required placeholder="Alice Smith" value={adminName} onChange={(e) => setAdminName(e.target.value)} className="form-input" style={{ fontSize: '0.82rem', padding: '6px 10px' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Admin Email Address</label>
                    <input type="email" required placeholder="admin@client.com" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} className="form-input" style={{ fontSize: '0.82rem', padding: '6px 10px' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Admin Password</label>
                    <input type="password" required placeholder="Password123!" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} className="form-input" style={{ fontSize: '0.82rem', padding: '6px 10px' }} />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' }}>Onboard Tenant</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Usage Stats Inspect Modal */}
      {selectedUsage && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', color: '#c084fc' }}>{selectedUsage.company_name} limits</h3>
              <button onClick={() => setSelectedUsage(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.9rem' }}>
              <div>
                <p style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span>User Licenses Used:</span>
                  <span style={{ fontWeight: 'bold' }}>{selectedUsage.users_used} seat(s)</span>
                </p>
              </div>
              <div>
                <p style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span>Leads Created:</span>
                  <span style={{ fontWeight: 'bold' }}>{selectedUsage.leads_used} lead(s)</span>
                </p>
              </div>
              <div>
                <p style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span>Customers:</span>
                  <span style={{ fontWeight: 'bold' }}>{selectedUsage.customers_used} account(s)</span>
                </p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                <span>Active Billing Plan:</span>
                <span className="badge badge-proposal">{selectedUsage.plan}</span>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Edit Company Modal */}
      {showEditModal && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '450px', padding: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', color: '#c084fc' }}>Edit Client Tenant</h3>
            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Company Title</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="form-input" />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Domain Namespace</label>
                <input type="text" required value={domain} onChange={(e) => setDomain(e.target.value)} className="form-input" />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Subscription Plan</label>
                <select value={plan} onChange={(e) => setPlan(e.target.value)} className="form-input">
                  {plans.length > 0 ? (
                    plans.map(p => {
                      let code = 'BASIC';
                      const nameUpper = (p.name || '').toUpperCase();
                      if (nameUpper.includes('TRIAL')) code = 'TRIAL';
                      else if (nameUpper.includes('BASIC')) code = 'BASIC';
                      else if (nameUpper.includes('PREMIUM') || nameUpper.includes('PROFESSIONAL')) code = 'PREMIUM';
                      else if (nameUpper.includes('ENTERPRISE')) code = 'ENTERPRISE';
                      return (
                        <option key={p.id} value={code}>{p.name}</option>
                      );
                    })
                  ) : (
                    <>
                      <option value="TRIAL">Trial Plan</option>
                      <option value="BASIC">Basic Plan</option>
                      <option value="PREMIUM">Premium Plan</option>
                      <option value="ENTERPRISE">Enterprise Plan</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Industry Sector</label>
                <select value={industry} onChange={(e) => setIndustry(e.target.value)} className="form-input">
                  {templates.map(t => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => { setShowEditModal(false); setEditingCompany(null); }} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' }}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
};

export default SuperAdminCompanies;
