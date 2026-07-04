import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import MarketingHome from './pages/MarketingHome';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Pipeline from './pages/Pipeline';
import Customers from './pages/Customers';
import Quotations from './pages/Quotations';
import Invoices from './pages/Invoices';
import Tasks from './pages/Tasks';
import Communications from './pages/Communications';
import Support from './pages/Support';
import Automation from './pages/Automation';
import Settings from './pages/Settings';
import Attendance from './pages/Attendance';
import Certificates from './pages/Certificates';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import MedicalRecords from './pages/MedicalRecords';
import Prescriptions from './pages/Prescriptions';
import LabReports from './pages/LabReports';
import AdmissionMgmt from './pages/AdmissionMgmt';
import DischargeMgmt from './pages/DischargeMgmt';
import Billing from './pages/Billing';
import VisaAssistance from './pages/VisaAssistance';
import TravelItineraries from './pages/TravelItineraries';
import FlightReservations from './pages/FlightReservations';
import HotelReservations from './pages/HotelReservations';
import TravelDocuments from './pages/TravelDocuments';
import CustomerFollowups from './pages/CustomerFollowups';
import BookingManagement from './pages/BookingManagement';
import ProductDemo from './pages/ProductDemo';
import Trainers from './pages/Trainers';

// SaaS Super Admin Pages
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import SuperAdminCompanies from './pages/SuperAdminCompanies';
import SuperAdminPlans from './pages/SuperAdminPlans';
import SuperAdminBilling from './pages/SuperAdminBilling';
import SuperAdminAnnouncements from './pages/SuperAdminAnnouncements';
import SuperAdminSettings from './pages/SuperAdminSettings';

