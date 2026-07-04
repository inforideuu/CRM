import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  Layers,
  Users,
  Shield,
  MessageSquare,
  ArrowRight,
  Check,
  Sun,
  Moon,
  TrendingUp,
  Activity,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

const MarketingHome = ({ onSignIn }) => {
  const { toggleTheme, darkMode } = useApp();
  const [activeTab, setActiveTab] = useState('scoring');

  const features = [
    {
      title: 'AI Lead Scoring',
      desc: 'Predict conversion probabilities and identify hot leads instantly using contextual history parsing.',
      icon: Sparkles,
      color: '#8b5cf6',
      badge: 'Real-Time'
    },
    {
      title: 'Visual Deal Pipelines',
      desc: 'Advise executives with win predictors, Deal Risk warning tags, and objection handling tips.',
      icon: Layers,
      color: 'var(--accent-primary)',
      badge: 'Interactive'
    },
    {
      title: 'Churn Prevention Hub',
      desc: 'Track client health percentages, churn alerts, and dynamic upsell opportunities.',
      icon: Users,
      color: 'var(--accent-success)',
      badge: 'Predictive'
    },
    {
      title: 'AI Comms Assistant',
      desc: 'Polishes rough drafts, generates instant replies, and logs sentiment tags automatically.',
      icon: MessageSquare,
      color: 'var(--accent-hubspot)',
      badge: 'Generative'
    }
  ];

  const plans = [
    {
      name: 'Trial Plan',
      price: '₹0',
      seats: '3 Seats Included',
      leads: '100 Leads Max',
      color: '#64748b',
      desc: 'Get a taste of intelligent automation.',
      popular: false
    },
    {
      name: 'Basic Plan',
      price: '₹7,900',
      seats: '10 Seats Included',
      leads: '5,000 Leads Max',
      color: 'var(--accent-primary)',
      desc: 'Perfect for fast-growing startup teams.',
      popular: false
    },
    {
      name: 'Professional Plan',
      price: '₹19,900',
      seats: '50 Seats Included',
      leads: '50,000 Leads Max',
      color: '#8b5cf6',
      desc: 'Complete pipeline automation & AI tools.',
      popular: true
    },
    {
      name: 'Enterprise Plan',
      price: '₹39,900',
      seats: 'Unlimited Seats',
      leads: 'Unlimited Leads',
      color: 'var(--accent-hubspot)',
      desc: 'Maximum throughput and customized rules.',
      popular: false
    }
  ];

  const testimonials = [
    {
      quote: "ZenelaitCRM has drastically simplified our team sales operations. By using the built-in AI prioritizations and automatic contact window forecasts, our leads conversion rate increased by 24%.",
      author: "Gavin Belson",
      title: "CEO @ Hooli Corp",
      avatar: "GB"
    },
    {
      quote: "We switched from Salesforce and saw immediate user adoption. The interface feels premium, and our sales representatives actually enjoy logging their call activities now.",
      author: "Monica Hall",
      title: "Managing Partner @ Raviga Capital",
      avatar: "MH"
    }
  ];

  return (
    <div className="premium-page-root" style={{
      minHeight: '100vh',
      color: darkMode ? '#f9fafb' : '#0f172a',
      transition: 'background 0.4s ease, color 0.4s ease',
      position: 'relative',
      overflowX: 'hidden'
    }}>

      {/* Premium Styles Injected */}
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
        }
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
          100% { transform: translateY(0px); }
        }
        @keyframes float3D {
          0% { transform: translateY(0px) rotate(0deg) scale(1); }
          50% { transform: translateY(-20px) rotate(10deg) scale(1.04); }
          100% { transform: translateY(0px) rotate(0deg) scale(1); }
        }
        .glow-sphere-1 {
          position: absolute;
          width: 140px;
          height: 140px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, ${darkMode ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.7)'}, ${darkMode ? 'rgba(139, 92, 246, 0.25)' : 'rgba(139, 92, 246, 0.18)'});
          box-shadow: 
            inset -8px -8px 24px ${darkMode ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.12)'}, 
            inset 8px 8px 24px rgba(255,255,255,0.25),
            0 16px 32px ${darkMode ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.06)'};
          top: 15%;
          left: 4%;
          z-index: 1;
          pointer-events: none;
          animation: float3D 9s infinite ease-in-out;
        }
        .glow-sphere-2 {
          position: absolute;
          width: 200px;
          height: 200px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, ${darkMode ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.7)'}, ${darkMode ? 'rgba(1, 118, 211, 0.25)' : 'rgba(1, 118, 211, 0.18)'});
          box-shadow: 
            inset -12px -12px 30px ${darkMode ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.12)'}, 
            inset 12px 12px 30px rgba(255,255,255,0.25),
            0 20px 40px ${darkMode ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.06)'};
          top: 38%;
          right: 5%;
          z-index: 1;
          pointer-events: none;
          animation: float3D 14s infinite ease-in-out alternate;
        }
        @keyframes pulseGlow {
          0% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.08); }
          100% { opacity: 0.3; transform: scale(1); }
        }
        .hero-glow-1 {
          position: absolute;
          width: 500px;
          height: 500px;
          top: -150px;
          left: 10%;
          background: radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, rgba(139, 92, 246, 0) 70%);
          filter: blur(50px);
          pointer-events: none;
          z-index: 1;
          animation: pulseGlow 8s infinite ease-in-out;
        }
        .hero-glow-2 {
          position: absolute;
          width: 600px;
          height: 600px;
          top: 100px;
          right: 5%;
          background: radial-gradient(circle, rgba(1, 118, 211, 0.12) 0%, rgba(1, 118, 211, 0) 75%);
          filter: blur(60px);
          pointer-events: none;
          z-index: 1;
          animation: pulseGlow 12s infinite ease-in-out alternate;
        }
        .premium-card {
          border: 1px solid ${darkMode ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)'};
          background: ${darkMode ? 'rgba(17, 24, 39, 0.6)' : 'rgba(255, 255, 255, 0.8)'};
          backdrop-filter: blur(20px);
          border-radius: 20px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 20px -2px ${darkMode ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.03)'};
        }
        .premium-card:hover {
          transform: translateY(-4px);
          border-color: ${darkMode ? 'rgba(139, 92, 246, 0.4)' : 'rgba(1, 118, 211, 0.3)'};
          box-shadow: 0 12px 30px -10px ${darkMode ? 'rgba(139, 92, 246, 0.25)' : 'rgba(1, 118, 211, 0.15)'};
        }
        .mock-dashboard-shadow {
          box-shadow: 0 20px 50px -12px ${darkMode ? 'rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.15)'};
        }
        .nav-link {
          position: relative;
          color: ${darkMode ? '#9ca3af' : '#475569'};
          text-decoration: none;
          transition: color 0.2s ease;
        }
        .nav-link:hover {
          color: ${darkMode ? '#f9fafb' : '#0f172a'};
        }
        .nav-link::after {
          content: '';
          position: absolute;
          width: 0;
          height: 2px;
          bottom: -4px;
          left: 0;
          background-color: var(--accent-primary);
          transition: width 0.2s ease;
        }
        .nav-link:hover::after {
          width: 100%;
        }
        .glow-border-active {
          border: 1px solid rgba(139, 92, 246, 0.6) !important;
          box-shadow: 0 0 15px rgba(139, 92, 246, 0.2);
        }
        @keyframes colorRotate {
          0% { filter: hue-rotate(0deg); }
          100% { filter: hue-rotate(360deg); }
        }
        .hero-section {
          position: relative;
          border-radius: 32px;
          border: 1px solid ${darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)'};
          margin-top: 40px !important;
          overflow: hidden;
          z-index: 1;
        }
        .hero-section::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background-image: 
            radial-gradient(circle at 30% 30%, ${darkMode ? 'rgba(99, 102, 241, 0.14)' : 'rgba(99, 102, 241, 0.08)'} 0%, transparent 60%),
            radial-gradient(circle at 70% 70%, ${darkMode ? 'rgba(139, 92, 246, 0.14)' : 'rgba(139, 92, 246, 0.08)'} 0%, transparent 60%),
            linear-gradient(${darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'} 1px, transparent 1px),
            linear-gradient(90deg, ${darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'} 1px, transparent 1px);
          background-size: 100% 100%, 100% 100%, 48px 48px, 48px 48px;
          background-position: 0 0, 0 0, center center, center center;
          box-shadow: inset 0 0 120px ${darkMode ? 'rgba(139, 92, 246, 0.04)' : 'rgba(139, 92, 246, 0.02)'};
          z-index: -1;
          pointer-events: none;
          animation: colorRotate 20s linear infinite;
        }
        .section-gradient-1 {
          position: relative;
          border-radius: 32px;
          padding: 80px 24px;
          border: 1px solid ${darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)'};
          overflow: hidden;
          z-index: 1;
        }
        .section-gradient-1::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: ${darkMode 
            ? 'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.08) 0%, rgba(7, 10, 19, 0) 70%)' 
            : 'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.04) 0%, rgba(248, 250, 252, 0) 70%)'};
          z-index: -1;
          pointer-events: none;
          animation: colorRotate 24s linear infinite;
        }
        .section-gradient-2 {
          position: relative;
          border-radius: 32px;
          padding: 80px 24px;
          border: 1px solid ${darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)'};
          overflow: hidden;
          z-index: 1;
        }
        .section-gradient-2::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: ${darkMode 
            ? 'radial-gradient(circle at 20% 80%, rgba(139, 92, 246, 0.08) 0%, rgba(7, 10, 19, 0) 60%)' 
            : 'radial-gradient(circle at 20% 80%, rgba(139, 92, 246, 0.04) 0%, rgba(248, 250, 252, 0) 60%)'};
          z-index: -1;
          pointer-events: none;
          animation: colorRotate 28s linear infinite alternate;
        }
        .section-gradient-3 {
          position: relative;
          border-radius: 32px;
          padding: 80px 24px;
          border: 1px solid ${darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)'};
          overflow: hidden;
          z-index: 1;
        }
        .section-gradient-3::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: ${darkMode 
            ? 'radial-gradient(circle at 80% 20%, rgba(1, 118, 211, 0.08) 0%, rgba(7, 10, 19, 0) 60%)' 
            : 'radial-gradient(circle at 80% 20%, rgba(1, 118, 211, 0.04) 0%, rgba(248, 250, 252, 0) 60%)'};
          z-index: -1;
          pointer-events: none;
          animation: colorRotate 32s linear infinite;
        }
      `}</style>

      {/* Decorative Orbs */}
      <div className="hero-glow-1"></div>
      <div className="hero-glow-2"></div>

      {/* Floating 3D Spheres */}
      <div className="glow-sphere-1"></div>
      <div className="glow-sphere-2"></div>

      {/* Premium Floating Header */}
      <header className="glass-panel" style={{
        position: 'sticky',
        top: '20px',
        left: '20px',
        right: '20px',
        margin: '0 auto',
        maxWidth: '1200px',
        zIndex: 100,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '14px 28px',
        borderRadius: '20px',
        background: darkMode ? 'rgba(17, 24, 39, 0.75)' : 'rgba(255, 255, 255, 0.75)',
        border: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--accent-primary), #8b5cf6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: '1.25rem',
            boxShadow: '0 4px 12px rgba(1, 118, 211, 0.3)'
          }}>
            Ω
          </div>
          <div>
            <h2 style={{ fontSize: '1.15rem', color: darkMode ? '#ffffff' : '#0f172a', fontWeight: 800, letterSpacing: '-0.02em', margin: 0 }}>
              ZenelaitCRM
            </h2>
            <span style={{
              fontSize: '0.62rem',
              color: darkMode ? '#9ca3af' : 'var(--text-muted)',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase'
            }}>
              Enterprise Platform
            </span>
          </div>
        </div>

        <nav style={{ display: 'flex', gap: '28px', fontSize: '0.9rem', fontWeight: 600 }}>
          <a href="#features" className="nav-link">Features</a>
          <a href="#preview" className="nav-link">Live Preview</a>
          <a href="#pricing" className="nav-link">Pricing</a>
          <a href="#testimonials" className="nav-link">Testimonials</a>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Light/Dark Toggle */}
          <button
            onClick={toggleTheme}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: darkMode ? '#fbbf24' : '#475569',
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.2s',
            }}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            onClick={onSignIn}
            className="btn-secondary"
            style={{ padding: '9px 20px', fontSize: '0.85rem', border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#cbd5e1'}` }}
          >
            Sign In
          </button>

          <button
            onClick={onSignIn}
            className="btn-primary"
            style={{
              padding: '10px 22px',
              fontSize: '0.85rem',
              background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)'
            }}
          >
            Start Trial
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section 
        className="hero-section"
        style={{
          padding: '80px 24px',
          maxWidth: '1100px',
          margin: '0 auto',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          position: 'relative',
          zIndex: 10
        }}
      >
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: darkMode ? 'rgba(139, 92, 246, 0.12)' : 'rgba(139, 92, 246, 0.06)',
          border: `1px solid ${darkMode ? 'rgba(139, 92, 246, 0.3)' : 'rgba(139, 92, 246, 0.15)'}`,
          borderRadius: '30px',
          padding: '8px 18px',
          margin: '0 auto',
          fontSize: '0.8rem',
          fontWeight: 700,
          color: '#8b5cf6',
          letterSpacing: '0.02em',
          backdropFilter: 'blur(10px)'
        }}>
          <Sparkles size={14} style={{ animation: 'float 3s infinite ease-in-out' }} />
          <span>AI-First Enterprise Customer Relationship Management</span>
        </div>

        <h1 style={{
          fontSize: '4rem',
          lineHeight: '1.1',
          fontWeight: 900,
          background: darkMode
            ? 'linear-gradient(135deg, #ffffff 40%, #a78bfa 100%)'
            : 'linear-gradient(135deg, #0f172a 40%, #4f46e5 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.04em',
          maxWidth: '900px',
          margin: '0 auto'
        }}>
          Supercharge Sales with the <br /> Most Intelligent CRM Ever Built
        </h1>

        <p style={{
          fontSize: '1.2rem',
          color: darkMode ? '#9ca3af' : 'var(--text-secondary)',
          maxWidth: '720px',
          margin: '0 auto',
          lineHeight: '1.7',
          fontWeight: 400
        }}>
          ZenelaitCRM bridges lead pipelines, customer accounts, task managers, and unified channel logs with real-time AI automation rules and predictive win analytics.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '16px' }}>
          <button
            onClick={onSignIn}
            className="btn-primary"
            style={{
              padding: '14px 34px',
              fontSize: '0.98rem',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              boxShadow: '0 8px 24px rgba(99, 102, 241, 0.35)',
              border: 'none'
            }}
          >
            <span>Get Started Free</span>
            <ArrowRight size={18} />
          </button>

          <a
            href="#preview"
            className="btn-secondary"
            style={{
              padding: '14px 30px',
              fontSize: '0.98rem',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textDecoration: 'none',
              background: darkMode ? 'rgba(255, 255, 255, 0.03)' : '#ffffff',
              border: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : '#cbd5e1'}`
            }}
          >
            Watch Demo
          </a>
        </div>
      </section>

      {/* Interactive Mock Dashboard Section */}
      <section 
        id="preview" 
        className="section-gradient-1"
        style={{
          maxWidth: '1100px',
          margin: '40px auto',
          position: 'relative',
          zIndex: 10
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, letterSpacing: '-0.03em' }}>Explore the Intelligence</h2>
          <p style={{ fontSize: '1.05rem', color: darkMode ? '#9ca3af' : 'var(--text-secondary)', marginTop: '8px' }}>
            Click below to interact with our real-time AI CRM interface.
          </p>
        </div>

        {/* Tab Controls */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '12px',
          marginBottom: '30px',
          background: darkMode ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
          padding: '6px',
          borderRadius: '14px',
          width: 'fit-content',
          margin: '0 auto 30px auto',
          border: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'}`
        }}>
          {[
            { id: 'scoring', label: 'AI Lead Scoring', icon: Sparkles },
            { id: 'pipeline', label: 'Deal Pipelines', icon: Layers },
            { id: 'churn', label: 'Churn Prevention', icon: Users }
          ].map(t => {
            const IconComp = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 20px',
                  borderRadius: '10px',
                  border: 'none',
                  background: active
                    ? (darkMode ? 'rgba(139, 92, 246, 0.2)' : '#ffffff')
                    : 'transparent',
                  color: active
                    ? (darkMode ? '#c084fc' : '#6366f1')
                    : (darkMode ? '#9ca3af' : '#64748b'),
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  boxShadow: active && !darkMode ? '0 4px 12px rgba(0,0,0,0.05)' : 'none',
                  transition: 'all 0.25s ease'
                }}
              >
                <IconComp size={16} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Mock Screen Content */}
        <div className="premium-card mock-dashboard-shadow" style={{
          borderRadius: '24px',
          overflow: 'hidden',
          border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
          background: darkMode ? '#0e1322' : '#ffffff'
        }}>
          {/* Mock Window Bar */}
          <div style={{
            background: darkMode ? '#131b2e' : '#f1f5f9',
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`
          }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }}></span>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b' }}></span>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }}></span>
            </div>
            <div style={{
              background: darkMode ? 'rgba(255,255,255,0.05)' : '#ffffff',
              fontSize: '0.75rem',
              color: darkMode ? '#9ca3af' : '#64748b',
              padding: '4px 30px',
              borderRadius: '6px',
              border: `1px solid ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`,
              fontWeight: 500
            }}>
              app.ZenelaitCRM.io/dashboard/analytics
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontSize: '0.75rem', fontWeight: 600 }}>
              <Activity size={12} />
              <span>Live LiveSync</span>
            </div>
          </div>

          {/* Screen Inner Body */}
          <div style={{ padding: '24px', minHeight: '340px' }}>
            {activeTab === 'scoring' && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontSize: '1.2rem', margin: 0, fontWeight: 700 }}>AI Lead Pipeline Insights</h4>
                    <p style={{ fontSize: '0.8rem', color: darkMode ? '#9ca3af' : '#64748b', margin: '2px 0 0 0' }}>Real-time qualification matrix & conversion scores.</p>
                  </div>
                  <span style={{
                    background: 'rgba(16, 185, 129, 0.1)', color: '#10b981',
                    fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: '6px'
                  }}>
                    Model v2.4-Active
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    { name: 'Acme Corp (Enterprise Offer)', fit: 98, status: 'Ultra Hot', action: 'Auto-Send Booking Link', iconBg: 'rgba(99, 102, 241, 0.1)', iconColor: '#6366f1' },
                    { name: 'Stripe Integration Services', fit: 89, status: 'Hot Fit', action: 'Trigger Executive Intro Email', iconBg: 'rgba(139, 92, 246, 0.1)', iconColor: '#8b5cf6' },
                    { name: 'Hooli Cloud Division Partner', fit: 74, status: 'Warm Fit', action: 'Log Meeting Follow-Up Alert', iconBg: 'rgba(16, 185, 129, 0.1)', iconColor: '#10b981' }
                  ].map((lead, idx) => (
                    <div key={idx} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px',
                      borderRadius: '12px',
                      background: darkMode ? 'rgba(255, 255, 255, 0.02)' : '#f8fafc',
                      border: `1px solid ${darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'}`
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '8px',
                          background: lead.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: lead.iconColor
                        }}>
                          <Sparkles size={16} />
                        </div>
                        <div>
                          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: darkMode ? '#fff' : '#1e293b' }}>{lead.name}</span>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '3px' }}>
                            <span style={{ fontSize: '0.7rem', background: lead.fit > 85 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', color: lead.fit > 85 ? '#10b981' : '#f59e0b', padding: '1px 6px', borderRadius: '4px', fontWeight: 600 }}>
                              AI Score: {lead.fit}%
                            </span>
                            <span style={{ fontSize: '0.7rem', color: darkMode ? '#9ca3af' : '#64748b' }}>Status: {lead.status}</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#8b5cf6', background: 'rgba(139, 92, 246, 0.08)', padding: '6px 12px', borderRadius: '8px' }}>
                          ⚡ Next Action: {lead.action}
                        </div>
                        <CheckCircle2 size={16} style={{ color: '#10b981' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'pipeline' && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontSize: '1.2rem', margin: 0, fontWeight: 700 }}>Interactive Visual Deal Board</h4>
                    <p style={{ fontSize: '0.8rem', color: darkMode ? '#9ca3af' : '#64748b', margin: '2px 0 0 0' }}>Drag, drop, and resolve automatic risk tags.</p>
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-primary)' }}>Total Pipeline Value: ₹1.2 Cr</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                  {[
                    { col: 'Qualified (2)', items: [{ title: 'Initech Core CRM Integration', val: '₹4,50,000', risk: 'Low Activity', riskColor: '#ef4444', prob: '65%' }] },
                    { col: 'Proposal Sent (1)', items: [{ title: 'Cyberdyne AI Pilot Program', val: '₹18,00,000', risk: 'No Contract Redlines', riskColor: '#f59e0b', prob: '85%' }] },
                    { col: 'Negotiation (1)', items: [{ title: 'Wayne Enterprises Tech Suite', val: '₹32,00,000', risk: 'High Executive Fit', riskColor: '#10b981', prob: '92%' }] }
                  ].map((column, cIdx) => (
                    <div key={cIdx} style={{
                      padding: '12px',
                      background: darkMode ? 'rgba(255, 255, 255, 0.02)' : '#f8fafc',
                      borderRadius: '14px',
                      border: `1px solid ${darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'}`
                    }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: darkMode ? '#9ca3af' : '#475569', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                        {column.col}
                      </div>
                      {column.items.map((item, iIdx) => (
                        <div key={iIdx} style={{
                          padding: '14px',
                          background: darkMode ? '#121827' : '#ffffff',
                          borderRadius: '10px',
                          border: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px'
                        }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: darkMode ? '#fff' : '#1e293b', lineHeight: '1.3' }}>
                            {item.title}
                          </span>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-primary)' }}>{item.val}</span>
                            <span style={{ fontSize: '0.7rem', color: darkMode ? '#9ca3af' : '#64748b' }}>Win Prob: {item.prob}</span>
                          </div>
                          <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: `${item.riskColor}15`,
                            color: item.riskColor,
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            width: 'fit-content',
                            marginTop: '4px'
                          }}>
                            <AlertTriangle size={10} />
                            <span>Risk tag: {item.risk}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'churn' && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontSize: '1.2rem', margin: 0, fontWeight: 700 }}>Churn Prevention Hub</h4>
                    <p style={{ fontSize: '0.8rem', color: darkMode ? '#9ca3af' : '#64748b', margin: '2px 0 0 0' }}>Client health telemetry & proactive outreach recommendations.</p>
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ef4444' }}>2 Accounts Requiring Attention</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    { name: 'Soylent Corp', health: 32, label: 'Critical Churn Risk', action: 'Offer QBR Meeting With Lead Sponsor', isCritical: true },
                    { name: 'Veer Global Logistics', health: 91, label: 'Healthy - Active Upgrade Ops', action: 'Present Expansion Deal Options', isCritical: false }
                  ].map((cust, idx) => (
                    <div key={idx} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px',
                      borderRadius: '12px',
                      background: darkMode ? 'rgba(255, 255, 255, 0.02)' : '#f8fafc',
                      border: `1px solid ${darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'}`
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: cust.isCritical ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Users size={16} style={{ color: cust.isCritical ? '#ef4444' : '#10b981' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justify: 'space-between', alignItems: 'baseline', maxWidth: '300px' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{cust.name}</span>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: cust.isCritical ? '#ef4444' : '#10b981' }}>Health: {cust.health}%</span>
                          </div>
                          {/* Progress Health bar */}
                          <div style={{ width: '100%', maxWidth: '300px', height: '6px', background: darkMode ? 'rgba(255,255,255,0.1)' : '#cbd5e1', borderRadius: '3px', marginTop: '4px', overflow: 'hidden' }}>
                            <div style={{ width: `${cust.health}%`, height: '100%', background: cust.isCritical ? '#ef4444' : '#10b981', borderRadius: '3px' }}></div>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '3px 8px', borderRadius: '6px', background: cust.isCritical ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: cust.isCritical ? '#ef4444' : '#10b981' }}>
                          {cust.label}
                        </span>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-primary)', background: 'rgba(1, 118, 211, 0.08)', padding: '6px 12px', borderRadius: '8px' }}>
                          👉 Recommendation: {cust.action}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section 
        id="features" 
        className="section-gradient-2"
        style={{
          maxWidth: '1200px',
          margin: '40px auto',
          position: 'relative',
          zIndex: 10
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <h2 style={{ fontSize: '2.4rem', fontWeight: 800, letterSpacing: '-0.03em' }}>Embedded AI in Every Interaction</h2>
          <p style={{ fontSize: '1.05rem', color: darkMode ? '#9ca3af' : 'var(--text-secondary)', marginTop: '8px', maxWidth: '600px', margin: '8px auto 0 auto' }}>
            No complex setups or API key configuration. Leverage real-time telemetry out of the box.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="premium-card"
                style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                    border: `1px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: f.color,
                    boxShadow: '0 4px 10px rgba(0,0,0,0.02)'
                  }}>
                    <Icon size={22} />
                  </div>
                  <span style={{
                    fontSize: '0.65rem',
                    background: `${f.color}15`,
                    color: f.color,
                    padding: '3px 8px',
                    borderRadius: '6px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                  }}>
                    {f.badge}
                  </span>
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', color: darkMode ? '#ffffff' : '#0f172a', fontWeight: 700 }}>{f.title}</h3>
                  <p style={{
                    fontSize: '0.88rem',
                    color: darkMode ? '#9ca3af' : 'var(--text-secondary)',
                    marginTop: '8px',
                    lineHeight: '1.6'
                  }}>
                    {f.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing Section */}
      <section 
        id="pricing" 
        className="section-gradient-3"
        style={{
          maxWidth: '1200px',
          margin: '40px auto',
          position: 'relative',
          zIndex: 10
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <h2 style={{ fontSize: '2.4rem', fontWeight: 800, letterSpacing: '-0.03em' }}>Transparent SaaS Subscriptions</h2>
          <p style={{ fontSize: '1.05rem', color: darkMode ? '#9ca3af' : 'var(--text-secondary)', marginTop: '8px' }}>
            Scale workspace limits seamlessly as your enterprise client list expands.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          {plans.map((p, i) => (
            <div
              key={i}
              className={`premium-card ${p.popular ? 'glow-border-active' : ''}`}
              style={{
                padding: '32px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                background: darkMode ? '#0e1322' : '#ffffff',
                position: 'relative'
              }}
            >
              {p.popular && (
                <span style={{
                  position: 'absolute',
                  top: '-12px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
                  color: '#fff',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '4px 12px',
                  borderRadius: '12px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Most Popular
                </span>
              )}

              <div>
                <h3 style={{ fontSize: '1.1rem', color: darkMode ? '#ffffff' : '#0f172a', fontWeight: 700 }}>{p.name}</h3>
                <p style={{ fontSize: '0.78rem', color: darkMode ? '#9ca3af' : 'var(--text-muted)', marginTop: '4px', minHeight: '36px', lineHeight: '1.4' }}>
                  {p.desc}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', margin: '8px 0' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 900, color: darkMode ? '#fff' : '#0f172a', letterSpacing: '-0.04em' }}>{p.price}</span>
                <span style={{ fontSize: '0.8rem', color: darkMode ? '#9ca3af' : 'var(--text-muted)', fontWeight: 500 }}> / month</span>
              </div>

              <ul style={{
                listStyle: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                fontSize: '0.85rem',
                color: darkMode ? '#d1d5db' : 'var(--text-secondary)',
                margin: '8px 0 24px 0',
                padding: 0
              }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={16} style={{ color: p.color }} />
                  <span>{p.seats}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={16} style={{ color: p.color }} />
                  <span>{p.leads}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={16} style={{ color: p.color }} />
                  <span>Advanced Deal Predictors</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={16} style={{ color: p.color }} />
                  <span>Secure SSL Encryption</span>
                </li>
              </ul>

              <button
                onClick={onSignIn}
                className={p.popular ? "btn-primary" : "btn-secondary"}
                style={{
                  width: '100%',
                  marginTop: 'auto',
                  fontSize: '0.85rem',
                  padding: '11px',
                  borderRadius: '10px',
                  background: p.popular ? 'linear-gradient(135deg, #8b5cf6, #6366f1)' : undefined,
                  border: p.popular ? 'none' : undefined,
                  boxShadow: p.popular ? '0 4px 12px rgba(139, 92, 246, 0.25)' : undefined
                }}
              >
                Choose Plan
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section 
        id="testimonials" 
        className="section-gradient-1"
        style={{
          maxWidth: '1000px',
          margin: '40px auto 80px auto',
          position: 'relative',
          zIndex: 10
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Trusted by Modern Operators</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          {testimonials.map((test, index) => (
            <div key={index} className="premium-card" style={{
              padding: '36px',
              background: darkMode
                ? 'linear-gradient(135deg, rgba(255,255,255,0.01) 0%, rgba(255,255,255,0.03) 100%)'
                : 'linear-gradient(135deg, rgba(1,118,211,0.01) 0%, rgba(124,58,237,0.01) 100%)',
              border: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`
            }}>
              <p style={{
                fontSize: '1.05rem',
                fontStyle: 'italic',
                color: darkMode ? '#e5e7eb' : 'var(--text-primary)',
                lineHeight: '1.7',
                marginBottom: '24px'
              }}>
                "{test.quote}"
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #8b5cf6, #0176d3)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  boxShadow: '0 4px 10px rgba(139, 92, 246, 0.2)'
                }}>
                  {test.avatar}
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.9rem', fontWeight: 800, color: darkMode ? '#fff' : '#0f172a' }}>
                    {test.author}
                  </span>
                  <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                    {test.title}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'var(--border-color)'}`,
        padding: '40px 24px',
        textAlign: 'center',
        fontSize: '0.85rem',
        color: darkMode ? '#9ca3af' : 'var(--text-muted)',
        background: darkMode ? '#090d19' : '#f8fafc',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>&copy; 2026 ZenelaitCRM System Operations. Engineered for modern high-performance enterprise teams.</div>
          <div style={{ fontSize: '0.78rem', color: darkMode ? '#6b7280' : '#94a3b8' }}>
            Built with React, Lucide Icons, and Ambient CSS Matrix Glows.
          </div>
        </div>
      </footer>

    </div>
  );
};

export default MarketingHome;

