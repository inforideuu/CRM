import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { CreditCard, DollarSign, Calendar, RefreshCw, Search } from 'lucide-react';

const SuperAdminBilling = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [planFilter, setPlanFilter] = useState('ALL');
  const [industryFilter, setIndustryFilter] = useState('ALL');

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await apiService.getSubscriptionPayments();
      setPayments(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filteredPayments = payments.filter(pay => {
    const matchesSearch = 
      pay.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      (pay.company_industry || 'SaaS Company').toLowerCase().includes(search.toLowerCase()) ||
      pay.plan_name?.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || pay.payment_status === statusFilter;
    const matchesPlan = planFilter === 'ALL' || pay.plan_name === planFilter;
    const matchesIndustry = industryFilter === 'ALL' || pay.company_industry === industryFilter;

    return matchesSearch && matchesStatus && matchesPlan && matchesIndustry;
  });

  // Extract unique plans and industries for filter dropdowns
  const uniquePlans = ['ALL', ...new Set(payments.map(p => p.plan_name).filter(Boolean))];
  const uniqueIndustries = ['ALL', ...new Set(payments.map(p => p.company_industry).filter(Boolean))];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Search and Filters Controls */}
      <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', flex: 1, minWidth: '300px' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search by client, industry, plan..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '36px', height: '40px' }}
            />
          </div>

          <div>
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)} 
              className="form-input"
              style={{ height: '40px', minWidth: '150px' }}
            >
              <option value="ALL">All Statuses</option>
              <option value="PAID">Paid</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>

          <div>
            <select 
              value={planFilter} 
              onChange={(e) => setPlanFilter(e.target.value)} 
              className="form-input"
              style={{ height: '40px', minWidth: '150px' }}
            >
              {uniquePlans.map(plan => (
                <option key={plan} value={plan}>
                  {plan === 'ALL' ? 'All Plans' : plan}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select 
              value={industryFilter} 
              onChange={(e) => setIndustryFilter(e.target.value)} 
              className="form-input"
              style={{ height: '40px', minWidth: '150px' }}
            >
              {uniqueIndustries.map(ind => (
                <option key={ind} value={ind}>
                  {ind === 'ALL' ? 'All Industries' : ind}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button className="btn-secondary" onClick={fetchPayments} style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '40px' }}>
          <RefreshCw size={14} />
          <span>Refresh</span>
        </button>
      </div>

      {/* SaaS billing ledger list */}
      <div className="glass-panel" style={{ overflowX: 'auto' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.05rem', color: '#c084fc' }}>SaaS Subscription Invoices Ledger</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Showing {filteredPayments.length} transactions</span>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px 20px' }}>Transaction ID</th>
              <th style={{ padding: '16px 20px' }}>Client Organization</th>
              <th style={{ padding: '16px 20px' }}>Industry</th>
              <th style={{ padding: '16px 20px' }}>Plan Purchased</th>
              <th style={{ padding: '16px 20px', textAlign: 'right' }}>Amount Paid</th>
              <th style={{ padding: '16px 20px' }}>Payment Status</th>
              <th style={{ padding: '16px 20px' }}>Transaction Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>Loading payment statements...</td>
              </tr>
            ) : filteredPayments.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No transactions match criteria.</td>
              </tr>
            ) : filteredPayments.map((pay, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 20px', fontWeight: 600 }}>TXN-902{idx}</td>
                <td style={{ padding: '16px 20px' }}>{pay.company_name}</td>
                <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>{pay.company_industry || 'SaaS Company'}</td>
                <td style={{ padding: '16px 20px' }}>{pay.plan_name}</td>
                <td style={{ padding: '16px 20px', textAlign: 'right', fontWeight: 700, color: 'var(--accent-success)' }}>
                  ₹{parseFloat(pay.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td style={{ padding: '16px 20px' }}>
                  <span className={`badge ${pay.payment_status === 'PAID' ? 'badge-won' : 'badge-lost'}`}>
                    {pay.payment_status}
                  </span>
                </td>
                <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>
                  {new Date(pay.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default SuperAdminBilling;