const AppContent = () => {
  const { currentTab, portalView, user, loading, showLandingPage, setShowLandingPage, maintenanceEnabled, activeRole, logout } = useApp();
  const [showAdminLoginDuringMaintenance, setShowAdminLoginDuringMaintenance] = React.useState(false);

  React.useEffect(() => {
    try {
      const db = JSON.parse(localStorage.getItem('crm_mock_db'));
      const needsReset = db && (
        (db.industry_templates && !db.industry_templates.some(t => t.modules && t.modules.includes('dashboard'))) ||
        (db.subscription_plans && db.subscription_plans.some(p => p.name === 'Basic Plan' && p.user_limit === 10)) ||
        (db.industry_templates && db.industry_templates.some(t => t.name === 'Hospitals' && t.modules.includes('support'))) ||
        (db.admissions && !db.admissions.some(a => a.id === 'adm3'))
      );
      if (needsReset) {
        localStorage.removeItem('crm_mock_db');
        localStorage.removeItem('crm_logged_in_email');
        localStorage.removeItem('crm_access_token');
        window.location.reload();
      }
    } catch (e) {}
  }, []);

  // Session verification loader
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: '#0b0f19',
        color: '#f8fafc',
        fontFamily: 'sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '8px', color: '#3b82f6' }}>ZenelaitCRM</h2>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Verifying secure session access...</p>
        </div>
      </div>
    );
  }

  // Intercept if system is in maintenance mode and user is not Super Admin
  if (maintenanceEnabled && activeRole !== 'SUPER_ADMIN') {
    if (showAdminLoginDuringMaintenance && !user) {
      return <Login />;
    } else {
      return (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: '#0a0d16',
          color: '#f8fafc',
          fontFamily: 'sans-serif',
          padding: '20px'
        }}>
          <div className="glass-panel" style={{ textAlign: 'center', padding: '48px 32px', maxWidth: '500px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.01)', backdropFilter: 'blur(20px)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
            <div style={{
              width: '72px',
              height: '72px',
              borderRadius: '20px',
              background: 'rgba(139, 92, 246, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#a78bfa',
              fontSize: '2.5rem',
              margin: '0 auto 24px auto'
            }}>
              ⚙️
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '14px', letterSpacing: '-0.02em', color: '#f8fafc', background: 'linear-gradient(135deg, #fff 30%, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Under Scheduled Maintenance</h2>
            <p style={{ fontSize: '0.92rem', color: '#94a3b8', lineHeight: '1.6', marginBottom: '28px' }}>
              ZenelaitCRM is currently undergoing scheduled maintenance to upgrade security and optimize performance. We will be back online shortly. Thank you for your patience!
            </p>
            <div style={{ fontSize: '0.8rem', color: '#64748b', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
              Are you the System Owner? 
              <button 
                onClick={() => {
                  logout();
                  setShowAdminLoginDuringMaintenance(true);
                }}
                style={{ background: 'transparent', border: 'none', color: '#a78bfa', marginLeft: '6px', cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline' }}
              >
                Sign In as Admin
              </button>
            </div>
          </div>
        </div>
      );
    }
  }

  // Redirect to Login or Marketing Home if unauthenticated
  if (!user) {
    if (showLandingPage) {
      return <MarketingHome onSignIn={() => setShowLandingPage(false)} />;
    }
    return <Login />;
  }

  // Intercept if client tenant is pending Super Admin approval
  if (user.role !== 'SUPER_ADMIN' && user.company?.subscription_status === 'PENDING') {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: '#0b0f19',
        color: '#f8fafc',
        fontFamily: 'sans-serif',
        padding: '20px'
      }}>
        <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', maxWidth: '480px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '16px',
            background: 'rgba(245, 158, 11, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#f59e0b',
            fontSize: '2rem',
            margin: '0 auto 20px auto',
            boxShadow: '0 4px 14px rgba(245, 158, 11, 0.2)'
          }}>
            ⏳
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '12px', letterSpacing: '-0.02em', color: '#f8fafc' }}>Still Not Approved</h2>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: '1.6', marginBottom: '24px' }}>
            Thank you for registering <strong>{user.company.name}</strong>. Your tenant workspace is created, but platform administrator approval is required before you can access the CRM dashboard.
          </p>
          <div style={{ fontSize: '0.8rem', color: '#64748b', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px' }}>
            Please contact the system Super Admin or support team to accelerate your approval.
          </div>
          <button 
            onClick={() => {
              localStorage.removeItem('crm_access_token');
              window.location.reload();
            }}
            className="btn-secondary"
            style={{ marginTop: '20px', width: '100%', padding: '10px' }}
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    // If inside Super Admin Console
    if (portalView === 'super_admin') {
      switch (currentTab) {
        case 'dashboard': return <SuperAdminDashboard />;
        case 'companies': return <SuperAdminCompanies />;
        case 'plans': return <SuperAdminPlans />;
        case 'billing': return <SuperAdminBilling />;
        case 'announcements': return <SuperAdminAnnouncements />;
        case 'settings': return <SuperAdminSettings />;
        default: return <SuperAdminDashboard />;
      }
    }

    // Else if inside normal CRM workspace
    switch (currentTab) {
      case 'dashboard': return <Dashboard />;
      case 'leads': return <Leads />;
      case 'pipeline': return <Pipeline />;
      case 'product_demo': return <ProductDemo />;
      case 'customers': return <Customers />;
      case 'parent_contacts': return <Customers isParentView={true} />;
      case 'products_services': return <Quotations isProductsView={true} />;
      case 'quotations': return <Quotations />;
      case 'invoices': return <Invoices />;
      case 'booking_mgmt': return user.company?.industry === 'Travel Agencies' ? <BookingManagement /> : <Invoices />;
      case 'visa_assistance': return <VisaAssistance />;
      case 'travel_itineraries': return <TravelItineraries />;
      case 'hotel_reservations': return <HotelReservations />;
      case 'flight_reservations': return <FlightReservations />;
      case 'travel_documents': return <TravelDocuments />;
      case 'customer_follow_ups': return <CustomerFollowups />;
      case 'tasks': return <Tasks />;
      case 'communications': return <Communications />;
      case 'support': return <Support />;
      case 'automation': return <Automation />;
      case 'settings': return <Settings />;
      case 'attendance': return <Attendance />;
      case 'certificates': return <Certificates />;
      case 'trainer_management': return <Trainers />;
      case 'doctors': return <Doctors />;
      case 'appointments': return <Appointments />;
      case 'medical_records': return <MedicalRecords />;
      case 'prescriptions': return <Prescriptions />;
      case 'lab_reports': return <LabReports />;
      case 'admission_mgmt': return <AdmissionMgmt />;
      case 'discharge_mgmt': return <DischargeMgmt />;
      case 'billing': return <Billing />;
      default: return <Dashboard />;
    }
  };

  return (
    <DashboardLayout>
      {renderPage()}
    </DashboardLayout>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
