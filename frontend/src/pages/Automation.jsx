import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { Zap, Play, Plus, Trash2, ShieldAlert, Sparkles, Loader2 } from 'lucide-react';

const Automation = () => {
  const { addNotification, company, industryProfile, activeRole, t } = useApp();
  const isTravel = company?.industry === 'Travel Agencies' || company?.industry === 'Travel Agency' || industryProfile === 'travel';

  const [travelRules, setTravelRules] = useState([
    { id: 'tr1', name: 'Round-Robin Lead Assignment', trigger: 'New Travel Lead Created', action: 'Auto assign to available Travel Agent', is_active: true },
    { id: 'tr2', name: 'Booking Confirmation Notice', trigger: 'Booking Request Approved', action: 'Send booking confirmation email', is_active: true },
    { id: 'tr3', name: 'Support Allocation Alert', trigger: 'Booking Request Approved', action: 'Assign & notify Booking Support representative', is_active: true },
    { id: 'tr4', name: 'Installment Payment Reminder', trigger: '7 Days Before Installment Due Date', action: 'Send payment reminder SMS & Email', is_active: true },
    { id: 'tr5', name: 'Passport Validity Check', trigger: '90 Days Before Travel Date', action: 'Flag passport validity & send warning if expiring', is_active: true },
    { id: 'tr6', name: 'Automated Itinerary Dispatch', trigger: '48 Hours Before Trip Departure', action: 'Send final itinerary PDF to customer WhatsApp & Email', is_active: false },
    { id: 'tr7', name: 'Welcome Back & Survey Log', trigger: 'Trip Completed', action: 'Send welcome back message & feedback request link', is_active: true }
  ]);

  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  const handleToggleTravelRule = (id, ruleName, currentActive) => {
    const updated = travelRules.map(r => r.id === id ? { ...r, is_active: !currentActive } : r);
    setTravelRules(updated);
    addNotification(`Automation Rule "${ruleName}" is now ${!currentActive ? 'Active' : 'Disabled'}`, 'info');
  };

  if (isTravel) {
    const isCompanyAdmin = activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
    if (!isCompanyAdmin) {
      return (
        <div className="glass-panel" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <p>Access Denied: Only the Agency Director (Company Admin) has permission to manage business automation rules.</p>
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Automation Rules</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Configure auto-triggers for lead assignments, booking updates, and travel departure notifications.</p>
        </div>

        <div className="glass-panel" style={{ borderRadius: '16px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '16px 20px' }}>Rule Name</th>
                <th style={{ padding: '16px 20px' }}>Trigger</th>
                <th style={{ padding: '16px 20px' }}>Action</th>
                <th style={{ padding: '16px 20px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {travelRules.map((rule) => (
                <tr key={rule.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '16px 20px', fontWeight: 600 }}>{rule.name}</td>
                  <td style={{ padding: '16px 20px' }}>{rule.trigger}</td>
                  <td style={{ padding: '16px 20px' }}>{rule.action}</td>
                  <td style={{ padding: '16px 20px' }}>
                    <button
                      onClick={() => handleToggleTravelRule(rule.id, rule.name, rule.is_active)}
                      className={`badge badge-${rule.is_active ? 'won' : 'lost'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                    >
                      {rule.is_active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Form State
  const [name, setName] = useState('');
  const [eventTrigger, setEventTrigger] = useState('LEAD_CREATED');
  const [conditionField, setConditionField] = useState('status');
  const [conditionValue, setConditionValue] = useState('QUALIFIED');
  const [actionType, setActionType] = useState('SEND_EMAIL');
  const [taskTitle, setTaskTitle] = useState('Contact Qualified Lead');

  // AI Rule State
  const [aiRuleText, setAiRuleText] = useState('');
  const [aiCompiling, setAiCompiling] = useState(false);

  const fetchRules = async () => {
    setLoading(true);
    try {
      const res = await apiService.getAutomationRules ? await apiService.getAutomationRules() : [];
      setRules(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Helper check for fallback if getAutomationRules is not in apiService
  if (!apiService.getAutomationRules) {
    apiService.getAutomationRules = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/automation-rules/', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('crm_access_token')}`
          }
        });
        if (response.ok) return await response.json();
        throw new Error();
      } catch (err) {
        return JSON.parse(localStorage.getItem('crm_mock_db'))?.automation_rules || [];
      }
    };
    apiService.createAutomationRule = async (data) => {
      try {
        const response = await fetch('http://localhost:8000/api/automation-rules/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('crm_access_token')}`
          },
          body: JSON.stringify(data)
        });
        if (response.ok) return await response.json();
        throw new Error();
      } catch (err) {
        const db = JSON.parse(localStorage.getItem('crm_mock_db'));
        const newRule = { id: 'a_' + Math.random(), is_active: true, ...data };
        db.automation_rules.push(newRule);
        localStorage.setItem('crm_mock_db', JSON.stringify(db));
        return newRule;
      }
    };
  }

  useEffect(() => {
    fetchRules();
  }, []);

  const handleToggleActive = (id, ruleName, currentActive) => {
    setRules(rules.map(r => r.id === id ? { ...r, is_active: !currentActive } : r));
    addNotification(`Workflow "${ruleName}" is now ${!currentActive ? 'active' : 'inactive'}`, 'info');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;

    try {
      const payload = {
        name,
        event_trigger: eventTrigger,
        condition_field: eventTrigger === 'LEAD_STATUS_CHANGED' ? conditionField : '',
        condition_value: eventTrigger === 'LEAD_STATUS_CHANGED' ? conditionValue : '',
        action_type: actionType,
        action_payload: actionType === 'CREATE_TASK' ? { task_title: taskTitle, due_in_days: 2 } : { subject: 'Auto Notice', content: 'Auto notification message.' }
      };

      const newRule = await apiService.createAutomationRule(payload);
      setRules([...rules, newRule]);
      setShowAddForm(false);
      addNotification(`Workflow rule "${name}" successfully registered`, 'success');
      
      // Reset
      setName('');
      setEventTrigger('LEAD_CREATED');
      setActionType('SEND_EMAIL');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAICompile = async (e) => {
    e.preventDefault();
    if (!aiRuleText.trim()) return;
    setAiCompiling(true);
    try {
      // Call django copilot rule parser
      const res = await apiService.askCopilot(aiRuleText);
      addNotification(res.reply, 'success');
      setAiRuleText('');
      // Reload rules
      await fetchRules();
    } catch (err) {
      console.error("Rule compiler failed", err);
      addNotification("AI compiler experienced a parsing problem. Please try a simpler sentence structure.", "warning");
    } finally {
      setAiCompiling(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Establish triggers to auto-assign {t('Leads').toLowerCase()}, emit welcome emails, and prompt task schedules.</p>
        <button 
          onClick={() => setShowAddForm(!showAddForm)} 
          className="btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={16} />
          <span>New Workflow Rule</span>
        </button>
      </div>

      {/* Rules Wizard Builder */}
      {showAddForm && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Zap size={18} style={{ color: 'var(--accent-primary)' }} />
            <span>Workflow Builder Wizard</span>
          </h3>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Rule Name</label>
              <input 
                type="text" 
                required 
                placeholder="e.g. Lead Qualification follow-up"
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="form-input" 
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>WHEN (Trigger Event)</label>
                <select value={eventTrigger} onChange={(e) => setEventTrigger(e.target.value)} className="form-input">
                  <option value="LEAD_CREATED">{t('Lead')} is Created</option>
                  <option value="LEAD_STATUS_CHANGED">{t('Lead')} Status is Changed</option>
                  <option value="TICKET_CREATED">Support Ticket is Opened</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>THEN (Perform Action)</label>
                <select value={actionType} onChange={(e) => setActionType(e.target.value)} className="form-input">
                  <option value="SEND_EMAIL">Send Automated Email</option>
                  <option value="CREATE_TASK">Schedule Operational Task</option>
                  <option value="AUTO_ASSIGN">Assign {t('Lead')} (Round-Robin)</option>
                </select>
              </div>
            </div>

            {/* Condition settings (visible for status change trigger) */}
            {eventTrigger === 'LEAD_STATUS_CHANGED' && (
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Condition Target field</label>
                  <select value={conditionField} onChange={(e) => setConditionField(e.target.value)} className="form-input">
                    <option value="status">{t('Lead')} Status</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Condition equals value</label>
                  <select value={conditionValue} onChange={(e) => setConditionValue(e.target.value)} className="form-input">
                    <option value="QUALIFIED">Qualified</option>
                    <option value="PROPOSAL_SENT">Proposal Sent</option>
                    <option value="NEGOTIATION">Negotiation</option>
                  </select>
                </div>
              </div>
            )}

            {/* Action payload settings */}
            {actionType === 'CREATE_TASK' && (
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Task Title to Generate</label>
                <input type="text" required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} className="form-input" />
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Register Rule</button>
            </div>
          </form>
        </div>
      )}

      {/* AI Natural Language workflow compiler card */}
      <div className="glass-panel" style={{ 
        padding: '24px', 
        background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.05) 0%, rgba(59, 130, 246, 0.02) 100%)', 
        border: '1px solid rgba(124, 58, 237, 0.15)',
        borderRadius: '16px'
      }}>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
          <Sparkles size={18} style={{ color: '#8b5cf6' }} />
          <span>AI Natural Language Trigger Compiler</span>
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '16px' }}>
          Describe your business logic workflow in plain English. AI will compile this instruction, construct the database trigger rules, and register it directly.
        </p>

        <form onSubmit={handleAICompile} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input 
            type="text"
            required
            value={aiRuleText}
            onChange={(e) => setAiRuleText(e.target.value)}
            placeholder="e.g. When a new lead is created with a score above 80, assign to sales executive"
            className="form-input"
            style={{ flex: 1 }}
            disabled={aiCompiling}
          />
          <button 
            type="submit" 
            className="btn-primary"
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px', 
              background: 'linear-gradient(135deg, var(--accent-primary), #7c3aed)',
              border: 'none',
              opacity: aiCompiling || !aiRuleText.trim() ? 0.7 : 1
            }}
            disabled={aiCompiling || !aiRuleText.trim()}
          >
            {aiCompiling ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            <span>Compile Rule</span>
          </button>
        </form>
      </div>

      {/* Rules Dashboard List */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '16px' }}>Active Automation Rules</h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Syncing automation configurations...</p>
          ) : rules.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No automation rules registered.</p>
          ) : rules.map((rule) => (
            <div 
              key={rule.id} 
              style={{
                padding: '16px',
                background: rule.is_active ? 'rgba(59, 130, 246, 0.03)' : 'transparent',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: rule.is_active ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255,255,255,0.05)',
                  color: rule.is_active ? 'var(--accent-primary)' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Zap size={16} />
                </div>
                <div>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{rule.name}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    Trigger: {rule.event_trigger.replace('_', ' ')}
                    {rule.condition_value && ` (where ${rule.condition_field} = ${rule.condition_value})`}
                    &nbsp;→ Action: {rule.action_type.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* Active Toggle Switch */}
                <button
                  onClick={() => handleToggleActive(rule.id, rule.name, rule.is_active)}
                  className="btn-secondary"
                  style={{
                    padding: '4px 10px',
                    fontSize: '0.75rem',
                    background: rule.is_active ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                    color: rule.is_active ? 'var(--accent-success)' : 'var(--accent-danger)',
                    border: 'none'
                  }}
                >
                  {rule.is_active ? 'Active' : 'Disabled'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Automation;
