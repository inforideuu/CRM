import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { 
  User, Briefcase, Phone, Mail, ShoppingBag, 
  CreditCard, FileText, Calendar, MessageSquare, Clipboard, Sparkles, AlertOctagon,
  Plus
} from 'lucide-react';
import { createPortal } from 'react-dom';

const Customers = ({ isParentView = false }) => {
  const { addNotification, t, industryProfile, company, activeRole, user } = useApp();
  const [customers, setCustomers] = useState([]);
  const [selectedCust, setSelectedCust] = useState(null);
  const [loading, setLoading] = useState(true);
  const [communications, setCommunications] = useState([]);
  const [hospitalBills, setHospitalBills] = useState([]);
  const [invoices, setInvoices] = useState([]);
  
  // Note edit state
  const [notesText, setNotesText] = useState('');

  const isSchools = industryProfile === 'schools' || company?.industry === 'Schools & Colleges' || company?.industry === 'Training Institutes';
  const isTraining = company?.industry === 'Training Institutes';
  const isHospitals = company?.industry === 'Hospitals';
  const isTravel = company?.industry === 'Travel Agencies' || company?.industry === 'Travel Agency' || industryProfile === 'travel';
  const activePlan = (company?.subscription_plan || 'BASIC').toUpperCase();
  const hasAIFeatures = activePlan.includes('ENTERPRISE') || activePlan.includes('PREMIUM') || activePlan.includes('PROFESSIONAL') || activePlan === 'P3' || activePlan === 'P4';
  const isReadOnly = isSchools && (activeRole === 'SUPPORT_EXECUTIVE');
  const [availableCourses, setAvailableCourses] = useState([]);
  const [tourPackages, setTourPackages] = useState([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const initialCustData = {
    name: '',
    email: '',
    phone: '',
    address: '',
    industry: '',
    parent_name: '',
    parent_mobile: '',
    parent_email: '',
    course_interested: '',
    academic_year: '2026–2027',
    previous_qualification: '',
    application_status: 'New Application',
    document_status: 'Not Submitted',
    fee_status: 'Not Paid',
    dob: '',
    gender: '',
    remarks: '',
    application_id: '',
    application_date: '',
    blood_group: '',
    emergency_contact_name: '',
    emergency_contact: '',
    known_allergies: '',
    medical_conditions: '',
    insurance_provider: '',
    insurance_policy_no: '',
    city: '',
    state: '',
    patient_id: '',
    website: '',
    license_count: '10',
    subscription_tier: 'Standard',
    active_status: 'ACTIVE',
    primary_contact: '',
    assigned_rep: '',
    assigned_rep_name: '',
    nationality: '',
    passport_number: '',
    passport_expiry: '',
    country: '',
    pin_code: '',
    preferred_destination: '',
    preferred_travel_type: 'Domestic',
    preferred_package_id: '',
    
    // School/College Redesigned Application Fields
    admission_type: 'New Admission',
    previous_school: '',
    previous_result: '',
    relationship: 'Father',
    parent_occupation: '',
    submitted_documents: {
      birth_certificate: false,
      previous_marksheet: false,
      transfer_certificate: false,
      community_certificate: false,
      passport_photo: false,
      national_id: false,
      other_documents: false
    }
  };
  const [newCustData, setNewCustData] = useState(initialCustData);
  const [representatives, setRepresentatives] = useState([]);

  const handleAddCustSubmit = async (e) => {
    e.preventDefault();
    if (isTravel) {
      const emailExists = customers.some(c => c.email && c.email.toLowerCase() === newCustData.email.toLowerCase());
      if (emailExists) {
        addNotification("A customer profile with this email address already exists.", "warning");
        return;
      }
      const payload = {
        name: newCustData.name,
        email: newCustData.email,
        phone: newCustData.phone,
        company_details: {
          dob: newCustData.dob || '',
          gender: newCustData.gender || '',
          nationality: newCustData.nationality || '',
          passport_number: newCustData.passport_number || '',
          passport_expiry: newCustData.passport_expiry || '',
          address: newCustData.address || '',
          city: newCustData.city || '',
          state: newCustData.state || '',
          country: newCustData.country || '',
          pin_code: newCustData.pin_code || '',
          preferred_destination: newCustData.preferred_destination || '',
          preferred_travel_type: newCustData.preferred_travel_type || 'Domestic',
          preferred_package_id: newCustData.preferred_package_id || '',
          active_status: newCustData.active_status || 'ACTIVE',
          remarks: newCustData.remarks || '',
          industry: 'Travel'
        },
        health_score: 95,
        churn_probability: 5,
        relationship_strength: 'STRONG',
        purchase_history: [],
        upsell_opportunity: ''
      };
      try {
        const res = await apiService.createCustomer(payload);
        setCustomers(prev => [...prev, res]);
        setSelectedCust(res);
        setNotesText('');
        setShowAddModal(false);
        addNotification(`Successfully registered Customer ${res.name}`, 'success');
        setNewCustData(initialCustData);
      } catch (err) {
        console.error(err);
        addNotification("Failed to create Customer.", 'danger');
      }
      return;
    }

    try {
      const payload = {
        name: newCustData.name,
        email: newCustData.email,
        phone: newCustData.phone,
        company_details: isHospitals ? {
          dob: newCustData.dob || '',
          gender: newCustData.gender || '',
          address: newCustData.address || '',
          city: newCustData.city || '',
          state: newCustData.state || '',
          remarks: newCustData.remarks || '',
          blood_group: newCustData.blood_group || '',
          emergency_contact_name: newCustData.emergency_contact_name || '',
          emergency_contact: newCustData.emergency_contact || '',
          known_allergies: newCustData.known_allergies || '',
          medical_conditions: newCustData.medical_conditions || '',
          insurance_provider: newCustData.insurance_provider || '',
          insurance_policy_no: newCustData.insurance_policy_no || '',
          patient_id: newCustData.patient_id || 'PAT-' + Math.floor(100000 + Math.random() * 900000),
          industry: 'Healthcare'
        } : (isSchools ? {
          application_id: newCustData.application_id || 'APP-' + Math.floor(100000 + Math.random() * 900000),
          application_date: newCustData.application_date || new Date().toISOString().split('T')[0],
          parent_name: newCustData.parent_name || '',
          parent_mobile: newCustData.parent_mobile || '',
          parent_email: newCustData.parent_email || '',
          course_interested: newCustData.course_interested || '',
          academic_year: newCustData.academic_year || '2026–2027',
          previous_qualification: newCustData.previous_qualification || '',
          application_status: 'New Application', // Always set to New Application on submission
          document_status: (() => {
            const docs = newCustData.submitted_documents || {};
            const count = Object.values(docs).filter(Boolean).length;
            if (count === 0) return 'Not Submitted';
            if (count === 7) return 'Submitted';
            return 'Partially Submitted';
          })(),
          fee_status: 'Not Paid', // Belongs to later stage, default to Not Paid
          dob: newCustData.dob || '',
          gender: newCustData.gender || '',
          address: newCustData.address || '',
          city: newCustData.city || '',
          state: newCustData.state || '',
          pin_code: newCustData.pin_code || '',
          remarks: newCustData.remarks || '',
          
          admission_type: newCustData.admission_type || 'New Admission',
          previous_school: newCustData.previous_school || '',
          previous_result: newCustData.previous_result || '',
          relationship: newCustData.relationship || 'Father',
          parent_occupation: newCustData.parent_occupation || '',
          submitted_documents: newCustData.submitted_documents || {},
          industry: newCustData.course_interested || 'General Academic'
        } : {
          address: newCustData.address || 'San Francisco, CA',
          industry: newCustData.industry || 'Technology',
          website: newCustData.website || '',
          license_count: newCustData.license_count || '10',
          subscription_tier: newCustData.subscription_tier || 'Standard',
          active_status: newCustData.active_status || 'ACTIVE',
          primary_contact: newCustData.primary_contact || '',
          assigned_rep: newCustData.assigned_rep || '',
          assigned_rep_name: newCustData.assigned_rep_name || ''
        }),
        health_score: 95,
        churn_probability: 5,
        relationship_strength: 'STRONG',
        purchase_history: (isSchools || isHospitals) ? [] : [
          { 
            item: 'Premium Service Setup', 
            date: new Date().toISOString().split('T')[0], 
            amount: 5000 
          }
        ],
        upsell_opportunity: isSchools ? 'Recommendation: Advanced Placement Prep Course' : 'Cross-sell: cloud support tier upgrade'
      };
      const res = await apiService.createCustomer(payload);
      setCustomers(prev => [...prev, res]);
      setSelectedCust(res);
      setNotesText('');
      setShowAddModal(false);
      
      if (isSchools) {
        addNotification(`Successfully registered Student Admission ${res.name}`, 'success');
        // Notify Registrar Staff as per business rule
        addNotification("A new admission application is awaiting document verification. Registrar Staff has been notified.", "info");
        
        // Auto-progress matching lead in the workflow
        try {
          const leadsRes = await apiService.getLeads();
          const matchingLead = leadsRes.find(l => 
            (l.email && l.email.toLowerCase() === res.email.toLowerCase()) || 
            (l.phone && l.phone === res.phone)
          );
          if (matchingLead && matchingLead.status === 'APPLICATION_SUBMITTED') {
            await apiService.updateLead(matchingLead.id, {
              status: 'DOCUMENTS_SUBMITTED',
              requirements: {
                ...matchingLead.requirements,
                submitted_documents: newCustData.submitted_documents
              }
            });
            addNotification(`Linked Lead ${matchingLead.name} progressed to 'Docs Collected'.`, 'success');
          }
        } catch (err) {
          console.error("Failed to auto-progress matching lead in school CRM:", err);
        }
      } else {
        addNotification(`Successfully registered ${t('Customer')} ${res.name}`, 'success');
      }
      
      setNewCustData(initialCustData);
    } catch (err) {
      console.error(err);
      addNotification(`Failed to create ${isSchools ? 'Student' : t('Customer')}.`, 'danger');
    }
  };

  const fetchCustomersList = async () => {
    setLoading(true);
    try {
      const res = await apiService.getCustomers();
      setCustomers(res);
      if (res.length > 0) {
        setSelectedCust(res[0]);
        setNotesText(res[0].notes || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadHospitalBills = async () => {
    try {
      const bills = await apiService.getHospitalBills();
      setHospitalBills(bills || []);
    } catch (err) {
      console.error("Failed to load hospital bills", err);
    }
  };

  const loadInvoices = async () => {
    try {
      const invs = await apiService.getInvoices();
      setInvoices(invs || []);
    } catch (err) {
      console.error("Failed to load invoices", err);
    }
  };

  useEffect(() => {
    fetchCustomersList();
    loadInvoices();
    if (isHospitals) {
      loadHospitalBills();
    }
    
    const loadCourses = async () => {
      try {
        const coursesList = await apiService.getCourses();
        // Display only active courses/classes that have available seats.
        const activeAndSeats = (coursesList || []).filter(c => {
          const hasSeats = c.availableSeats === undefined || c.availableSeats > 0;
          const isOpen = c.admissionStatus === 'Open' || !c.admissionStatus;
          return hasSeats && isOpen;
        });
        setAvailableCourses(activeAndSeats);
      } catch (err) {
        console.error("Failed to load active courses:", err);
        // Fallback
        setAvailableCourses([
          { id: 'crs1', name: 'BCA (Computer Applications)', courseCode: 'BCA-101', availableSeats: 30 },
          { id: 'crs2', name: 'MBA (Finance & Marketing)', courseCode: 'MBA-202', availableSeats: 15 },
          { id: 'crs3', name: 'B.Sc. Biotechnology', courseCode: 'BIO-303', availableSeats: 25 }
        ]);
      }
    };

    if (isSchools) {
      loadCourses();
    }

    const loadRepresentatives = async () => {
      try {
        const empRes = await apiService.getEmployees();
        setRepresentatives(empRes);
      } catch (err) {
        console.error("Error loading employees", err);
      }
    };
    loadRepresentatives();

    const loadTourPackages = async () => {
      try {
        const quoteRes = await apiService.getQuotations();
        setTourPackages(quoteRes);
      } catch (err) {
        console.error("Error loading tour packages", err);
      }
    };
    loadTourPackages();
  }, []);

  useEffect(() => {
    if (!selectedCust) return;
    const fetchTimeline = async () => {
      try {
        const comms = await apiService.getCommunications();
        const filtered = (comms || []).filter(c => 
          (c.recipient && c.recipient.toLowerCase() === selectedCust.email?.toLowerCase()) ||
          (selectedCust.company_details?.parent_email && c.recipient && c.recipient.toLowerCase() === selectedCust.company_details.parent_email.toLowerCase()) ||
          (c.phone && c.phone === selectedCust.phone)
        );
        setCommunications(filtered);
      } catch (err) {
        console.error("Failed to load timeline communications:", err);
      }
    };
    fetchTimeline();
  }, [selectedCust]);

  const handleSelectCustomer = (cust) => {
    setSelectedCust(cust);
    setNotesText(cust.notes || '');
  };

  const handleSaveNotes = async () => {
    try {
      const updated = await apiService.updateCustomer(selectedCust.id, { ...selectedCust, notes: notesText });
      setSelectedCust({ ...selectedCust, notes: notesText });
      setCustomers(customers.map(c => c.id === selectedCust.id ? { ...c, notes: notesText } : c));
      addNotification(`Notes saved for ${selectedCust.name}`, 'success');
    } catch (err) {
      console.error(err);
    }
  };

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [filterBloodGroup, setFilterBloodGroup] = useState('');

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading {isParentView ? 'parent contacts' : t('Customers').toLowerCase()} portfolio...</div>;
  }

  const isRealEstate = company?.industry === 'Real Estate';

  const filteredCustomers = customers.filter(cust => {
    if (isRealEstate && activeRole === 'SALES_EXECUTIVE') {
      const isAssigned = cust.company_details?.assigned_rep === user?.id || cust.assigned_to === user?.id || cust.assigned_rep === user?.email;
      if (!isAssigned) return false;
    }

    const searchLower = searchTerm.toLowerCase();
    const patientId = cust.company_details?.patient_id || '';
    const matchesSearch = 
      cust.name.toLowerCase().includes(searchLower) ||
      cust.email.toLowerCase().includes(searchLower) ||
      cust.phone?.toLowerCase().includes(searchLower) ||
      patientId.toLowerCase().includes(searchLower);

    if (!matchesSearch) return false;

    if (isHospitals && filterGender) {
      const gender = cust.company_details?.gender || '';
      if (gender.toLowerCase() !== filterGender.toLowerCase()) return false;
    }

    if (isHospitals && filterBloodGroup) {
      const bloodGroup = cust.company_details?.blood_group || '';
      if (bloodGroup.toLowerCase() !== filterBloodGroup.toLowerCase()) return false;
    }

    return true;
  });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '20px', alignItems: 'start' }}>
      
      {/* Left List Pane */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h3 style={{ fontSize: '1rem', paddingBottom: '10px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{isParentView ? 'Parent Contacts' : `${t('Customer')} Directory`}</span>
          {!isReadOnly && (!isTravel || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN' || activeRole === 'SALES_EXECUTIVE') && (
            <button 
              onClick={() => {
                setNewCustData({
                  ...initialCustData,
                  application_id: 'APP-' + Math.floor(100000 + Math.random() * 900000),
                  application_date: new Date().toISOString().split('T')[0]
                });
                setShowAddModal(true);
              }} 
              className="btn-primary" 
              style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Plus size={12} />
              <span>Add</span>
            </button>
          )}
        </h3>

        {/* Search & Filters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '10px' }}>
          <input 
            type="text" 
            placeholder={isHospitals ? "Search name, ID, phone..." : "Search..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--text-primary)',
              fontSize: '0.85rem'
            }}
          />
          {isHospitals && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <select
                value={filterGender}
                onChange={(e) => setFilterGender(e.target.value)}
                style={{
                  padding: '6px 10px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-color)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'var(--text-primary)',
                  fontSize: '0.8rem'
                }}
              >
                <option value="" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>All Genders</option>
                <option value="Male" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>Male</option>
                <option value="Female" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>Female</option>
                <option value="Other" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>Other</option>
              </select>
              <select
                value={filterBloodGroup}
                onChange={(e) => setFilterBloodGroup(e.target.value)}
                style={{
                  padding: '6px 10px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-color)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'var(--text-primary)',
                  fontSize: '0.8rem'
                }}
              >
                <option value="" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>All Blood Groups</option>
                <option value="A+" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>A+</option>
                <option value="A-" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>A-</option>
                <option value="B+" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>B+</option>
                <option value="B-" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>B-</option>
                <option value="AB+" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>AB+</option>
                <option value="AB-" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>AB-</option>
                <option value="O+" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>O+</option>
                <option value="O-" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>O-</option>
              </select>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '550px', overflowY: 'auto' }}>
          {filteredCustomers.map((cust) => {
            const isSelected = selectedCust?.id === cust.id;
            
            // Calculate progress score dynamically
            const db = JSON.parse(localStorage.getItem('crm_mock_db')) || {};
            const logs = db.attendance_logs ? Object.values(db.attendance_logs) : [];
            let presentCount = 0;
            let totalCount = 0;
            logs.forEach(recordMap => {
              if (recordMap && recordMap[cust.id]) {
                totalCount++;
                const status = recordMap[cust.id];
                if (status === 'PRESENT' || status === 'LATE') {
                  presentCount++;
                }
              }
            });
            let dynamicProgress = cust.health_score;
            if (totalCount > 0) {
              dynamicProgress = Math.round((presentCount / totalCount) * 100);
            } else {
              const charSum = cust.name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
              dynamicProgress = 78 + (charSum % 18);
            }
            
            const healthColor = dynamicProgress > 80 ? 'var(--accent-success)' : dynamicProgress > 50 ? 'var(--accent-warning)' : 'var(--accent-danger)';
            const displayIndustry = isParentView
              ? `Student: ${cust.company_details?.industry || 'Unknown'}`
              : (isSchools 
                 ? (cust.name === 'Future Builders' ? 'Science Dept' : cust.name === 'Hooli Corp' ? 'Arts Dept' : 'Commerce Dept')
                 : (cust.company_details?.industry || 'Commercial Enterprise'));
            
            return (
              <div
                key={cust.id}
                onClick={() => handleSelectCustomer(cust)}
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  background: isSelected ? 'rgba(59,130,246,0.1)' : 'transparent',
                  border: isSelected ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
                  cursor: 'pointer',
                  transition: 'var(--transition-smooth)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.9rem', color: isSelected ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
                    {cust.name}
                  </p>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                    {displayIndustry}
                  </span>
                </div>
                <div style={{
                  fontSize: '0.7rem',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  background: `rgba(${dynamicProgress > 80 ? '16,185,129' : dynamicProgress > 50 ? '245,158,11' : '239,68,68'}, 0.15)`,
                  color: healthColor,
                  fontWeight: 'bold'
                }}>
                  {dynamicProgress}% {isParentView ? 'Response' : (isSchools ? 'Progress' : 'Health')}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Details Panel - Customer 360 degree view */}
      {selectedCust ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Header Card */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '14px',
                  background: 'rgba(59, 130, 246, 0.1)',
                  color: 'var(--accent-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <User size={28} />
                </div>
                <div>
                   <h3 style={{ fontSize: '1.25rem' }}>
                    {isParentView ? (selectedCust.company_details?.parent_name || selectedCust.name) : selectedCust.name}
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <Briefcase size={12} />
                    {isParentView
                      ? `Parent of: ${selectedCust.name}`
                      : (isSchools 
                         ? `Course: ${selectedCust.company_details?.course_interested || selectedCust.company_details?.industry || 'Science Dept'}`
                         : (selectedCust.company_details?.address || 'San Francisco, CA'))}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Mail size={14} style={{ color: 'var(--text-muted)' }} />
                  {isParentView ? (selectedCust.company_details?.parent_email || selectedCust.email) : selectedCust.email}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Phone size={14} style={{ color: 'var(--text-muted)' }} />
                  {isParentView ? (selectedCust.company_details?.parent_mobile || selectedCust.phone || 'N/A') : (selectedCust.phone || 'N/A')}
                </span>
              </div>
            </div>

            {isSchools && isParentView && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', fontSize: '0.82rem' }}>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Parent Name:</span>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--accent-primary)' }}>{selectedCust.company_details?.parent_name || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Relationship:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.relationship || 'Guardian'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Parent Mobile:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.parent_mobile || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Parent Email:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.parent_email || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Parent Occupation:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.parent_occupation || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Student Name (Child):</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.name}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Student ID:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.student_id || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Applied Course / Class:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.course_interested || 'N/A'}</span>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Residential Address:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.address || 'N/A'}</span>
                </div>
              </div>
            )}

            {isSchools && !isParentView && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', fontSize: '0.82rem' }}>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Student ID:</span>
                  <span style={{ fontWeight: 600, color: 'var(--accent-primary)', fontSize: '0.9rem' }}>{selectedCust.company_details?.student_id || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>{isTraining ? 'Batch / Timeslot:' : 'Batch / Section:'}</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.batch || 'N/A'} - {selectedCust.company_details?.section || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Parent Name:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.parent_name || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Parent Mobile:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.parent_mobile || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Academic Year:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.academic_year || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Previous Qualification:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.previous_qualification || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Application Status:</span>
                  <span className="badge badge-new" style={{ fontSize: '0.7rem', display: 'inline-block', marginTop: '2px' }}>
                    {selectedCust.company_details?.admission_status || 'Submitted'}
                  </span>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Campus / Home Address:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.address || 'N/A'}</span>
                </div>
              </div>
            )}
            {isHospitals && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', fontSize: '0.82rem' }}>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Patient ID:</span>
                  <span style={{ fontWeight: 600, color: 'var(--accent-primary)', fontSize: '0.9rem' }}>
                    {(() => {
                      const rawId = selectedCust.company_details?.patient_id || selectedCust.id;
                      if (rawId && rawId.includes('-') && rawId.length > 20) {
                        return 'PAT-' + rawId.split('-')[0].toUpperCase();
                      }
                      return rawId || 'PAT-N/A';
                    })()}
                  </span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Date of Birth:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.dob || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Gender:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.gender || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Blood Group:</span>
                  <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{selectedCust.company_details?.blood_group || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Emergency Contact Name:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.emergency_contact_name || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Emergency Contact Mobile:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.emergency_contact || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>City / State:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.city || 'N/A'}{selectedCust.company_details?.state ? `, ${selectedCust.company_details.state}` : ''}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Known Allergies:</span>
                  <span style={{ fontWeight: 600, color: '#ef4444' }}>{selectedCust.company_details?.known_allergies || 'None'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Medical Conditions:</span>
                  <span style={{ fontWeight: 600, color: '#f59e0b' }}>{selectedCust.company_details?.medical_conditions || 'None'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Insurance Provider:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.insurance_provider || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Insurance Policy No:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.insurance_policy_no || 'N/A'}</span>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Residential Address:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.address || 'N/A'}</span>
                </div>
              </div>
            )}
            {isRealEstate && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', fontSize: '0.82rem' }}>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Handover Status:</span>
                  <span className={`badge ${selectedCust.handover_status === 'COMPLETED' ? 'badge-won' : 'badge-new'}`} style={{ fontSize: '0.72rem', display: 'inline-block', marginTop: '4px' }}>
                    {selectedCust.handover_status || 'PENDING'}
                  </span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Outstanding Balance:</span>
                  <span style={{ fontWeight: 600, color: '#ef4444', fontSize: '0.9rem' }}>₹{(selectedCust.outstanding_balance || 0).toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Assigned Consultant:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.company_details?.assigned_rep_name || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Registration Date:</span>
                  <span style={{ fontWeight: 600 }}>{selectedCust.registration_date ? new Date(selectedCust.registration_date).toLocaleDateString() : 'Pending'}</span>
                </div>
                
                {/* Document Collection Checklist */}
                 <div style={{ gridColumn: 'span 2' }}>
                   <span style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Documentation Collected Checklists:</span>
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                     {[
                       { key: 'pan', label: 'PAN Card' },
                       { key: 'aadhar', label: 'Aadhaar Card' },
                       { key: 'bookingForm', label: 'Booking Form Signed' },
                       { key: 'addressProof', label: 'Address Proof Collected' }
                     ].map(({ key, label }, idx) => {
                       const isCollected = selectedCust.document_collection_status?.[key] || false;
                       const canCREModify = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                       return (
                         <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '4px 10px', borderRadius: '6px', border: '1px solid var(--border-color)', cursor: canCREModify ? 'pointer' : 'default' }}>
                           <input 
                             type="checkbox" 
                             disabled={!canCREModify}
                             checked={isCollected} 
                             onChange={async (e) => {
                               if (!canCREModify) return;
                               const updatedDocs = { ...selectedCust.document_collection_status, [key]: e.target.checked };
                               try {
                                 const updatedCust = { ...selectedCust, document_collection_status: updatedDocs };
                                 await apiService.updateCustomer(selectedCust.id, updatedCust);
                                 setSelectedCust(updatedCust);
                                 setCustomers(customers.map(c => c.id === selectedCust.id ? updatedCust : c));
                                 addNotification(`Updated collection check for ${label}`, 'success');
                               } catch (err) {
                                 console.error(err);
                               }
                             }}
                           />
                           <span style={{ fontSize: '0.78rem' }}>{label}</span>
                         </label>
                       );
                     })}
                   </div>
                 </div>

                {/* Handover & Possession Trigger for CRE */}
                {(activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN') && selectedCust.handover_status !== 'COMPLETED' && (
                  <div style={{ gridColumn: 'span 2', marginTop: '10px' }}>
                    <button
                      onClick={async () => {
                        try {
                          const updatedCust = { ...selectedCust, handover_status: 'COMPLETED', registration_date: new Date().toISOString().split('T')[0] };
                          await apiService.updateCustomer(selectedCust.id, updatedCust);
                          setSelectedCust(updatedCust);
                          setCustomers(customers.map(c => c.id === selectedCust.id ? updatedCust : c));
                          addNotification(`Handover process finalized and keys dispatched!`, 'success');
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                      className="btn-primary"
                      style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                    >
                      Finalize Handover & Deliver Possession Keys
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* AI Retention & Churn Intelligence Widget */}
          {(() => {
            const db = JSON.parse(localStorage.getItem('crm_mock_db')) || {};
            const logs = db.attendance_logs ? Object.values(db.attendance_logs) : [];
            
            let presentCount = 0;
            let totalCount = 0;
            
            logs.forEach(recordMap => {
              if (recordMap && recordMap[selectedCust.id]) {
                totalCount++;
                const status = recordMap[selectedCust.id];
                if (status === 'PRESENT' || status === 'LATE') {
                  presentCount++;
                }
              }
            });
            
            let progress = selectedCust.health_score;
            let risk = selectedCust.churn_probability;
            
            if (totalCount > 0) {
              progress = Math.round((presentCount / totalCount) * 100);
              risk = Math.max(3, 100 - progress);
            } else {
              const charSum = selectedCust.name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
              progress = 78 + (charSum % 18);
              risk = 100 - progress;
            }
            
            const healthColor = progress > 80 ? 'var(--accent-success)' : progress > 50 ? 'var(--accent-warning)' : 'var(--accent-danger)';
            const riskColor = risk > 50 ? 'var(--accent-danger)' : risk > 20 ? 'var(--accent-warning)' : 'var(--accent-success)';
            const standing = progress > 90 ? 'EXCELLENT' : progress > 75 ? 'GOOD' : progress > 50 ? 'NEUTRAL' : 'CRITICAL';
            const standingColor = standing === 'EXCELLENT' || standing === 'GOOD' ? 'var(--accent-success)' : standing === 'NEUTRAL' ? 'var(--accent-warning)' : 'var(--accent-danger)';
            
            return (
              <div className="glass-panel" style={{ 
                padding: '20px', 
                background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.05) 0%, rgba(59, 130, 246, 0.03) 100%)', 
                border: '1px solid rgba(124, 58, 237, 0.15)',
                borderRadius: '16px'
              }}>
                <h4 style={{ fontSize: '0.95rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                  <Sparkles size={16} style={{ color: '#8b5cf6' }} />
                  <span>{isParentView ? 'AI Parent Communication & Engagement Analysis' : (isSchools ? 'AI Student Progress & Risk Analysis' : `AI ${t('Customer')} Health & Churn Analysis`)}</span>
                </h4>
                
                {risk > 50 && (
                  <div style={{
                    background: 'rgba(239,68,68,0.1)',
                    border: '1px solid var(--accent-danger)',
                    borderRadius: '10px',
                    padding: '12px 16px',
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    color: 'var(--accent-danger)'
                  }}>
                    <AlertOctagon size={20} />
                    <div style={{ fontSize: '0.82rem' }}>
                      {isParentView ? (
                        <><strong>Low Engagement Risk Warning:</strong> AI indicates this parent has low responsiveness to counselor outreach emails. Schedule direct phone call.</>
                      ) : isSchools ? (
                        <><strong>High Dropout Risk Warning:</strong> AI indicates this student has a {risk}% probability of withdrawal due to attendance or grade alerts. Schedule academic advisory meeting.</>
                      ) : (
                        <><strong>High Churn Risk Warning:</strong> AI indicates this client has a {risk}% probability of churn due to support ticket escalations. Schedule follow-up meeting.</>
                      )}
                    </div>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                  <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid var(--border-color)' }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      {isParentView ? 'Response Rate' : (isSchools ? 'Academic / Attendance Progress' : 'Client Health Score')}
                    </span>
                    <div style={{
                      width: '72px',
                      height: '72px',
                      borderRadius: '50%',
                      border: `6px solid ${healthColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.2rem',
                      fontWeight: 'bold',
                      color: 'var(--text-primary)'
                    }}>
                      {progress}%
                    </div>
                  </div>

                  <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid var(--border-color)' }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      {isParentView ? 'Unresponsive Risk' : (isSchools ? 'Dropout Risk' : 'Churn Probability')}
                    </span>
                    <div style={{
                      width: '72px',
                      height: '72px',
                      borderRadius: '50%',
                      border: `6px solid ${riskColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.2rem',
                      fontWeight: 'bold',
                      color: 'var(--text-primary)'
                    }}>
                      {risk}%
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', justifyContent: 'center' }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                        {isParentView ? 'Communication Standing:' : (isSchools ? 'Academic Standing:' : 'Relationship Strength:')}
                      </span>
                      <div style={{ 
                        fontSize: '0.85rem', 
                        fontWeight: 'bold', 
                        color: standingColor 
                      }}>
                        {isParentView 
                          ? (progress > 85 ? 'EXCELLENT' : progress > 60 ? 'GOOD' : 'POOR')
                          : standing
                        }
                      </div>
                    </div>
                    {hasAIFeatures && (
                      <div>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                          {isParentView ? 'AI Counselor Suggestion:' : (isSchools ? 'AI Course Recommendation:' : 'AI Upsell Recommendation:')}
                        </span>
                        <p style={{ fontSize: '0.78rem', fontStyle: 'italic', color: 'var(--text-primary)' }}>
                          {isParentView 
                            ? 'Recommendation: Schedule monthly progress call / Send midterm grade report.'
                            : (isSchools 
                               ? (selectedCust.upsell_opportunity?.includes('cloud support') 
                                   ? 'Recommendation: Advanced Placement Prep Course' 
                                   : selectedCust.upsell_opportunity?.includes('Dedicated cluster') 
                                     ? 'Recommendation: Extra-Curricular Program or STEM Elective' 
                                     : 'Issue: Low attendance/Needs counselor referral')
                               : (selectedCust.upsell_opportunity || 'No immediate recommendations.'))}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Detailed Subtabs Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            
            {/* Purchase & Financial Record */}
            <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h4 style={{ fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShoppingBag size={16} style={{ color: 'var(--accent-success)' }} />
                <span>{isParentView ? 'Family Fee Statements' : (isSchools ? 'Tuition & Fee Records' : 'Purchase & Financial Records')}</span>
              </h4>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '8px' }}>{isParentView ? 'Description' : (isSchools ? 'Course / Semester Fee' : 'Asset / Service')}</th>
                      <th style={{ padding: '8px' }}>Date</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                     {isRealEstate ? (
                       (selectedCust.company_details?.payment_history && selectedCust.company_details.payment_history.length > 0) ? (
                         selectedCust.company_details.payment_history.map((p, i) => (
                           <tr key={'pay-' + i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                             <td style={{ padding: '8px' }}>
                               <div style={{ fontWeight: 600 }}>{p.stage || 'Installment Payment'}</div>
                               <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{p.mode || 'Direct Deposit'} {p.reference ? `(Ref: ${p.reference})` : ''}</div>
                             </td>
                             <td style={{ padding: '8px' }}>{p.date}</td>
                             <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600, color: 'var(--accent-success)' }}>₹{(p.amount || 0).toLocaleString('en-IN')}</td>
                           </tr>
                         ))
                       ) : (
                         <tr>
                           <td colSpan="3" style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                             No payment history recorded.
                           </td>
                         </tr>
                       )
                     ) : (isSchools || isParentView) ? (
                        (() => {
                          const mergedPayments = [];
                          if (selectedCust.company_details?.payment_history) {
                            selectedCust.company_details.payment_history.forEach(p => {
                              mergedPayments.push({
                                description: p.stage || 'Tuition Fee Payment',
                                receipt: p.receipt_number || 'Receipt',
                                date: p.payment_date || p.date,
                                amount: p.amount_collected || p.amount || 0
                              });
                            });
                          }
                          if (selectedCust.payment_records) {
                            selectedCust.payment_records.forEach(p => {
                              const isDup = mergedPayments.some(item => 
                                (p.invoice_no && item.receipt === p.invoice_no) || 
                                (item.date === p.date && item.amount === p.amount)
                              );
                              if (!isDup) {
                                mergedPayments.push({
                                  description: 'Tuition Fee Payment',
                                  receipt: p.invoice_no || 'Invoice',
                                  date: p.date,
                                  amount: p.amount
                                });
                              }
                            });
                          }

                          if (mergedPayments.length > 0) {
                            return mergedPayments.map((p, i) => (
                              <tr key={'ph-hist-' + i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '8px' }}>{p.description} ({p.receipt})</td>
                                <td style={{ padding: '8px' }}>{p.date}</td>
                                <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>₹{Number(p.amount || 0).toLocaleString('en-IN')}</td>
                              </tr>
                            ));
                          } else {
                            return (
                              <tr>
                                <td colSpan="3" style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                  No tuition payments recorded.
                                </td>
                              </tr>
                            );
                          }
                        })()
                      ) : isHospitals ? (
                          hospitalBills.filter(b => b.patient === selectedCust.id).length > 0 ? (
                            hospitalBills.filter(b => b.patient === selectedCust.id).map((b, i) => (
                              <tr key={'bill-' + i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '8px' }}>
                                  <div style={{ fontWeight: 600 }}>Clinical Bill ({b.status})</div>
                                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Doctor: Dr. {b.doctor_name || 'Staff'} | Method: {b.payment_method}</div>
                                </td>
                                <td style={{ padding: '8px' }}>{b.created_at ? new Date(b.created_at).toLocaleDateString() : new Date().toLocaleDateString()}</td>
                                <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600, color: b.status === 'PAID' ? 'var(--accent-success)' : 'var(--accent-warning)' }}>₹{(b.total_amount || 0).toLocaleString()}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="3" style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                 No financial records recorded.
                              </td>
                            </tr>
                          )
                       ) : (
                        (() => {
                          const customerInvoices = invoices.filter(inv => 
                            inv.customer === selectedCust.id ||
                            (inv.lead && (inv.lead === selectedCust.lead || inv.lead === selectedCust.leadId)) ||
                            (inv.customer_name && inv.customer_name.toLowerCase() === selectedCust.name?.toLowerCase()) ||
                            (selectedCust.email && inv.email?.toLowerCase() === selectedCust.email.toLowerCase())
                          );
                          const purchaseHistory = selectedCust.purchase_history || [];
                          
                          // Merge both static purchase history and dynamic invoices
                          const allPurchases = [
                            ...purchaseHistory.map(h => ({
                              item: h.item,
                              date: h.date,
                              amount: h.amount,
                              currency: isParentView || isSchools ? '₹' : '$'
                            })),
                            ...customerInvoices.map(inv => ({
                              item: `Invoice ${inv.invoice_number} (${inv.status})`,
                              date: inv.due_date ? new Date(inv.due_date).toLocaleDateString() : new Date().toLocaleDateString(),
                              amount: inv.total,
                              currency: '₹'
                            }))
                          ];

                          return allPurchases.length > 0 ? (
                            allPurchases.map((h, i) => (
                              <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '8px' }}>{h.item}</td>
                                <td style={{ padding: '8px' }}>{h.date}</td>
                                <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>{h.currency}{h.amount.toLocaleString()}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="3" style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                {isParentView ? 'No billing records found.' : (isHospitals ? 'No financial records recorded.' : 'No purchases recorded.')}
                              </td>
                            </tr>
                          );
                        })()
                     )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Note & Follow-up panel */}
            <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h4 style={{ fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clipboard size={16} style={{ color: 'var(--accent-warning)' }} />
                <span>{isParentView ? 'Parent Counselor Outreach Notes' : (isSchools ? 'Student Academic & Counseling Notes' : `${t('Customer')} Relationship Notes`)}</span>
              </h4>
              <textarea
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                className="form-input"
                rows={5}
                placeholder={isParentView
                  ? 'Insert counselor outreach notes, parental counseling logs, response histories...'
                  : (isSchools 
                     ? 'Insert student academic performance notes, parent counseling logs, behavior records...'
                     : 'Insert relationship notes, contact guidelines, escalation details...')
                }
              />
              <button 
                onClick={handleSaveNotes} 
                className="btn-primary" 
                style={{ alignSelf: 'flex-end', padding: '6px 16px', fontSize: '0.8rem' }}
              >
                Save Notes
              </button>
            </div>

          </div>

          {/* Communication Timeline widget */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={16} style={{ color: 'var(--accent-primary)' }} />
              <span>{isParentView ? 'Parents Outreach Timeline' : (isSchools ? 'Interaction & Parents Communication Timeline' : 'Communication History Timeline')}</span>
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderLeft: '2px solid var(--border-color)', paddingLeft: '20px', marginLeft: '10px' }}>
              {(() => {
                const timelineItems = [];
                
                // 1. Registration
                if (selectedCust.created_at) {
                  timelineItems.push({
                    date: new Date(selectedCust.created_at).toLocaleDateString() + ' ' + new Date(selectedCust.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    type: 'system',
                    color: 'var(--accent-primary)',
                    text: isSchools ? `Admission Application APP ID ${selectedCust.company_details?.application_id || 'N/A'} registered successfully.` : `Customer account created.`
                  });
                }
                
                // 2. Fee Payments / Purchases
                if (isSchools || isParentView) {
                  if (selectedCust.company_details?.payment_history && selectedCust.company_details.payment_history.length > 0) {
                    selectedCust.company_details.payment_history.forEach(p => {
                      timelineItems.push({
                        date: p.payment_date || p.date ? new Date(p.payment_date || p.date).toLocaleDateString() : 'N/A',
                        type: 'payment',
                        color: 'var(--accent-success)',
                        text: `Payment logged: ${p.stage || 'Tuition Fee Payment'} of ₹${(p.amount_collected || p.amount || 0).toLocaleString('en-IN')} received.`
                      });
                    });
                  }
                } else if (selectedCust.purchase_history && selectedCust.purchase_history.length > 0) {
                  selectedCust.purchase_history.forEach(p => {
                    timelineItems.push({
                      date: p.date ? new Date(p.date).toLocaleDateString() : 'N/A',
                      type: 'payment',
                      color: 'var(--accent-success)',
                      text: `Purchased: ${p.item} of $${p.amount.toLocaleString()}`
                    });
                  });
                }
                
                // 3. Communications from API
                (communications || []).forEach(c => {
                  timelineItems.push({
                    date: c.created_at ? new Date(c.created_at).toLocaleDateString() + ' ' + new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A',
                    type: c.type || 'message',
                    color: c.type === 'EMAIL' ? 'var(--accent-primary)' : 'var(--accent-warning)',
                    text: `Sent ${c.type || 'message'} to ${c.recipient}: "${c.subject || c.content || ''}"`
                  });
                });

                // Sort descending by date
                timelineItems.sort((a, b) => new Date(b.date) - new Date(a.date));

                if (timelineItems.length === 0) {
                  return <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center' }}>No communication history found.</p>;
                }

                return timelineItems.map((item, idx) => (
                  <div key={idx} style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '-27px', top: '4px', width: '12px', height: '12px', borderRadius: '50%', background: item.color }} />
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.date} - {item.type.toLowerCase()}</span>
                    <p style={{ fontSize: '0.85rem', marginTop: '4px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {item.text}
                    </p>
                  </div>
                ));
              })()}
            </div>
          </div>

        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Please select a student account to load metrics.
        </div>
      )}

      {/* Add Customer / Student Modal */}
      {showAddModal && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: isSchools ? '800px' : '550px', maxHeight: '90vh', overflowY: 'auto', padding: isSchools ? '32px' : '24px', borderRadius: '24px' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              {isSchools ? 'Add New Admission Application' : `Add New ${isParentView ? 'Parent Contact' : t('Customer')}`}
            </h3>
            
            <form onSubmit={handleAddCustSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {isHospitals ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Patient Name *</label>
                      <input 
                        type="text" 
                        required 
                        value={newCustData.name} 
                        onChange={(e) => setNewCustData({ ...newCustData, name: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Mobile Number *</label>
                      <input 
                        type="text" 
                        required
                        value={newCustData.phone} 
                        onChange={(e) => setNewCustData({ ...newCustData, phone: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email Address</label>
                      <input 
                        type="email" 
                        value={newCustData.email} 
                        onChange={(e) => setNewCustData({ ...newCustData, email: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Date of Birth *</label>
                      <input 
                        type="date" 
                        required
                        value={newCustData.dob} 
                        onChange={(e) => setNewCustData({ ...newCustData, dob: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Gender *</label>
                      <select 
                        required
                        value={newCustData.gender} 
                        onChange={(e) => setNewCustData({ ...newCustData, gender: e.target.value })} 
                        className="form-input"
                        style={{ width: '100%' }}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Blood Group *</label>
                      <select 
                        required
                        value={newCustData.blood_group} 
                        onChange={(e) => setNewCustData({ ...newCustData, blood_group: e.target.value })} 
                        className="form-input"
                        style={{ width: '100%' }}
                      >
                        <option value="">Select Blood Group</option>
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Emergency Contact Name *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Emergency Contact Name"
                        value={newCustData.emergency_contact_name} 
                        onChange={(e) => setNewCustData({ ...newCustData, emergency_contact_name: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Emergency Contact Mobile *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Emergency Phone"
                        value={newCustData.emergency_contact} 
                        onChange={(e) => setNewCustData({ ...newCustData, emergency_contact: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Known Allergies</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Penicillin, Peanuts"
                        value={newCustData.known_allergies} 
                        onChange={(e) => setNewCustData({ ...newCustData, known_allergies: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Existing Medical Conditions</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Asthma, Hypertension"
                        value={newCustData.medical_conditions} 
                        onChange={(e) => setNewCustData({ ...newCustData, medical_conditions: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Insurance Provider</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Star Health"
                        value={newCustData.insurance_provider} 
                        onChange={(e) => setNewCustData({ ...newCustData, insurance_provider: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Insurance Policy Number</label>
                      <input 
                        type="text" 
                        placeholder="Policy Number"
                        value={newCustData.insurance_policy_no} 
                        onChange={(e) => setNewCustData({ ...newCustData, insurance_policy_no: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Residential Address *</label>
                      <input 
                        type="text" 
                        required
                        value={newCustData.address} 
                        onChange={(e) => setNewCustData({ ...newCustData, address: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City</label>
                      <input 
                        type="text" 
                        placeholder="City"
                        value={newCustData.city} 
                        onChange={(e) => setNewCustData({ ...newCustData, city: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>State</label>
                      <input 
                        type="text" 
                        placeholder="State"
                        value={newCustData.state} 
                        onChange={(e) => setNewCustData({ ...newCustData, state: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Remarks / Medical History Notes</label>
                      <textarea 
                        value={newCustData.remarks} 
                        onChange={(e) => setNewCustData({ ...newCustData, remarks: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                        rows="2"
                      />
                    </div>
                  </div>
                </>
              ) : isSchools ? (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {/* CARD 1: Application Information */}
                    <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Section 1 – Application Information</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Application ID</label>
                          <input type="text" disabled readOnly value={newCustData.application_id} className="form-input" style={{ width: '100%', opacity: 0.65, cursor: 'not-allowed' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Application Date</label>
                          <input type="text" disabled readOnly value={newCustData.application_date} className="form-input" style={{ width: '100%', opacity: 0.65, cursor: 'not-allowed' }} />
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '14px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Academic Year *</label>
                          <select value={newCustData.academic_year} onChange={(e) => setNewCustData({ ...newCustData, academic_year: e.target.value })} className="form-input" style={{ width: '100%' }}>
                            <option value="2026–2027">2026–2027</option>
                            <option value="2027–2028">2027–2028</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Admission Type *</label>
                          <select value={newCustData.admission_type} onChange={(e) => setNewCustData({ ...newCustData, admission_type: e.target.value })} className="form-input" style={{ width: '100%' }}>
                            <option value="New Admission">New Admission</option>
                            <option value="Transfer Admission">Transfer Admission</option>
                            <option value="Re-Admission">Re-Admission</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* CARD 2: Student Information */}
                    <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Section 2 – Student Information</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Student Full Name *</label>
                          <input type="text" required placeholder="e.g. Arjun Kumar" value={newCustData.name} onChange={(e) => setNewCustData({ ...newCustData, name: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Date of Birth *</label>
                          <input type="date" required value={newCustData.dob} onChange={(e) => setNewCustData({ ...newCustData, dob: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.5fr', gap: '16px', marginTop: '14px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Gender *</label>
                          <select required value={newCustData.gender} onChange={(e) => setNewCustData({ ...newCustData, gender: e.target.value })} className="form-input" style={{ width: '100%' }}>
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Mobile Number *</label>
                          <input type="text" required placeholder="e.g. 9876543210" value={newCustData.phone} onChange={(e) => setNewCustData({ ...newCustData, phone: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Email Address</label>
                          <input type="email" placeholder="e.g. student@gmail.com" value={newCustData.email} onChange={(e) => setNewCustData({ ...newCustData, email: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                      </div>
                    </div>

                    {/* CARD 3: Academic Information */}
                    <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Section 3 – Academic Information</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Course / Class Applied *</label>
                          <select required value={newCustData.course_interested} onChange={(e) => setNewCustData({ ...newCustData, course_interested: e.target.value })} className="form-input" style={{ width: '100%' }}>
                            <option value="">Select Course/Class</option>
                            {availableCourses.map(c => {
                              const seatsStr = c.availableSeats !== undefined ? ` (${c.availableSeats} seats left)` : '';
                              return (
                                <option key={c.id} value={c.name}>{c.name}{seatsStr}</option>
                              );
                            })}
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Previous Qualification *</label>
                          <input type="text" required placeholder="e.g. Grade 10 Passed, Grade 12 Passed" value={newCustData.previous_qualification} onChange={(e) => setNewCustData({ ...newCustData, previous_qualification: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginTop: '14px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Previous School / College</label>
                          <input type="text" placeholder="e.g. ABC Higher Secondary School" value={newCustData.previous_school || ''} onChange={(e) => setNewCustData({ ...newCustData, previous_school: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Previous Academic Result</label>
                          <input type="text" placeholder="e.g. 85%, A Grade" value={newCustData.previous_result || ''} onChange={(e) => setNewCustData({ ...newCustData, previous_result: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                      </div>
                    </div>

                    {/* CARD 4: Parent / Guardian Information */}
                    <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Section 4 – Parent / Guardian Information</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Parent / Guardian Name *</label>
                          <input type="text" required placeholder="Parent Name" value={newCustData.parent_name} onChange={(e) => setNewCustData({ ...newCustData, parent_name: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Relationship *</label>
                          <select value={newCustData.relationship} onChange={(e) => setNewCustData({ ...newCustData, relationship: e.target.value })} className="form-input" style={{ width: '100%' }}>
                            <option value="Father">Father</option>
                            <option value="Mother">Mother</option>
                            <option value="Guardian">Guardian</option>
                          </select>
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginTop: '14px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Parent Mobile Number *</label>
                          <input type="text" required placeholder="Mobile Number" value={newCustData.parent_mobile} onChange={(e) => setNewCustData({ ...newCustData, parent_mobile: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Parent Email</label>
                          <input type="email" placeholder="Email Address" value={newCustData.parent_email} onChange={(e) => setNewCustData({ ...newCustData, parent_email: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Occupation</label>
                          <input type="text" placeholder="e.g. Business, Engineer" value={newCustData.parent_occupation || ''} onChange={(e) => setNewCustData({ ...newCustData, parent_occupation: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                      </div>
                    </div>

                    {/* CARD 5: Address */}
                    <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Section 5 – Address</h4>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Address</label>
                        <textarea rows="3" placeholder="Full Postal Address" value={newCustData.address} onChange={(e) => setNewCustData({ ...newCustData, address: e.target.value })} className="form-input" style={{ width: '100%' }} />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginTop: '14px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>City *</label>
                          <input type="text" required placeholder="City" value={newCustData.city} onChange={(e) => setNewCustData({ ...newCustData, city: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>State *</label>
                          <input type="text" required placeholder="State" value={newCustData.state} onChange={(e) => setNewCustData({ ...newCustData, state: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>PIN Code *</label>
                          <input type="text" required placeholder="PIN Code" value={newCustData.pin_code} onChange={(e) => setNewCustData({ ...newCustData, pin_code: e.target.value })} className="form-input" style={{ width: '100%' }} />
                        </div>
                      </div>
                    </div>

                    {/* CARD 6: Required Documents */}
                    <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Section 6 – Required Documents</h4>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Record submitted documents below. Registrar Staff will verify these later.</p>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        {[
                          { key: 'birth_certificate', label: 'Birth Certificate' },
                          { key: 'previous_marksheet', label: 'Previous Marksheet' },
                          { key: 'transfer_certificate', label: 'Transfer Certificate' },
                          { key: 'community_certificate', label: 'Community Certificate (Optional)' },
                          { key: 'passport_photo', label: 'Passport Size Photograph' },
                          { key: 'national_id', label: 'Aadhaar Card / National ID' },
                          { key: 'other_documents', label: 'Other Supporting Documents' }
                        ].map((doc) => {
                          const docsObj = newCustData.submitted_documents || {};
                          return (
                            <label key={doc.key} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', cursor: 'pointer', padding: '6px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                              <input
                                type="checkbox"
                                checked={!!docsObj[doc.key]}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setNewCustData(prev => ({
                                    ...prev,
                                    submitted_documents: {
                                      ...(prev.submitted_documents || {}),
                                      [doc.key]: checked
                                    }
                                  }));
                                }}
                                style={{ accentColor: 'var(--accent-primary)' }}
                              />
                              <span style={{ color: docsObj[doc.key] ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{doc.label}</span>
                            </label>
                          );
                        })}
                      </div>

                      <div style={{ marginTop: '20px', background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.2)', padding: '12px 16px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Documents Submitted Checklist Progress</span>
                        <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                          {Object.values(newCustData.submitted_documents || {}).filter(Boolean).length} / 7
                        </span>
                      </div>
                    </div>

                    {/* CARD 7: Remarks */}
                    <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Section 7 – Remarks</h4>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Internal Notes</label>
                        <textarea rows="4" placeholder="Student prefers morning batch and is interested in hostel accommodation..." value={newCustData.remarks} onChange={(e) => setNewCustData({ ...newCustData, remarks: e.target.value })} className="form-input" style={{ width: '100%' }} />
                      </div>
                    </div>
                  </div>
                </>
              ) : isTravel ? (
                <>
                  {/* Personal Information */}
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '14px', borderLeft: '3px solid var(--accent-primary)', paddingLeft: '8px' }}>Personal Information</h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customer Name *</label>
                      <input 
                        type="text" 
                        required 
                        value={newCustData.name} 
                        onChange={(e) => setNewCustData({ ...newCustData, name: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. Arjun Kumar"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email Address *</label>
                      <input 
                        type="email" 
                        required 
                        value={newCustData.email} 
                        onChange={(e) => setNewCustData({ ...newCustData, email: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. arjun.kumar@gmail.com"
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Mobile Number *</label>
                      <input 
                        type="text" 
                        required 
                        value={newCustData.phone} 
                        onChange={(e) => setNewCustData({ ...newCustData, phone: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. +91 9876543210"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Date of Birth</label>
                      <input 
                        type="date" 
                        value={newCustData.dob} 
                        onChange={(e) => setNewCustData({ ...newCustData, dob: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Gender</label>
                      <select 
                        value={newCustData.gender} 
                        onChange={(e) => setNewCustData({ ...newCustData, gender: e.target.value })} 
                        className="form-input"
                        style={{ width: '100%' }}
                      >
                        <option value="">-- Select Gender --</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Nationality</label>
                      <input 
                        type="text" 
                        value={newCustData.nationality} 
                        onChange={(e) => setNewCustData({ ...newCustData, nationality: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. Indian"
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  {/* Passport Information */}
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '14px', borderLeft: '3px solid var(--accent-primary)', paddingLeft: '8px', marginTop: '10px' }}>Passport Information</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Passport Number</label>
                      <input 
                        type="text" 
                        value={newCustData.passport_number} 
                        onChange={(e) => setNewCustData({ ...newCustData, passport_number: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. T1234567"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Passport Expiry Date</label>
                      <input 
                        type="date" 
                        value={newCustData.passport_expiry} 
                        onChange={(e) => setNewCustData({ ...newCustData, passport_expiry: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  {/* Address Information */}
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '14px', borderLeft: '3px solid var(--accent-primary)', paddingLeft: '8px', marginTop: '10px' }}>Address Information</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Address</label>
                      <input 
                        type="text" 
                        value={newCustData.address} 
                        onChange={(e) => setNewCustData({ ...newCustData, address: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. 12, MG Road, Bangalore"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City</label>
                      <input 
                        type="text" 
                        value={newCustData.city} 
                        onChange={(e) => setNewCustData({ ...newCustData, city: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. Bangalore"
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>State</label>
                      <input 
                        type="text" 
                        value={newCustData.state} 
                        onChange={(e) => setNewCustData({ ...newCustData, state: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. Karnataka"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Country</label>
                      <input 
                        type="text" 
                        value={newCustData.country} 
                        onChange={(e) => setNewCustData({ ...newCustData, country: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. India"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>PIN / ZIP Code</label>
                      <input 
                        type="text" 
                        value={newCustData.pin_code} 
                        onChange={(e) => setNewCustData({ ...newCustData, pin_code: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. 560001"
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  {/* Travel Preferences & Status */}
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '14px', borderLeft: '3px solid var(--accent-primary)', paddingLeft: '8px', marginTop: '10px' }}>Travel Preferences & Status</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Preferred Destination</label>
                      <input 
                        type="text" 
                        value={newCustData.preferred_destination} 
                        onChange={(e) => setNewCustData({ ...newCustData, preferred_destination: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. Dubai"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Preferred Travel Type</label>
                      <select 
                        value={newCustData.preferred_travel_type} 
                        onChange={(e) => setNewCustData({ ...newCustData, preferred_travel_type: e.target.value })} 
                        className="form-input"
                        style={{ width: '100%' }}
                      >
                        <option value="Domestic">Domestic</option>
                        <option value="International">International</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Preferred Package</label>
                      <select 
                        value={newCustData.preferred_package_id} 
                        onChange={(e) => setNewCustData({ ...newCustData, preferred_package_id: e.target.value })} 
                        className="form-input"
                        style={{ width: '100%' }}
                      >
                        <option value="">-- Select Package --</option>
                        {tourPackages.map(pkg => (
                          <option key={pkg.id} value={pkg.id}>{pkg.project_name || 'Tour Package'} (₹{(pkg.total || 0).toLocaleString('en-IN')})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customer Status</label>
                      <select 
                        value={newCustData.active_status} 
                        onChange={(e) => setNewCustData({ ...newCustData, active_status: e.target.value })} 
                        className="form-input"
                        style={{ width: '100%' }}
                      >
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Additional Notes</label>
                    <textarea 
                      value={newCustData.remarks} 
                      onChange={(e) => setNewCustData({ ...newCustData, remarks: e.target.value })} 
                      className="form-input" 
                      placeholder="Customer prefers luxury hotels, vegetarian meals..."
                      style={{ width: '100%' }}
                      rows="2"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                        Customer (Company) Name *
                      </label>
                      <input 
                        type="text" 
                        required 
                        value={newCustData.name} 
                        onChange={(e) => setNewCustData({ ...newCustData, name: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. Acme Corporation"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                        Primary Contact Name *
                      </label>
                      <input 
                        type="text" 
                        required 
                        value={newCustData.primary_contact} 
                        onChange={(e) => setNewCustData({ ...newCustData, primary_contact: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. Alex Rivera"
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                        Email Address *
                      </label>
                      <input 
                        type="email" 
                        required 
                        value={newCustData.email} 
                        onChange={(e) => setNewCustData({ ...newCustData, email: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. contact@acme.com"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                        Phone Number
                      </label>
                      <input 
                        type="text" 
                        value={newCustData.phone} 
                        onChange={(e) => setNewCustData({ ...newCustData, phone: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. +1 (555) 019-2834"
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                        Website URL
                      </label>
                      <input 
                        type="text" 
                        value={newCustData.website} 
                        onChange={(e) => setNewCustData({ ...newCustData, website: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. https://acme.com"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                        Industry Sector
                      </label>
                      <select 
                        value={newCustData.industry} 
                        onChange={(e) => setNewCustData({ ...newCustData, industry: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      >
                        <option value="Technology">Technology & SaaS</option>
                        <option value="Healthcare">Healthcare & Biotech</option>
                        <option value="Finance">Finance & Banking</option>
                        <option value="Education">Education & EdTech</option>
                        <option value="Retail">Retail & E-commerce</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>



                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                        User Seats / License Count
                      </label>
                      <input 
                        type="number" 
                        value={newCustData.license_count} 
                        onChange={(e) => setNewCustData({ ...newCustData, license_count: e.target.value })} 
                        className="form-input" 
                        placeholder="10"
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                        Account Status
                      </label>
                      <select 
                        value={newCustData.active_status} 
                        onChange={(e) => setNewCustData({ ...newCustData, active_status: e.target.value })} 
                        className="form-input" 
                        style={{ width: '100%' }}
                      >
                        <option value="ONBOARDING">Onboarding</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                        Company Address
                      </label>
                      <input 
                        type="text" 
                        value={newCustData.address} 
                        onChange={(e) => setNewCustData({ ...newCustData, address: e.target.value })} 
                        className="form-input" 
                        placeholder="e.g. San Francisco, CA"
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                </>
              )}

              <div style={{ display: 'flex', gap: '12px', marginTop: '14px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add {isParentView ? 'Parent' : (isSchools ? 'Student' : t('Customer'))}</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
};

export default Customers;
