import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { 
  Globe, Users, DollarSign, Activity, Terminal, ShieldAlert,
  Server, Shield, RefreshCw
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const SuperAdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSAData = async () => {
    setLoading(true);
    try {
      const res = await apiService.getSuperAdminDashboard();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSAData();
  }, []);

  if (loading || !data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', gap: '12px' }}>
        <RefreshCw className="animate-spin" style={{ color: '#8b5cf6' }} />
        <span>Syncing SaaS operations telemetry...</span>
      </div>
    );
  }

  const { metrics, recent_registrations, revenue_history, system_health } = data;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Overview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        
        {/* Total Companies */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Total Tenant Companies</span>
            <h3 style={{ fontSize: '1.8rem', marginTop: '6px', color: '#c084fc' }}>{metrics.total_companies}</h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{metrics.trial_companies} in Trial period</span>
          </div>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa' }}>
            <Globe size={22} />
          </div>
        </div>

        {/* Active Subscriptions */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Active Subscriptions</span>
            <h3 style={{ fontSize: '1.8rem', marginTop: '6px', color: 'var(--accent-success)' }}>{metrics.active_companies}</h3>
            <span style={{ color: 'var(--accent-danger)', fontSize: '0.75rem', fontWeight: 600 }}>{metrics.expired_subscriptions} Expired</span>
          </div>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-success)' }}>
            <Shield size={22} />
          </div>
        </div>

        {/* Total Seat Licenses */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Seat Licenses (Users)</span>
            <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.total_users}</h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Across all companies</span>
          </div>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
            <Users size={22} />
          </div>
        </div>

        {/* Monthly SaaS Revenue */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Monthly SaaS Revenue</span>
            <h3 style={{ fontSize: '1.8rem', marginTop: '6px', color: 'var(--accent-warning)' }}>₹{metrics.monthly_revenue.toLocaleString('en-IN')}</h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>June Billing cycle</span>
          </div>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-warning)', fontSize: '1.4rem', fontWeight: 'bold' }}>
            ₹
          </div>
        </div>

      </div>

      {/* Main Charts & Telemetry Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', alignItems: 'start' }}>
        
        {/* SaaS Revenue Chart */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: '#c084fc' }}>SaaS Monthly ARR/MRR Growth</h3>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer>
              <AreaChart data={revenue_history || []}>
                <defs>
                  <linearGradient id="colorSaaS" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="month" stroke="var(--text-secondary)" />
                <YAxis stroke="var(--text-secondary)" />
                <Tooltip contentStyle={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)' }} />
                <Area type="monotone" dataKey="sales" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorSaaS)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Server & Node Telemetries */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.05rem', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Server size={18} />
            <span>Infrastructure Telemetry</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.85rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Hypervisor CPU Load:</span>
                <span style={{ fontWeight: 'bold' }}>{system_health.cpu_load}%</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${system_health.cpu_load}%`, height: '100%', background: 'var(--accent-success)' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Memory Allocation:</span>
                <span style={{ fontWeight: 'bold' }}>{system_health.memory_usage}</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: '38%', height: '100%', background: 'var(--accent-primary)' }} />
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>MySQL Pool Cluster:</span>
                <span style={{ color: 'var(--accent-success)', fontWeight: 'bold' }}>{system_health.db_status}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>CORS Router Endpoint:</span>
                <span style={{ color: '#8b5cf6', fontWeight: 'bold' }}>{system_health.api_status}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Recent Tenant signups */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '16px', color: '#c084fc' }}>Recent Tenant Company Onboardings</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '10px' }}>Company</th>
                <th style={{ padding: '10px' }}>Domain</th>
                <th style={{ padding: '10px' }}>Plan Tier</th>
                <th style={{ padding: '10px' }}>SaaS Status</th>
                <th style={{ padding: '10px' }}>Registered At</th>
              </tr>
            </thead>
            <tbody>
              {recent_registrations.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '10px', fontWeight: 600 }}>{c.name}</td>
                  <td style={{ padding: '10px', color: 'var(--text-secondary)' }}>{c.domain}</td>
                  <td style={{ padding: '10px' }}>
                    <span className="badge badge-proposal" style={{ fontSize: '0.65rem' }}>{c.subscription_plan}</span>
                  </td>
                  <td style={{ padding: '10px' }}>
                    <span className={`badge ${c.subscription_status === 'ACTIVE' ? 'badge-won' : 'badge-lost'}`} style={{ fontSize: '0.65rem' }}>
                      {c.subscription_status}
                    </span>
                  </td>
                  <td style={{ padding: '10px', color: 'var(--text-secondary)' }}>
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default SuperAdminDashboard;
