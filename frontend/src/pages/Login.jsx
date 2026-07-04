import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { Lock, Mail, RefreshCw, Sun, Moon, ArrowLeft, Building, User } from 'lucide-react';

const Login = () => {
  const { refreshProfile, addNotification, darkMode, toggleTheme, setShowLandingPage } = useApp();
  const [isRegistering, setIsRegistering] = useState(false);
  
  // State variables
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [industry, setIndustry] = useState('Software Companies');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [industriesList, setIndustriesList] = useState([
    'Training Institutes',
    'Schools & Colleges',
    'Hospitals',
    'Real Estate',
    'Travel Agencies',
    'Software Companies'
  ]);

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const temps = await apiService.getIndustryTemplates();
        if (temps && temps.length > 0) {
          setIndustriesList(temps.map(t => t.name));
          setIndustry(temps[0].name);
        }
      } catch (err) {
        console.error("Failed to load industry templates", err);
      }
    };
    loadTemplates();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isRegistering) {
        // Register Company
        await apiService.register({
          company_name: companyName,
          email,
          password,
          first_name: firstName,
          last_name: lastName,
          industry
        });
        addNotification("Company registered successfully! Logging in...", "success");
      }
      
      // Perform Login
      await apiService.login(email, password);
      addNotification("Welcome to ZenelaitCRM", "success");
      await refreshProfile();
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "An error occurred. Please verify your fields.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="premium-page-root" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '40px 20px',
      position: 'relative',
      overflow: 'hidden',
      color: darkMode ? '#f9fafb' : '#0f172a'
    }}>
      
      {/* Injected Styles */}
      <style>{`
        @keyframes gradientShift3D {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .premium-page-root {
          background: ${darkMode 
            ? 'linear-gradient(-45deg, #090b11, #2e0854, #063970, #004d40, #5c0632)' 
            : 'linear-gradient(-45deg, #cbd5e1, #c7d2fe, #fbcfe8, #fef08a, #a7f3d0)'};
          background-size: 400% 400%;
          animation: gradientShift3D 16s ease infinite;
          transition: background 0.4s ease;
        }
        @keyframes reveal3D {
          0% {
            transform: perspective(1200px) rotateX(25deg) rotateY(-15deg) translateZ(-150px) translateY(60px);
            opacity: 0;
            box-shadow: 0 0px 0px rgba(0,0,0,0);
          }
          100% {
            transform: perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0) translateY(0);
            opacity: 1;
            box-shadow: 0 30px 70px -15px ${darkMode ? 'rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.18)'};
          }
        }
        .reveal-3d {
          animation: reveal3D 1.1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes float3D {
          0% { transform: translateY(0px) rotate(0deg) scale(1); }
          50% { transform: translateY(-25px) rotate(8deg) scale(1.03); }
          100% { transform: translateY(0px) rotate(0deg) scale(1); }
        }
        .glow-sphere-1 {
          position: absolute;
          width: 160px;
          height: 160px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, ${darkMode ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.7)'}, ${darkMode ? 'rgba(139, 92, 246, 0.25)' : 'rgba(139, 92, 246, 0.18)'});
          box-shadow: 
            inset -8px -8px 24px ${darkMode ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.12)'}, 
            inset 8px 8px 24px rgba(255,255,255,0.25),
            0 16px 32px ${darkMode ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.06)'};
          top: 10%;
          left: 8%;
          z-index: 1;
          pointer-events: none;
          animation: float3D 10s infinite ease-in-out;
        }
        .glow-sphere-2 {
          position: absolute;
          width: 220px;
          height: 220px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, ${darkMode ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.7)'}, ${darkMode ? 'rgba(1, 118, 211, 0.25)' : 'rgba(1, 118, 211, 0.18)'});
          box-shadow: 
            inset -12px -12px 30px ${darkMode ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.12)'}, 
            inset 12px 12px 30px rgba(255,255,255,0.25),
            0 20px 40px ${darkMode ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.06)'};
          top: 55%;
          right: 8%;
          z-index: 1;
          pointer-events: none;
          animation: float3D 15s infinite ease-in-out alternate;
        }
        .login-card {
          transition: border-color 0.3s, transform 0.3s;
        }
        .login-card:hover {
          border-color: ${darkMode ? 'rgba(139, 92, 246, 0.4)' : 'rgba(1, 118, 211, 0.3)'} !important;
        }
        .tab-btn {
          flex: 1;
          padding: 10px;
          border: none;
          background: transparent;
          font-weight: 700;
          font-size: 0.9rem;
          color: ${darkMode ? '#94a3b8' : '#64748b'};
          cursor: pointer;
          transition: all 0.2s ease;
          border-bottom: 2px solid transparent;
        }
        .tab-btn.active {
          color: ${darkMode ? '#c084fc' : '#6366f1'};
          border-bottom: 2px solid ${darkMode ? '#c084fc' : '#6366f1'};
        }
      `}</style>

      {/* Floating 3D Spheres */}
      <div className="glow-sphere-1"></div>
      <div className="glow-sphere-2"></div>

      {/* Floating Theme Switcher */}
      <button
        onClick={toggleTheme}
        style={{
          position: 'absolute',
          top: '24px',
          right: '24px',
          background: darkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
          border: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
          width: '42px',
          height: '42px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: darkMode ? '#fbbf24' : '#1e293b',
          zIndex: 100,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
        }}
        title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {darkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* Login / Register Card */}
      <div className="glass-panel reveal-3d login-card" style={{
        width: '100%',
        maxWidth: '460px',
        padding: '36px 30px',
        borderRadius: '24px',
        border: darkMode ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.08)',
        background: darkMode ? 'rgba(21, 31, 50, 0.7)' : 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(30px)',
        WebkitBackdropFilter: 'blur(30px)',
        position: 'relative',
        zIndex: 10
      }}>
        
        {/* Ω Logo Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            margin: '0 auto 10px auto',
            boxShadow: '0 4px 14px rgba(139, 92, 246, 0.3)'
          }}>
            Ω
          </div>
          <h2 style={{ fontSize: '1.5rem', color: darkMode ? '#f8fafc' : '#1e293b', fontWeight: 800, letterSpacing: '-0.02em' }}>
            ZenelaitCRM Portal
          </h2>
          <p style={{ color: darkMode ? '#94a3b8' : '#64748b', fontSize: '0.85rem', marginTop: '4px', fontWeight: 500 }}>
            Industry-Based Adaptive Tenant Platform
          </p>
        </div>

        {/* Tab Selector */}
        <div style={{ display: 'flex', marginBottom: '24px', borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}` }}>
          <button 
            type="button" 
            className={`tab-btn ${!isRegistering ? 'active' : ''}`}
            onClick={() => { setIsRegistering(false); setError(''); }}
          >
            Sign In
          </button>
          <button 
            type="button" 
            className={`tab-btn ${isRegistering ? 'active' : ''}`}
            onClick={() => { setIsRegistering(true); setError(''); }}
          >
            Register Company
          </button>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '10px',
            padding: '10px 14px',
            color: '#f87171',
            fontSize: '0.82rem',
            marginBottom: '18px',
            fontWeight: 500
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {isRegistering && (
            <>
              {/* Company Name */}
              <div>
                <label style={{ fontSize: '0.82rem', color: darkMode ? '#94a3b8' : '#64748b', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
                  Company Name
                </label>
                <div style={{ position: 'relative' }}>
                  <Building size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: '#64748b' }} />
                  <input
                    type="text"
                    required
                    placeholder="Acme Solutions Ltd"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="form-input"
                    style={{
                      paddingLeft: '40px',
                      height: '44px',
                      borderRadius: '10px',
                      background: darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                      color: darkMode ? '#fff' : '#1e293b',
                      borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
                    }}
                  />
                </div>
              </div>

              {/* Industry Selection */}
              <div>
                <label style={{ fontSize: '0.82rem', color: darkMode ? '#94a3b8' : '#64748b', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
                  Industry Sector Template
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="form-input"
                  style={{
                    height: '44px',
                    borderRadius: '10px',
                    background: darkMode ? '#182030' : '#ffffff',
                    color: darkMode ? '#fff' : '#1e293b',
                    borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                    cursor: 'pointer',
                    fontWeight: 500
                  }}
                >
                  {industriesList.map((ind, i) => (
                    <option key={i} value={ind} style={{ background: darkMode ? '#182030' : '#ffffff' }}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>

              {/* First Name & Last Name */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: darkMode ? '#94a3b8' : '#64748b', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Alice"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="form-input"
                    style={{
                      height: '44px',
                      borderRadius: '10px',
                      background: darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                      color: darkMode ? '#fff' : '#1e293b',
                      borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.82rem', color: darkMode ? '#94a3b8' : '#64748b', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
                    Last Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Smith"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="form-input"
                    style={{
                      height: '44px',
                      borderRadius: '10px',
                      background: darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                      color: darkMode ? '#fff' : '#1e293b',
                      borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
                    }}
                  />
                </div>
              </div>
            </>
          )}

          {/* Email Address */}
          <div>
            <label style={{ fontSize: '0.82rem', color: darkMode ? '#94a3b8' : '#64748b', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: '#64748b' }} />
              <input
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                style={{
                  paddingLeft: '40px',
                  height: '44px',
                  borderRadius: '10px',
                  background: darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                  color: darkMode ? '#fff' : '#1e293b',
                  borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
                }}
              />
            </div>
          </div>

          {/* Security Password */}
          <div>
            <label style={{ fontSize: '0.82rem', color: darkMode ? '#94a3b8' : '#64748b', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
              Security Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: '#64748b' }} />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                style={{
                  paddingLeft: '40px',
                  height: '44px',
                  borderRadius: '10px',
                  background: darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                  color: darkMode ? '#fff' : '#1e293b',
                  borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
                }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)',
              padding: '12px',
              fontSize: '0.92rem',
              marginTop: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              borderRadius: '10px',
              border: 'none',
              height: '44px',
              color: '#fff',
              fontWeight: 700
            }}
          >
            {loading ? (
              <RefreshCw className="animate-spin" size={16} />
            ) : isRegistering ? (
              "Initialize Organization"
            ) : (
              "Authenticate Login"
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowLandingPage(true)}
            className="btn-secondary"
            style={{
              padding: '12px',
              fontSize: '0.92rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginTop: '4px',
              borderRadius: '10px',
              height: '44px',
              background: darkMode ? 'rgba(255,255,255,0.03)' : '#ffffff',
              border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#cbd5e1'}`
            }}
          >
            <ArrowLeft size={16} />
            Back to Home
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
