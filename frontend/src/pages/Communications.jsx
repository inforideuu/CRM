import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { Mail, MessageSquare, Smartphone, Send, Plus, RefreshCw, Sparkles, Smile, Meh, Frown, Bell } from 'lucide-react';

const Communications = () => {
  const { addNotification, industryProfile, company, t } = useApp();
  const isSchools = industryProfile === 'schools' || company?.industry === 'Schools & Colleges';
  const isTravel = company?.industry === 'Travel Agencies' || company?.industry === 'Travel Agency' || industryProfile === 'travel';

  const activePlan = (company?.subscription_plan || 'BASIC').toUpperCase();
  const hasAIFeatures = activePlan.includes('ENTERPRISE') || activePlan.includes('PREMIUM') || activePlan.includes('PROFESSIONAL') || activePlan === 'P3' || activePlan === 'P4';

  const [comms, setComms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState('EMAIL'); // EMAIL, WHATSAPP, SMS
  const [rewriting, setRewriting] = useState(false);

  // Composer State
  const [recipient, setRecipient] = useState(isTravel ? 'client@travel.com' : (isSchools ? 'parent@school.com' : 'contact@apex.com'));
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');

  // Templates
  const travelTemplates = {
    EMAIL: [
      { id: 'tt1', name: 'Tour Quotation', subject: 'Your Custom Tour Quotation & Package Details', content: 'Dear Client,\n\nWe have prepared your personalized tour itinerary and quotation. Please review the attachments and let us know if you wish to confirm your booking.\n\nBest regards,\nTravel Agent' },
      { id: 'tt2', name: 'Booking Confirmation', subject: 'Booking Confirmed - Prepare for your Trip!', content: 'Dear Client,\n\nWe are pleased to confirm your tour booking. Our support team will begin flight and hotel reservations shortly.\n\nBest regards,\nBooking Support' },
      { id: 'tt3', name: 'Payment Reminder', subject: 'Reminder: Pending Payment Due Date', content: 'Dear Client,\n\nThis is a friendly reminder that your upcoming installment for the tour package is due. Please make the payment at your earliest convenience to keep your reservations.\n\nBest regards,\nBooking Support' },
      { id: 'tt4', name: 'Visa Document Request', subject: 'Action Required: Submit Visa Documents', content: 'Dear Client,\n\nTo initiate your visa processing, please upload your passport photocopy, photographs, and supporting financial files in the travel documents panel.\n\nBest regards,\nBooking Support' },
      { id: 'tt5', name: 'Flight Ticket', subject: 'Your Flight E-Tickets & Booking Details', content: 'Dear Client,\n\nPlease find your flight e-tickets attached. Kindly double-check names, dates, and departure times.\n\nBest regards,\nBooking Support' },
      { id: 'tt6', name: 'Hotel Voucher', subject: 'Hotel Confirmation Vouchers & Stay Details', content: 'Dear Client,\n\nYour hotel reservations are confirmed. Please present the attached hotel stay vouchers during check-in.\n\nBest regards,\nBooking Support' },
      { id: 'tt7', name: 'Final Itinerary', subject: 'Your Complete Final Tour Itinerary', content: 'Dear Client,\n\nYour final travel schedule containing flights, hotel stays, airport transfers, and day-by-day sightseeing programs is ready. Have a safe flight!\n\nBest regards,\nBooking Support' },
      { id: 'tt8', name: 'Travel Reminder', subject: 'Upcoming Departure Travel Notice', content: 'Dear Client,\n\nYour departure date is in 48 hours. Please remember to carry original passports, visas, flight tickets, and hotel vouchers.\n\nBest wishes,\nBooking Support' },
      { id: 'tt9', name: 'Welcome Back', subject: 'Welcome Back! We Hope You Had an Amazing Trip', content: 'Dear Client,\n\nWelcome back home! We hope you had a memorable holiday. We would love to hear your feedback.\n\nBest regards,\nTravel Agent' },
      { id: 'tt10', name: 'Feedback Request', subject: 'Share Your Experience - Holiday Feedback Survey', content: 'Dear Client,\n\nWe value your opinion. Please take a minute to complete our brief holiday survey so we can improve our services.\n\nBest regards,\nTravel Agent' }
    ],
    WHATSAPP: [
      { id: 'tt11', name: 'Booking Confirmation Notice', content: 'Hi! Your tour booking is successfully registered. Your Booking Support representative will get in touch shortly.' },
      { id: 'tt12', name: 'Payment Reminder Alert', content: 'Hi! A quick notice that your installment payment is due. Please make the payment to prevent booking cancellations.' }
    ],
    SMS: [
      { id: 'tt13', name: 'Visa Approval Notification', content: 'Dear Client, your visa application for the upcoming trip has been APPROVED. Safe travels!' },
      { id: 'tt14', name: 'Flight Status Alert', content: 'Dear Client, your flight ticket has been issued. Please check your email for the travel itinerary details.' }
    ]
  };

  const schoolTemplates = {
    EMAIL: [
      { id: 'st1', name: 'Admission Offer Letter', subject: 'Admission Confirmed - Welcome to Zenelait Academy', content: 'Dear Parent / Student,\n\nWe are pleased to inform you that the student application has been successfully verified. We cordially welcome you to Zenelait Academy for the upcoming academic session.\n\nPlease pay the registration fee installment to complete enrollment.\n\nBest regards,\nAdmissions Office' },
      { id: 'st2', name: 'Tuition Fee Due Reminder', subject: 'Urgent: Pending Tuition Fees Installment', content: 'Dear Parent,\n\nThis is to notify you that the tuition fee installment for the current term is overdue. Please log in to the Fee Tracking portal to pay the outstanding balance at your earliest convenience.\n\nThank you,\nFinance Department' }
    ],
    WHATSAPP: [
      { id: 'st3', name: 'Student Absentee Alert', content: 'Dear Parent, your child was marked ABSENT in the Attendance Register today. Please contact the class coordinator for leave approvals.' }
    ],
    SMS: [
      { id: 'st4', name: 'Mid-Term Exam Announcement', content: 'Zenelait Academy Notice: Mid-Term exams commence from July 10th. The complete timetable has been uploaded to the student portal.' }
    ]
  };

  const genericTemplates = {
    EMAIL: [
      { id: 't1', name: 'Welcome Pitch', subject: 'Welcome to Acme Enterprise Solutions', content: 'Hi, thank you for reaching out to us. We would love to schedule a demo of our cloud suite. Let us know when you are free!' },
      { id: 't2', name: 'Follow-up Call', subject: 'Follow-up on discovery call', content: 'Hi, following up on our call yesterday. Attached is the pricing document. Let me know if you have any questions.' }
    ],
    WHATSAPP: [
      { id: 't3', name: 'Meeting Reminder', content: 'Hi! Just a reminder that we have a meeting scheduled for tomorrow at 10 AM EST. Looking forward to talking.' }
    ],
    SMS: [
      { id: 't4', name: 'Verification Code', content: 'Your Acme CRM verification code is: 554902. This code is valid for 10 minutes.' }
    ]
  };

  const templates = isTravel ? travelTemplates : (isSchools ? schoolTemplates : genericTemplates);

  const fetchComms = async () => {
    setLoading(true);
    try {
      const res = await apiService.getCommunications();
      setComms(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComms();
  }, []);

  const handleSelectTemplate = (e) => {
    const tId = e.target.value;
    setSelectedTemplate(tId);
    const selected = templates[activeSubTab].find(t => t.id === tId);
    if (selected) {
      setSubject(selected.subject || '');
      setContent(selected.content);
    }
  };

  const handleAIRewrite = async () => {
    if (!content.trim()) {
      addNotification("Please type a short message draft first.", "warning");
      return;
    }
    setRewriting(true);
    try {
      await new Promise(r => setTimeout(r, 1000));
      const polished = isTravel
        ? `Dear Client,\n\nI hope you are doing well.\n\nRegarding your travel plans: ${content}\n\nPlease let us know if these details suit your preferences or if we should adjust the itinerary.\n\nWarm regards,\nTravel Operations`
        : (isSchools
            ? `Dear Parent / Guardian,\n\nWe hope this message finds you well.\n\nRegarding: ${content}\n\nThank you for your cooperation and dedication to student success.\n\nWarm regards,\nZenelait Academy Administration`
            : `Dear Client,\n\nI hope you are having a productive day.\n\nRegarding: ${content}\n\nPlease let us know if this works or if we should schedule a quick alignment call.\n\nBest regards,\nAcme Success Agent`);
      
      setContent(polished);
      addNotification("AI: Successfully expanded and polished draft!", "success");
    } catch (err) {
      console.error("AI rewrite failed", err);
    } finally {
      setRewriting(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!recipient || !content) return;

    try {
      const payload = {
        type: activeSubTab,
        recipient,
        subject,
        content
      };

      if (activeSubTab === 'EMAIL') {
        window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(content)}`, '_blank');
      } else if (activeSubTab === 'WHATSAPP') {
        const cleanPhone = recipient.replace(/[^0-9+]/g, '');
        window.open(`https://api.whatsapp.com/send?phone=${encodeURIComponent(cleanPhone)}&text=${encodeURIComponent(content)}`, '_blank');
      }

      const res = await apiService.simulateMessage(payload);
      addNotification(`Message sent via ${activeSubTab}`, 'success');
      
      // Reset composer
      setSubject('');
      setContent('');
      setSelectedTemplate('');

      // Refresh to see sent and simulated auto-replies
      fetchComms();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredLogs = comms.filter(log => log.type === activeSubTab);

  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case 'POSITIVE':
        return <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--accent-success)', fontSize: '0.68rem', fontWeight: 'bold' }}><Smile size={12} /> Positive</span>;
      case 'NEGATIVE':
        return <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--accent-danger)', fontSize: '0.68rem', fontWeight: 'bold' }}><Frown size={12} /> Negative</span>;
      default:
        return <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--text-muted)', fontSize: '0.68rem' }}><Meh size={12} /> Neutral</span>;
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px', alignItems: 'start' }}>
      
      {/* Left Column: Composer & Tab selectors */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Tab Headers */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={() => { setActiveSubTab('EMAIL'); setRecipient(isSchools ? 'parent@school.com' : 'contact@apex.com'); }}
            style={{
              flex: 1, padding: '12px', background: activeSubTab === 'EMAIL' ? 'rgba(59, 130, 246, 0.12)' : 'var(--bg-card)',
              color: activeSubTab === 'EMAIL' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              border: activeSubTab === 'EMAIL' ? '1px solid rgba(59, 130, 246, 0.2)' : '1px solid var(--border-color)',
              borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600
            }}
          >
            <Mail size={16} />
            <span>Email</span>
          </button>
          <button 
            onClick={() => { setActiveSubTab('WHATSAPP'); setRecipient(isSchools ? '+91-98765-43210' : '+1-555-0122'); }}
            style={{
              flex: 1, padding: '12px', background: activeSubTab === 'WHATSAPP' ? 'rgba(59, 130, 246, 0.12)' : 'var(--bg-card)',
              color: activeSubTab === 'WHATSAPP' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              border: activeSubTab === 'WHATSAPP' ? '1px solid rgba(59, 130, 246, 0.2)' : '1px solid var(--border-color)',
              borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600
            }}
          >
            <MessageSquare size={16} />
            <span>WhatsApp</span>
          </button>
        </div>

        {/* Composer Form */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.05rem', marginBottom: '16px' }}>
            {isSchools ? "Broadcast Student & Parent Communications" : "Compose Outbound Channel"}
          </h3>
          
          <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  {isSchools ? "Recipient (Parent Email/Mobile)" : "To (Recipient)"}
                </label>
                <input type="text" required value={recipient} onChange={(e) => setRecipient(e.target.value)} className="form-input" />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Academic Template</label>
                <select value={selectedTemplate} onChange={handleSelectTemplate} className="form-input">
                  <option value="">Choose template</option>
                  {templates[activeSubTab].map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {activeSubTab === 'EMAIL' && (
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Subject Line</label>
                <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className="form-input" />
              </div>
            )}

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Message Draft</label>
                {hasAIFeatures && (
                  <button
                    type="button"
                    onClick={handleAIRewrite}
                    disabled={rewriting}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.75rem',
                      color: '#8b5cf6',
                      background: 'rgba(124, 58, 237, 0.08)',
                      border: '1px solid rgba(124, 58, 237, 0.2)',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: 600
                    }}
                  >
                    <Sparkles size={12} />
                    <span>{rewriting ? "Structuring..." : "AI Formalize"}</span>
                  </button>
                )}
              </div>
              <textarea 
                required 
                value={content} 
                onChange={(e) => setContent(e.target.value)} 
                className="form-input" 
                rows={6}
                placeholder="Compose announcement details..."
              />
            </div>

            <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', alignSelf: 'flex-end' }}>
              <Send size={16} />
              <span>Broadcast Notice</span>
            </button>
          </form>
        </div>

      </div>

      {/* Right Column: Unified Communication Logs */}
      <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '0.95rem' }}>Notice History</h3>
          <button onClick={fetchComms} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <RefreshCw size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '420px', overflowY: 'auto' }}>
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Syncing notices...</p>
          ) : filteredLogs.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No outbound notifications.</p>
          ) : filteredLogs.map((log) => {
            const isSystemOut = log.sender.includes('acme') || log.sender.includes('system') || log.sender.includes('admin') || log.sender.includes('school');
            return (
              <div 
                key={log.id} 
                style={{
                  padding: '10px',
                  borderRadius: '10px',
                  background: isSystemOut ? 'rgba(59, 130, 246, 0.05)' : 'rgba(255,255,255,0.02)',
                  border: isSystemOut ? '1px solid rgba(59,130,246,0.15)' : '1px solid var(--border-color)',
                  alignSelf: isSystemOut ? 'flex-end' : 'flex-start',
                  width: '90%'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 'bold' }}>{log.sender}</span>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    {getSentimentIcon(log.sentiment)}
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{log.status}</span>
                  </div>
                </div>
                {log.subject && <p style={{ fontSize: '0.8rem', fontWeight: 'bold', margin: '2px 0' }}>{log.subject}</p>}
                <p style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>{log.content}</p>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px', textAlign: 'right' }}>
                  {new Date(log.created_at).toLocaleTimeString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default Communications;
