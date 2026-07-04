import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import { Sparkles, X, Send, Bot, User as UserIcon, Loader2, ArrowRight } from 'lucide-react';

export const AICopilot = () => {
  const { currentTab, setCurrentTab, addNotification, t, company, industryProfile } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const isSchools = industryProfile === 'schools' || company?.industry === 'Schools & Colleges' || company?.industry === 'Training Institutes';
  const isHospitals = company?.industry === 'Hospitals';
  const isRealEstate = company?.industry === 'Real Estate';
  const isTravel = company?.industry === 'Travel Agencies' || company?.industry === 'Travel Agency' || industryProfile === 'travel';

  const getWelcomeText = () => {
    if (isSchools) return `Hello! I am your Education CRM AI Copilot. I can search student records, schedule admission follow-ups, predict enrollment counts, or check tuition bills. Try one of the quick suggestions below or type a natural language command!`;
    if (isHospitals) return `Hello! I am your Healthcare CRM AI Copilot. I can retrieve medical records, predict patient appointments, schedule doctor calendars, or check hospital billing cycles. Try one of the quick suggestions below!`;
    if (isRealEstate) return `Hello! I am your Real Estate CRM AI Copilot. I can search properties, predict deal closures, analyze sales funnels, or suggest client site visits. Try one of the quick suggestions below!`;
    if (isTravel) return `Hello! I am your Travel CRM AI Copilot. I can filter travel inquiries, review flight/hotel bookings, suggest tour packages, or check visa documents. Try one of the quick suggestions below or type a natural language command!`;
    return `Hello! I am your ZenelaitCRM AI Copilot. I can search records, schedule tasks, analyze pipelines, summarize communications, or generate quotations. Try one of the quick suggestions below or type a natural language command!`;
  };

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: getWelcomeText(),
      timestamp: new Date()
    }
  ]);

  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        sender: 'ai',
        text: getWelcomeText(),
        timestamp: new Date()
      }
    ]);
  }, [company, industryProfile]);

  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const getSuggestions = () => {
    if (isTravel) {
      return [
        { label: "Show Active Travel Leads", prompt: "show travel leads awaiting action" },
        { label: "Check Flight Bookings", prompt: "check pending flight reservations" },
        { label: "Recommend Tour Packages", prompt: "suggest dubai explorer tour packages" },
        { label: "Track Visa Approvals", prompt: "show leads requiring visa assistance" },
        { label: "Summarize Interactions", prompt: "summarize customer feedback" },
        { label: "Generate Routing Rule", prompt: "when a new lead is created assign to travel agent" }
      ];
    }
    if (isSchools) {
      return [
        { label: "Show Student Applications", prompt: "show student applications under review" },
        { label: "Check Academic Courses", prompt: "list active courses and available seats" },
        { label: "Track Fee Collection", prompt: "show tuition fee payment status" },
        { label: "Generate Admission Letter", prompt: "generate admission offer letter draft" },
        { label: "Summarize Student Logs", prompt: "summarize parent communication logs" }
      ];
    }
    if (isHospitals) {
      return [
        { label: "Show Patient Appointments", prompt: "show scheduled appointments today" },
        { label: "Track Hospital Bills", prompt: "list hospital bills pending payment" },
        { label: "Predict Ward Occupancy", prompt: "show ward inpatient bed occupancy" },
        { label: "Predict Active Doctors", prompt: "list active doctors on duty today" },
        { label: "Summarize Patient Records", prompt: "summarize medical record audit trail" }
      ];
    }
    if (isRealEstate) {
      return [
        { label: "Show Property Listings", prompt: "show active property listings" },
        { label: "Check Site Visits", prompt: "list completed site visits" },
        { label: "Track Deal Closures", prompt: "show properties booked this month" },
        { label: "Calculate Site Collection", prompt: "show site collection payment rate" },
        { label: "Summarize Agent Performance", prompt: "summarize real estate agent scorecard" }
      ];
    }
    return [
      { label: `Show Hot ${t('Leads')}`, prompt: `show leads that need attention` },
      { label: "Create Follow-up Task", prompt: "create task to call lead tomorrow" },
      { label: "Analyze Pipeline Drop", prompt: "why did sales drop last month?" },
      { label: "Generate Quotation", prompt: "generate a new quotation draft for Apex" },
      { label: "Summarize Interactions", prompt: "summarize recent customer interactions" },
      { label: "Generate Routing Rule", prompt: "when a new lead is created assign to sales executive" }
    ];
  };

  const suggestions = getSuggestions();

  const handleSend = async (textToSend) => {
    const input = textToSend || prompt;
    if (!input.trim()) return;

    // Add user message
    const userMsgId = 'msg_' + Date.now();
    setMessages(prev => [...prev, { id: userMsgId, sender: 'user', text: input, timestamp: new Date() }]);
    if (!textToSend) setPrompt('');
    setLoading(true);

    try {
      // Call Copilot API
      const response = await apiService.askCopilot ? await apiService.askCopilot(input) : await apiService.askCopilotMock(input);

      const aiMsgId = 'msg_' + (Date.now() + 1);
      setMessages(prev => [...prev, {
        id: aiMsgId,
        sender: 'ai',
        text: response.reply,
        action: response.action,
        params: response.params,
        data: response.data,
        timestamp: new Date()
      }]);

      // Execute AI actions on the frontend
      if (response.action) {
        handleAIAction(response.action, response.params);
      }
    } catch (err) {
      console.error("AI Copilot request failed:", err);
      setMessages(prev => [...prev, {
        id: 'error_' + Date.now(),
        sender: 'ai',
        text: "I'm sorry, I encountered an issue processing that request. Please try again.",
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleAIAction = (action, params) => {
    switch (action) {
      case 'FILTER_LEADS':
        setCurrentTab('leads');
        addNotification(`AI: Filtered leads view`, 'info');
        break;
      case 'CREATE_TASK':
        setCurrentTab('tasks');
        addNotification(`AI: New follow-up task added!`, 'success');
        break;
      case 'CREATE_RULE':
        setCurrentTab('automation');
        addNotification(`AI: Dynamic automation rule compiler executed`, 'success');
        break;
      case 'GENERATE_QUOTE':
        setCurrentTab('quotations');
        addNotification(`AI: Drafted quotation template`, 'info');
        break;
      case 'ANALYTICS':
        setCurrentTab('dashboard');
        break;
      default:
        break;
    }
  };

  // Check if apiService has these methods, if not implement a basic fallback
  if (!apiService.askCopilot) {
    apiService.askCopilot = async (promptText) => {
      // Direct call to django backend
      try {
        const response = await fetch('http://localhost:8000/api/ai/copilot/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('crm_access_token')}`
          },
          body: JSON.stringify({ prompt: promptText })
        });
        if (response.ok) {
          return await response.json();
        }
        throw new Error("API call failed");
      } catch (err) {
        console.warn("Falling back to local frontend mock copilot answers");
        return apiService.askCopilotMock(promptText);
      }
    };

    apiService.askCopilotMock = async (promptText) => {
      const q = promptText.toLowerCase();
      await new Promise(r => setTimeout(r, 800)); // simulate thinking

      if (q.includes("lead") || q.includes("contacted")) {
        return {
          action: "FILTER_LEADS",
          reply: `I've opened the Leads workspace for you. Currently, there are 3 new leads awaiting contact: Apex Global, ByteCode Tech, and Crestview Partners.`
        };
      } else if (q.includes("task") || q.includes("call")) {
        return {
          action: "CREATE_TASK",
          reply: `I have successfully compiled your instructions and created a High Priority task: 'Call Hot Leads - AI Scheduled' for tomorrow.`
        };
      } else if (q.includes("salesperson") || q.includes("deals") || q.includes("performance")) {
        return {
          action: "ANALYZE_TEAM",
          reply: `Based on current performance charts, Charlie Sales closed the most deals this month (18 Won leads, 45 completed tasks).`
        };
      } else if (q.includes("quotation") || q.includes("generate")) {
        return {
          action: "GENERATE_QUOTE",
          reply: `I have drafted an AI service quotation for Apex Global: QT-2026-003, with recommended software setup packages and tax rates calculated.`
        };
      } else if (q.includes("summarize") || q.includes("interaction")) {
        return {
          action: "SUMMARIZE",
          reply: `Customer interactions summary: Sent email to Apex Global (Delivered), Sent WhatsApp message to Hooli support (Delivered), received reply from Bill at Initech.`
        };
      } else if (q.includes("why") || q.includes("drop")) {
        return {
          action: "ANALYTICS",
          reply: `Revenue analytics shows last month's sales dropped by 5% due to transition delays in Hooli's billing cycle, which has since been resolved.`
        };
      } else if (q.includes("rule") || q.includes("when") || q.includes("if")) {
        return {
          action: "CREATE_RULE",
          reply: `I've generated a new workflow rule: 'When a new lead is created with a score above 80, automatically assign to Sales Rep and schedule a follow-up task.'`
        };
      }
      return {
        action: "CHAT",
        reply: `I received your message: "${promptText}". I am ready to schedule tasks, filter leads, analyze deal pipelines, or draft communications.`
      };
    };
  }

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 9999,
            width: '56px',
            height: '56px',
            borderRadius: '28px',
            background: 'linear-gradient(135deg, var(--accent-primary), #7c3aed)',
            color: '#ffffff',
            border: 'none',
            boxShadow: '0 8px 32px rgba(124, 58, 237, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1) translateY(-4px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1) translateY(0)'}
          className="ai-pulse-button"
        >
          <Sparkles size={24} style={{ animation: 'spin 4s linear infinite' }} />
        </button>
      )}

      {/* Slide-out Sidebar Drawer */}
      <div
        style={{
          position: 'fixed',
          top: '16px',
          right: isOpen ? '16px' : '-450px',
          bottom: '16px',
          width: '400px',
          zIndex: 9998,
          transition: 'right 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          display: 'flex',
          flexDirection: 'column',
        }}
        className="glass-panel"
      >
        {/* Drawer Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'rgba(124, 58, 237, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#8b5cf6'
            }}>
              <Bot size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 600, color: 'var(--text-primary)' }}>AI Copilot</h3>
              <span style={{ fontSize: '0.7rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
                System Agent Active
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '6px',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Chat Messages Log */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                display: 'flex',
                gap: '8px',
                flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row',
              }}
            >
              {/* Avatar */}
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: msg.sender === 'user' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(124, 58, 237, 0.1)',
                  color: msg.sender === 'user' ? 'var(--accent-primary)' : '#8b5cf6',
                  fontSize: '0.8rem',
                  flexShrink: 0
                }}
              >
                {msg.sender === 'user' ? <UserIcon size={14} /> : <Bot size={14} />}
              </div>

              {/* Bubble */}
              <div>
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: msg.sender === 'user' ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                    background: msg.sender === 'user' ? 'rgba(59, 130, 246, 0.08)' : 'rgba(124, 58, 237, 0.04)',
                    border: msg.sender === 'user' ? '1px solid rgba(59, 130, 246, 0.15)' : '1px solid rgba(124, 58, 237, 0.1)',
                    color: 'var(--text-primary)',
                    fontSize: '0.88rem',
                    lineHeight: '1.45',
                    boxShadow: 'var(--shadow-xs)'
                  }}
                >
                  {msg.text}

                  {/* Render extra details if any */}
                  {msg.data && msg.data.length > 0 && (
                    <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {msg.data.map((item, idx) => (
                        <div key={idx} className="glass-panel" style={{ padding: '8px', fontSize: '0.78rem', background: 'rgba(255,255,255,0.03)' }}>
                          <div style={{ fontWeight: 600 }}>{item.name || item.company_name}</div>
                          <div style={{ color: 'var(--text-secondary)' }}>{item.email} • Score: {item.score}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Time */}
                <span
                  style={{
                    fontSize: '0.68rem',
                    color: 'var(--text-muted)',
                    marginTop: '4px',
                    display: 'block',
                    textAlign: msg.sender === 'user' ? 'right' : 'left',
                    padding: '0 4px'
                  }}
                >
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', gap: '8px', alignSelf: 'flex-start' }}>
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(124, 58, 237, 0.1)',
                  color: '#8b5cf6'
                }}
              >
                <Bot size={14} />
              </div>
              <div style={{
                padding: '10px 14px',
                borderRadius: '16px 16px 16px 2px',
                background: 'rgba(124, 58, 237, 0.04)',
                border: '1px solid rgba(124, 58, 237, 0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <Loader2 size={14} className="animate-spin" />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Thinking...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Suggestion Chips */}
        {suggestions.length > 0 && (
          <div
            style={{
              padding: '0 20px 10px 20px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px',
            }}
          >
            {suggestions.map((sug, i) => (
              <button
                key={i}
                onClick={() => handleSend(sug.prompt)}
                style={{
                  fontSize: '0.75rem',
                  padding: '6px 10px',
                  borderRadius: '20px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'var(--transition-smooth)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(124, 58, 237, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(124, 58, 237, 0.2)';
                  e.currentTarget.style.color = '#8b5cf6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                  e.currentTarget.style.borderColor = 'var(--border-color)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }}
              >
                <span>{sug.label}</span>
                <ArrowRight size={10} />
              </button>
            ))}
          </div>
        )}

        {/* Text Input Panel */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          style={{
            padding: '16px 20px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            gap: '10px',
            alignItems: 'center',
          }}
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask AI Copilot..."
            disabled={loading}
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              outline: 'none',
              fontSize: '0.88rem',
            }}
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, var(--accent-primary), #7c3aed)',
              color: '#ffffff',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: prompt.trim() ? 'pointer' : 'not-allowed',
              opacity: prompt.trim() ? 1 : 0.6,
              boxShadow: '0 4px 12px rgba(124, 58, 237, 0.2)'
            }}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </>
  );
};
