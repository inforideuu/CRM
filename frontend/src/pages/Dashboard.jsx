import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { 
  Users, UserCheck, CreditCard, Clock, CheckSquare, 
  TrendingUp, Percent, ChevronRight, RefreshCw, Layers, Sliders,
  BookOpen, Calendar, GraduationCap, ClipboardList, Wallet, BellRing, Award,
  UserPlus, PhoneCall, ShieldCheck, Database, LayoutGrid, Eye, ArrowRight, FileText
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const Dashboard = () => {
  const { activeRole, industryProfile, company } = useApp();
  const isSchools = industryProfile === 'schools' || company?.industry === 'Schools & Colleges' || company?.industry === 'Training Institutes';
  const isTraining = company?.industry === 'Training Institutes';
  const isHospitals = company?.industry === 'Hospitals';
  const isRealEstate = company?.industry === 'Real Estate';
  const isTravel = company?.industry === 'Travel Agencies' || company?.industry === 'Travel Agency' || industryProfile === 'travel';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [customizing, setCustomizing] = useState(false);
  const [flowView, setFlowView] = useState('grid'); // 'grid' or 'timeline'
  
  // Draggable/Customizable widget list order
  const [widgets, setWidgets] = useState([
    { id: 'metrics', name: 'KPI Metric Cards', visible: true },
    { id: 'responsibility_flow', name: 'Role-wise Responsibility Flow', visible: true },
    { id: 'sales_chart', name: 'Revenue Analytics Trend', visible: true },
    { id: 'team_performance', name: 'Team Performance Metrics', visible: true },
    { id: 'recent_activities', name: 'Real-time Activity Feed', visible: true },
  ]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await apiService.getDashboardMetrics();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const moveWidget = (index, direction) => {
    const nextWidgets = [...widgets];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < widgets.length) {
      const temp = nextWidgets[index];
      nextWidgets[index] = nextWidgets[newIndex];
      nextWidgets[newIndex] = temp;
      setWidgets(nextWidgets);
    }
  };

  const toggleWidgetVisibility = (id) => {
    setWidgets(widgets.map(w => w.id === id ? { ...w, visible: !w.visible } : w));
  };

  if (loading || !data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', gap: '12px' }}>
        <RefreshCw className="animate-spin" style={{ color: 'var(--accent-primary)' }} />
        <span>Loading executive analytics...</span>
      </div>
    );
  }

  const { metrics, monthly_sales, team_performance, recent_activities } = data;

  const getRoleTheme = (role) => {
    if (isSchools) {
      switch (role) {
        case 'SUPER_ADMIN':
          return {
            title: "SaaS Platform Management Portal",
            description: "Administer educational institution tenants, billing, and system limits.",
            bg: "linear-gradient(135deg, rgba(139, 92, 246, 0.08), rgba(109, 40, 217, 0.12))",
            borderColor: "rgba(139, 92, 246, 0.25)",
            badgeBg: "#8b5cf6",
            badgeText: "#fff",
            label: "Super Admin"
          };
        case 'COMPANY_ADMIN':
          return {
            title: "Institution Administration Console",
            description: "High-level overview of student admissions, enrollment velocity, tuition collections, and counselor activities.",
            bg: "linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(79, 70, 229, 0.12))",
            borderColor: "rgba(99, 102, 241, 0.25)",
            badgeBg: "#6366f1",
            badgeText: "#fff",
            label: "Dean / Admin"
          };
        case 'MANAGER':
          return {
            title: "Admissions Operations Center",
            description: "Monitor admissions officer scoreboards, batch lists, and enrollment trends.",
            bg: "linear-gradient(135deg, rgba(14, 165, 233, 0.08), rgba(3, 105, 161, 0.12))",
            borderColor: "rgba(14, 165, 233, 0.25)",
            badgeBg: "#0ea5e9",
            badgeText: "#fff",
            label: "Admissions Head"
          };
        case 'SALES_EXECUTIVE':
          return {
            title: "Counselor Inquiry Panel",
            description: "Manage assigned student enquiries, schedule interviews, and guide students through documents verification.",
            bg: "linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(4, 120, 87, 0.12))",
            borderColor: "rgba(16, 185, 129, 0.25)",
            badgeBg: "#10b981",
            badgeText: "#fff",
            label: "Admissions Counselor"
          };
        case 'SUPPORT_EXECUTIVE':
          return {
            title: "Classroom Attendance & Registrar Monitor",
            description: "Record daily batch attendances, manage student documents, and issue bonafide certificates.",
            bg: "linear-gradient(135deg, rgba(249, 115, 22, 0.08), rgba(194, 65, 12, 0.12))",
            borderColor: "rgba(249, 115, 22, 0.25)",
            badgeBg: "#f97316",
            badgeText: "#fff",
            label: "Registrar / Faculty"
          };
        default:
          return {
            title: "Institution Workspace Portal",
            description: "Access academic modules, view student activities, and track logs.",
            bg: "linear-gradient(135deg, rgba(255, 255, 255, 0.03), rgba(255, 255, 255, 0.05))",
            borderColor: "var(--border-color)",
            badgeBg: "var(--accent-primary)",
            badgeText: "#fff",
            label: "Staff User"
          };
      }
    }

    switch (role) {
      case 'SUPER_ADMIN':
        return {
          title: "SaaS Administrator Hub",
          description: "Full read/write telemetry across all registered organization tenants and system subscriptions.",
          bg: "linear-gradient(135deg, rgba(139, 92, 246, 0.08), rgba(109, 40, 217, 0.12))",
          borderColor: "rgba(139, 92, 246, 0.25)",
          badgeBg: "#8b5cf6",
          badgeText: "#fff",
          label: "Super Admin"
        };
      case 'COMPANY_ADMIN':
        return {
          title: "Enterprise Administration Portal",
          description: "High-level overview of company performance, customer acquisition, total paid revenue, and system operations.",
          bg: "linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(79, 70, 229, 0.12))",
          borderColor: "rgba(99, 102, 241, 0.25)",
          badgeBg: "#6366f1",
          badgeText: "#fff",
          label: "Company Admin"
        };
      case 'MANAGER':
        return {
          title: !isHospitals && !isSchools ? "Sales Strategy & Command" : "Operations & Sales Command Center",
          description: !isHospitals && !isSchools 
            ? "Monitor team opportunity pipeline, approve quotes/discounts, review performance metrics, and forecast monthly revenue." 
            : "Monitor team productivity scoreboard, follow-up calendar timelines, and overall company conversion rates.",
          bg: "linear-gradient(135deg, rgba(14, 165, 233, 0.08), rgba(3, 105, 161, 0.12))",
          borderColor: "rgba(14, 165, 233, 0.25)",
          badgeBg: "#0ea5e9",
          badgeText: "#fff",
          label: !isHospitals && !isSchools ? "Sales Manager" : "Manager"
        };
      case 'SALES_EXECUTIVE':
        return {
          title: !isHospitals && !isSchools ? "Sales Pipeline & Prospects" : "Sales Pipeline & Deal Desk",
          description: !isHospitals && !isSchools 
            ? "Track your active leads, progress deal opportunities, schedule demo presentations, and convert prospects." 
            : "Manage your assigned leads, conversion rate metrics, and individual revenue performance.",
          bg: "linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(4, 120, 87, 0.12))",
          borderColor: "rgba(16, 185, 129, 0.25)",
          badgeBg: "#10b981",
          badgeText: "#fff",
          label: !isHospitals && !isSchools ? "Sales Executive" : "Sales Executive"
        };
      case 'SUPPORT_EXECUTIVE':
        return {
          title: !isHospitals && !isSchools ? "Customer Retention & Success Monitor" : "Service Level Agreement (SLA) Monitor",
          description: !isHospitals && !isSchools 
            ? "Manage customer onboarding sequences, track upcoming software renewals, and log implementation schedules." 
            : "Keep track of your open support tickets, resolution rates, and SLA compliance deadlines.",
          bg: "linear-gradient(135deg, rgba(249, 115, 22, 0.08), rgba(194, 65, 12, 0.12))",
          borderColor: "rgba(249, 115, 22, 0.25)",
          badgeBg: "#f97316",
          badgeText: "#fff",
          label: !isHospitals && !isSchools ? "Customer Success Executive" : "Support Desk"
        };
      case 'DOCTOR':
        return {
          title: !isHospitals && !isSchools ? "Finance Ledger & Invoices Hub" : "Clinician Portal & Consultation Desk",
          description: !isHospitals && !isSchools 
            ? "Review sales proposals, generate formal quotations, manage unpaid invoices, and record incoming payments." 
            : "Review your assigned patients, outpatient schedules, and log EHR consultation records.",
          bg: "linear-gradient(135deg, rgba(139, 92, 246, 0.08), rgba(109, 40, 217, 0.12))",
          borderColor: "rgba(139, 92, 246, 0.25)",
          badgeBg: "#8b5cf6",
          badgeText: "#fff",
          label: !isHospitals && !isSchools ? "Finance Executive" : "Doctor / Specialist"
        };
      default:
        return {
          title: "Enterprise Workspace Dashboard",
          description: "Access modules, view activities feed, and track operational metrics.",
          bg: "linear-gradient(135deg, rgba(255, 255, 255, 0.03), rgba(255, 255, 255, 0.05))",
          borderColor: "var(--border-color)",
          badgeBg: "var(--accent-primary)",
          badgeText: "#fff",
          label: "Executive"
        };
    }
  };

  const theme = getRoleTheme(activeRole || data.role);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Premium Glassmorphic Welcome Banner */}
      <div className="glass-panel" style={{
        background: theme.bg,
        border: `1px solid ${theme.borderColor}`,
        borderRadius: '16px',
        padding: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '20px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Subtle background glow decorator */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '150px',
          height: '150px',
          borderRadius: '50%',
          background: theme.badgeBg,
          filter: 'blur(80px)',
          opacity: 0.15,
          pointerEvents: 'none'
        }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{
              background: theme.badgeBg,
              color: theme.badgeText,
              padding: '4px 10px',
              borderRadius: '20px',
              fontSize: '0.72rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              {theme.label} Dashboard
            </span>
          </div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
            {theme.title}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', maxWidth: '650px', lineHeight: '1.4' }}>
            {theme.description}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', zIndex: 1 }}>
          <button 
            onClick={() => setCustomizing(!customizing)}
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <Sliders size={16} />
            <span>Customize</span>
          </button>
          <button 
            onClick={fetchDashboardData}
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', justifySelf: 'center', width: '36px', height: '36px', padding: 0, justifyContent: 'center' }}
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Widget customizer drawer (visible when customizing == true) */}
      {customizing && (
        <div className="glass-panel" style={{ padding: '16px', border: '1px dashed var(--accent-primary)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '0.95rem', color: 'var(--accent-primary)' }}>Dashboard Layout Customizer</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Rearrange the loading sequence or toggle visibility of report components.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {widgets
              .filter(w => w.id !== 'responsibility_flow' || isSchools)
              .map((widget) => {
                const idx = widgets.findIndex(w => w.id === widget.id);
                return (
                  <div key={widget.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'rgba(255,255,255,0.05)',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)'
                  }}>
                    <input 
                      type="checkbox" 
                      checked={widget.visible} 
                      onChange={() => toggleWidgetVisibility(widget.id)}
                      style={{ cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{widget.name}</span>
                    <div style={{ display: 'flex', gap: '4px', marginLeft: '12px' }}>
                      <button onClick={() => moveWidget(idx, 'up')} disabled={idx === 0} style={{ padding: '2px 4px', fontSize: '0.65rem', cursor: 'pointer' }}>▲</button>
                      <button onClick={() => moveWidget(idx, 'down')} disabled={idx === widgets.length - 1} style={{ padding: '2px 4px', fontSize: '0.65rem', cursor: 'pointer' }}>▼</button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
            {/* Render Widgets in specified order */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {widgets.map((widget) => {
          if (!widget.visible) return null;

          switch (widget.id) {
            case 'metrics':
              if (isHospitals) {
                const isSupport = data.role === 'SUPPORT_EXECUTIVE';
                const isManager = data.role === 'MANAGER';
                const isSales = data.role === 'SALES_EXECUTIVE';
                const isAdmin = data.role === 'COMPANY_ADMIN' || data.role === 'SUPER_ADMIN';
                const isDoctor = data.role === 'DOCTOR';

                if (isAdmin) {
                  return (
                    <div key="metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                      {/* Total Patients */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Total Patients</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.total_patients || 0}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Registered Patients</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                          <Users size={22} />
                        </div>
                      </div>

                      {/* Appointments Today */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Appointments Today</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.scheduled_appointments || 0}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Scheduled status</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                          <Calendar size={22} />
                        </div>
                      </div>

                      {/* Active Doctors */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Active Doctors</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.active_doctors || 0}</h3>
                          <span style={{ color: 'var(--accent-success)', fontSize: '0.75rem', fontWeight: 600 }}>On Duty</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-success)' }}>
                          <UserCheck size={22} />
                        </div>
                      </div>

                      {/* Total Revenue */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Hospital Revenue</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>₹{(metrics.total_revenue || 0).toLocaleString('en-IN')}</h3>
                          <span style={{ color: 'var(--accent-warning)', fontSize: '0.75rem', fontWeight: 600 }}>₹{(metrics.outstanding_revenue || 0).toLocaleString('en-IN')} outstanding</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-warning)' }}>
                          <CreditCard size={22} />
                        </div>
                      </div>

                      {/* Monthly Discharges */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Monthly Discharges</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.monthly_discharges || 0}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>This month</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                          <TrendingUp size={22} />
                        </div>
                      </div>
                    </div>
                  );
                }

                if (isSales) {
                  return (
                    <div key="metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                      {/* Total Patients */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Total Patients</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.total_patients || 0}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Registered Patients</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                          <Users size={22} />
                        </div>
                      </div>

                      {/* Scheduled Appointments */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Appointments Today</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.scheduled_appointments || 0}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Scheduled status</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                          <Calendar size={22} />
                        </div>
                      </div>

                      {/* Checked in Today */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Checked In Today</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px', color: 'var(--accent-success)' }}>{metrics.checked_in_today || 0}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Visit status</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-success)' }}>
                          <UserCheck size={22} />
                        </div>
                      </div>
                    </div>
                  );
                }

                if (isManager) {
                  return (
                    <div key="metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                      {/* Active Doctors */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Active Doctors</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.active_doctors || 0}</h3>
                          <span style={{ color: 'var(--accent-success)', fontSize: '0.75rem', fontWeight: 600 }}>On Duty</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                          <UserCheck size={22} />
                        </div>
                      </div>

                      {/* Total Records */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Medical Records</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.total_records || 0}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>EHR Archive</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                          <ClipboardList size={22} />
                        </div>
                      </div>

                      {/* Pending Reviews */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Pending Reviews</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px', color: 'var(--accent-warning)' }}>{metrics.pending_reviews || 0}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Awaiting check</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-warning)' }}>
                          <Clock size={22} />
                        </div>
                      </div>
                    </div>
                  );
                }

                if (isSupport || isDoctor) {
                  return (
                    <div key="metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                      {/* Scheduled Appointments */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                            {isDoctor ? "My Appointments Today" : "Scheduled Appointments"}
                          </span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.scheduled_appointments || 0}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Scheduled status</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                          <Calendar size={22} />
                        </div>
                      </div>

                      {/* Medical Records */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                            {isDoctor ? "My Medical Records Logged" : "Medical Records"}
                          </span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.medical_records || 0}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>EHR Archive</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                          <ClipboardList size={22} />
                        </div>
                      </div>

                      {/* Patient Followups */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                            {isDoctor ? "My Scheduled Follow-ups" : "Patient Follow-ups"}
                          </span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.patient_followups || 0}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Pending</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-warning)' }}>
                          <Clock size={22} />
                        </div>
                      </div>
                    </div>
                  );
                }
              }

              if (isSchools) {
                return (
                  <div key="metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    {/* Total Enquiries */}
                    <div className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>Total Enquiries</span>
                        <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{metrics.total_leads}</h3>
                        <span style={{ color: 'var(--accent-success)', fontSize: '0.7rem', fontWeight: 600 }}>+{metrics.new_leads_today} today</span>
                      </div>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                        <Users size={20} />
                      </div>
                    </div>

                    {/* New Applications */}
                    <div className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>New Applications</span>
                        <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{metrics.new_applications || 0}</h3>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Form submissions</span>
                      </div>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                        <ClipboardList size={20} />
                      </div>
                    </div>

                    {/* Applications Under Review */}
                    <div className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>Under Review</span>
                        <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{metrics.under_review || 0}</h3>
                        <span style={{ color: 'var(--accent-warning)', fontSize: '0.7rem', fontWeight: 600 }}>Interviews scheduled</span>
                      </div>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-warning)' }}>
                        <Clock size={20} />
                      </div>
                    </div>


                    {/* Fee Pending */}
                    <div className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>Fee Pending</span>
                        <h3 style={{ fontSize: '1.6rem', marginTop: '4px', color: 'var(--accent-warning)' }}>{metrics.fee_pending || 0}</h3>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Installment dues</span>
                      </div>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-warning)' }}>
                        <CreditCard size={20} />
                      </div>
                    </div>

                    {/* Admissions Confirmed */}
                    <div className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>Admissions Confirmed</span>
                        <h3 style={{ fontSize: '1.6rem', marginTop: '4px', color: 'var(--accent-success)' }}>{metrics.active_customers}</h3>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Enrolled students</span>
                      </div>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-success)' }}>
                        <UserCheck size={20} />
                      </div>
                    </div>

                    {/* Admissions This Month */}
                    <div className="glass-panel glass-panel-hover" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>Admissions This Month</span>
                        <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{metrics.admissions_this_month || 0}</h3>
                        <span style={{ color: 'var(--accent-success)', fontSize: '0.7rem', fontWeight: 600 }}>Active admissions</span>
                      </div>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                        <TrendingUp size={20} />
                      </div>
                    </div>
                  </div>
                );
              }

              const isSupport = data.role === 'SUPPORT_EXECUTIVE';
              return (
                <div key="metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                  {isSupport ? (
                    <>
                      {/* Open Tickets */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Open Support Tickets</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.open_tickets}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Assigned to me</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                          <Clock size={22} />
                        </div>
                      </div>

                      {/* Resolved Tickets */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Resolved Tickets</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px', color: 'var(--accent-success)' }}>{metrics.resolved_tickets}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Successfully closed</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-success)' }}>
                          <UserCheck size={22} />
                        </div>
                      </div>

                      {/* SLA Compliance */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>SLA Compliance Rate</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px', color: 'var(--accent-warning)' }}>{metrics.sla_compliance}%</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Target resolution time</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-warning)' }}>
                          <Percent size={22} />
                        </div>
                      </div>

                      {/* Pending Tasks */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>My Follow-up Tasks</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.pending_tasks}</h3>
                          <span style={{ color: 'var(--accent-primary)', fontSize: '0.75rem', fontWeight: 600 }}>Action items due</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgb(139, 92, 246)' }}>
                          <CheckSquare size={22} />
                        </div>
                      </div>
                    </>
                  ) : isRealEstate ? (
                    <>
                      {/* Active Listings */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Active Listings</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.active_listings || 0}</h3>
                          <span style={{ color: 'var(--accent-success)', fontSize: '0.75rem', fontWeight: 600 }}>Available Units</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                          <LayoutGrid size={22} />
                        </div>
                      </div>

                      {/* Booked Value */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Total Booked Value</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>₹{(metrics.total_booked_value || 0).toLocaleString('en-IN')}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Sales volume</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-success)' }}>
                          <CreditCard size={22} />
                        </div>
                      </div>

                      {/* Site Visits */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Site Visits Completed</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.site_visits_completed || 0}</h3>
                          <span style={{ color: 'var(--accent-warning)', fontSize: '0.75rem', fontWeight: 600 }}>Tours conducted</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-warning)' }}>
                          <Users size={22} />
                        </div>
                      </div>

                      {/* Collection Rate */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Payment Collection Rate</span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.collection_rate || 0}%</h3>
                          <span style={{ color: 'var(--accent-primary)', fontSize: '0.75rem', fontWeight: 600 }}>Realized sales</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgb(139, 92, 246)' }}>
                          <Percent size={22} />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Total Leads */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                            {data.role === 'SALES_EXECUTIVE' ? 'My Assigned Leads' : 'Total Leads'}
                          </span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.total_leads}</h3>
                          <span style={{ color: 'var(--accent-success)', fontSize: '0.75rem', fontWeight: 600 }}>+{metrics.new_leads_today} today</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                          <Users size={22} />
                        </div>
                      </div>

                      {/* Active Customers */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                            {data.role === 'SALES_EXECUTIVE' ? 'My Customers' : 'Active Customers'}
                          </span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.active_customers}</h3>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>360° Profiles</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-success)' }}>
                          <UserCheck size={22} />
                        </div>
                      </div>

                      {/* Revenue */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                            {data.role === 'SALES_EXECUTIVE' ? 'My Sales Revenue' : 'Paid Revenue'}
                          </span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>₹{(metrics.revenue || 0).toLocaleString('en-IN')}</h3>
                          <span style={{ color: 'var(--accent-warning)', fontSize: '0.75rem', fontWeight: 600 }}>₹{(metrics.outstanding || 0).toLocaleString('en-IN')} outstanding</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-warning)' }}>
                          <CreditCard size={22} />
                        </div>
                      </div>

                      {/* Conversion & Tasks */}
                      <div className="glass-panel glass-panel-hover" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                            {data.role === 'SALES_EXECUTIVE' ? 'My Conversion Rate' : 'Conversion Rate'}
                          </span>
                          <h3 style={{ fontSize: '1.8rem', marginTop: '6px' }}>{metrics.conversion_rate}%</h3>
                          <span style={{ color: 'var(--accent-primary)', fontSize: '0.75rem', fontWeight: 600 }}>{metrics.pending_followups} follow-ups due</span>
                        </div>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgb(139, 92, 246)' }}>
                          <Percent size={22} />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              );
            case 'responsibility_flow': {
              if (isHospitals) return null;
              
              const flowSteps = isTraining ? [
                { step: '01', title: 'Trainee Lead Created', role: 'Training Counselor', desc: 'Prospective trainee enquiry is captured via website, phone, walk-in, or social channels.', IconComponent: UserPlus, color: '#10b981', action: 'Inquiry Registration' },
                { step: '02', title: 'Follow-Up & Counsel', role: 'Training Counselor', desc: 'Active communication, guidance counseling, program presentations, and demo scheduling.', IconComponent: PhoneCall, color: '#10b981', action: 'Lead Nurturing' },
                { step: '03', title: 'Application Submitted', role: 'Training Counselor', desc: 'Form submitted by the trainee with personal details and program preferences.', IconComponent: ClipboardList, color: '#10b981', action: 'Application Form Filed' },
                { step: '04', title: 'Document Verification', role: 'Student Co-ordinator', desc: 'Checking academic background, identity proofs, and qualifications.', IconComponent: ShieldCheck, color: '#f97316', action: 'Credentials Audit' },
                { step: '05', title: 'Fee Collection', role: 'Student Co-ordinator', desc: 'Collecting registration charges, bootcamp/course installments, or issuing waivers.', IconComponent: CreditCard, color: '#f97316', action: 'Tuition Installment Payment' },
                { step: '06', title: 'Enrollment Approval', role: 'Training Manager', desc: 'Official review of counselor/coordinator inputs followed by final enrollment sign-off.', IconComponent: UserCheck, color: '#0ea5e9', action: 'Final Verification & Approval' },
                { step: '07', title: 'Trainee Record Creation', role: 'Student Co-ordinator', desc: 'Creating trainee IDs, profiles, and official files in the student database.', IconComponent: Database, color: '#f97316', action: 'Database Archiving' },
                { step: '08', title: 'Batch & Trainer Assignment', role: 'Student Co-ordinator', desc: 'Mapping students to designated batches, sections, trainers, and timetables.', IconComponent: LayoutGrid, color: '#f97316', action: 'Roster Placement' },
                { step: '09', title: 'Monitoring', role: 'Institute Director', desc: 'Executive dashboard auditing of overall institute KPIs.', IconComponent: Eye, color: '#8b5cf6', action: 'Executive Analytics Auditing' }
              ] : isSchools ? [
                { step: '01', title: 'Lead Created', role: 'Admission Counselor', desc: 'Prospective student enquiry is captured via website, phone, walk-in, or social channels.', IconComponent: UserPlus, color: '#10b981', action: 'Inquiry Registration' },
                { step: '02', title: 'Follow-Up', role: 'Admission Counselor', desc: 'Active communication, guidance counseling, campus visits, and course presentations.', IconComponent: PhoneCall, color: '#10b981', action: 'Lead Nurturing' },
                { step: '03', title: 'Application Submitted', role: 'Admission Counselor', desc: 'Form submitted by the student with all personal details and parent contacts.', IconComponent: ClipboardList, color: '#10b981', action: 'Application Form Filed' },
                { step: '04', title: 'Document Verification', role: 'Registrar Staff', desc: 'Checking marksheets, transfer certificates, identity proofs, and photo records.', IconComponent: ShieldCheck, color: '#f97316', action: 'Scholastic Audit' },
                { step: '05', title: 'Fee Collection', role: 'Registrar Staff', desc: 'Collecting registration charges, course installments, or issuing scholarship waivers.', IconComponent: CreditCard, color: '#f97316', action: 'Tuition Installment Payment' },
                { step: '06', title: 'Admission Approval', role: 'Admission Head', desc: 'Official review of counselor/registrar inputs followed by final approval sign-off.', IconComponent: UserCheck, color: '#0ea5e9', action: 'Final Verification & Approval' },
                { step: '07', title: 'Student Record Creation', role: 'Registrar Staff', desc: 'Creating institutional IDs, profiles, and official files in the Student SIS.', IconComponent: Database, color: '#f97316', action: 'SIS Archiving' },
                { step: '08', title: 'Batch Assignment', role: 'Registrar Staff', desc: 'Mapping students to designated academic departments, sections, and timetables.', IconComponent: LayoutGrid, color: '#f97316', action: 'Roster Placement' },
                { step: '09', title: 'Monitoring', role: 'Principal', desc: 'Executive dashboard auditing of overall campus KPIs.', IconComponent: Eye, color: '#8b5cf6', action: 'Executive Analytics Auditing' }
              ] : isRealEstate ? [
                { step: '01', title: 'Property Enquiry', role: 'Property Consultant', desc: 'Customer enquiry is received via website, property portals, social media, referral, walk-in, or phone call. A new lead is created.', IconComponent: UserPlus, color: '#10b981', action: 'Lead Intake' },
                { step: '02', title: 'Lead Assignment', role: 'Sales Manager', desc: 'Reviews the new enquiry and assigns it to a Property Consultant.', IconComponent: Users, color: '#0ea5e9', action: 'Lead Allocation' },
                { step: '03', title: 'Requirement Discussion', role: 'Property Consultant', desc: 'Contacts the customer, understands budget, preferred location, property type, amenities, and timeline.', IconComponent: PhoneCall, color: '#10b981', action: 'Qualification Call' },
                { step: '04', title: 'Property Recommendation', role: 'Property Consultant', desc: 'Suggests suitable properties based on customer requirements and shares brochures, photos, pricing, and availability.', IconComponent: LayoutGrid, color: '#10b981', action: 'Matching Listings' },
                { step: '05', title: 'Schedule Site Visit', role: 'Property Consultant', desc: 'Schedules and confirms a property visit with the customer.', IconComponent: Calendar, color: '#10b981', action: 'Presentation Setup' },
                { step: '06', title: 'Site Visit & Feedback', role: 'Property Consultant', desc: 'Conducts the site visit, answers questions, and records customer feedback.', IconComponent: ShieldCheck, color: '#10b981', action: 'Customer Feedback' },
                { step: '07', title: 'Negotiation & Booking Request', role: 'Property Consultant', desc: 'Negotiates price (if applicable) and submits a booking request after the customer decides to purchase.', IconComponent: ClipboardList, color: '#10b981', action: 'Negotiation & Request' },
                { step: '08', title: 'Booking Approval', role: 'Sales Manager', desc: 'Reviews the booking details and approves the reservation.', IconComponent: UserCheck, color: '#0ea5e9', action: 'Approval Sign-off' },
                { step: '09', title: 'Booking Payment', role: 'Accounts Executive', desc: 'Generates the booking form/invoice, collects the booking amount, issues a receipt, and confirms the booking.', IconComponent: CreditCard, color: '#8b5cf6', action: 'Payment Receipting' },
                { step: '10', title: 'Customer Onboarding & Handover', role: 'Customer Relationship Executive', desc: 'Collects required documents, coordinates registration, assists until possession/handover, and provides after-sales support.', IconComponent: Database, color: '#f97316', action: 'Registry & Handover' }
              ] : isTravel ? [
                { step: '01', title: 'Travel Enquiry', role: 'Travel Agent', desc: 'Capture new travel requests received via website, portals, phone calls, or walk-ins.', IconComponent: UserPlus, color: '#10b981', action: 'Enquiry Intake' },
                { step: '02', title: 'Lead Assignment', role: 'Tour Manager', desc: 'Tour Manager reviews and assigns the enquiry to the appropriate Travel Agent.', IconComponent: Users, color: '#0ea5e9', action: 'Agent Allocation' },
                { step: '03', title: 'Requirement Discussion', role: 'Travel Agent', desc: 'Agent contacts customer to understand destination, dates, budget, and hotel category.', IconComponent: PhoneCall, color: '#10b981', action: 'Trip Qualification' },
                { step: '04', title: 'Tour Package Recommendation', role: 'Travel Agent', desc: 'Agent presents suitable catalog packages and drafts a cost quotation.', IconComponent: BookOpen, color: '#10b981', action: 'Package Proposal' },
                { step: '05', title: 'Booking Request', role: 'Travel Agent', desc: 'Agent collects passenger names and submits formal booking request for review.', IconComponent: ClipboardList, color: '#10b981', action: 'Request Submission' },
                { step: '06', title: 'Booking Approval', role: 'Tour Manager', desc: 'Tour Manager audits cost quota, hotel availability, and approves reservation.', IconComponent: UserCheck, color: '#0ea5e9', action: 'Approval Sign-off' },
                { step: '07', title: 'Travel Reservations', role: 'Booking Support', desc: 'Booking Support reserves airline flights, hotel rooms, and transport services.', IconComponent: Calendar, color: '#8b5cf6', action: 'Ticketing & Lodging' },
                { step: '08', title: 'Visa & Travel Documents', role: 'Booking Support', desc: 'Support processes visa requests, verifies passports, and generates final travel documents.', IconComponent: ShieldCheck, color: '#8b5cf6', action: 'Visa & Document Issue' },
                { step: '09', title: 'Trip Completed & Feedback', role: 'Travel Agent', desc: 'Agent contacts travelers after trip return to collect feedback reviews.', IconComponent: Award, color: '#10b981', action: 'Feedback Audit' }
              ] : [
                { step: '01', title: 'New Lead Created', role: 'Sales Executive', desc: 'Prospective lead is captured via marketing channels or contact form.', IconComponent: UserPlus, color: '#10b981', action: 'Lead Intake' },
                { step: '02', title: 'Lead Assigned', role: 'Sales Manager', desc: 'Sales manager reviews and assigns the new lead to an executive.', IconComponent: Users, color: '#0ea5e9', action: 'Lead Allocation' },
                { step: '03', title: 'Initial Contact', role: 'Sales Executive', desc: 'First call or email to qualify prospect interest and requirements.', IconComponent: PhoneCall, color: '#10b981', action: 'Lead Qualification' },
                { step: '04', title: 'Demo / Meeting', role: 'Sales Executive', desc: 'Conduct a product demo presentation and handle technical requirements.', IconComponent: Calendar, color: '#10b981', action: 'Product Demo' },
                { step: '05', title: 'Quotation Generated', role: 'Finance Executive', desc: 'Prepare tailored quotation with correct pricing, discounts, and taxes.', IconComponent: FileText, color: '#8b5cf6', action: 'Price Quoting' },
                { step: '06', title: 'Discount Approval', role: 'Sales Manager', desc: 'Manager approves custom quotation discounts if requested.', IconComponent: ShieldCheck, color: '#0ea5e9', action: 'Discount Audit' },
                { step: '07', title: 'Invoice & Payment', role: 'Finance Executive', desc: 'Invoice generated and payment recorded to close the deal.', IconComponent: CreditCard, color: '#8b5cf6', action: 'Invoicing & Payments' },
                { step: '08', title: 'Customer Onboarding', role: 'Customer Success Executive', desc: 'Activate account, configure workspace settings, and host team training.', IconComponent: Database, color: '#f97316', action: 'Onboarding & Training' },
                { step: '09', title: 'Support & Renewal', role: 'Customer Success Executive', desc: 'Provide SLA technical support, track customer health, and handle contract renewals.', IconComponent: Eye, color: '#f97316', action: 'SLA Support & Renewals' }
              ];
 
              return (
                <div key="responsibility_flow" className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Layers size={20} style={{ color: 'var(--accent-primary)' }} />
                        <span>{isTraining ? 'Training Enrollment Lifecycle & Responsibility Flow' : isSchools ? 'Academic Admission Lifecycle & Responsibility Flow' : isRealEstate ? 'Real Estate Sales Lifecycle & Responsibility Workflow' : isTravel ? 'Travel Agency Booking Lifecycle & Responsibility Workflow' : 'SaaS Customer Lifecycle & Responsibility Workflow'}</span>
                      </h3>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {isTraining
                          ? 'Operational pipeline tracking sequential roles and responsibilities from trainee contact to batch assignment.'
                          : isSchools 
                          ? 'Operational pipeline tracking sequential roles and responsibilities from first contact to batch assignment.'
                          : isRealEstate
                          ? 'Real Estate enquiry to sale workflow tracking steps and responsible roles.'
                          : isTravel
                          ? 'Travel enquiry to trip completion workflow tracking agent and support roles.'
                          : 'Operational lifecycle flow tracking steps and responsible roles from lead intake to onboarding and support.'
                        }
                      </p>
                    </div>

                    {/* View Switcher */}
                    <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <button 
                        onClick={() => setFlowView('grid')}
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.78rem',
                          borderRadius: '6px',
                          background: flowView === 'grid' ? 'var(--accent-primary)' : 'transparent',
                          color: flowView === 'grid' ? '#fff' : 'var(--text-secondary)',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 600,
                          transition: 'all 0.2s'
                        }}
                      >
                        Grid Map
                      </button>
                      <button 
                        onClick={() => setFlowView('timeline')}
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.78rem',
                          borderRadius: '6px',
                          background: flowView === 'timeline' ? 'var(--accent-primary)' : 'transparent',
                          color: flowView === 'timeline' ? '#fff' : 'var(--text-secondary)',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 600,
                          transition: 'all 0.2s'
                        }}
                      >
                        Linear Timeline
                      </button>
                    </div>
                  </div>

                  {flowView === 'grid' ? (
                    /* GRID MAP VIEW */
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                      gap: '20px',
                      position: 'relative'
                    }}>
                      {flowSteps.map((step, idx) => {
                        const Icon = step.IconComponent;
                        return (
                          <div 
                            key={step.step}
                            className="glass-panel-hover"
                            style={{
                              background: 'rgba(255, 255, 255, 0.02)',
                              border: '1px solid var(--border-color)',
                              borderLeft: `4px solid ${step.color}`,
                              borderRadius: '12px',
                              padding: '16px',
                              position: 'relative',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '12px',
                              transition: 'all 0.2s ease-in-out'
                            }}
                          >
                            {/* Step Indicator */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ 
                                fontSize: '0.7rem', 
                                fontWeight: 700, 
                                color: 'var(--text-muted)',
                                background: 'rgba(255,255,255,0.05)',
                                padding: '2px 6px',
                                borderRadius: '4px'
                              }}>
                                STAGE {step.step}
                              </span>
                              <span style={{
                                fontSize: '0.75rem',
                                color: step.color,
                                fontWeight: 700,
                                background: `${step.color}15`,
                                padding: '2px 8px',
                                borderRadius: '12px',
                                border: `1px solid ${step.color}30`
                              }}>
                                {step.role}
                              </span>
                            </div>

                            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                              <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '10px',
                                background: `${step.color}10`,
                                color: step.color,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}>
                                <Icon size={20} />
                              </div>
                              <div>
                                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)' }}>{step.title}</h4>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{step.action}</span>
                              </div>
                            </div>

                            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                              {step.desc}
                            </p>

                            {/* Arrow decoration for logical follow through (except last step) */}
                            {idx < flowSteps.length - 1 && (
                              <div style={{
                                position: 'absolute',
                                right: '-12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                zIndex: 2,
                                display: 'none' /* Will be visual only, or grid handle */
                              }}>
                                <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* LINEAR TIMELINE VIEW */
                    <div style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '0px',
                      paddingLeft: '12px',
                      position: 'relative'
                    }}>
                      {/* Timeline Central Connector Line */}
                      <div style={{
                        position: 'absolute',
                        left: '31px',
                        top: '20px',
                        bottom: '20px',
                        width: '2px',
                        background: 'linear-gradient(to bottom, #10b981, #f97316, #0ea5e9, #8b5cf6)',
                        opacity: 0.4,
                        zIndex: 1
                      }} />

                      {flowSteps.map((step, idx) => {
                        const Icon = step.IconComponent;
                        return (
                          <div 
                            key={step.step}
                            style={{
                              display: 'flex',
                              gap: '20px',
                              paddingBottom: idx === flowSteps.length - 1 ? '0' : '24px',
                              position: 'relative',
                              zIndex: 2
                            }}
                          >
                            {/* Timeline Node Point */}
                            <div style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              background: 'var(--bg-primary)',
                              border: `3px solid ${step.color}`,
                              color: step.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              boxShadow: `0 0 10px ${step.color}20`
                            }}>
                              <Icon size={18} />
                            </div>

                            <div className="glass-panel" style={{
                              flex: 1,
                              background: 'rgba(255, 255, 255, 0.01)',
                              border: '1px solid var(--border-color)',
                              borderRadius: '10px',
                              padding: '14px 16px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: '12px'
                            }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '75%' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: step.color }}>STEP {step.step}</span>
                                  <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)' }}>{step.title}</h4>
                                </div>
                                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{step.desc}</p>
                              </div>

                              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                <span style={{
                                  fontSize: '0.75rem',
                                  color: step.color,
                                  fontWeight: 700,
                                  background: `${step.color}15`,
                                  padding: '2px 8px',
                                  borderRadius: '12px',
                                  border: `1px solid ${step.color}30`
                                }}>
                                  {step.role}
                                </span>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{step.action}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            case 'sales_chart':
              const isSupportChart = data.role === 'SUPPORT_EXECUTIVE';
              return (
                <div key="sales_chart" className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>
                    {isSchools ? 'Admissions & Registration Volume Trend' : isSupportChart ? 'Assigned Support Tickets Volume' : 'Monthly Sales Performance'}
                  </h3>
                  <div style={{ width: '100%', height: '300px' }}>
                    <ResponsiveContainer width="99%" height={300}>
                      <AreaChart data={isSupportChart ? data.ticket_volume : monthly_sales} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                        <XAxis dataKey="month" stroke="var(--text-secondary)" />
                        <YAxis stroke="var(--text-secondary)" />
                        <Tooltip contentStyle={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)' }} />
                        <Area type="monotone" dataKey={isSupportChart ? 'tickets' : 'revenue'} stroke="var(--accent-primary)" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              );

            case 'team_performance':
              const isSupportTeam = data.role === 'SUPPORT_EXECUTIVE';
              const isSalesExecutive = data.role === 'SALES_EXECUTIVE';
              if (isSupportTeam || isSalesExecutive) {
                return (
                  <div key="team_performance" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                    {/* Activities */}
                    <div className="glass-panel" style={{ padding: '20px' }}>
                      <h3 style={{ fontSize: '1.05rem', marginBottom: '16px' }}>
                        {isSchools ? 'Recent Faculty & Attendance Logs' : 'Recent Support Activities Feed'}
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {(recent_activities || []).map((act) => (
                          <div key={act.id} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', paddingBottom: '10px', borderBottom: '1px solid var(--border-color)' }}>
                            <div style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '8px',
                              background: 'rgba(59,130,246,0.1)',
                              color: 'var(--accent-primary)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.7rem',
                              fontWeight: 700
                            }}>
                              S
                            </div>
                            <div>
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                                {isSchools ? act.message.replace(/contact/gi, 'parent').replace(/lead/gi, 'student enquiry') : act.message}
                              </p>
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(act.timestamp).toLocaleTimeString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <div key="team_performance" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                  <div className="glass-panel" style={{ padding: '20px' }}>
                    <h3 style={{ fontSize: '1.05rem', marginBottom: '16px' }}>
                      {isSchools ? 'Admission Counselors Scoreboard' : isHospitals ? 'Doctor Performance Scoreboard' : isRealEstate ? 'Property Consultants Scoreboard' : 'Team Performance scoreboard'}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {(team_performance || [])
                        .filter(member => {
                          if (isTravel) return member.completed_tasks > 0;
                          if (company?.industry === 'Software Companies') return member.won_leads > 0;
                          return true;
                        })
                        .map((member, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                          <div>
                            <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{member.name}</p>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              {isHospitals ? `${member.completed_tasks} appointments total` : isRealEstate ? `${member.completed_tasks} site visits completed` : `${member.completed_tasks} follow-ups completed`}
                            </span>
                          </div>
                          {!isTravel && (
                            <div style={{ textAlign: 'right' }}>
                              <p style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-success)' }}>
                                {isHospitals ? `${member.won_leads} Treated` : isRealEstate ? `${member.won_leads} Booked` : `${member.won_leads} Admitted`}
                              </p>
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                {isHospitals ? 'Doctor' : isRealEstate ? 'Consultant' : 'Counselor'}
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
 
                  {/* Activities */}
                  <div className="glass-panel" style={{ padding: '20px' }}>
                    <h3 style={{ fontSize: '1.05rem', marginBottom: '16px' }}>
                      {isSchools ? 'Admissions & Registrar Activity Feed' : isRealEstate ? 'Real-time Deal Activity Feed' : 'Recent Activities Feed'}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {recent_activities.map((act) => (
                        <div key={act.id} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', paddingBottom: '10px', borderBottom: '1px solid var(--border-color)' }}>
                          <div style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '8px',
                            background: act.type === 'EMAIL' ? 'rgba(59,130,246,0.1)' : 'rgba(16,185,129,0.1)',
                            color: act.type === 'EMAIL' ? 'var(--accent-primary)' : 'var(--accent-success)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.7rem',
                            fontWeight: 700
                          }}>
                            {act.type[0]}
                          </div>
                          <div>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                              {isSchools ? act.message.replace(/contact/gi, 'parent').replace(/lead/gi, 'student enquiry') : act.message}
                            </p>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(act.timestamp).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );

            default:
              return null;
          }
        })}
      </div>
    </div>
  );
};

export default Dashboard;
