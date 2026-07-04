import React, { createContext, useState, useEffect, useContext } from 'react';
import { apiService } from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false); // Default to premium dark mode
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [showLandingPage, setShowLandingPage] = useState(true);
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'Welcome to ZenelaitCRM!', type: 'info', time: 'Just now' }
  ]);
  const [announcements, setAnnouncements] = useState([]);
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);

  // Custom Role switcher - default to null before login
  const [activeRole, setActiveRole] = useState(null);
  const [portalView, setPortalView] = useState(null); // 'super_admin' or 'crm'

  const fetchAnnouncements = async () => {
    try {
      const data = await apiService.getAnnouncements();
      setAnnouncements(data || []);
    } catch (err) {
      console.error("Failed to fetch system announcements", err);
    }
  };

  const fetchMaintenanceStatus = async () => {
    try {
      const res = await apiService.getMaintenanceMode();
      setMaintenanceEnabled(res.enabled);
    } catch (err) {
      console.error("Failed to fetch maintenance status", err);
    }
  };

  useEffect(() => {
    // Theme Initializer
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await apiService.getProfile();
      setUser(data);
      if (data.company) {
        setCompany(data.company);
      }

      // Sync UI roles with authenticated DB values
      setActiveRole(data.role);
      if (data.role === 'SUPER_ADMIN') {
        setPortalView('super_admin');
      } else {
        setPortalView('crm');
      }
      setShowLandingPage(false);
      fetchAnnouncements();
      fetchMaintenanceStatus();
    } catch (err) {
      console.error("Token validation failed, clearing session.", err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  // Validate session on application startup
  useEffect(() => {
    fetchMaintenanceStatus();
    const token = localStorage.getItem('crm_access_token');
    if (token) {
      fetchProfile();
      fetchAnnouncements();
    } else {
      setLoading(false);
    }
  }, []);

  const toggleTheme = () => {
    setDarkMode(prev => !prev);
  };

  const addNotification = (message, type = 'info') => {
    setNotifications(prev => [
      { id: Date.now(), message, type, time: 'Just now' },
      ...prev.slice(0, 9)
    ]);
  };

  const handleRoleChange = (newRole) => {
    // 1. Session check
    if (!user) {
      addNotification("Role changes require active authentication session", "warning");
      return;
    }

    // 2. Super Admin permissions check
    if (newRole === 'SUPER_ADMIN' && user.role !== 'SUPER_ADMIN') {
      addNotification("Access Denied: Only authenticated Super Admins can access SaaS portal", "warning");
      return;
    }

    // 3. Switch role
    setActiveRole(newRole);
    if (newRole === 'SUPER_ADMIN') {
      setPortalView('super_admin');
    } else {
      setPortalView('crm');
    }
    setCurrentTab('dashboard');
    addNotification(`Role switched to ${newRole.replace('_', ' ')}`, 'info');
  };

  const logout = () => {
    localStorage.removeItem('crm_access_token');
    setUser(null);
    setCompany(null);
    setActiveRole(null);
    setPortalView(null);
    setAnnouncements([]);
    setLoading(false);
    setShowLandingPage(true);
  };

  // Industry Profile Configurator
  const [industryProfile, setIndustryProfileState] = useState(() => {
    return localStorage.getItem('crm_industry_profile') || 'software';
  });

  const setIndustryProfile = (profile) => {
    localStorage.setItem('crm_industry_profile', profile);
    setIndustryProfileState(profile);
    addNotification(`Industry profile changed to ${profile.replace('_', ' ').toUpperCase()}`, 'info');
  };

  useEffect(() => {
    if (company && company.industry) {
      let profile = 'software';
      const ind = company.industry;
      if (ind === 'Schools & Colleges' || ind === 'Training Institutes') {
        profile = 'schools';
      } else if (ind === 'Hospitals') {
        profile = 'healthcare';
      } else if (ind === 'Real Estate') {
        profile = 'real_estate';
      }
      setIndustryProfileState(profile);
      localStorage.setItem('crm_industry_profile', profile);
    }
  }, [company]);

  const terminologyMap = {
    software: {
      Leads: 'Leads',
      Lead: 'Lead',
      Customers: 'Customers',
      Customer: 'Customer',
      Deals: 'Deals',
      Deal: 'Deal',
      Pipeline: 'Pipeline',
      Sales: 'Sales',
      Sale: 'Sale'
    },
    healthcare: {
      Leads: 'Referrals',
      Lead: 'Referral',
      Customers: 'Patients',
      Customer: 'Patient',
      Deals: 'Treatment Plans',
      Deal: 'Treatment Plan',
      Pipeline: 'Treatment Pathways',
      Sales: 'Treatments',
      Sale: 'Treatment'
    },
    real_estate: {
      Leads: 'Buyers',
      Lead: 'Buyer',
      Customers: 'Tenants',
      Customer: 'Tenant',
      Deals: 'Listings',
      Deal: 'Listing',
      Pipeline: 'Properties Pipeline',
      Sales: 'Leases/Sales',
      Sale: 'Lease/Sale'
    },
    schools: {
      Leads: 'Student Leads',
      Lead: 'Student Lead',
      Customers: 'Admissions',
      Customer: 'Student',
      Deals: 'Enrollments',
      Deal: 'Enrollment',
      Pipeline: 'Admissions Funnel',
      Sales: 'Tuition Fees',
      Sale: 'Fee Payment'
    }
  };

  const t = (term) => {
    const profileMap = terminologyMap[industryProfile] || terminologyMap.software;
    return profileMap[term] || term;
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        company,
        setCompany,
        loading,
        darkMode,
        toggleTheme,
        currentTab,
        setCurrentTab,
        showLandingPage,
        setShowLandingPage,
        notifications,
        setNotifications,
        addNotification,
        activeRole,
        setActiveRole: handleRoleChange,
        portalView,
        setPortalView,
        logout,
        refreshProfile: fetchProfile,
        industryProfile,
        setIndustryProfile,
        announcements,
        refreshAnnouncements: fetchAnnouncements,
        maintenanceEnabled,
        setMaintenanceEnabled,
        refreshMaintenance: fetchMaintenanceStatus,
        t
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
export default AppContext;
