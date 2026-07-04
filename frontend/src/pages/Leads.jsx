import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import {
  Plus, Upload, Search, Filter, AlertTriangle,
  Trash2, Edit3, Award, MessageSquare, PhoneCall, Sparkles, Calendar, Home, Globe, Zap
} from 'lucide-react';
import { createPortal } from 'react-dom';

const Leads = () => {
  const { user, addNotification, t, industryProfile, company, activeRole } = useApp();
  
  let activePlan = company?.subscription_plan || 'BASIC';
  activePlan = activePlan.toUpperCase();
  if (activePlan.includes('BASIC') || activePlan === 'P2') activePlan = 'BASIC';
  else if (activePlan.includes('PREMIUM') || activePlan.includes('PROFESSIONAL') || activePlan === 'P3') activePlan = 'PREMIUM';
  else if (activePlan.includes('TRIAL') || activePlan === 'P1') activePlan = 'TRIAL';
  else if (activePlan.includes('ENTERPRISE') || activePlan === 'P4') activePlan = 'ENTERPRISE';

  const planFeatures = company?.subscription_plan_details?.features || {
    core_crm: true,
    transactional: activePlan === 'ENTERPRISE' || activePlan === 'PREMIUM',
    industry: activePlan === 'ENTERPRISE' || activePlan === 'PREMIUM',
    automation: activePlan === 'ENTERPRISE',
    ai_features: activePlan === 'ENTERPRISE' ? 'AI Chatbot + All AI Features' : activePlan === 'PREMIUM' ? 'AI Chatbot Only' : 'No AI Features / Chatbots'
  };

  const isSchools = industryProfile === 'schools' || company?.industry === 'Schools & Colleges' || company?.industry === 'Training Institutes';
  const isTraining = company?.industry === 'Training Institutes';
  const isHospitals = company?.industry === 'Hospitals';
  const isRealEstate = company?.industry === 'Real Estate';
  const isTravel = company?.industry === 'Travel Agencies' || company?.industry === 'Travel Agency' || industryProfile === 'travel';
  const isReadOnly = isSchools && (activeRole === 'SUPER_ADMIN' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPPORT_EXECUTIVE');
  const canAddLead = isRealEstate 
    ? (activeRole === 'MANAGER' || activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN') 
    : isTravel
    ? (activeRole === 'SALES_EXECUTIVE' || activeRole === 'SUPER_ADMIN')
    : (activeRole !== 'DOCTOR' && activeRole !== 'SUPPORT_EXECUTIVE');
  const translateRole = (role) => {
    if (!role) return '';
    if (company?.industry === 'Training Institutes') {
      const mapping = {
        'SUPER_ADMIN': 'Institute Director / Super Admin',
        'COMPANY_ADMIN': 'Institute Director',
        'MANAGER': 'Training Manager',
        'SALES_EXECUTIVE': 'Training Counselor',
        'SUPPORT_EXECUTIVE': 'Student Co-ordinator'
      };
      return mapping[role] || role.replace('_', ' ');
    }
    if (isSchools) {
      const mapping = {
        'SUPER_ADMIN': 'Principal / Super Admin',
        'COMPANY_ADMIN': 'Principal',
        'MANAGER': 'Admission Head',
        'SALES_EXECUTIVE': 'Admission Counselor',
        'SUPPORT_EXECUTIVE': 'Registrar'
      };
      return mapping[role] || role.replace('_', ' ');
    }
    if (isTravel) {
      const mapping = {
        'SUPER_ADMIN': 'Company Admin',
        'COMPANY_ADMIN': 'Company Admin',
        'MANAGER': 'Tour Manager',
        'SALES_EXECUTIVE': 'Travel Agent',
        'SUPPORT_EXECUTIVE': 'Booking Support'
      };
      return mapping[role] || role.replace('_', ' ');
    }
    return role.replace('_', ' ');
  };
  const [leads, setLeads] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [counselors, setCounselors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedLeadForAI, setSelectedLeadForAI] = useState(null);
  const [aiInsightsData, setAiInsightsData] = useState({});
  const [aiLoading, setAiLoading] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isCustomProductInterestAdd, setIsCustomProductInterestAdd] = useState(false);
  const [isCustomProductInterestEdit, setIsCustomProductInterestEdit] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState(false);
  const [activeFields, setActiveFields] = useState({
    phone: true,
    company_name: true,
    status: true,
    source: true
  });

  const [showAdmissionForm, setShowAdmissionForm] = useState(false);
  const [admissionFormData, setAdmissionFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    parent_name: '',
    parent_mobile: '',
    parent_email: '',
    course_interested: '',
    academic_year: '2026–2027',
    previous_qualification: '',
    dob: '',
    gender: '',
    remarks: '',
    application_id: '',
    application_date: '',
    city: '',
    state: '',
    pin_code: '',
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
  });

  const [selectedLeadForWorkflow, setSelectedLeadForWorkflow] = useState(null);
  const [workflowLoading, setWorkflowLoading] = useState(false);
  const [workflowDocs, setWorkflowDocs] = useState({
    marksheet10: false,
    marksheet12: false,
    tc: false,
    aadhar: false,
    photo: false
  });
  const [paymentAmount, setPaymentAmount] = useState('15000');
  const [negotiatedPrice, setNegotiatedPrice] = useState('150000');
  const [batchInput, setBatchInput] = useState('BCA-2026');
  const [sectionInput, setSectionInput] = useState(company?.industry === 'Training Institutes' ? '1pm to 2pm' : 'Section A');
  const [ticketTitle, setTicketTitle] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');
  const [ticketPriority, setTicketPriority] = useState('MEDIUM');

  // Real Estate Onboarding States
  const [linkedCustomer, setLinkedCustomer] = useState(null);
  const [onboardingDocs, setOnboardingDocs] = useState({ aadhar: false, pan: false, bookingForm: false, addressProof: false });
  const [registrationDate, setRegistrationDate] = useState('');
  const [possessionDate, setPossessionDate] = useState('');
  const [handoverStatus, setHandoverStatus] = useState('PENDING');

  // Step 3 state variables
  const [preferredLocation, setPreferredLocation] = useState('');
  const [reqPropertyType, setReqPropertyType] = useState('Flat');
  const [reqConfiguration, setReqConfiguration] = useState('3 BHK');
  const [reqBudgetRange, setReqBudgetRange] = useState('');
  const [reqPurpose, setReqPurpose] = useState('Buy');
  const [reqTimeline, setReqTimeline] = useState('Within 3 Months');
  const [reqParking, setReqParking] = useState('Yes');
  const [reqFacing, setReqFacing] = useState('Any');
  const [reqAmenities, setReqAmenities] = useState({
    clubhouse: false,
    gym: false,
    pool: false,
    playArea: false,
    metro: false
  });
  const [discussionNotes, setDiscussionNotes] = useState('');
  const [requirementsSaved, setRequirementsSaved] = useState(false);
  const [showRecommendationTable, setShowRecommendationTable] = useState(false);
  const [selectedRecommendedProperties, setSelectedRecommendedProperties] = useState([]);

  const [propertiesList, setPropertiesList] = useState([]);

  // Travel CRM state variables
  const [travelDestination, setTravelDestination] = useState('');
  const [travelStartDate, setTravelStartDate] = useState('');
  const [travelDuration, setTravelDuration] = useState('7');
  const [travelersCount, setTravelersCount] = useState('2');
  const [hotelPreference, setHotelPreference] = useState('3 Star');
  const [travelBudget, setTravelBudget] = useState('');
  const [travelNotes, setTravelNotes] = useState('');

  const [tourPackagesList, setTourPackagesList] = useState([]);
  const [selectedTourPackage, setSelectedTourPackage] = useState(null);
  const [quotedPrice, setQuotedPrice] = useState('');

  const [travelerNames, setTravelerNames] = useState('');
  const [bookingRequestRemarks, setBookingRequestRemarks] = useState('');

  const [managerApprovalComments, setManagerApprovalComments] = useState('');

  const [flightBookingDetails, setFlightBookingDetails] = useState('');
  const [flightBookingStatus, setFlightBookingStatus] = useState('PENDING');
  const [hotelBookingDetails, setHotelBookingDetails] = useState('');
  const [hotelBookingStatus, setHotelBookingStatus] = useState('PENDING');
  const [transportDetails, setTransportDetails] = useState('');

  const [visaStatusDetails, setVisaStatusDetails] = useState('');
  const [visaStatus, setVisaStatus] = useState('PENDING');
  const [travelDocsChecklist, setTravelDocsChecklist] = useState({ passport: false, photo: false, tickets: false });
  const [finalItinerary, setFinalItinerary] = useState('');

  const [tripFeedback, setTripFeedback] = useState('');
  const [tripRating, setTripRating] = useState('5');

  // Step 7 state variables
  const [selectedPropertyForBooking, setSelectedPropertyForBooking] = useState(null);
  const [negotiatedSellingPrice, setNegotiatedSellingPrice] = useState('');
  const [bookingAmount, setBookingAmount] = useState('');
  const [bookingRemarks, setBookingRemarks] = useState('');

  // Step 8 state variables
  const [managerComments, setManagerComments] = useState('');

  // Hospital Workflow States
  const [doctorsList, setDoctorsList] = useState([]);
  const [patientsList, setPatientsList] = useState([]);
  const [wfDocId, setWfDocId] = useState('');
  const [wfDate, setWfDate] = useState(new Date().toISOString().split('T')[0]);
  const [wfTime, setWfTime] = useState('10:00');
  const [wfDiagnosis, setWfDiagnosis] = useState('');
  const [wfMeds, setWfMeds] = useState('');
  const [wfLabCharges, setWfLabCharges] = useState(0);
  const [wfMedCharges, setWfMedCharges] = useState(0);
  const [wfDiscount, setWfDiscount] = useState(0);

  useEffect(() => {
    const fetchAIInsights = async () => {
      if (!selectedLeadForAI) return;
      let activePlan = company?.subscription_plan || 'BASIC';
      activePlan = activePlan.toUpperCase();
      if (activePlan.includes('BASIC') || activePlan === 'P2') activePlan = 'BASIC';
      else if (activePlan.includes('PREMIUM') || activePlan.includes('PROFESSIONAL') || activePlan === 'P3') activePlan = 'PREMIUM';
      else if (activePlan.includes('TRIAL') || activePlan === 'P1') activePlan = 'TRIAL';
      else if (activePlan.includes('ENTERPRISE') || activePlan === 'P4') activePlan = 'ENTERPRISE';

      if (activePlan !== 'ENTERPRISE' && activePlan !== 'PREMIUM') return;

      setAiLoading(true);
      try {
        let keys = [];
        if (isSchools) keys = ['enrollment', 'course', 'dropout'];
        else if (isHospitals) keys = ['diagnosis', 'noshow', 'billing'];
        else if (isRealEstate) keys = ['valuation', 'matcher', 'engagement'];
        else if (isTravel) keys = ['matcher', 'visa', 'cost'];
        else keys = ['win', 'pitch', 'forecast'];

        const isSoftware = !isSchools && !isHospitals && !isRealEstate && !isTravel;
        const data = {};
        for (const k of keys) {
          const isLocked = (k === keys[2] && activePlan !== 'ENTERPRISE') ||
                           (isSoftware && activePlan !== 'ENTERPRISE');
          if (!isLocked) {
            const res = await apiService.getAIInsights(selectedLeadForAI.id, k);
            data[k] = res.output;
          }
        }
        setAiInsightsData(data);
      } catch (err) {
        console.error("Failed to load AI insights", err);
      } finally {
        setAiLoading(false);
      }
    };
    fetchAIInsights();
  }, [selectedLeadForAI, company]);

  useEffect(() => {
    if (selectedLeadForWorkflow) {
      const docs = selectedLeadForWorkflow.submitted_documents || {};
      setWorkflowDocs({
        marksheet10: !!docs.marksheet10,
        marksheet12: !!docs.marksheet12,
        tc: !!docs.tc,
        aadhar: !!docs.aadhar,
        photo: !!docs.photo
      });
      if (selectedLeadForWorkflow.batch) setBatchInput(selectedLeadForWorkflow.batch);
      if (selectedLeadForWorkflow.section) setSectionInput(selectedLeadForWorkflow.section);

      const matchedCourse = availableCourses.find(c => c.name === selectedLeadForWorkflow.course_interested);
      if (matchedCourse && matchedCourse.feeStructure) {
        const cleanAmt = matchedCourse.feeStructure.replace(/[^0-9]/g, '');
        if (cleanAmt) {
          setPaymentAmount(cleanAmt);
        } else {
          setPaymentAmount('15000');
        }
      } else {
        setPaymentAmount('15000');
      }

      // Real Estate: Set default negotiated booking price
      if (selectedLeadForWorkflow.budget_range) {
        const cleanBudget = parseFloat(selectedLeadForWorkflow.budget_range.replace(/[^0-9]/g, ''));
        if (!isNaN(cleanBudget) && cleanBudget > 0) {
          // If the budget_range holds a raw number, we can use it, or default to 5% of budget as booking amount
          setNegotiatedPrice(String(Math.round(cleanBudget * 0.05)));
        } else {
          setNegotiatedPrice('150000');
        }
      } else {
        setNegotiatedPrice('150000');
      }

      // Fetch linked customer if it is Real Estate
      if (isRealEstate) {
        apiService.getCustomers().then(custs => {
          const matched = custs.find(c => c.lead === selectedLeadForWorkflow.id || c.email?.toLowerCase() === selectedLeadForWorkflow.email?.toLowerCase());
          if (matched) {
            setLinkedCustomer(matched);
            const collected = matched.document_collection_status || {};
            setOnboardingDocs({
              aadhar: !!collected.aadhar,
              pan: !!collected.pan,
              bookingForm: !!collected.bookingForm,
              addressProof: !!collected.addressProof
            });
            setRegistrationDate(matched.registration_date || '');
            setPossessionDate(matched.company_details?.possession_date || '');
            setHandoverStatus(matched.handover_status || 'PENDING');
          }
        }).catch(err => console.error("Error loading linked customer", err));

        // Load Step 3 requirements
        const reqs = selectedLeadForWorkflow.requirements || {};
        setPreferredLocation(reqs.preferred_location || '');
        setReqPropertyType(reqs.property_type || 'Flat');
        setReqConfiguration(reqs.configuration || '3 BHK');
        setReqBudgetRange(reqs.budget_range || selectedLeadForWorkflow.budget_range || '');
        setReqPurpose(reqs.purpose || 'Buy');
        setReqTimeline(reqs.timeline || 'Within 3 Months');
        setReqParking(reqs.parking || 'Yes');
        setReqFacing(reqs.facing || 'Any');
        const ams = reqs.amenities || {};
        setReqAmenities({
          clubhouse: !!ams.clubhouse,
          gym: !!ams.gym,
          pool: !!ams.pool,
          playArea: !!ams.playArea,
          metro: !!ams.metro
        });
        setDiscussionNotes(reqs.discussion_notes || '');
        setRequirementsSaved(!!reqs.saved);
        setShowRecommendationTable(true);
        setSelectedRecommendedProperties([]);

        // Load Step 7 details
        const bDet = reqs.booking_details || {};
        if (bDet.unit_number) {
          const matchedProp = propertiesList.find(p => p.quote_number === bDet.unit_number);
          setSelectedPropertyForBooking(matchedProp || null);
          setNegotiatedSellingPrice(String(bDet.negotiated_price || ''));
          setBookingAmount(String(bDet.booking_amount || ''));
          setBookingRemarks(bDet.remarks || '');
        } else {
          setSelectedPropertyForBooking(null);
          setNegotiatedSellingPrice('');
          setBookingAmount('');
          setBookingRemarks('');
        }

        // Load Step 8 details
        setManagerComments(reqs.manager_comments || '');
      }

      if (isTravel) {
        const reqs = selectedLeadForWorkflow.requirements || {};
        setTravelDestination(reqs.destination || '');
        setTravelStartDate(reqs.start_date || '');
        setTravelDuration(reqs.duration || '7');
        setTravelersCount(reqs.travelers_count || '2');
        setHotelPreference(reqs.hotel_preference || '3 Star');
        setTravelBudget(reqs.budget || '');
        setTravelNotes(reqs.notes || '');

        setSelectedTourPackage(reqs.recommended_package || null);
        setQuotedPrice(reqs.quoted_price || '');

        setTravelerNames(reqs.traveler_names || '');
        setBookingRequestRemarks(reqs.booking_remarks || '');

        setManagerApprovalComments(reqs.manager_comments || '');

        setFlightBookingDetails(reqs.flight_details || '');
        setFlightBookingStatus(reqs.flight_status || 'PENDING');
        setHotelBookingDetails(reqs.hotel_details || '');
        setHotelBookingStatus(reqs.hotel_status || 'PENDING');
        setTransportDetails(reqs.transport_details || '');

        setVisaStatusDetails(reqs.visa_details || '');
        setVisaStatus(reqs.visa_status || 'PENDING');
        const docs = reqs.travel_docs || {};
        setTravelDocsChecklist({
          passport: !!docs.passport,
          photo: !!docs.photo,
          tickets: !!docs.tickets
        });
        let itinText = reqs.final_itinerary || '';
        if (!itinText) {
          try {
            const travelItineraries = JSON.parse(localStorage.getItem('travel_itineraries') || '[]');
            const matchedItin = travelItineraries.find(it => it.customerId === selectedLeadForWorkflow.id);
            if (matchedItin) {
              itinText = matchedItin.dailySchedule || '';
            }
          } catch (e) {
            console.warn("Failed to check localStorage travel itineraries", e);
          }
        }
        setFinalItinerary(itinText);

        setTripFeedback(reqs.trip_feedback || '');
        setTripRating(reqs.trip_rating || '5');
      }
    }
  }, [selectedLeadForWorkflow, availableCourses, isRealEstate, isTravel, propertiesList]);

  useEffect(() => {
    if (isTravel) {
      apiService.getQuotations().then(res => {
        setTourPackagesList(res || []);
      }).catch(err => console.error("Error loading tour packages", err));
    }
  }, [isTravel]);


  useEffect(() => {
    const saved = localStorage.getItem('crm_lead_form_fields');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setActiveFields(parsed);
      } catch (e) {
        console.error("Failed to parse lead form configurations", e);
      }
    }

    const loadProperties = async () => {
      try {
        const res = await apiService.getQuotations();
        setPropertiesList(res);
      } catch (err) {
        console.error("Failed to load properties for recommendations", err);
      }
    };
    loadProperties();
  }, []);

  // Form states
  const initialFormData = {
    name: '',
    email: '',
    phone: '',
    company_name: '',
    status: isSchools ? 'NEW_LEAD' : isRealEstate ? 'PROPERTY_ENQUIRY' : isTravel ? 'TRAVEL_ENQUIRY' : 'NEW',
    source: 'Website',
    course_interested: '',
    academic_year: '',
    parent_name: '',
    parent_mobile: '',
    city: '',
    remarks: '',
    assigned_counselor: '',
    assigned_to: '',
    property_type_interest: 'Flat',
    preferred_location: '',
    budget_range: '',
    configuration: '3 BHK',
    purpose: 'Buy',
    timeline: 'Within 3 Months',
    priority: 'Medium',
    destination: '',
    travel_type: 'Domestic',
    departure_date: '',
    return_date: '',
    travelers_count: '2 Adults, 1 Child',
    estimated_budget: '',
    preferred_package_id: ''
  };

  const [formData, setFormData] = useState(initialFormData);
  const [editFormData, setEditFormData] = useState(initialFormData);
  const [currentEditId, setCurrentEditId] = useState(null);

  const [csvText, setCsvText] = useState(
    "Name,Email,Phone,Company,Status,Source\n" +
    "John Doe,john@test.com,+1-555-0811,Test Inc,NEW,Partner\n" +
    "Jane Miller,jane@millers.io,+1-555-0822,Miller Co,QUALIFIED,Referral"
  );

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await apiService.getLeads();
      setLeads(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
    
    const loadCourses = async () => {
      try {
        const coursesList = await apiService.getCourses();
        setAvailableCourses(coursesList || []);
      } catch (err) {
        console.error("Failed to load courses from backend:", err);
        setAvailableCourses([]);
      }
    };
    loadCourses();
    const loadCounselors = async () => {
      try {
        const empRes = await apiService.getEmployees();
        // In school mode, strictly display ONLY Admission Counselors (SALES_EXECUTIVE)
        if (isSchools) {
          setCounselors(empRes.filter(emp => emp.role === 'SALES_EXECUTIVE'));
        } else {
          setCounselors(empRes.filter(emp => emp.role === 'SALES_EXECUTIVE' || emp.role === 'MANAGER'));
        }
      } catch (err) {
        console.error("Error loading employees", err);
        setCounselors([{ id: 'emp3', name: 'Charlie Sales', role: 'SALES_EXECUTIVE' }]);
      }
    };
    loadCounselors();

    const loadHospitalData = async () => {
      try {
        const docs = await apiService.getDoctors();
        const pats = await apiService.getCustomers();
        setDoctorsList(docs);
        setPatientsList(pats);
      } catch (err) {
        console.error("Failed to load hospital tables for workflow:", err);
      }
    };
    loadHospitalData();
  }, [isHospitals]);

  useEffect(() => {
    if (selectedLeadForWorkflow && isSchools) {
      const match = patientsList.find(c => 
        (c.email && c.email.toLowerCase() === selectedLeadForWorkflow.email?.toLowerCase()) || 
        (c.phone && c.phone === selectedLeadForWorkflow.phone)
      );
      if (match) {
        const docs = match.company_details?.submitted_documents || {};
        setWorkflowDocs({
          birth_certificate: !!docs.birth_certificate,
          previous_marksheet: !!docs.previous_marksheet,
          transfer_certificate: !!docs.transfer_certificate,
          community_certificate: !!docs.community_certificate,
          passport_photo: !!docs.passport_photo,
          national_id: !!docs.national_id,
          other_documents: !!docs.other_documents
        });
      }
      
      const courseMatch = availableCourses.find(c => c.name === selectedLeadForWorkflow.course_interested);
      if (courseMatch) {
        setBatchInput(`${courseMatch.courseCode}-2026`);
      } else {
        setBatchInput('BCA-2026');
      }
    }
  }, [selectedLeadForWorkflow, patientsList, isSchools, availableCourses]);

  const schoolWorkflowSteps = [
    { key: 'NEW_LEAD', label: '1. Lead Created' },
    { key: 'COUNSELOR_ASSIGNED', label: '2. Counselor Assigned' },
    { key: 'FOLLOW_UP_PENDING', label: '3. Follow-Up' },
    { key: 'APPLICATION_SUBMITTED', label: '4. Application Submitted' },
    { key: 'DOCUMENTS_SUBMITTED', label: '5. Document Verification' },
    { key: 'DOCUMENTS_VERIFIED', label: '6. Fee Collection' },
    { key: 'FEE_PAID', label: '7. Admission Approval' },
    { key: 'ADMISSION_APPROVED', label: '8. Student Record Creation' },
    { key: 'STUDENT_CREATED', label: '9. Batch Assignment & Enrolled' }
  ];

  const hospitalWorkflowSteps = [
    { key: 'NEW_LEAD', label: '1. Registration' },
    { key: 'BOOKING', label: '2. Booking' },
    { key: 'CONSULTATION', label: '3. Consultation' },
    { key: 'RECORD_CREATION', label: '4. Record Creation' },
    { key: 'TREATMENT_REVIEW', label: '5. Treatment Review' },
    { key: 'BILLING', label: '6. Billing' },
    { key: 'PAYMENT_COLLECTION', label: '7. Payment Collection' },
    { key: 'FOLLOW_UP', label: '8. Follow-Up' },
    { key: 'COMPLETED', label: '9. Completed' }
  ];

  const softwareWorkflowSteps = [
    { key: 'NEW', label: '1. Lead Intake' },
    { key: 'LEAD_ASSIGNED', label: '2. Lead Allocation' },
    { key: 'CONTACTED', label: '3. Lead Qualification' },
    { key: 'DEMO_MEETING', label: '4. Product Demo' },
    { key: 'QUOTATION_GENERATED', label: '5. Price Quoting' },
    { key: 'DISCOUNT_APPROVAL', label: '6. Discount Audit' },
    { key: 'INVOICE_PAYMENT', label: '7. Invoicing & Payments' },
    { key: 'CUSTOMER_ONBOARDING', label: '8. Onboarding & Training' },
    { key: 'SUPPORT_RENEWAL', label: '9. SLA Support & Renewals' }
  ];

  const realEstateWorkflowSteps = [
    { key: 'PROPERTY_ENQUIRY', label: '1. Property Enquiry' },
    { key: 'RE_ALLOCATED', label: '2. Lead Assignment' },
    { key: 'REQUIREMENT_DISCUSSION', label: '3. Requirement Discussion' },
    { key: 'PROPERTY_RECOMMENDED', label: '4. Property Recommendation' },
    { key: 'SITE_VISIT_SCHEDULED', label: '5. Schedule Site Visit' },
    { key: 'SITE_VISIT_COMPLETED', label: '6. Site Visit & Feedback' },
    { key: 'BOOKING_REQUESTED', label: '7. Negotiation & Booking Request' },
    { key: 'BOOKING_APPROVED', label: '8. Booking Approval' },
    { key: 'BOOKING_CONFIRMED', label: '9. Booking Payment' },
    { key: 'CUSTOMER_HANDOVER', label: '10. Customer Onboarding & Handover' }
  ];

  const travelWorkflowSteps = [
    { key: 'TRAVEL_ENQUIRY', label: '1. Travel Enquiry' },
    { key: 'TRAVEL_ASSIGNED', label: '2. Lead Assignment' },
    { key: 'TRAVEL_DISCUSSION', label: '3. Requirement Discussion' },
    { key: 'TRAVEL_RECOMMENDED', label: '4. Tour Package Recommendation' },
    { key: 'TRAVEL_BOOKING_REQUESTED', label: '5. Booking Request' },
    { key: 'TRAVEL_BOOKING_APPROVED', label: '6. Booking Approval' },
    { key: 'TRAVEL_RESERVATIONS', label: '7. Travel Reservations' },
    { key: 'TRAVEL_VISA_DOCS', label: '8. Visa & Travel Documents' },
    { key: 'TRAVEL_TRIP_COMPLETED', label: '9. Trip Completion & Follow-up' }
  ];

  const workflowSteps = isHospitals 
    ? hospitalWorkflowSteps 
    : isRealEstate
    ? realEstateWorkflowSteps
    : isTravel
    ? travelWorkflowSteps
    : (isSchools ? schoolWorkflowSteps : softwareWorkflowSteps);

  const getStepIndex = (status) => {
    if (status === 'NEW' || status === 'NEW_LEAD' || status === 'PROPERTY_ENQUIRY' || status === 'TRAVEL_ENQUIRY') return 0;
    const idx = workflowSteps.findIndex(s => s.key === status);
    return idx === -1 ? 0 : idx;
  };

  const handleAdmissionFormSubmit = async (e) => {
    e.preventDefault();
    setWorkflowLoading(true);
    try {
      const payload = {
        name: admissionFormData.name,
        email: admissionFormData.email,
        phone: admissionFormData.phone,
        company_details: {
          application_id: admissionFormData.application_id || 'APP-' + Math.floor(100000 + Math.random() * 900000),
          application_date: admissionFormData.application_date || new Date().toISOString().split('T')[0],
          parent_name: admissionFormData.parent_name || '',
          parent_mobile: admissionFormData.parent_mobile || '',
          parent_email: admissionFormData.parent_email || '',
          course_interested: admissionFormData.course_interested || '',
          academic_year: admissionFormData.academic_year || '2026–2027',
          previous_qualification: admissionFormData.previous_qualification || '',
          application_status: 'New Application',
          document_status: (() => {
            const docs = admissionFormData.submitted_documents || {};
            const count = Object.values(docs).filter(Boolean).length;
            if (count === 0) return 'Not Submitted';
            if (count === 7) return 'Submitted';
            return 'Partially Submitted';
          })(),
          fee_status: 'Not Paid',
          dob: admissionFormData.dob || '',
          gender: admissionFormData.gender || '',
          address: admissionFormData.address || '',
          city: admissionFormData.city || '',
          state: admissionFormData.state || '',
          pin_code: admissionFormData.pin_code || '',
          remarks: admissionFormData.remarks || '',
          
          admission_type: admissionFormData.admission_type || 'New Admission',
          previous_school: admissionFormData.previous_school || '',
          previous_result: admissionFormData.previous_result || '',
          relationship: admissionFormData.relationship || 'Father',
          parent_occupation: admissionFormData.parent_occupation || '',
          submitted_documents: admissionFormData.submitted_documents || {},
          industry: admissionFormData.course_interested || 'General Academic'
        },
        health_score: 95,
        churn_probability: 5,
        relationship_strength: 'STRONG',
        purchase_history: [
          { 
            item: 'Tuition Fees (Fall Semester)', 
            date: new Date().toISOString().split('T')[0], 
            amount: 5000 
          }
        ],
        upsell_opportunity: 'Recommendation: Advanced Placement Prep Course'
      };

      await apiService.createCustomer(payload);
      
      setWorkflowDocs({
        marksheet10: !!admissionFormData.submitted_documents.previous_marksheet,
        marksheet12: !!admissionFormData.submitted_documents.previous_marksheet,
        tc: !!admissionFormData.submitted_documents.transfer_certificate,
        aadhar: !!admissionFormData.submitted_documents.national_id,
        photo: !!admissionFormData.submitted_documents.passport_photo
      });

      await handleWorkflowAction('DOCUMENTS_SUBMITTED', {
        submitted_documents: admissionFormData.submitted_documents
      });

      addNotification(`Admission Application registered for ${admissionFormData.name}!`, 'success');
      addNotification("A new admission application is awaiting document verification. Registrar Staff has been notified.", "info");
      setShowAdmissionForm(false);
    } catch (err) {
      console.error(err);
      addNotification("Failed to register Admission Application.", "danger");
    } finally {
      setWorkflowLoading(false);
    }
  };

  const handleRaiseWorkflowTicket = async (e, custId, custName, custEmail, custPhone) => {
    if (e) e.preventDefault();
    if (!ticketTitle) {
      addNotification("Please enter a ticket summary.", "warning");
      return;
    }
    const payload = {
      customer: custId,
      title: ticketTitle,
      description: ticketDesc,
      priority: ticketPriority,
      status: 'OPEN',
      issue_category: 'Technical Issue',
      product_service: 'SaaS Platform',
      contact_person: custName,
      email_address: custEmail,
      mobile_number: custPhone || '',
      assigned_to: user?.id || null
    };

    try {
      await apiService.createTicket(payload);
      addNotification(`Support ticket successfully opened for ${custName}!`, 'success');
      setTicketTitle('');
      setTicketDesc('');
      setTicketPriority('MEDIUM');
    } catch (err) {
      console.error(err);
      addNotification("Failed to raise support ticket.", "danger");
    }
  };

  const handleWorkflowAction = async (nextStatus, extraData = {}) => {
    if (!selectedLeadForWorkflow) return;
    setWorkflowLoading(true);
    try {
      let updatedData = { ...extraData, status: nextStatus };

      if (isHospitals) {
        // Hospital Workflow Custom Logic
        if (nextStatus === 'BOOKING') {
          // Step 1 -> 2: Auto Patient Registration
          await apiService.createCustomer({
            name: selectedLeadForWorkflow.name,
            email: selectedLeadForWorkflow.email,
            phone: selectedLeadForWorkflow.phone || '9999999999',
            company_details: {
              dob: extraData.dob || '1990-01-01',
              gender: extraData.gender || 'Male',
              blood_group: extraData.blood_group || 'O+',
              emergency_contact: extraData.emergency_contact || selectedLeadForWorkflow.phone || '9999999999',
              known_allergies: extraData.known_allergies || 'None',
              insurance_provider: extraData.insurance_provider || 'None',
              insurance_policy_no: extraData.insurance_policy_no || 'None',
              address: extraData.address || 'Residential Address',
              industry: 'Healthcare'
            },
            notes: 'Patient registered via Patient Workflow'
          });
          // Refresh patients list
          const pats = await apiService.getCustomers();
          setPatientsList(pats);
          addNotification(`Registered Patient Profile for ${selectedLeadForWorkflow.name}!`, 'success');
        }

        if (nextStatus === 'CONSULTATION') {
          // Step 2 -> 3: Create Appointment
          const matchedPat = patientsList.find(p => p.email.toLowerCase() === selectedLeadForWorkflow.email.toLowerCase() || p.name.toLowerCase() === selectedLeadForWorkflow.name.toLowerCase());
          const docId = extraData.doctor || wfDocId || (doctorsList[0] ? doctorsList[0].id : null);
          const docObj = doctorsList.find(d => d.id === docId);
          if (matchedPat && docId) {
            await apiService.createAppointment({
              patient: matchedPat.id,
              doctor: docId,
              department: docObj ? docObj.department : 'General Medicine',
              date: extraData.date || wfDate,
              time: extraData.time || wfTime,
              visit_type: 'NEW_CONSULTATION',
              symptoms: selectedLeadForWorkflow.remarks || 'Initial Consultation',
              status: 'SCHEDULED'
            });
            addNotification(`Appointment booked with Dr. ${docObj ? docObj.name : ''}!`, 'success');
          }
        }

        if (nextStatus === 'RECORD_CREATION') {
          // Step 3 -> 4: Check-in appointment
          try {
            const appts = await apiService.getAppointments();
            const matchedPat = patientsList.find(p => p.email.toLowerCase() === selectedLeadForWorkflow.email.toLowerCase() || p.name.toLowerCase() === selectedLeadForWorkflow.name.toLowerCase());
            const matchedAppt = appts.find(a => a.patient === matchedPat?.id && a.status === 'SCHEDULED');
            if (matchedAppt) {
              await apiService.updateAppointment(matchedAppt.id, { status: 'CHECKED_IN' });
              addNotification(`Checked in patient for consultation!`, 'success');
            }
          } catch (e) {
            console.warn("No active appointment found to check-in", e);
          }
        }

        if (nextStatus === 'TREATMENT_REVIEW') {
          // Step 4 -> 5: Create Medical Record
          const matchedPat = patientsList.find(p => p.email.toLowerCase() === selectedLeadForWorkflow.email.toLowerCase() || p.name.toLowerCase() === selectedLeadForWorkflow.name.toLowerCase());
          const docId = wfDocId || (doctorsList[0] ? doctorsList[0].id : null);
          if (matchedPat && docId) {
            await apiService.createMedicalRecord({
              patient: matchedPat.id,
              doctor: docId,
              visit_date: new Date().toISOString().split('T')[0],
              diagnosis: extraData.diagnosis || wfDiagnosis || 'General Examination',
              symptoms: selectedLeadForWorkflow.remarks || 'None',
              prescribed_medicines: extraData.prescribed_medicines || wfMeds || 'None',
              lab_tests: 'None',
              treatment_notes: 'Workflow prescription'
            });
            addNotification(`Medical Record entry saved!`, 'success');
          }
        }

        if (nextStatus === 'BILLING') {
          // Step 5 -> 6: Complete Consultation
          try {
            const appts = await apiService.getAppointments();
            const matchedPat = patientsList.find(p => p.email.toLowerCase() === selectedLeadForWorkflow.email.toLowerCase() || p.name.toLowerCase() === selectedLeadForWorkflow.name.toLowerCase());
            const matchedAppt = appts.find(a => a.patient === matchedPat?.id && a.status === 'CHECKED_IN');
            if (matchedAppt) {
              await apiService.updateAppointment(matchedAppt.id, { status: 'COMPLETED' });
              addNotification(`Consultation complete. Ready for billing.`, 'success');
            }
          } catch (e) {
            console.warn("No active consultation appointment to complete", e);
          }
        }

        if (nextStatus === 'PAYMENT_COLLECTION') {
          // Step 6 -> 7: Generate Invoice Bill
          const matchedPat = patientsList.find(p => p.email.toLowerCase() === selectedLeadForWorkflow.email.toLowerCase() || p.name.toLowerCase() === selectedLeadForWorkflow.name.toLowerCase());
          const docId = wfDocId || (doctorsList[0] ? doctorsList[0].id : null);
          const docObj = doctorsList.find(d => d.id === docId);
          const fee = docObj ? parseFloat(docObj.consultation_fee) : 300;
          const lab = parseFloat(extraData.lab_charges || wfLabCharges) || 0;
          const med = parseFloat(extraData.medicine_charges || wfMedCharges) || 0;
          const disc = parseFloat(extraData.discount || wfDiscount) || 0;
          const total = fee + lab + med - disc;
          
          if (matchedPat && docId) {
            await apiService.createHospitalBill({
              patient: matchedPat.id,
              doctor: docId,
              consultation_fee: fee,
              lab_charges: lab,
              medicine_charges: med,
              discount: disc,
              total_amount: total,
              amount_paid: total,
              pending_amount: 0,
              payment_method: 'CASH',
              status: 'PAID'
            });
            addNotification(`Clinical checkout invoice generated for ₹${total}!`, 'success');
          }
        }
      } else {
        // Step 7: Record Payment -> Create Fee Transaction (Invoice)
        if (nextStatus === 'FEE_PAID') {
          await apiService.createInvoice({
            lead: selectedLeadForWorkflow.id,
            customer_name: selectedLeadForWorkflow.name,
            items: [{ name: `Admission Fee - ${selectedLeadForWorkflow.course_interested || 'General Admission'}`, qty: 1, price: parseFloat(paymentAmount) || 15000 }],
            status: 'PAID',
            invoice_number: "INV-" + Math.floor(100000 + Math.random() * 900000),
            due_date: new Date().toISOString()
          });
        }

        // Step 9: Create Student Record
        if (nextStatus === 'STUDENT_CREATED') {
          const studentId = `STU-2026-${Math.floor(1000 + Math.random() * 9000)}`;
          updatedData.student_id = studentId;
          updatedData.admission_status = 'APPROVED';

          let matchedCust = null;
          try {
            const custs = await apiService.getCustomers();
            matchedCust = custs.find(c => 
              (c.email && c.email.toLowerCase() === selectedLeadForWorkflow.email.toLowerCase()) || 
              (c.name && c.name.toLowerCase() === selectedLeadForWorkflow.name.toLowerCase())
            );
          } catch (e) {
            console.warn("Failed to fetch customers during student record generation:", e);
          }

          if (matchedCust) {
            // Update existing customer record instead of duplicating it
            const newCompanyDetails = {
              ...matchedCust.company_details,
              student_id: studentId,
              course: selectedLeadForWorkflow.course_interested || 'General Admission',
              academic_year: selectedLeadForWorkflow.academic_year || '2026-2027',
              parent_name: selectedLeadForWorkflow.parent_name || '',
              parent_mobile: selectedLeadForWorkflow.parent_mobile || '',
              city: selectedLeadForWorkflow.city || '',
              remarks: selectedLeadForWorkflow.remarks || '',
              admission_status: 'APPROVED',
              document_status: 'VERIFIED',
              fee_status: 'PAID'
            };
            await apiService.updateCustomer(matchedCust.id, {
              ...matchedCust,
              company_details: newCompanyDetails
            });
          } else {
            await apiService.createCustomer({
              name: selectedLeadForWorkflow.name,
              email: selectedLeadForWorkflow.email,
              phone: selectedLeadForWorkflow.phone,
              company_details: {
                student_id: studentId,
                course: selectedLeadForWorkflow.course_interested || 'General Admission',
                academic_year: selectedLeadForWorkflow.academic_year || '2026-2027',
                parent_name: selectedLeadForWorkflow.parent_name || '',
                parent_mobile: selectedLeadForWorkflow.parent_mobile || '',
                city: selectedLeadForWorkflow.city || '',
                remarks: selectedLeadForWorkflow.remarks || '',
                admission_status: 'APPROVED',
                document_status: 'VERIFIED',
                fee_status: 'PAID'
              },
              purchase_history: [],
              payment_records: [{ invoice_no: 'INV-' + Math.floor(1000 + Math.random() * 9000), date: new Date().toISOString().split('T')[0], amount: parseFloat(paymentAmount) || 15000, status: 'PAID' }],
              notes: `Admission approved by Admission Head. Student record generated automatically.`
            });
          }
          addNotification(`Student record created successfully for ${selectedLeadForWorkflow.name}! ID: ${studentId}`, 'success');
        }

        // Step 10: Assign Batch & Section -> Update corresponding Customer record
        if (nextStatus === 'BATCH_ASSIGNED') {
          try {
            const custs = await apiService.getCustomers();
            const matchedCust = custs.find(c => c.email.toLowerCase() === selectedLeadForWorkflow.email.toLowerCase() || c.name.toLowerCase() === selectedLeadForWorkflow.name.toLowerCase());
            if (matchedCust) {
              const updatedDetails = {
                ...matchedCust.company_details,
                batch: extraData.batch || 'Batch 2026-A',
                section: extraData.section || (isTraining ? '1pm to 2pm' : 'Section A'),
                admission_status: 'ENROLLED'
              };
              await apiService.updateCustomer(matchedCust.id, {
                ...matchedCust,
                company_details: updatedDetails
              });
            }

            // Decrement available seats in course catalog
            const courseMatch = availableCourses.find(c => c.name === selectedLeadForWorkflow.course_interested);
            if (courseMatch && courseMatch.availableSeats > 0) {
              const currentAvailable = parseInt(courseMatch.availableSeats, 10);
              await apiService.updateCourse(courseMatch.id, {
                ...courseMatch,
                availableSeats: currentAvailable - 1
              });
            }
          } catch (err) {
            console.warn("Failed to sync customer batch settings and available seats", err);
          }
        }

        // Step 11: Complete Enrollment
        if (nextStatus === 'ENROLLED') {
          updatedData.student_status = 'ENROLLED';
        }
      }

      const res = await apiService.updateLead(selectedLeadForWorkflow.id, updatedData);

      // Update local leads state
      setLeads(prev => prev.map(l => l.id === selectedLeadForWorkflow.id ? { ...l, ...res } : l));
      setSelectedLeadForWorkflow(prev => ({ ...prev, ...res }));
      addNotification(`Workflow Stage updated to: ${nextStatus.replace('_', ' ')}`, 'success');
    } catch (err) {
      console.error(err);
      addNotification("Workflow update failed", "danger");
    } finally {
      setWorkflowLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Duplicate detection check
    if (name === 'email' && value) {
      const exists = leads.some(l => l.email.toLowerCase() === value.toLowerCase());
      setDuplicateWarning(exists);
    }
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();

    // Check subscription plan lead limits
    let leadLimit = 100;
    const planCode = (company?.subscription_plan || 'BASIC').toUpperCase();
    if (planCode.includes('BASIC') || planCode === 'P2') {
      leadLimit = 100;
    } else if (planCode.includes('PREMIUM') || planCode.includes('PROFESSIONAL') || planCode === 'P3') {
      leadLimit = 1000;
    } else if (planCode.includes('TRIAL') || planCode === 'P1') {
      leadLimit = 100;
    } else if (planCode.includes('ENTERPRISE') || planCode === 'P4') {
      leadLimit = 999999;
    }

    if (leads.length >= leadLimit) {
      const errorMsg = `Plan limit reached: Your subscription plan restricts you to a maximum of ${leadLimit.toLocaleString()} leads.`;
      alert(errorMsg);
      addNotification(errorMsg, 'warning');
      return;
    }

    try {
      const payload = { ...formData };
      if (isSchools) {
        if (formData.assigned_to) {
          payload.status = 'ASSIGNED';
        } else {
          payload.status = 'NEW';
        }
      }
      if (isRealEstate) {
        payload.status = 'PROPERTY_ENQUIRY';
        payload.remarks = `Configuration: ${formData.configuration}\nPurpose: ${formData.purpose}\nTimeline: ${formData.timeline}\nPriority: ${formData.priority}\nPreferred Location: ${formData.preferred_location}\n\nAdditional Requirements:\n${formData.remarks}`;
      }
      if (isTravel) {
        // Business Rules Validations
        if (formData.departure_date && formData.return_date) {
          if (new Date(formData.departure_date) >= new Date(formData.return_date)) {
            addNotification('Departure Date must be earlier than Return Date.', 'danger');
            return;
          }
        }
        if (formData.estimated_budget && !/^\d+$/.test(formData.estimated_budget)) {
          addNotification('Estimated Budget must accept only numeric values.', 'danger');
          return;
        }

        payload.status = 'TRAVEL_ENQUIRY';
        const pkg = tourPackagesList.find(p => p.id === formData.preferred_package_id);
        
        let calculatedDuration = '7';
        if (formData.departure_date && formData.return_date) {
          const diffTime = Math.abs(new Date(formData.return_date) - new Date(formData.departure_date));
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          calculatedDuration = diffDays.toString();
        }

        payload.requirements = {
          destination: formData.destination,
          travel_type: formData.travel_type,
          departure_date: formData.departure_date,
          return_date: formData.return_date,
          start_date: formData.departure_date,
          duration: calculatedDuration,
          travelers_count: formData.travelers_count,
          budget: formData.estimated_budget,
          recommended_package: pkg || null,
          notes: formData.remarks
        };
        // Compatibility
        payload.course_interested = formData.destination;
      }
      const res = await apiService.createLead(payload);
      setLeads(prev => [res, ...prev]);
      setShowAddModal(false);
      addNotification(`New ${isSchools ? 'Student Enquiry' : t('Lead')} ${res.name} added (Score: ${res.score})`, 'success');
      setFormData(initialFormData);
      setDuplicateWarning(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditClick = (lead) => {
    setCurrentEditId(lead.id);
    const standardOptions = ['Enterprise CRM Suite', 'Custom SaaS Platform', 'API Growth Plan', 'Professional CRM Plan', 'Standard Cloud Infrastructure', ''];
    const isCustom = !standardOptions.includes(lead.course_interested || '');
    setIsCustomProductInterestEdit(isCustom);
    setEditFormData({
      name: lead.name || '',
      email: lead.email || '',
      phone: lead.phone || '',
      company_name: lead.company_name || '',
      status: lead.status || 'NEW',
      source: lead.source || 'Website',
      course_interested: lead.course_interested || '',
      academic_year: lead.academic_year || '',
      parent_name: lead.parent_name || '',
      parent_mobile: lead.parent_mobile || '',
      city: lead.city || '',
      remarks: lead.remarks || '',
      assigned_counselor: lead.assigned_counselor || '',
      assigned_to: lead.assigned_to || ''
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiService.updateLead(currentEditId, editFormData);
      setLeads(prev => prev.map(l => l.id === currentEditId ? { ...l, ...res } : l));
      setShowEditModal(false);
      addNotification(`Enquiry for ${res.name} updated successfully`, 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete lead ${name}?`)) {
      try {
        await apiService.deleteLead(id);
        setLeads(prev => prev.filter(l => l.id !== id));
        addNotification(`Lead ${name} removed`, 'info');
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleImportSubmit = async () => {
    // Basic CSV parser
    const lines = csvText.split('\n');
    const importedLeads = [];

    // Skip headers
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i]) continue;
      const parts = lines[i].split(',');
      if (parts.length >= 2) {
        importedLeads.push({
          name: parts[0],
          email: parts[1],
          phone: parts[2] || '',
          company_name: parts[3] || '',
          status: parts[4] || 'NEW',
          source: parts[5] || 'CSV Import'
        });
      }
    }

    try {
      await apiService.importLeads(importedLeads);
      setShowImportModal(false);
      fetchLeads();
      addNotification(`Successfully imported ${importedLeads.length} leads`, 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const currentCounselor = counselors.find(emp => emp.email === user?.email);
  const currentCounselorName = currentCounselor ? currentCounselor.name : (user ? `${user.first_name} ${user.last_name}` : '');

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(search.toLowerCase()) ||
      lead.email.toLowerCase().includes(search.toLowerCase()) ||
      (lead.company_name && lead.company_name.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = filterStatus === 'ALL' || lead.status === filterStatus;

    // Filter leads if Counselor role is active
    if (activeRole === 'SALES_EXECUTIVE') {
      const isAssigned = lead.assigned_to === user?.id ||
        lead.assigned_to_details?.email === user?.email ||
        lead.assigned_counselor === currentCounselorName;
      
      const isUnassignedNewLead = !lead.assigned_to && !lead.assigned_counselor && 
        (lead.status === 'PROPERTY_ENQUIRY' || lead.status === 'NEW_LEAD' || lead.status === 'NEW');

      return matchesSearch && matchesStatus && (isAssigned || isUnassignedNewLead);
    }
    return matchesSearch && matchesStatus;
  });

  const hasAssignmentColumn = isRealEstate && (activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN');
  const hasAIFeatures = activePlan === 'ENTERPRISE' || activePlan === 'PREMIUM';
  const tableColSpan = (isSchools ? 7 : (hasAssignmentColumn ? 6 : 5)) - (hasAIFeatures ? 0 : 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Action Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '12px', flex: 1, maxWidth: '400px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder={`Search ${t('Leads').toLowerCase()}, email, company...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '36px' }}
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="form-input"
            style={{ width: '150px' }}
          >
            <option value="ALL">All Status</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="QUALIFIED">Qualified</option>
            <option value="PROPOSAL_SENT">Proposal Sent</option>
            <option value="NEGOTIATION">Negotiation</option>
            <option value="WON">Won</option>
            <option value="LOST">Lost</option>
          </select>
        </div>

        {!isReadOnly && canAddLead && (
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => setShowImportModal(true)}
              className="btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Upload size={16} />
              <span>CSV Import</span>
            </button>

            <button
              onClick={() => { setIsCustomProductInterestAdd(false); setShowAddModal(true); }}
              className="btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              <span>Add {t('Lead')}</span>
            </button>
          </div>
        )}
      </div>

      {/* Leads Table */}
      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            {isSchools ? (
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <th style={{ padding: '16px 20px' }}>Student Name & Course</th>
                <th style={{ padding: '16px 20px' }}>Student Contacts</th>
                <th style={{ padding: '16px 20px' }}>Parent Info</th>
                <th style={{ padding: '16px 20px' }}>Academic Year & City</th>
                {hasAIFeatures && <th style={{ padding: '16px 20px' }}>AI Lead Score & Insights</th>}
                <th style={{ padding: '16px 20px' }}>Status</th>
                <th style={{ padding: '16px 20px' }}>Actions</th>
              </tr>
            ) : (
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <th style={{ padding: '16px 20px' }}>Name / Company</th>
                <th style={{ padding: '16px 20px' }}>Contact Info</th>
                {hasAssignmentColumn && (
                  <th style={{ padding: '16px 20px' }}>Assignment Status</th>
                )}
                {hasAIFeatures && <th style={{ padding: '16px 20px' }}>AI Lead Score & Insights</th>}
                <th style={{ padding: '16px 20px' }}>Status</th>
                <th style={{ padding: '16px 20px' }}>Actions</th>
              </tr>
            )}
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={tableColSpan} style={{ textAlign: 'center', padding: '40px' }}>Loading leads repository...</td>
              </tr>
            ) : filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={tableColSpan} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No matching leads found.</td>
              </tr>
            ) : filteredLeads.map((lead) => (
              <tr key={lead.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem', transition: 'var(--transition-smooth)' }}>
                {isSchools ? (
                  <>
                    <td style={{ padding: '16px 20px' }}>
                      <p style={{ fontWeight: 600 }}>{lead.name}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'rgba(59,130,246,0.1)', padding: '2px 6px', borderRadius: '4px', display: 'inline-block', marginTop: '4px' }}>
                        {lead.course_interested || 'General Admission'}
                      </span>
                      {(lead.assigned_to_details || lead.assigned_counselor) && (
                        <div style={{ marginTop: '4px' }}>
                          <span style={{ fontSize: '0.72rem', color: 'var(--accent-success)', background: 'rgba(16,185,129,0.1)', padding: '2px 6px', borderRadius: '4px', display: 'inline-block' }}>
                            👤 Counselor: {lead.assigned_to_details
                              ? `${lead.assigned_to_details.first_name || ''} ${lead.assigned_to_details.last_name || ''}`.trim() || lead.assigned_to_details.email
                              : lead.assigned_counselor}
                          </span>
                        </div>
                      )}
                      {lead.ai_priority && (
                        <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                          <span style={{
                            fontSize: '0.65rem',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: lead.ai_priority === 'HIGH' ? 'rgba(239,68,68,0.1)' : lead.ai_priority === 'MEDIUM' ? 'rgba(245,158,11,0.1)' : 'rgba(59,130,246,0.1)',
                            color: lead.ai_priority === 'HIGH' ? 'var(--accent-danger)' : lead.ai_priority === 'MEDIUM' ? 'var(--accent-warning)' : 'var(--accent-primary)',
                            fontWeight: 'bold'
                          }}>
                            AI: {lead.ai_priority}
                          </span>
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <p>{lead.email}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{lead.phone || 'No Phone'}</span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <p style={{ fontWeight: 500 }}>{lead.parent_name || 'N/A'}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{lead.parent_mobile || 'No Parent Mobile'}</span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <p>{lead.academic_year || 'N/A'}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{lead.city || 'N/A'}</span>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ padding: '16px 20px' }}>
                      <p style={{ fontWeight: 600 }}>{lead.name}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{lead.company_name || 'No Company'}</span>
                      {(lead.assigned_to_details || lead.assigned_counselor) && !hasAssignmentColumn && (
                        <div style={{ marginTop: '4px' }}>
                          <span style={{ fontSize: '0.72rem', color: 'var(--accent-success)', background: 'rgba(16,185,129,0.1)', padding: '2px 6px', borderRadius: '4px', display: 'inline-block' }}>
                            👤 Counselor: {lead.assigned_to_details
                              ? `${lead.assigned_to_details.first_name || ''} ${lead.assigned_to_details.last_name || ''}`.trim() || lead.assigned_to_details.email
                              : lead.assigned_counselor}
                          </span>
                        </div>
                      )}
                      {lead.ai_priority && (
                        <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                          <span style={{
                            fontSize: '0.65rem',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: lead.ai_priority === 'HIGH' ? 'rgba(239,68,68,0.1)' : lead.ai_priority === 'MEDIUM' ? 'rgba(245,158,11,0.1)' : 'rgba(59,130,246,0.1)',
                            color: lead.ai_priority === 'HIGH' ? 'var(--accent-danger)' : lead.ai_priority === 'MEDIUM' ? 'var(--accent-warning)' : 'var(--accent-primary)',
                            fontWeight: 'bold',
                            border: lead.ai_priority === 'HIGH' ? '1px solid rgba(239,68,68,0.2)' : '1px solid transparent'
                          }}>
                            AI PRIORITY: {lead.ai_priority}
                          </span>
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <p>{lead.email}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{lead.phone || 'No Phone'}</span>
                    </td>
                  </>
                )}
                {hasAssignmentColumn && (
                  <td style={{ padding: '16px 20px' }}>
                    <select
                      value={lead.assigned_to || lead.assigned_to_details?.id || ''}
                      onChange={async (e) => {
                        const val = e.target.value;
                        const emp = counselors.find(c => c.id === val);
                        const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                        try {
                          const res = await apiService.updateLead(lead.id, {
                            assigned_to: val || null,
                            assigned_counselor: empName || ''
                          });
                          setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, ...res } : l));
                          addNotification(`Lead assigned to ${empName || 'Unassigned'}`, 'success');
                        } catch (err) {
                          console.error(err);
                          addNotification('Failed to update lead assignment', 'danger');
                        }
                      }}
                      className="form-input"
                      style={{ fontSize: '0.8rem', padding: '4px 8px', width: '100%', minWidth: '160px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}
                    >
                      <option value="">Unassigned</option>
                      {counselors.filter(c => c.role === 'SALES_EXECUTIVE').map(c => {
                        const cName = c.name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.email;
                        return <option key={c.id} value={c.id}>{cName}</option>;
                      })}
                    </select>
                  </td>
                )}
                {hasAIFeatures && (
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{
                          width: '32px',
                          height: '24px',
                          borderRadius: '4px',
                          background: lead.score > 75 ? 'rgba(16,185,129,0.15)' : lead.score > 45 ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
                          color: lead.score > 75 ? 'var(--accent-success)' : lead.score > 45 ? 'var(--accent-warning)' : 'var(--accent-danger)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          fontWeight: 700
                        }}>
                          {lead.score}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>({lead.ai_conversion_probability || 50}% Conv. Prob)</span>
                      </div>
                      {lead.temperature && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}>
                          <span style={{
                            color: lead.temperature === 'HOT' ? 'var(--accent-danger)' : lead.temperature === 'WARM' ? 'var(--accent-warning)' : 'var(--accent-primary)',
                            fontWeight: 600
                          }}>
                            {lead.temperature === 'HOT' ? '🔥 HOT' : lead.temperature === 'WARM' ? '☀️ WARM' : '❄️ COLD'}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>- {lead.qualification_status}</span>
                        </div>
                      )}
                    </div>
                  </td>
                )}
                <td style={{ padding: '16px 20px' }}>
                  <span className={`badge badge-${lead.status.toLowerCase().replace('_', '')}`}>
                    {lead.status.replace('_', ' ')}
                  </span>
                </td>
                <td style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    {hasAIFeatures && (
                      <button
                        onClick={() => setSelectedLeadForAI(lead)}
                        style={{ background: 'transparent', border: 'none', color: '#c084fc', cursor: 'pointer' }}
                        title="AI Insights Power Hub"
                      >
                        <Zap size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedLeadForWorkflow(lead)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer' }}
                      title={isHospitals ? "Patient Treatment Lifecycle Workflow" : isRealEstate ? "Real Estate Deal Lifecycle Workflow" : isTravel ? "Travel Booking Lifecycle Workflow" : (isSchools ? "Admission Workflow Process" : "SaaS Customer Lifecycle Workflow")}
                    >
                      {isRealEstate ? <Home size={16} /> : isTravel ? <Globe size={16} /> : <Award size={16} />}
                    </button>
                    {!isReadOnly && canAddLead ? (
                      <>
                        <button
                          onClick={() => handleEditClick(lead)}
                          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                          title="Edit Enquiry"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(lead.id, lead.name)}
                          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                          title="Delete Enquiry"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>View Only</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Lead Modal */}
      {showAddModal && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '600px', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>
              {isSchools ? 'Add New Student Enquiry' : 'Add New Lead'}
            </h3>

            {duplicateWarning && (
              <div style={{
                background: 'rgba(245,158,11,0.1)', border: '1px solid var(--accent-warning)',
                borderRadius: '8px', padding: '10px 14px', marginBottom: '16px',
                display: 'flex', alignItems: 'center', gap: '10px'
              }}>
                <AlertTriangle size={18} style={{ color: 'var(--accent-warning)' }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                  Duplicate Warning: A lead with this email already exists!
                </span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {isSchools ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Student Name *</label>
                      <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="form-input" placeholder="e.g. Alex Smith" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Mobile Number *</label>
                      <input type="text" name="phone" required value={formData.phone} onChange={handleInputChange} className="form-input" placeholder="e.g. +91 98765 43210" />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email</label>
                      <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="form-input" placeholder="e.g. student@school.com" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Course Interested *</label>
                      <select
                        name="course_interested"
                        required
                        value={formData.course_interested}
                        onChange={handleInputChange}
                        className="form-input"
                      >
                        <option value="">Select Course</option>
                        {availableCourses.map(c => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Academic Year</label>
                      <input type="text" name="academic_year" value={formData.academic_year} onChange={handleInputChange} className="form-input" placeholder="e.g. 2026-2027" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City</label>
                      <input type="text" name="city" value={formData.city} onChange={handleInputChange} className="form-input" placeholder="e.g. Mumbai" />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Parent Name</label>
                      <input type="text" name="parent_name" value={formData.parent_name} onChange={handleInputChange} className="form-input" placeholder="e.g. John Smith" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Parent Mobile Number</label>
                      <input type="text" name="parent_mobile" value={formData.parent_mobile} onChange={handleInputChange} className="form-input" placeholder="e.g. +91 98765 43211" />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Source *</label>
                      <select name="source" required value={formData.source} onChange={handleInputChange} className="form-input">
                        <option value="Website">Website</option>
                        <option value="Referral">Referral</option>
                        <option value="Partner">Partner</option>
                        <option value="Cold Call">Cold Call</option>
                        <option value="Walk-In">Walk-In</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Status</label>
                      <select name="status" value={formData.status} onChange={handleInputChange} className="form-input">
                        <option value="NEW">New</option>
                        <option value="CONTACTED">Contacted</option>
                        <option value="QUALIFIED">Qualified</option>
                        <option value="PROPOSAL_SENT">Proposal Sent</option>
                        <option value="NEGOTIATION">Negotiation</option>
                        <option value="WON">Won (Enrolled)</option>
                        <option value="LOST">Lost</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Assigned Counselor</label>
                    <select 
                      name="assigned_to" 
                      value={formData.assigned_to || ''} 
                      onChange={(e) => {
                        const val = e.target.value;
                        const emp = counselors.find(c => c.id === val);
                        const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                        setFormData(prev => ({ 
                          ...prev, 
                          assigned_to: val,
                          assigned_counselor: empName 
                        }));
                      }} 
                      className="form-input"
                      disabled={activeRole === 'SALES_EXECUTIVE'}
                    >
                      <option value="">Unassigned</option>
                      {counselors.map(emp => {
                        const empName = emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || emp.email;
                        return (
                          <option key={emp.id} value={emp.id}>{empName} ({translateRole(emp.role)})</option>
                        );
                      })}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Remarks</label>
                    <textarea name="remarks" value={formData.remarks} onChange={handleInputChange} className="form-input" rows="3" placeholder="Add student preferences, scholarship inquiry, hostel requirement, etc." />
                  </div>
                </>
              ) : isTravel ? (
                <>
                  {/* SECTION 1: Customer Information */}
                  <div>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '10px' }}>Customer Information</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customer Name *</label>
                        <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="form-input" placeholder="John Smith" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email Address *</label>
                        <input type="email" name="email" required value={formData.email} onChange={handleInputChange} className="form-input" placeholder="john.smith@gmail.com" style={{ width: '100%' }} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Mobile Number *</label>
                        <input type="text" name="phone" required value={formData.phone} onChange={handleInputChange} className="form-input" placeholder="+91 9876543210" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City</label>
                        <input type="text" name="city" value={formData.city} onChange={handleInputChange} className="form-input" placeholder="Chennai" style={{ width: '100%' }} />
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: Travel Requirements */}
                  <div style={{ marginTop: '10px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '10px' }}>Travel Requirements</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Destination *</label>
                        <input type="text" name="destination" required value={formData.destination} onChange={handleInputChange} className="form-input" placeholder="Dubai" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Travel Type *</label>
                        <select name="travel_type" value={formData.travel_type} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                          <option value="Domestic">Domestic</option>
                          <option value="International">International</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Departure Date *</label>
                        <input type="date" name="departure_date" required value={formData.departure_date} onChange={handleInputChange} className="form-input" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Return Date *</label>
                        <input type="date" name="return_date" required value={formData.return_date} onChange={handleInputChange} className="form-input" style={{ width: '100%' }} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Number of Travelers *</label>
                        <input type="text" name="travelers_count" required value={formData.travelers_count} onChange={handleInputChange} className="form-input" placeholder="2 Adults, 1 Child" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Estimated Budget (₹)</label>
                        <input type="text" name="estimated_budget" value={formData.estimated_budget} onChange={handleInputChange} className="form-input" placeholder="150000" style={{ width: '100%' }} />
                      </div>
                    </div>
                    <div style={{ marginTop: '12px' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Preferred Package</label>
                      <select name="preferred_package_id" value={formData.preferred_package_id} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                        <option value="">-- Select Package --</option>
                        {(Array.isArray(tourPackagesList) ? tourPackagesList : []).filter(p => p.status !== 'DECLINED').map(p => (
                          <option key={p.id} value={p.id}>{p.project_name || p.name || 'Tour Package'} (₹{(p.total || 0).toLocaleString('en-IN')})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* SECTION 3: Lead Information */}
                  <div style={{ marginTop: '10px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '10px' }}>Lead Information</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Source *</label>
                        <select name="source" value={formData.source} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                          <option value="Website">Website</option>
                          <option value="Walk-in">Walk-in</option>
                          <option value="Phone Call">Phone Call</option>
                          <option value="WhatsApp">WhatsApp</option>
                          <option value="Facebook">Facebook</option>
                          <option value="Instagram">Instagram</option>
                          <option value="Referral">Referral</option>
                          <option value="Travel Portal">Travel Portal</option>
                          <option value="Existing Customer">Existing Customer</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Status *</label>
                        <select name="status" value={formData.status} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                          <option value="TRAVEL_ENQUIRY">Enquiry / New</option>
                          <option value="NEW">New</option>
                          <option value="CONTACTED">Contacted</option>
                          <option value="QUALIFIED">Qualified</option>
                          <option value="PROPOSAL_SENT">Proposal Sent</option>
                          <option value="TRAVEL_BOOKING_REQUESTED">Booking Requested</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Assigned Travel Agent</label>
                        <select
                          name="assigned_to"
                          value={formData.assigned_to || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            const emp = (Array.isArray(counselors) ? counselors : []).find(c => c.id === val);
                            const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                            setFormData(prev => ({
                              ...prev,
                              assigned_to: val,
                              assigned_counselor: empName
                            }));
                          }}
                          className="form-input"
                          style={{ width: '100%' }}
                          disabled={activeRole === 'SALES_EXECUTIVE'}
                        >
                          <option value="">Unassigned</option>
                          {(Array.isArray(counselors) ? counselors : []).filter(c => c.role === 'SALES_EXECUTIVE').map(emp => {
                            const empName = emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || emp.email;
                            return (
                              <option key={emp.id} value={emp.id}>{empName}</option>
                            );
                          })}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 4: Additional Requirements */}
                  <div style={{ marginTop: '10px', marginBottom: '14px' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Additional Requirements</label>
                    <textarea name="remarks" value={formData.remarks} onChange={handleInputChange} className="form-input" rows="3" placeholder="Customer prefers a 4-star hotel near Downtown Dubai..." style={{ width: '100%' }} />
                  </div>
                </>
              ) : isRealEstate ? (
                <>
                  {/* SECTION 1: Customer Information */}
                  <div>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '10px' }}>Customer Information</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customer Name *</label>
                        <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="form-input" placeholder="e.g. Alex Rivera" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Mobile Number *</label>
                        <input type="text" name="phone" required value={formData.phone} onChange={handleInputChange} className="form-input" placeholder="e.g. +91 9876543210" style={{ width: '100%' }} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email Address</label>
                        <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="form-input" placeholder="e.g. alex@gmail.com" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City *</label>
                        <input type="text" name="city" required value={formData.city} onChange={handleInputChange} className="form-input" placeholder="e.g. Bangalore" style={{ width: '100%' }} />
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: Property Requirement */}
                  <div style={{ marginTop: '10px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '10px' }}>Property Requirement</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Property Type *</label>
                        <select name="property_type_interest" value={formData.property_type_interest} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                          <option value="Flat">Flat</option>
                          <option value="Villa">Villa</option>
                          <option value="Plot">Plot</option>
                          <option value="Commercial Office">Commercial Office</option>
                          <option value="Retail Shop">Retail Shop</option>
                          <option value="Warehouse">Warehouse</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Preferred Location *</label>
                        <input type="text" name="preferred_location" required value={formData.preferred_location} onChange={handleInputChange} className="form-input" placeholder="e.g. Whitefield, Bangalore" style={{ width: '100%' }} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Budget Range (₹) *</label>
                        <input type="text" name="budget_range" required value={formData.budget_range} onChange={handleInputChange} className="form-input" placeholder="e.g. ₹80,00,000 - ₹1,00,00,000" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Configuration</label>
                        <select name="configuration" value={formData.configuration} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                          <option value="1 BHK">1 BHK</option>
                          <option value="2 BHK">2 BHK</option>
                          <option value="3 BHK">3 BHK</option>
                          <option value="4 BHK">4 BHK</option>
                          <option value="Villa">Villa</option>
                          <option value="Plot">Plot</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Purpose *</label>
                        <select name="purpose" value={formData.purpose} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                          <option value="Buy">Buy</option>
                          <option value="Invest">Invest</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Expected Purchase Timeline</label>
                        <select name="timeline" value={formData.timeline} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                          <option value="Immediately">Immediately</option>
                          <option value="Within 1 Month">Within 1 Month</option>
                          <option value="Within 3 Months">Within 3 Months</option>
                          <option value="Within 6 Months">Within 6 Months</option>
                          <option value="Just Exploring">Just Exploring</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 3: Lead Management */}
                  <div style={{ marginTop: '10px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '10px' }}>Lead Management</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Source *</label>
                        <select name="source" value={formData.source} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                          <option value="Website">Website</option>
                          <option value="Property Portal">Property Portal</option>
                          <option value="Walk-in">Walk-in</option>
                          <option value="Referral">Referral</option>
                          <option value="Facebook">Facebook</option>
                          <option value="Instagram">Instagram</option>
                          <option value="Google Ads">Google Ads</option>
                          <option value="Phone Call">Phone Call</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Status</label>
                        <input type="text" readOnly className="form-input" value="New" style={{ width: '100%', background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)' }} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Assigned Property Consultant</label>
                        <select
                          name="assigned_to"
                          value={formData.assigned_to || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            const emp = counselors.find(c => c.id === val);
                            const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                            setFormData(prev => ({
                              ...prev,
                              assigned_to: val,
                              assigned_counselor: empName
                            }));
                          }}
                          className="form-input"
                          style={{ width: '100%' }}
                          disabled={activeRole === 'SALES_EXECUTIVE'}
                        >
                          <option value="">Unassigned (Default)</option>
                          {counselors.map(emp => {
                            const empName = emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || emp.email;
                            return (
                              <option key={emp.id} value={emp.id}>{empName}</option>
                            );
                          })}
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Priority</label>
                        <select name="priority" value={formData.priority} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 4: Additional Requirements */}
                  <div style={{ marginTop: '10px' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Additional Requirements</label>
                    <textarea name="remarks" value={formData.remarks} onChange={handleInputChange} className="form-input" rows="3" placeholder="Customer requires a 3 BHK apartment with modular kitchen..." style={{ width: '100%' }} />
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Name *</label>
                      <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="form-input" placeholder="e.g. Alex Rivera" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Work Email *</label>
                      <input type="email" name="email" required value={formData.email} onChange={handleInputChange} className="form-input" placeholder="e.g. alex@company.com" style={{ width: '100%' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Phone Number</label>
                      <input type="text" name="phone" value={formData.phone} onChange={handleInputChange} className="form-input" placeholder="e.g. +1 (555) 019-2834" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Company Name</label>
                      <input type="text" name="company_name" value={formData.company_name} onChange={handleInputChange} className="form-input" placeholder="e.g. Acme Corp" style={{ width: '100%' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Product Interest</label>
                      <select
                        name="course_interested_select"
                        value={isCustomProductInterestAdd ? 'CUSTOM' : formData.course_interested}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'CUSTOM') {
                            setIsCustomProductInterestAdd(true);
                            setFormData(prev => ({ ...prev, course_interested: '' }));
                          } else {
                            setIsCustomProductInterestAdd(false);
                            setFormData(prev => ({ ...prev, course_interested: val }));
                          }
                        }}
                        className="form-input"
                        style={{ width: '100%' }}
                      >
                        <option value="">Select Product/Service</option>
                        <option value="Enterprise CRM Suite">Enterprise CRM Suite</option>
                        <option value="Custom SaaS Platform">Custom SaaS Platform</option>
                        <option value="API Growth Plan">API Growth Plan</option>
                        <option value="Professional CRM Plan">Professional CRM Plan</option>
                        <option value="Standard Cloud Infrastructure">Standard Cloud Infrastructure</option>
                        <option value="CUSTOM">+ Choose Custom Option...</option>
                      </select>
                      {isCustomProductInterestAdd && (
                        <input
                          type="text"
                          required
                          placeholder="Enter custom product interest..."
                          value={formData.course_interested}
                          onChange={(e) => setFormData(prev => ({ ...prev, course_interested: e.target.value }))}
                          className="form-input"
                          style={{ width: '100%', marginTop: '8px' }}
                        />
                      )}
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Estimated Deal Value / Budget</label>
                      <input type="text" name="academic_year" value={formData.academic_year} onChange={handleInputChange} className="form-input" placeholder="e.g. ₹1,20,000" style={{ width: '100%' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Status</label>
                      <select name="status" value={formData.status} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                        <option value="NEW">New</option>
                        <option value="CONTACTED">Contacted</option>
                        <option value="QUALIFIED">Qualified</option>
                        <option value="PROPOSAL_SENT">Proposal Sent</option>
                        <option value="NEGOTIATION">Negotiation</option>
                        <option value="WON">Closed Won</option>
                        <option value="LOST">Closed Lost</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Source</label>
                      <select name="source" value={formData.source} onChange={handleInputChange} className="form-input" style={{ width: '100%' }}>
                        <option value="Website">Website</option>
                        <option value="Referral">Referral</option>
                        <option value="Partner">Partner</option>
                        <option value="Cold Call">Cold Call</option>
                        <option value="Product Demo">Product Demo</option>
                        <option value="Inbound Request">Inbound Request</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Assigned Representative</label>
                      <select
                        name="assigned_to"
                        value={formData.assigned_to || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          const emp = counselors.find(c => c.id === val);
                          const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                          setFormData(prev => ({
                            ...prev,
                            assigned_to: val,
                            assigned_counselor: empName
                          }));
                        }}
                        className="form-input"
                        style={{ width: '100%' }}
                        disabled={activeRole === 'SALES_EXECUTIVE'}
                      >
                        <option value="">Unassigned</option>
                        {counselors.map(emp => {
                          const empName = emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || emp.email;
                          return (
                            <option key={emp.id} value={emp.id}>{empName} ({translateRole(emp.role)})</option>
                          );
                        })}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City</label>
                      <input type="text" name="city" value={formData.city} onChange={handleInputChange} className="form-input" placeholder="e.g. San Francisco" style={{ width: '100%' }} />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Remarks & Requirements</label>
                    <textarea name="remarks" value={formData.remarks} onChange={handleInputChange} className="form-input" rows="3" placeholder="Add specific client requests, timelines, custom integrations, etc." style={{ width: '100%' }} />
                  </div>
                </>
              )}

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{isSchools ? 'Add Student Enquiry' : 'Add Lead'}</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Edit Lead Modal */}
      {showEditModal && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '600px', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>
              {isSchools ? 'Modify Student Enquiry' : 'Modify Lead'}
            </h3>

            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {isSchools ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Student Name *</label>
                      <input type="text" name="name" required value={editFormData.name} onChange={handleEditInputChange} className="form-input" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Mobile Number *</label>
                      <input type="text" name="phone" required value={editFormData.phone} onChange={handleEditInputChange} className="form-input" />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email</label>
                      <input type="email" name="email" value={editFormData.email} onChange={handleEditInputChange} className="form-input" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Course Interested *</label>
                      <select
                        name="course_interested"
                        required
                        value={editFormData.course_interested}
                        onChange={handleEditInputChange}
                        className="form-input"
                      >
                        <option value="">Select Course</option>
                        {availableCourses.map(c => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Academic Year</label>
                      <input type="text" name="academic_year" value={editFormData.academic_year} onChange={handleEditInputChange} className="form-input" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City</label>
                      <input type="text" name="city" value={editFormData.city} onChange={handleEditInputChange} className="form-input" />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Parent Name</label>
                      <input type="text" name="parent_name" value={editFormData.parent_name} onChange={handleEditInputChange} className="form-input" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Parent Mobile Number</label>
                      <input type="text" name="parent_mobile" value={editFormData.parent_mobile} onChange={handleEditInputChange} className="form-input" />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Source *</label>
                      <select name="source" required value={editFormData.source} onChange={handleEditInputChange} className="form-input">
                        <option value="Website">Website</option>
                        <option value="Referral">Referral</option>
                        <option value="Partner">Partner</option>
                        <option value="Cold Call">Cold Call</option>
                        <option value="Walk-In">Walk-In</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Status</label>
                      <select name="status" value={editFormData.status} onChange={handleEditInputChange} className="form-input">
                        <option value="NEW">New</option>
                        <option value="CONTACTED">Contacted</option>
                        <option value="QUALIFIED">Qualified</option>
                        <option value="PROPOSAL_SENT">Proposal Sent</option>
                        <option value="NEGOTIATION">Negotiation</option>
                        <option value="WON">Won (Enrolled)</option>
                        <option value="LOST">Lost</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Assigned Counselor</label>
                    <select
                      name="assigned_to"
                      value={editFormData.assigned_to || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const emp = counselors.find(c => c.id === val);
                        const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                        setEditFormData(prev => ({
                          ...prev,
                          assigned_to: val,
                          assigned_counselor: empName
                        }));
                      }}
                      className="form-input"
                      disabled={activeRole === 'SALES_EXECUTIVE'}
                    >
                      <option value="">Unassigned</option>
                      {counselors.map(emp => {
                        const empName = emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || emp.email;
                        return (
                          <option key={emp.id} value={emp.id}>{empName} ({translateRole(emp.role)})</option>
                        );
                      })}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Remarks</label>
                    <textarea name="remarks" value={editFormData.remarks} onChange={handleEditInputChange} className="form-input" rows="3" />
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Name *</label>
                      <input type="text" name="name" required value={editFormData.name} onChange={handleEditInputChange} className="form-input" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Work Email *</label>
                      <input type="email" name="email" required value={editFormData.email} onChange={handleEditInputChange} className="form-input" style={{ width: '100%' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Phone Number</label>
                      <input type="text" name="phone" value={editFormData.phone} onChange={handleEditInputChange} className="form-input" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Company Name</label>
                      <input type="text" name="company_name" value={editFormData.company_name} onChange={handleEditInputChange} className="form-input" style={{ width: '100%' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Product Interest</label>
                      <select
                        name="course_interested_select"
                        value={isCustomProductInterestEdit ? 'CUSTOM' : editFormData.course_interested}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'CUSTOM') {
                            setIsCustomProductInterestEdit(true);
                            setEditFormData(prev => ({ ...prev, course_interested: '' }));
                          } else {
                            setIsCustomProductInterestEdit(false);
                            setEditFormData(prev => ({ ...prev, course_interested: val }));
                          }
                        }}
                        className="form-input"
                        style={{ width: '100%' }}
                      >
                        <option value="">Select Product/Service</option>
                        <option value="Enterprise CRM Suite">Enterprise CRM Suite</option>
                        <option value="Custom SaaS Platform">Custom SaaS Platform</option>
                        <option value="API Growth Plan">API Growth Plan</option>
                        <option value="Professional CRM Plan">Professional CRM Plan</option>
                        <option value="Standard Cloud Infrastructure">Standard Cloud Infrastructure</option>
                        <option value="CUSTOM">+ Choose Custom Option...</option>
                      </select>
                      {isCustomProductInterestEdit && (
                        <input
                          type="text"
                          required
                          placeholder="Enter custom product interest..."
                          value={editFormData.course_interested}
                          onChange={(e) => setEditFormData(prev => ({ ...prev, course_interested: e.target.value }))}
                          className="form-input"
                          style={{ width: '100%', marginTop: '8px' }}
                        />
                      )}
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Estimated Deal Value / Budget</label>
                      <input type="text" name="academic_year" value={editFormData.academic_year} onChange={handleEditInputChange} className="form-input" style={{ width: '100%' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Status</label>
                      <select name="status" value={editFormData.status} onChange={handleEditInputChange} className="form-input" style={{ width: '100%' }}>
                        <option value="NEW">New</option>
                        <option value="CONTACTED">Contacted</option>
                        <option value="QUALIFIED">Qualified</option>
                        <option value="PROPOSAL_SENT">Proposal Sent</option>
                        <option value="NEGOTIATION">Negotiation</option>
                        <option value="WON">Closed Won</option>
                        <option value="LOST">Closed Lost</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Source</label>
                      <select name="source" value={editFormData.source} onChange={handleEditInputChange} className="form-input" style={{ width: '100%' }}>
                        <option value="Website">Website</option>
                        <option value="Referral">Referral</option>
                        <option value="Partner">Partner</option>
                        <option value="Cold Call">Cold Call</option>
                        <option value="Product Demo">Product Demo</option>
                        <option value="Inbound Request">Inbound Request</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Assigned Representative</label>
                      <select
                        name="assigned_to"
                        value={editFormData.assigned_to || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          const emp = counselors.find(c => c.id === val);
                          const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                          setEditFormData(prev => ({
                            ...prev,
                            assigned_to: val,
                            assigned_counselor: empName
                          }));
                        }}
                        className="form-input"
                        style={{ width: '100%' }}
                        disabled={activeRole === 'SALES_EXECUTIVE'}
                      >
                        <option value="">Unassigned</option>
                        {counselors.map(emp => {
                          const empName = emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || emp.email;
                          return (
                            <option key={emp.id} value={emp.id}>{empName} ({translateRole(emp.role)})</option>
                          );
                        })}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City</label>
                      <input type="text" name="city" value={editFormData.city} onChange={handleEditInputChange} className="form-input" style={{ width: '100%' }} />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Remarks & Requirements</label>
                    <textarea name="remarks" value={editFormData.remarks} onChange={handleEditInputChange} className="form-input" rows="3" style={{ width: '100%' }} />
                  </div>
                </>
              )}

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowEditModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Update</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* CSV Import Modal */}
      {showImportModal && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '12px' }}>CSV Lead Importer</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
              Paste comma-separated values (CSV) matching the columns format below:
            </p>
            <textarea
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="form-input"
              rows={8}
              style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}
            />
            <div style={{ display: 'flex', gap: '12px', marginTop: '16px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowImportModal(false)} className="btn-secondary">Cancel</button>
              <button type="button" onClick={handleImportSubmit} className="btn-primary">Import Leads</button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* 11-Step Admission Workflow Modal */}
      {selectedLeadForWorkflow && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '850px', padding: '28px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '24px' }}>
            
            {!planFeatures.automation ? (
              <div style={{
                textAlign: 'center', padding: '40px 20px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px'
              }}>
                <div style={{
                  width: '60px', height: '60px', borderRadius: '50%',
                  background: 'rgba(239, 68, 68, 0.1)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', color: 'var(--accent-danger)'
                }}>
                  <AlertTriangle size={30} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
                    {isSchools ? 'Admission Workflow Manager Blocked' : 'Workflow Manager Blocked'}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto', lineHeight: '1.6' }}>
                    The Workflow Manager is only available on subscription plans configured with Workflow Automation. Please ask your administrator to upgrade.
                  </p>
                </div>
                <button
                  onClick={() => setSelectedLeadForWorkflow(null)}
                  className="btn-secondary"
                  style={{ padding: '8px 24px', fontSize: '0.85rem', marginTop: '10px' }}
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                {/* Modal Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {isRealEstate ? <Home size={24} style={{ color: 'var(--accent-primary)' }} /> : isTravel ? <Globe size={24} style={{ color: 'var(--accent-primary)' }} /> : <Award size={24} style={{ color: 'var(--accent-primary)' }} />}
                      <span>{isHospitals ? 'Patient Workflow Manager' : isRealEstate ? 'Property Sales Lifecycle Manager' : isTravel ? 'Travel Booking Lifecycle Manager' : (isSchools ? 'Admission Workflow Manager' : 'SaaS Deal Workflow Manager')}</span>
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {isHospitals
                    ? `Coordinate patient treatment lifecycle: ${selectedLeadForWorkflow.name}`
                    : isRealEstate
                    ? `Track property booking negotiations, payments, and possession handovers for: ${selectedLeadForWorkflow.name}`
                    : isTravel
                    ? `Track travel requirements, packages, bookings, reservations, and follow-ups for: ${selectedLeadForWorkflow.name}`
                    : (isSchools 
                      ? `Track, document, and promote student lead: ${selectedLeadForWorkflow.name} (${selectedLeadForWorkflow.course_interested || 'General Admission'})`
                      : `Progress B2B SaaS deal lifecycle: ${selectedLeadForWorkflow.name} (${selectedLeadForWorkflow.course_interested || 'Unspecified Product'})`
                    )}
                </p>
              </div>
              <button
                onClick={() => setSelectedLeadForWorkflow(null)}
                className="btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                Close
              </button>
            </div>

            {/* Step-by-Step Progress Tracker */}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', overflowX: 'auto', padding: '16px 8px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
              {workflowSteps.map((step, idx) => {
                const currentIdx = getStepIndex(selectedLeadForWorkflow.status);
                const isCompleted = idx < currentIdx;
                const isActive = idx === currentIdx;

                return (
                  <div key={step.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, minWidth: '70px', textAlign: 'center' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: isCompleted ? 'var(--accent-success)' : isActive ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)',
                      color: isCompleted || isActive ? '#fff' : 'var(--text-secondary)',
                      border: isActive ? '2px solid #fff' : '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.82rem',
                      fontWeight: 'bold',
                      boxShadow: isActive ? '0 0 10px rgba(59,130,246,0.5)' : 'none',
                      transition: 'var(--transition-smooth)'
                    }}>
                      {isCompleted ? '✓' : idx + 1}
                    </div>
                    <span style={{
                      fontSize: '0.62rem',
                      marginTop: '8px',
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                      maxWidth: '90px',
                      lineHeight: '1.1',
                      textAlign: 'center',
                      wordBreak: 'break-word',
                      display: 'block'
                    }}>
                      {step.label.split('. ')[1]}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Current Status Banner */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Current Stage:</span>
                <span className={`badge badge-${selectedLeadForWorkflow.status.toLowerCase().replace('_', '')}`} style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                  {selectedLeadForWorkflow.status.replace('_', ' ')}
                </span>
              </div>

              {/* Action UI Component based on Step */}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '4px' }}>
                {(() => {
                  const currentIdx = getStepIndex(selectedLeadForWorkflow.status);

                  if (workflowLoading) {
                    return <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Processing workflow transition...</div>;
                  }

                  if (isHospitals) {
                    const status = selectedLeadForWorkflow.status;
                    
                    if (status === 'NEW' || status === 'NEW_LEAD' || status === 'REGISTRATION') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 1: Patient Profile Registration</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            Register patient details to create their digital profile in the Patient Directory.
                          </p>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px' }}>
                            <div>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Blood Group:</span>
                              <select id="wf_blood" className="form-input" style={{ width: '100%' }} defaultValue="O+">
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="O+">O+</option>
                              </select>
                            </div>
                            <div>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Gender:</span>
                              <select id="wf_gender" className="form-input" style={{ width: '100%' }} defaultValue="Male">
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                              </select>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              const blood = document.getElementById('wf_blood').value;
                              const gender = document.getElementById('wf_gender').value;
                              handleWorkflowAction('BOOKING', { blood_group: blood, gender: gender });
                            }}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Register Patient Profile
                          </button>
                        </div>
                      );
                    }

                    if (status === 'BOOKING') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 2: Appointment Scheduling</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Book a consultation slot with the available doctors.</p>
                          
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '400px' }}>
                            <div>
                              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Select Doctor specialist:</label>
                              <select value={wfDocId} onChange={(e) => setWfDocId(e.target.value)} className="form-input" style={{ width: '100%' }}>
                                <option value="">-- Select Specialist --</option>
                                {doctorsList.map(d => (
                                  <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
                                ))}
                              </select>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                              <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Date:</label>
                                <input type="date" value={wfDate} onChange={(e) => setWfDate(e.target.value)} className="form-input" />
                              </div>
                              <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>TimeSlot:</label>
                                <input type="time" value={wfTime} onChange={(e) => setWfTime(e.target.value)} className="form-input" />
                              </div>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => handleWorkflowAction('CONSULTATION', { doctor: wfDocId, date: wfDate, time: wfTime })}
                            className="btn-primary"
                            disabled={!wfDocId}
                            style={{ alignSelf: 'flex-start', marginTop: '10px' }}
                          >
                            Confirm Appointment
                          </button>
                        </div>
                      );
                    }

                    if (status === 'CONSULTATION') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 3: Consultation Check-In</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Check in the patient into the OPD queue once they arrive at the desk.</p>
                          
                          <button
                            onClick={() => handleWorkflowAction('RECORD_CREATION')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Perform OPD Queue Check-In
                          </button>
                        </div>
                      );
                    }

                    if (status === 'RECORD_CREATION') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 4: Clinical Record Entry</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Input diagnosis and prescribe clinical medications.</p>
                          
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '500px' }}>
                            <div>
                              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Diagnosis *:</label>
                              <input type="text" value={wfDiagnosis} onChange={(e) => setWfDiagnosis(e.target.value)} placeholder="e.g. Chronic Back Pain" className="form-input" />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Prescribed Medicines:</label>
                              <textarea value={wfMeds} onChange={(e) => setWfMeds(e.target.value)} placeholder="e.g. Painkiller 500mg BID" className="form-input" rows="2" />
                            </div>
                          </div>

                          <button
                            onClick={() => handleWorkflowAction('TREATMENT_REVIEW', { diagnosis: wfDiagnosis, prescribed_medicines: wfMeds })}
                            className="btn-primary"
                            disabled={!wfDiagnosis}
                            style={{ alignSelf: 'flex-start', marginTop: '10px' }}
                          >
                            Log Entry & Save Record
                          </button>
                        </div>
                      );
                    }

                    if (status === 'TREATMENT_REVIEW') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 5: Patient Treatment Review</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Verify prescriptions and review patient checkout status before discharge.</p>
                          
                          <button
                            onClick={() => handleWorkflowAction('BILLING')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Approve Checkout & Move to Billing
                          </button>
                        </div>
                      );
                    }

                    if (status === 'BILLING') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 6: Checkout Invoice Computation</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Compute utility bills, pharmacy charges, and discounts.</p>
                          
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', maxWidth: '500px' }}>
                            <div>
                              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Lab Charges (₹):</label>
                              <input type="number" value={wfLabCharges} onChange={(e) => setWfLabCharges(parseFloat(e.target.value) || 0)} className="form-input" />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Pharmacy Charges (₹):</label>
                              <input type="number" value={wfMedCharges} onChange={(e) => setWfMedCharges(parseFloat(e.target.value) || 0)} className="form-input" />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Discount (₹):</label>
                              <input type="number" value={wfDiscount} onChange={(e) => setWfDiscount(parseFloat(e.target.value) || 0)} className="form-input" />
                            </div>
                          </div>

                          <button
                            onClick={() => handleWorkflowAction('PAYMENT_COLLECTION', { lab_charges: wfLabCharges, medicine_charges: wfMedCharges, discount: wfDiscount })}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start', marginTop: '10px' }}
                          >
                            Generate Clinical Bill
                          </button>
                        </div>
                      );
                    }

                    if (status === 'PAYMENT_COLLECTION') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 7: Settle Checkout Fees</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Collect outstanding balances to clear invoice dues.</p>
                          
                          <button
                            onClick={() => handleWorkflowAction('FOLLOW_UP')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Settle Payment (Mark Paid)
                          </button>
                        </div>
                      );
                    }

                    if (status === 'FOLLOW_UP') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 8: Patient Follow-Up</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Ensure patient is recovering and log scheduled follow-up dates.</p>
                          
                          <button
                            onClick={() => handleWorkflowAction('COMPLETED')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Mark Treatment Cycle Completed
                          </button>
                        </div>
                      );
                    }

                    if (status === 'COMPLETED') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--accent-success)' }}>🎉 Patient Treatment Cycle Completed!</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            Patient clinical records have been stored, billing settled, and follow-ups updated.
                          </p>
                        </div>
                      );
                    }

                    return null;
                  }

                  if (isRealEstate) {
                    const status = selectedLeadForWorkflow.status;
                    
                    // Step 1: Property Enquiry
                    if (status === 'NEW' || status === 'NEW_LEAD' || status === 'PROPERTY_ENQUIRY') {
                      const isConsultant = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 1: Property Enquiry</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Log and register new incoming property enquiry details.</p>
                          {isConsultant ? (
                            <button
                              onClick={() => handleWorkflowAction('RE_ALLOCATED')}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start' }}
                            >
                              Register Enquiry & Move to Allocation
                            </button>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Property Consultants can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    // Step 2: Sales Allocation
                    if (status === 'RE_ALLOCATED') {
                      const isManager = activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 2: Sales Allocation</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Assign a Property Consultant to handle this client's enquiry.</p>
                          {isManager ? (
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                              <select
                                id="workflow_rep_select"
                                className="form-input"
                                style={{ maxWidth: '280px' }}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const emp = counselors.find(c => c.id === val);
                                  const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                                  handleWorkflowAction('REQUIREMENT_DISCUSSION', {
                                    assigned_to: val,
                                    assigned_counselor: empName
                                  });
                                }}
                                defaultValue=""
                              >
                                <option value="" disabled>Select Property Consultant</option>
                                {counselors.filter(c => c.role === 'SALES_EXECUTIVE').map(c => {
                                  const cName = c.name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.email;
                                  return <option key={c.id} value={c.id}>{cName}</option>;
                                })}
                              </select>
                            </div>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Sales Managers or Admins can allocate leads.
                            </p>
                          )}
                        </div>
                      );
                    }

                    // Step 3: Requirement Discussion
                    if (status === 'REQUIREMENT_DISCUSSION') {
                      const isConsultant = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      const isAssignedToMe = selectedLeadForWorkflow.assigned_to === user.id || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

                      // Filter available property units (status = DRAFT represents AVAILABLE)
                      const availableUnits = propertiesList.filter(p => p.status === 'DRAFT');

                      // Filter units matching requirements (fuzzy match by configuration or type)
                      const matchingUnits = availableUnits.filter(p => {
                        const details = p.items?.[0] || {};
                        const typeMatch = !reqPropertyType || (p.project_type || '').toLowerCase() === String(reqPropertyType || '').toLowerCase();
                        const configMatch = !reqConfiguration || (details.configuration || '').toLowerCase() === String(reqConfiguration || '').toLowerCase();
                        return typeMatch || configMatch;
                      });

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
                          <div>
                            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-primary)' }}>📋 Step 3: Requirement Discussion</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Qualify deal details, budget constraints, and preferences through direct conversation.</p>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
                            {/* Left Card: Customer Info (Read-only) */}
                            <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-color)', height: 'fit-content' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px' }}>Customer Profile</h5>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.82rem' }}>
                                <div>
                                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Customer Name</span>
                                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{selectedLeadForWorkflow.name}</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Mobile Number</span>
                                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{selectedLeadForWorkflow.phone || 'N/A'}</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Email Address</span>
                                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{selectedLeadForWorkflow.email}</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Lead Source</span>
                                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{selectedLeadForWorkflow.source || 'Website'}</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Assigned Consultant</span>
                                  <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>
                                    {selectedLeadForWorkflow.assigned_to_details 
                                      ? (`${selectedLeadForWorkflow.assigned_to_details.first_name || ''} ${selectedLeadForWorkflow.assigned_to_details.last_name || ''}`.trim() || selectedLeadForWorkflow.assigned_to_details.email)
                                      : (selectedLeadForWorkflow.assigned_counselor || 'Unassigned')}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Right Card: Discussion Form */}
                            <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid var(--border-color)' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Requirement Form</h5>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div>
                                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Preferred Location *</label>
                                  <input 
                                    type="text" 
                                    disabled={!isAssignedToMe || !isConsultant}
                                    placeholder="e.g. Whitefield" 
                                    value={preferredLocation} 
                                    onChange={(e) => { setPreferredLocation(e.target.value); setRequirementsSaved(false); }} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  />
                                </div>

                                <div>
                                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Property Type *</label>
                                  <select 
                                    disabled={!isAssignedToMe || !isConsultant}
                                    value={reqPropertyType} 
                                    onChange={(e) => { setReqPropertyType(e.target.value); setRequirementsSaved(false); }} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  >
                                    <option value="Flat">Flat</option>
                                    <option value="Villa">Villa</option>
                                    <option value="Plot">Plot</option>
                                    <option value="Commercial Office">Commercial Office</option>
                                    <option value="Retail Shop">Retail Shop</option>
                                  </select>
                                </div>

                                <div>
                                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Configuration *</label>
                                  <select 
                                    disabled={!isAssignedToMe || !isConsultant}
                                    value={reqConfiguration} 
                                    onChange={(e) => { setReqConfiguration(e.target.value); setRequirementsSaved(false); }} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  >
                                    <option value="1 BHK">1 BHK</option>
                                    <option value="2 BHK">2 BHK</option>
                                    <option value="3 BHK">3 BHK</option>
                                    <option value="4 BHK">4 BHK</option>
                                    <option value="Villa">Villa</option>
                                    <option value="Plot">Plot</option>
                                  </select>
                                </div>

                                <div>
                                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Budget Range (₹) *</label>
                                  <input 
                                    type="text" 
                                    disabled={!isAssignedToMe || !isConsultant}
                                    placeholder="e.g. ₹75,00,000 – ₹85,00,000" 
                                    value={reqBudgetRange} 
                                    onChange={(e) => { setReqBudgetRange(e.target.value); setRequirementsSaved(false); }} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  />
                                </div>

                                <div>
                                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Purpose *</label>
                                  <select 
                                    disabled={!isAssignedToMe || !isConsultant}
                                    value={reqPurpose} 
                                    onChange={(e) => { setReqPurpose(e.target.value); setRequirementsSaved(false); }} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  >
                                    <option value="Buy">Buy</option>
                                    <option value="Invest">Invest</option>
                                  </select>
                                </div>

                                <div>
                                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Expected Purchase Timeline</label>
                                  <select 
                                    disabled={!isAssignedToMe || !isConsultant}
                                    value={reqTimeline} 
                                    onChange={(e) => { setReqTimeline(e.target.value); setRequirementsSaved(false); }} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  >
                                    <option value="Immediately">Immediately</option>
                                    <option value="Within 1 Month">Within 1 Month</option>
                                    <option value="Within 3 Months">Within 3 Months</option>
                                    <option value="Within 6 Months">Within 6 Months</option>
                                    <option value="Just Exploring">Just Exploring</option>
                                  </select>
                                </div>
                              </div>

                              {/* Additional Preferences */}
                              <div>
                                <h6 style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>Additional Preferences</h6>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                  <div>
                                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Parking Required</label>
                                    <select 
                                      disabled={!isAssignedToMe || !isConsultant}
                                      value={reqParking} 
                                      onChange={(e) => { setReqParking(e.target.value); setRequirementsSaved(false); }} 
                                      className="form-input" 
                                      style={{ width: '100%' }}
                                    >
                                      <option value="Yes">Yes</option>
                                      <option value="No">No</option>
                                    </select>
                                  </div>
                                  <div>
                                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Preferred Facing</label>
                                    <select 
                                      disabled={!isAssignedToMe || !isConsultant}
                                      value={reqFacing} 
                                      onChange={(e) => { setReqFacing(e.target.value); setRequirementsSaved(false); }} 
                                      className="form-input" 
                                      style={{ width: '100%' }}
                                    >
                                      <option value="Any">Any</option>
                                      <option value="East">East</option>
                                      <option value="West">West</option>
                                      <option value="North">North</option>
                                      <option value="South">South</option>
                                    </select>
                                  </div>
                                </div>

                                <div style={{ marginTop: '14px' }}>
                                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Amenities Required</label>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '0.8rem' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                      <input 
                                        type="checkbox" 
                                        disabled={!isAssignedToMe || !isConsultant}
                                        checked={reqAmenities.clubhouse} 
                                        onChange={(e) => { setReqAmenities(prev => ({ ...prev, clubhouse: e.target.checked })); setRequirementsSaved(false); }} 
                                      />
                                      Clubhouse
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                      <input 
                                        type="checkbox" 
                                        disabled={!isAssignedToMe || !isConsultant}
                                        checked={reqAmenities.gym} 
                                        onChange={(e) => { setReqAmenities(prev => ({ ...prev, gym: e.target.checked })); setRequirementsSaved(false); }} 
                                      />
                                      Gym
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                      <input 
                                        type="checkbox" 
                                        disabled={!isAssignedToMe || !isConsultant}
                                        checked={reqAmenities.pool} 
                                        onChange={(e) => { setReqAmenities(prev => ({ ...prev, pool: e.target.checked })); setRequirementsSaved(false); }} 
                                      />
                                      Swimming Pool
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                      <input 
                                        type="checkbox" 
                                        disabled={!isAssignedToMe || !isConsultant}
                                        checked={reqAmenities.playArea} 
                                        onChange={(e) => { setReqAmenities(prev => ({ ...prev, playArea: e.target.checked })); setRequirementsSaved(false); }} 
                                      />
                                      Children's Play Area
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                      <input 
                                        type="checkbox" 
                                        disabled={!isAssignedToMe || !isConsultant}
                                        checked={reqAmenities.metro} 
                                        onChange={(e) => { setReqAmenities(prev => ({ ...prev, metro: e.target.checked })); setRequirementsSaved(false); }} 
                                      />
                                      Metro Connectivity
                                    </label>
                                  </div>
                                </div>
                              </div>

                              {/* Discussion Notes */}
                              <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Discussion Notes</label>
                                <textarea 
                                  disabled={!isAssignedToMe || !isConsultant}
                                  placeholder="Customer prefers a ready-to-move 3 BHK apartment in Whitefield with covered parking and modern amenities. Budget is up to ₹85 Lakhs and plans to purchase within three months." 
                                  value={discussionNotes} 
                                  onChange={(e) => { setDiscussionNotes(e.target.value); setRequirementsSaved(false); }} 
                                  className="form-input" 
                                  style={{ width: '100%', minHeight: '80px' }}
                                />
                              </div>

                              {/* Action Buttons */}
                              {isConsultant ? (
                                isAssignedToMe ? (
                                  <div style={{ display: 'flex', gap: '12px' }}>
                                    {/* <button
                                      type="button"
                                      onClick={async () => {
                                        addNotification('Saving customer requirements...', 'info');
                                        if (!preferredLocation || !reqBudgetRange) {
                                          addNotification('Preferred Location and Budget Range are required!', 'warning');
                                          return;
                                        }
                                        try {
                                          const reqsPayload = {
                                            saved: true,
                                            preferred_location: preferredLocation,
                                            property_type: reqPropertyType,
                                            configuration: reqConfiguration,
                                            budget_range: reqBudgetRange,
                                            purpose: reqPurpose,
                                            timeline: reqTimeline,
                                            parking: reqParking,
                                            facing: reqFacing,
                                            amenities: reqAmenities,
                                            discussion_notes: discussionNotes
                                          };
                                          const res = await apiService.updateLead(selectedLeadForWorkflow.id, {
                                            requirements: reqsPayload,
                                            budget_range: reqBudgetRange
                                          });
                                          setLeads(prev => prev.map(l => l.id === selectedLeadForWorkflow.id ? { ...l, ...res } : l));
                                          setSelectedLeadForWorkflow(prev => ({ ...prev, ...res }));
                                          setRequirementsSaved(true);
                                          addNotification('Client requirements saved successfully!', 'success');
                                        } catch (err) {
                                          console.error(err);
                                          addNotification('Failed to save requirements.', 'danger');
                                        }
                                      }}
                                      className="btn-secondary"
                                      style={{ border: '1px solid var(--accent-primary)', color: 'var(--accent-primary)' }}
                                    >
                                      Save Requirements
                                    </button> */}
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        addNotification('Processing property recommendations...', 'info');
                                        // Immediately display the table and scroll to it
                                        setShowRecommendationTable(true);
                                        setTimeout(() => {
                                          const el = document.getElementById('recommendation-table-container');
                                          if (el) {
                                            el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                                          }
                                        }, 100);

                                        try {
                                          const reqsPayload = {
                                            saved: true,
                                            preferred_location: preferredLocation,
                                            property_type: reqPropertyType,
                                            configuration: reqConfiguration,
                                            budget_range: reqBudgetRange,
                                            purpose: reqPurpose,
                                            timeline: reqTimeline,
                                            parking: reqParking,
                                            facing: reqFacing,
                                            amenities: reqAmenities,
                                            discussion_notes: discussionNotes
                                          };
                                          const res = await apiService.updateLead(selectedLeadForWorkflow.id, {
                                            requirements: reqsPayload,
                                            budget_range: reqBudgetRange
                                          });
                                          setLeads(prev => prev.map(l => l.id === selectedLeadForWorkflow.id ? { ...l, ...res } : l));
                                          setSelectedLeadForWorkflow(prev => ({ ...prev, ...res }));
                                          setRequirementsSaved(true);
                                        } catch (err) {
                                          console.error(err);
                                          addNotification('Failed to save requirements.', 'danger');
                                        }
                                      }}
                                      className="btn-primary"
                                    >
                                      Recommend Properties
                                    </button>
                                  </div>
                                ) : (
                                  <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                                    ⚠️ Only the assigned Property Consultant can complete this step.
                                  </p>
                                )
                              ) : (
                                <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                                  ⚠️ Only Property Consultants can perform this step.
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Inventory Recommendation Table */}
                          {showRecommendationTable && (
                            <div id="recommendation-table-container" className="glass-panel shadow-lg" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--accent-success)' }}>Matching Available Property Units</h5>
                              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Select units matching customer specifications from available inventory (Listing Status = Available).</p>

                              <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                                  <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                      <th style={{ padding: '10px' }}>Select</th>
                                      <th style={{ padding: '10px' }}>Project Name</th>
                                      <th style={{ padding: '10px' }}>Unit Number</th>
                                      <th style={{ padding: '10px' }}>Property Type</th>
                                      <th style={{ padding: '10px' }}>Configuration</th>
                                      <th style={{ padding: '10px' }}>Area (sqft)</th>
                                      <th style={{ padding: '10px' }}>Selling Price</th>
                                      <th style={{ padding: '10px' }}>Location</th>
                                      <th style={{ padding: '10px' }}>Status</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {matchingUnits.length === 0 ? (
                                      <tr>
                                        <td colSpan="9" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>No available units match the configuration ({reqConfiguration}) or type ({reqPropertyType}).</td>
                                      </tr>
                                    ) : (
                                      matchingUnits.map(unit => {
                                        const details = unit.items?.[0] || {};
                                        const isSelected = selectedRecommendedProperties.includes(unit.id);
                                        return (
                                          <tr key={unit.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '10px' }}>
                                              <input 
                                                type="checkbox" 
                                                checked={isSelected}
                                                onChange={(e) => {
                                                  if (e.target.checked) {
                                                    setSelectedRecommendedProperties(prev => [...prev, unit.id]);
                                                  } else {
                                                    setSelectedRecommendedProperties(prev => prev.filter(id => id !== unit.id));
                                                  }
                                                }}
                                              />
                                            </td>
                                            <td style={{ padding: '10px', fontWeight: 600 }}>{unit.project_name}</td>
                                            <td style={{ padding: '10px' }}>{unit.quote_number}</td>
                                            <td style={{ padding: '10px' }}>{unit.project_type || 'Flat'}</td>
                                            <td style={{ padding: '10px' }}>{details.configuration || '3 BHK'}</td>
                                            <td style={{ padding: '10px' }}>{details.built_up_area || 'N/A'}</td>
                                            <td style={{ padding: '10px', fontWeight: 700 }}>₹{parseFloat(unit.total || 0).toLocaleString('en-IN')}</td>
                                            <td style={{ padding: '10px' }}>{unit.company_address || 'N/A'}</td>
                                            <td style={{ padding: '10px' }}>
                                              <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '12px', background: 'rgba(16,185,129,0.15)', color: 'var(--accent-success)' }}>
                                                AVAILABLE
                                              </span>
                                            </td>
                                          </tr>
                                        );
                                      })
                                    )}
                                  </tbody>
                                </table>
                              </div>

                              <button
                                type="button"
                                disabled={selectedRecommendedProperties.length === 0}
                                onClick={async () => {
                                  try {
                                    const selectedUnitNames = propertiesList
                                      .filter(p => selectedRecommendedProperties.includes(p.id))
                                      .map(p => `${p.project_name} - ${p.quote_number}`)
                                      .join(', ');
                                    
                                    await handleWorkflowAction('PROPERTY_RECOMMENDED', {
                                      remarks: `Recommended properties: ${selectedUnitNames}. Notes: ${discussionNotes}`
                                    });
                                    addNotification('Properties recommended and advanced to Step 4!', 'success');
                                  } catch (err) {
                                    console.error(err);
                                    addNotification('Failed to save recommendations.', 'danger');
                                  }
                                }}
                                className="btn-primary"
                                style={{ alignSelf: 'flex-start' }}
                              >
                                Share Recommendations & Proceed
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    }

                    // Step 4: Property Recommendation
                    if (status === 'PROPERTY_RECOMMENDED') {
                      const isConsultant = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      // Filter out Booked (APPROVED) or Sold (SOLD) properties
                      const availableUnits = propertiesList.filter(p => p.status === 'DRAFT' || p.status === 'SENT');

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 4: Property Recommendation</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Propose property listings matching customer specifications. Excludes units marked as Booked or Sold.</p>
                          
                          {availableUnits.length === 0 ? (
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No available property units in catalog.</p>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                              {availableUnits.map(unit => {
                                const details = unit.items?.[0] || {};
                                return (
                                  <div key={unit.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', padding: '6px 8px', borderBottom: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <input type="checkbox" defaultChecked={false} />
                                      <div>
                                        <span style={{ fontWeight: 600 }}>{unit.project_name} - {unit.quote_number}</span>
                                        <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginLeft: '8px' }}>({details.configuration || 'N/A'}, {details.built_up_area || 'N/A'} sq.ft., {details.facing || 'East'} Facing)</span>
                                      </div>
                                    </div>
                                    <span style={{ fontWeight: 700, color: 'var(--accent-success)' }}>₹{(unit.total || 0).toLocaleString('en-IN')}</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {isConsultant ? (
                            <button
                              onClick={() => handleWorkflowAction('SITE_VISIT_SCHEDULED')}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start', marginTop: '6px' }}
                            >
                              Recommend Selected Properties & Plan Site Visit
                            </button>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Property Consultants can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    // Step 5: Schedule Site Visit
                    if (status === 'SITE_VISIT_SCHEDULED') {
                      const isConsultant = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 5: Schedule Site Visit</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Coordinate with customer to set up physical site tour schedules.</p>
                          {isConsultant ? (
                            <button
                              onClick={() => handleWorkflowAction('SITE_VISIT_COMPLETED', {
                                site_visit_date: new Date().toISOString(),
                                site_visit_status: 'COMPLETED'
                              })}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start' }}
                            >
                              Log Site Visit Tour Completed
                            </button>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Property Consultants can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    // Step 6: Site Visit & Feedback
                    if (status === 'SITE_VISIT_COMPLETED') {
                      const isConsultant = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 6: Site Visit & Feedback</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Conduct the site visit, answer questions, and record customer feedback.</p>
                          {isConsultant ? (
                            <div style={{ display: 'flex', gap: '12px' }}>
                              <button
                                onClick={() => handleWorkflowAction('BOOKING_REQUESTED')}
                                className="btn-primary"
                              >
                                Client Interested (Request Booking)
                              </button>
                              <button
                                onClick={() => handleWorkflowAction('LOST')}
                                className="btn-secondary"
                                style={{ border: '1px solid var(--accent-danger)', color: 'var(--accent-danger)' }}
                              >
                                Not Interested (Close Lead)
                              </button>
                            </div>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Property Consultants can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    // Step 7: Negotiation & Booking Request
                    if (status === 'BOOKING_REQUESTED') {
                      const isConsultant = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      const isAssignedToMe = selectedLeadForWorkflow.assigned_to === user.id || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      
                      const originalPrice = selectedPropertyForBooking ? Number(selectedPropertyForBooking.total || 0) : 0;
                      const negotiatedPriceVal = Number(negotiatedSellingPrice) || 0;
                      const calculatedDiscount = Math.max(0, originalPrice - negotiatedPriceVal);

                      const formatCurrency = (val) => {
                        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
                      };

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
                          <div>
                            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-primary)' }}>🤝 Step 7: Negotiation & Booking Request</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Negotiate the final selling price with the customer and submit a booking request for approval.</p>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                            {/* Left Card: Customer & Property Info (Read-only) */}
                            <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-color)' }}>
                              <div>
                                <h5 style={{ fontWeight: 600, fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '12px' }}>Customer Information</h5>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
                                  <div>
                                    <span style={{ color: 'var(--text-muted)' }}>Customer Name:</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{selectedLeadForWorkflow.name}</span>
                                  </div>
                                  <div>
                                    <span style={{ color: 'var(--text-muted)' }}>Mobile Number:</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{selectedLeadForWorkflow.phone || 'N/A'}</span>
                                  </div>
                                  <div>
                                    <span style={{ color: 'var(--text-muted)' }}>Email Address:</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{selectedLeadForWorkflow.email}</span>
                                  </div>
                                </div>
                              </div>

                              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                                <h5 style={{ fontWeight: 600, fontSize: '0.9rem', paddingBottom: '8px', marginBottom: '12px' }}>Property Details</h5>
                                
                                <div style={{ marginBottom: '12px' }}>
                                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Select Property Unit *</label>
                                  <select 
                                    disabled={!isAssignedToMe || !isConsultant}
                                    value={selectedPropertyForBooking ? selectedPropertyForBooking.id : ''} 
                                    onChange={(e) => {
                                      const matched = propertiesList.find(p => p.id === e.target.value);
                                      setSelectedPropertyForBooking(matched || null);
                                    }} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  >
                                    <option value="">-- Select Property --</option>
                                    {propertiesList.map(p => (
                                      <option key={p.id} value={p.id}>{p.project_name} - {p.quote_number} (₹{p.total.toLocaleString('en-IN')})</option>
                                    ))}
                                  </select>
                                </div>

                                {selectedPropertyForBooking && (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
                                    <div>
                                      <span style={{ color: 'var(--text-muted)' }}>Project:</span>
                                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{selectedPropertyForBooking.project_name}</span>
                                    </div>
                                    <div>
                                      <span style={{ color: 'var(--text-muted)' }}>Unit Number:</span>
                                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{selectedPropertyForBooking.quote_number}</span>
                                    </div>
                                    <div>
                                      <span style={{ color: 'var(--text-muted)' }}>Property Type:</span>
                                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{selectedPropertyForBooking.project_type || 'Flat'}</span>
                                    </div>
                                    <div>
                                      <span style={{ color: 'var(--text-muted)' }}>Configuration:</span>
                                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{selectedPropertyForBooking.items?.[0]?.configuration || '3 BHK'}</span>
                                    </div>
                                    <div>
                                      <span style={{ color: 'var(--text-muted)' }}>Original Selling Price:</span>
                                      <span style={{ fontWeight: 600, color: 'var(--accent-primary)', marginLeft: '6px' }}>{formatCurrency(originalPrice)}</span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Right Card: Negotiation Details */}
                            <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid var(--border-color)' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Negotiation Details</h5>

                              <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Negotiated Selling Price (₹) *</label>
                                <input 
                                  type="number" 
                                  disabled={!isAssignedToMe || !isConsultant}
                                  placeholder="e.g. 7800000" 
                                  value={negotiatedSellingPrice} 
                                  onChange={(e) => setNegotiatedSellingPrice(e.target.value)} 
                                  className="form-input" 
                                  style={{ width: '100%' }}
                                />
                              </div>

                              <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Discount Given (₹)</label>
                                <input 
                                  type="text" 
                                  readOnly
                                  value={formatCurrency(calculatedDiscount)} 
                                  className="form-input" 
                                  style={{ width: '100%', background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)' }}
                                />
                              </div>

                              <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Booking Amount (₹) *</label>
                                <input 
                                  type="number" 
                                  disabled={!isAssignedToMe || !isConsultant}
                                  placeholder="e.g. 200000" 
                                  value={bookingAmount} 
                                  onChange={(e) => setBookingAmount(e.target.value)} 
                                  className="form-input" 
                                  style={{ width: '100%' }}
                                />
                              </div>

                              <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Remarks</label>
                                <textarea 
                                  disabled={!isAssignedToMe || !isConsultant}
                                  placeholder="Type details of negotiation here..." 
                                  value={bookingRemarks} 
                                  onChange={(e) => setBookingRemarks(e.target.value)} 
                                  className="form-input" 
                                  style={{ width: '100%', minHeight: '80px' }}
                                />
                              </div>

                              {isConsultant ? (
                                isAssignedToMe ? (
                                  <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                                    <button
                                      type="button"
                                      onClick={() => setSelectedLeadForWorkflow(null)}
                                      className="btn-secondary"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        if (!selectedPropertyForBooking) {
                                          addNotification('Please select a property unit first!', 'warning');
                                          return;
                                        }
                                        if (!negotiatedSellingPrice || Number(negotiatedSellingPrice) <= 0) {
                                          addNotification('Please enter a valid Negotiated Selling Price!', 'warning');
                                          return;
                                        }
                                        if (!bookingAmount || Number(bookingAmount) <= 0) {
                                          addNotification('Booking Amount must be greater than ₹0!', 'warning');
                                          return;
                                        }
                                        if (Number(bookingAmount) > negotiatedPriceVal) {
                                          addNotification('Booking Amount cannot exceed the Negotiated Selling Price!', 'warning');
                                          return;
                                        }

                                        try {
                                          const bookingDetailsPayload = {
                                            project_name: selectedPropertyForBooking.project_name,
                                            unit_number: selectedPropertyForBooking.quote_number,
                                            property_type: selectedPropertyForBooking.project_type,
                                            configuration: selectedPropertyForBooking.items?.[0]?.configuration || '3 BHK',
                                            original_price: originalPrice,
                                            negotiated_price: negotiatedPriceVal,
                                            discount: calculatedDiscount,
                                            booking_amount: Number(bookingAmount),
                                            remarks: bookingRemarks,
                                            booking_id: "BK-" + Math.floor(100000 + Math.random() * 900000)
                                          };
                                          
                                          const updatedReqs = {
                                            ...selectedLeadForWorkflow.requirements,
                                            booking_details: bookingDetailsPayload
                                          };

                                          await handleWorkflowAction('BOOKING_APPROVED', {
                                            requirements: updatedReqs,
                                            budget_range: negotiatedSellingPrice,
                                            remarks: `Submitted booking request for ${selectedPropertyForBooking.project_name} - ${selectedPropertyForBooking.quote_number} at negotiated price ${formatCurrency(negotiatedPriceVal)}.`
                                          });
                                          addNotification('Booking request submitted to Sales Manager for approval!', 'success');
                                        } catch (err) {
                                          console.error(err);
                                          addNotification('Failed to submit booking request.', 'danger');
                                        }
                                      }}
                                      className="btn-primary"
                                    >
                                      Submit Booking Request
                                    </button>
                                  </div>
                                ) : (
                                  <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                                    ⚠️ Only the assigned Property Consultant can complete this step.
                                  </p>
                                )
                              ) : (
                                <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                                  ⚠️ Only Property Consultants can perform this step.
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // Step 8: Booking Approval
                    if (status === 'BOOKING_APPROVED') {
                      const isManager = activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      
                      const bDet = selectedLeadForWorkflow.requirements?.booking_details || {};
                      
                      const matchedProp = propertiesList.find(p => p.quote_number === bDet.unit_number);
                      const isUnitAvailable = matchedProp ? matchedProp.status === 'DRAFT' : false;

                      const formatCurrency = (val) => {
                        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
                      };

                      const requestDate = selectedLeadForWorkflow.updated_at 
                        ? new Date(selectedLeadForWorkflow.updated_at).toLocaleDateString('en-IN') 
                        : new Date().toLocaleDateString('en-IN');

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
                          <div>
                            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-primary)' }}>✍️ Step 8: Booking Approval</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Review the negotiation terms and verify inventory availability before booking approval.</p>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                            {/* Left Card: Customer & Property Info (Read-only) */}
                            <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-color)' }}>
                              <div>
                                <h5 style={{ fontWeight: 600, fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '12px' }}>Customer & Property Info</h5>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
                                  <div>
                                    <span style={{ color: 'var(--text-muted)' }}>Customer Name:</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{selectedLeadForWorkflow.name}</span>
                                  </div>
                                  <div>
                                    <span style={{ color: 'var(--text-muted)' }}>Mobile Number:</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{selectedLeadForWorkflow.phone || 'N/A'}</span>
                                  </div>
                                  <div>
                                    <span style={{ color: 'var(--text-muted)' }}>Email Address:</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{selectedLeadForWorkflow.email}</span>
                                  </div>
                                  <div style={{ marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Project:</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{bDet.project_name || 'N/A'}</span>
                                  </div>
                                  <div>
                                    <span style={{ color: 'var(--text-muted)' }}>Unit Number:</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{bDet.unit_number || 'N/A'}</span>
                                  </div>
                                  <div>
                                    <span style={{ color: 'var(--text-muted)' }}>Property Type:</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{bDet.property_type || 'N/A'}</span>
                                  </div>
                                  <div>
                                    <span style={{ color: 'var(--text-muted)' }}>Configuration:</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{bDet.configuration || 'N/A'}</span>
                                  </div>
                                  <div>
                                    <span style={{ color: 'var(--text-muted)' }}>Inventory Status:</span>
                                    <span style={{ 
                                      fontWeight: 700, 
                                      marginLeft: '6px', 
                                      color: isUnitAvailable ? 'var(--accent-success)' : 'var(--accent-danger)' 
                                    }}>
                                      {isUnitAvailable ? 'AVAILABLE' : 'RESERVED / SOLD'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Right Card: Booking Negotiation Details */}
                            <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid var(--border-color)' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '12px' }}>Requested Deal Structure</h5>
                              
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>Original Selling Price:</span>
                                  <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{formatCurrency(bDet.original_price || 0)}</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>Requested Selling Price:</span>
                                  <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{formatCurrency(bDet.negotiated_price || 0)}</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>Discount Amount:</span>
                                  <span style={{ fontWeight: 600, color: 'var(--accent-warning)', marginLeft: '6px' }}>{formatCurrency(bDet.discount || 0)}</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>Booking Amount:</span>
                                  <span style={{ fontWeight: 600, color: 'var(--accent-success)', marginLeft: '6px' }}>{formatCurrency(bDet.booking_amount || 0)}</span>
                                </div>
                                <div style={{ marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                                  <span style={{ color: 'var(--text-muted)' }}>Assigned Property Consultant:</span>
                                  <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>
                                    {selectedLeadForWorkflow.assigned_to_details 
                                      ? (`${selectedLeadForWorkflow.assigned_to_details.first_name || ''} ${selectedLeadForWorkflow.assigned_to_details.last_name || ''}`.trim() || selectedLeadForWorkflow.assigned_to_details.email)
                                      : (selectedLeadForWorkflow.assigned_counselor || 'N/A')}
                                  </span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>Booking Request Date:</span>
                                  <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginLeft: '6px' }}>{requestDate}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Manager Review Input */}
                          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', border: '1px solid var(--border-color)' }}>
                            <h5 style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}>Manager Evaluation</h5>
                            
                            <div>
                              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Manager Comments * (Required for Rejection)</label>
                              <textarea 
                                disabled={!isManager}
                                placeholder="Add comments detailing approval justification or rejection reasons..." 
                                value={managerComments} 
                                onChange={(e) => setManagerComments(e.target.value)} 
                                className="form-input" 
                                style={{ width: '100%', minHeight: '80px' }}
                              />
                            </div>

                            {/* Warnings */}
                            {!isUnitAvailable && (
                              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', padding: '12px', borderRadius: '8px', color: 'var(--accent-danger)', fontSize: '0.82rem', fontWeight: 600 }}>
                                ⚠️ Cannot approve: The requested property unit ({bDet.unit_number}) is no longer available in inventory.
                              </div>
                            )}

                            {isManager ? (
                              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (!managerComments.trim()) {
                                      addNotification('Manager comments are required to reject a booking request!', 'warning');
                                      return;
                                    }
                                    try {
                                      const updatedReqs = {
                                        ...selectedLeadForWorkflow.requirements,
                                        manager_comments: managerComments,
                                        rejected: true
                                      };
                                      await handleWorkflowAction('BOOKING_REQUESTED', {
                                        requirements: updatedReqs,
                                        remarks: `Booking request rejected by Manager. Reason: ${managerComments}. Sent back to consultant.`
                                      });
                                      addNotification('Booking request rejected. Lead returned to Negotiation stage.', 'info');
                                    } catch (err) {
                                      console.error(err);
                                      addNotification('Failed to process rejection.', 'danger');
                                    }
                                  }}
                                  className="btn-secondary"
                                  style={{ border: '1px solid var(--accent-danger)', color: 'var(--accent-danger)' }}
                                >
                                  Reject Booking
                                </button>
                                
                                <button
                                  type="button"
                                  disabled={!isUnitAvailable}
                                  onClick={async () => {
                                    try {
                                      // Reserve property in inventory (set status to 'SENT')
                                      if (matchedProp) {
                                        await apiService.updateQuotation(matchedProp.id, {
                                          ...matchedProp,
                                          status: 'SENT'
                                        });
                                        // Refresh local listings catalog
                                        const quoteRes = await apiService.getQuotations();
                                        setPropertiesList(quoteRes);
                                      }

                                      const updatedReqs = {
                                        ...selectedLeadForWorkflow.requirements,
                                        manager_comments: managerComments,
                                        approved: true,
                                        booking_details: {
                                          ...bDet,
                                          booking_id: bDet.booking_id || "BK-" + Math.floor(100000 + Math.random() * 900000)
                                        }
                                      };

                                      await handleWorkflowAction('BOOKING_CONFIRMED', {
                                        requirements: updatedReqs,
                                        remarks: `Booking approved by Manager. Comments: ${managerComments}. Property unit reserved.`
                                      });
                                      addNotification('Booking request approved and unit reserved!', 'success');
                                    } catch (err) {
                                      console.error(err);
                                      addNotification('Failed to approve booking request.', 'danger');
                                    }
                                  }}
                                  className="btn-primary"
                                >
                                  Approve Booking
                                </button>
                              </div>
                            ) : (
                              <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                                ⚠️ Only Sales Managers can perform approval actions.
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    }

                    // Step 9: Booking Payment
                    if (status === 'BOOKING_CONFIRMED') {
                      const isAccounts = activeRole === 'DOCTOR' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 9: Booking Payment</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Generates the booking form/invoice, collects the booking amount, and issues a receipt.</p>
                          {isAccounts ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '320px' }}>
                              <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Collect Booking Amount (₹):</label>
                                <input 
                                  type="number" 
                                  value={negotiatedPrice} 
                                  onChange={(e) => setNegotiatedPrice(e.target.value)} 
                                  className="form-input"
                                />
                              </div>
                              <button
                                onClick={async () => {
                                  try {
                                    // Calculate booking details from Step 7 requirements
                                    const bDet = selectedLeadForWorkflow.requirements?.booking_details || {};
                                    const projName = bDet.project_name || "Oakridge Villas";
                                    const unitNo = bDet.unit_number || "UNIT-402";
                                    const bookingAmt = bDet.booking_amount || parseFloat(negotiatedPrice) || 150000;
                                    const budgetPrice = bDet.negotiated_price || 7800000;
                                    const bookingId = bDet.booking_id || "BK-" + Math.floor(100000 + Math.random() * 900000);

                                    const custRes = await apiService.createCustomer({
                                      lead: selectedLeadForWorkflow.id,
                                      name: selectedLeadForWorkflow.name,
                                      email: selectedLeadForWorkflow.email,
                                      phone: selectedLeadForWorkflow.phone || '9999999999',
                                      handover_status: 'PENDING',
                                      outstanding_balance: budgetPrice - bookingAmt,
                                      notes: 'Client converted via Real Estate sales pipeline.',
                                      company_details: {
                                        assigned_rep: selectedLeadForWorkflow.assigned_to,
                                        assigned_rep_name: selectedLeadForWorkflow.assigned_counselor,
                                        project_name: projName,
                                        unit_number: unitNo,
                                        booking_id: bookingId,
                                        property_price: budgetPrice,
                                        total_paid: bookingAmt,
                                        outstanding_balance: budgetPrice - bookingAmt,
                                        payment_history: [{
                                          stage: 'Booking Amount',
                                          amount: bookingAmt,
                                          date: new Date().toISOString().split('T')[0],
                                          mode: 'Bank Transfer',
                                          reference: 'BK' + Math.floor(100000 + Math.random() * 900000),
                                          remarks: 'Initial Booking Payment'
                                        }]
                                      }
                                    });

                                    await apiService.createInvoice({
                                      lead: selectedLeadForWorkflow.id,
                                      customer: custRes.id,
                                      customer_name: selectedLeadForWorkflow.name,
                                      items: [{ name: `Booking Amount - Property Unit Reservation`, qty: 1, price: bookingAmt }],
                                      subtotal: bookingAmt,
                                      tax: 0,
                                      total: bookingAmt,
                                      status: 'PAID',
                                      invoice_number: "INV-" + Math.floor(100000 + Math.random() * 900000),
                                      due_date: new Date().toISOString()
                                    });

                                    addNotification(`Booking payment of ₹${bookingAmt.toLocaleString('en-IN')} recorded and customer profile created!`, 'success');
                                    handleWorkflowAction('CUSTOMER_HANDOVER');
                                  } catch (err) {
                                    console.error(err);
                                    addNotification('Failed to onboard customer.', 'danger');
                                  }
                                }}
                                className="btn-primary"
                                style={{ alignSelf: 'flex-start', marginTop: '6px' }}
                              >
                                Record Payment & Create Customer Profile
                              </button>
                            </div>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Accounts Executives can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    // Step 10: Customer Onboarding & Handover
                    if (status === 'CUSTOMER_HANDOVER') {
                      const isCRE = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                          <div>
                            <h4 style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                              🎉 Customer Onboarding & Handover
                            </h4>
                            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                              Customer profile has been registered. CRE collects documents, coordinates registration, and assists until possession/handover.
                            </p>
                          </div>

                          {isCRE ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '400px', borderTop: '1px solid var(--border-color)', paddingTop: '14px' }}>
                              
                              {/* Document Checklist */}
                              <div>
                                <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '8px', color: 'var(--text-primary)' }}>
                                  Document Collection Checklist:
                                </label>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', cursor: 'pointer' }}>
                                    <input 
                                      type="checkbox" 
                                      checked={onboardingDocs.aadhar} 
                                      onChange={(e) => setOnboardingDocs(prev => ({ ...prev, aadhar: e.target.checked }))} 
                                    />
                                    Aadhar Card Verified
                                  </label>
                                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', cursor: 'pointer' }}>
                                    <input 
                                      type="checkbox" 
                                      checked={onboardingDocs.pan} 
                                      onChange={(e) => setOnboardingDocs(prev => ({ ...prev, pan: e.target.checked }))} 
                                    />
                                    PAN Card Verified
                                  </label>
                                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', cursor: 'pointer' }}>
                                    <input 
                                      type="checkbox" 
                                      checked={onboardingDocs.bookingForm} 
                                      onChange={(e) => setOnboardingDocs(prev => ({ ...prev, bookingForm: e.target.checked }))} 
                                    />
                                    Signed Booking Form
                                  </label>
                                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', cursor: 'pointer' }}>
                                    <input 
                                      type="checkbox" 
                                      checked={onboardingDocs.addressProof} 
                                      onChange={(e) => setOnboardingDocs(prev => ({ ...prev, addressProof: e.target.checked }))} 
                                    />
                                    Address Proof Collected
                                  </label>
                                </div>
                              </div>

                              {/* Dates & Status */}
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '4px' }}>
                                <div>
                                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Registration Date:</label>
                                  <input 
                                    type="date" 
                                    value={registrationDate} 
                                    onChange={(e) => setRegistrationDate(e.target.value)} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Possession Date:</label>
                                  <input 
                                    type="date" 
                                    value={possessionDate} 
                                    onChange={(e) => setPossessionDate(e.target.value)} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  />
                                </div>
                              </div>

                              <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Handover Status:</label>
                                <select 
                                  value={handoverStatus} 
                                  onChange={(e) => setHandoverStatus(e.target.value)} 
                                  className="form-input" 
                                  style={{ width: '100%' }}
                                >
                                  <option value="PENDING">Pending Documents</option>
                                  <option value="REGISTERED">Agreement Registered</option>
                                  <option value="POSSESSION_COMPLETED">Possession Handed Over</option>
                                  <option value="AFTER_SALES_ACTIVE">After-Sales Support Active</option>
                                </select>
                              </div>

                              <button
                                onClick={async () => {
                                  if (!linkedCustomer) {
                                    addNotification('No linked customer found to update.', 'danger');
                                    return;
                                  }
                                  try {
                                    const updatedDetails = {
                                      ...(linkedCustomer.company_details || {}),
                                      possession_date: possessionDate || null
                                    };
                                    await apiService.updateCustomer(linkedCustomer.id, {
                                      ...linkedCustomer,
                                      handover_status: handoverStatus,
                                      document_collection_status: onboardingDocs,
                                      registration_date: registrationDate || null,
                                      company_details: updatedDetails
                                    });
                                    const updatedLead = await apiService.updateLead(selectedLeadForWorkflow.id, {
                                      status: 'WON'
                                    });
                                    setLeads(prev => prev.map(l => l.id === selectedLeadForWorkflow.id ? { ...l, ...updatedLead } : l));
                                    addNotification('Successfully completed onboarding and marked Lead as WON!', 'success');
                                    setSelectedLeadForWorkflow(null);
                                  } catch (err) {
                                    console.error(err);
                                    addNotification('Failed to update onboarding progress: ' + (err.message || 'Error'), 'danger');
                                  }
                                }}
                                className="btn-primary"
                                style={{ alignSelf: 'flex-start', marginTop: '6px' }}
                              >
                                Save Handover Details
                              </button>
                            </div>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600, borderTop: '1px solid var(--border-color)', paddingTop: '14px' }}>
                              ⚠️ Only Customer Relationship Executives can perform onboarding checklist actions.
                            </p>
                          )}
                        </div>
                      );
                    }
                  }

                  if (isTravel) {
                    const status = selectedLeadForWorkflow.status;
                    const isAgent = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    const isManager = activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    const isSupport = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    const isAssignedToMe = selectedLeadForWorkflow.assigned_to === user.id || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

                    // Step 1: Travel Enquiry
                    if (status === 'NEW' || status === 'NEW_LEAD' || status === 'TRAVEL_ENQUIRY') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--accent-primary)' }}>✈️ Step 1: Travel Enquiry</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Log and register new incoming travel enquiry details.</p>
                          {isAgent ? (
                            <button
                              onClick={() => handleWorkflowAction('TRAVEL_ASSIGNED')}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start' }}
                            >
                              Register Enquiry & Move to Allocation
                            </button>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Travel Agents can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    // Step 2: Lead Assignment
                    if (status === 'TRAVEL_ASSIGNED') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--accent-primary)' }}>👥 Step 2: Lead Assignment</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Assign a Travel Agent to handle this client's travel planning.</p>
                          {isManager ? (
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                              <select
                                className="form-input"
                                style={{ maxWidth: '280px' }}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const emp = counselors.find(c => c.id === val);
                                  const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                                  handleWorkflowAction('TRAVEL_DISCUSSION', {
                                    assigned_to: val,
                                    assigned_counselor: empName
                                  });
                                }}
                                defaultValue=""
                              >
                                <option value="" disabled>Select Travel Agent</option>
                                {counselors.filter(c => c.role === 'SALES_EXECUTIVE').map(c => {
                                  const cName = c.name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.email;
                                  return <option key={c.id} value={c.id}>{cName}</option>;
                                })}
                              </select>
                            </div>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Tour Managers can assign leads.
                            </p>
                          )}
                        </div>
                      );
                    }

                    // Step 3: Requirement Discussion
                    if (status === 'TRAVEL_DISCUSSION') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
                          <div>
                            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-primary)' }}>📋 Step 3: Requirement Discussion</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Understand customer's destination, dates, hotel, and traveler count details.</p>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
                            {/* Customer Profile Card */}
                            <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', border: '1px solid var(--border-color)', height: 'fit-content' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Customer Profile</h5>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.82rem' }}>
                                <div>
                                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Customer Name</span>
                                  <span style={{ fontWeight: 600 }}>{selectedLeadForWorkflow.name}</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Mobile Number</span>
                                  <span style={{ fontWeight: 600 }}>{selectedLeadForWorkflow.phone || 'N/A'}</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Email Address</span>
                                  <span style={{ fontWeight: 600 }}>{selectedLeadForWorkflow.email}</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Assigned Agent</span>
                                  <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>
                                    {selectedLeadForWorkflow.assigned_to_details 
                                      ? (`${selectedLeadForWorkflow.assigned_to_details.first_name || ''} ${selectedLeadForWorkflow.assigned_to_details.last_name || ''}`.trim() || selectedLeadForWorkflow.assigned_to_details.email)
                                      : (selectedLeadForWorkflow.assigned_counselor || 'Unassigned')}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Discussion Form */}
                            <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid var(--border-color)' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.92rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Requirements Form</h5>
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                  <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Destination *</label>
                                  <input 
                                    type="text" 
                                    disabled={!isAssignedToMe || !isAgent}
                                    value={travelDestination} 
                                    onChange={(e) => setTravelDestination(e.target.value)} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                    placeholder="e.g. Switzerland"
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Start Date *</label>
                                  <input 
                                    type="date" 
                                    disabled={!isAssignedToMe || !isAgent}
                                    value={travelStartDate} 
                                    onChange={(e) => setTravelStartDate(e.target.value)} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Duration (Days) *</label>
                                  <input 
                                    type="number" 
                                    disabled={!isAssignedToMe || !isAgent}
                                    value={travelDuration} 
                                    onChange={(e) => setTravelDuration(e.target.value)} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Number of Travelers *</label>
                                  <input 
                                    type="text" 
                                    disabled={!isAssignedToMe || !isAgent}
                                    value={travelersCount} 
                                    onChange={(e) => setTravelersCount(e.target.value)} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                    placeholder="e.g. 2 Adults, 1 Child"
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Hotel Preference *</label>
                                  <select 
                                    disabled={!isAssignedToMe || !isAgent}
                                    value={hotelPreference} 
                                    onChange={(e) => setHotelPreference(e.target.value)} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  >
                                    <option value="Budget">Budget / Guesthouse</option>
                                    <option value="3 Star">3 Star Standard</option>
                                    <option value="4 Star">4 Star Deluxe</option>
                                    <option value="5 Star">5 Star Luxury</option>
                                  </select>
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Budget Range (₹) *</label>
                                  <input 
                                    type="text" 
                                    disabled={!isAssignedToMe || !isAgent}
                                    value={travelBudget} 
                                    onChange={(e) => setTravelBudget(e.target.value)} 
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                    placeholder="e.g. 1,50,000 - 2,00,000"
                                  />
                                </div>
                              </div>
                              <div>
                                <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Special Requirements / Notes</label>
                                <textarea 
                                  disabled={!isAssignedToMe || !isAgent}
                                  value={travelNotes} 
                                  onChange={(e) => setTravelNotes(e.target.value)} 
                                  className="form-input" 
                                  rows={3}
                                  style={{ width: '100%' }}
                                  placeholder="Specify dietary requirements, room sharing, child bed preference, sightseeing wishes..."
                                />
                              </div>

                              {isAgent && isAssignedToMe && (
                                <div style={{ display: 'flex', gap: '12px' }}>
                                  <button
                                    onClick={async () => {
                                      console.log("Save Requirements clicked", {
                                        id: selectedLeadForWorkflow.id,
                                        destination: travelDestination,
                                        start_date: travelStartDate,
                                        duration: travelDuration,
                                        travelers_count: travelersCount,
                                        hotel_preference: hotelPreference,
                                        budget: travelBudget,
                                        notes: travelNotes
                                      });
                                      try {
                                        const updatedReqs = {
                                          ...(selectedLeadForWorkflow.requirements || {}),
                                          destination: travelDestination,
                                          start_date: travelStartDate,
                                          duration: travelDuration,
                                          travelers_count: travelersCount,
                                          hotel_preference: hotelPreference,
                                          budget: travelBudget,
                                          notes: travelNotes,
                                          saved: true
                                        };
                                        const res = await apiService.updateLead(selectedLeadForWorkflow.id, {
                                          requirements: updatedReqs
                                        });
                                        setLeads(prev => prev.map(l => l.id === selectedLeadForWorkflow.id ? { ...l, requirements: updatedReqs } : l));
                                        setSelectedLeadForWorkflow(prev => ({ ...prev, ...res }));
                                        addNotification('Travel requirements saved successfully!', 'success');
                                      } catch (err) {
                                        console.error("Save Requirements Error:", err);
                                        addNotification('Failed to save requirements.', 'danger');
                                      }
                                    }}
                                    className="btn-secondary"
                                  >
                                    Save Requirements
                                  </button>
                                  <button
                                    onClick={async () => {
                                      console.log("Recommend Packages clicked", {
                                        travelDestination,
                                        travelStartDate,
                                        travelDuration,
                                        travelersCount,
                                        travelBudget
                                      });
                                      if (!travelDestination || !travelStartDate || !travelDuration || !travelersCount || !travelBudget) {
                                        console.warn("Validation failed: some required fields are empty");
                                        addNotification('Please fill in all required (*) fields before moving forward.', 'warning');
                                        return;
                                      }
                                      try {
                                        const updatedReqs = {
                                          ...(selectedLeadForWorkflow.requirements || {}),
                                          destination: travelDestination,
                                          start_date: travelStartDate,
                                          duration: travelDuration,
                                          travelers_count: travelersCount,
                                          hotel_preference: hotelPreference,
                                          budget: travelBudget,
                                          notes: travelNotes,
                                          saved: true
                                        };
                                        await handleWorkflowAction('TRAVEL_RECOMMENDED', {
                                          requirements: updatedReqs
                                        });
                                        addNotification('Requirements logged! Recommend a Tour Package next.', 'success');
                                      } catch (err) {
                                        console.error("Recommend Packages Error:", err);
                                        addNotification('Failed to advance workflow.', 'danger');
                                      }
                                    }}
                                    className="btn-primary"
                                  >
                                    Recommend Packages
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // Step 4: Tour Package Recommendation
                    if (status === 'TRAVEL_RECOMMENDED') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
                          <div>
                            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-primary)' }}>🏝️ Step 4: Tour Package Recommendation</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Recommend travel packages and prepare a quotation based on custom destinations.</p>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '12px' }}>Choose Catalog Package</h5>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div>
                                  <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Select Tour Package *</label>
                                  <select 
                                    disabled={!isAssignedToMe || !isAgent}
                                    value={selectedTourPackage ? selectedTourPackage.id : ''} 
                                    onChange={(e) => {
                                      const matched = tourPackagesList.find(p => p.id === e.target.value);
                                      setSelectedTourPackage(matched || null);
                                      if (matched) {
                                        setQuotedPrice(String(matched.total || ''));
                                      }
                                    }}
                                    className="form-input" 
                                    style={{ width: '100%' }}
                                  >
                                    <option value="">-- Select Package --</option>
                                    {tourPackagesList.filter(p => p.status !== 'DECLINED').map(p => (
                                      <option key={p.id} value={p.id}>{p.project_name || p.name || 'Tour Package'} (₹{(p.total || 0).toLocaleString('en-IN')})</option>
                                    ))}
                                  </select>
                                </div>

                                {selectedTourPackage && (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                    <div><strong>Package Details:</strong></div>
                                    <div>Destination: {selectedTourPackage.project_name || 'Generic'}</div>
                                    <div>Default Duration: {selectedTourPackage.payment_terms || '7 Days'}</div>
                                    <div>Base Fare: ₹{(selectedTourPackage.total || 0).toLocaleString('en-IN')}</div>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '4px' }}>Draft Quotation Details</h5>
                              <div>
                                <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Quoted Price (₹) *</label>
                                <input 
                                  type="number" 
                                  disabled={!isAssignedToMe || !isAgent}
                                  value={quotedPrice} 
                                  onChange={(e) => setQuotedPrice(e.target.value)} 
                                  className="form-input" 
                                  style={{ width: '100%' }}
                                  placeholder="Enter final negotiated package cost"
                                />
                              </div>

                              {isAgent && isAssignedToMe && (
                                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                                  <button
                                    onClick={async () => {
                                      try {
                                        const updatedReqs = {
                                          ...selectedLeadForWorkflow.requirements,
                                          recommended_package: selectedTourPackage,
                                          quoted_price: quotedPrice
                                        };
                                        const res = await apiService.updateLead(selectedLeadForWorkflow.id, {
                                          requirements: updatedReqs
                                        });
                                        setLeads(prev => prev.map(l => l.id === selectedLeadForWorkflow.id ? { ...l, requirements: updatedReqs } : l));
                                        setSelectedLeadForWorkflow(prev => ({ ...prev, ...res }));
                                        addNotification('Quotation details saved!', 'success');
                                      } catch (err) {
                                        console.error(err);
                                      }
                                    }}
                                    className="btn-secondary"
                                  >
                                    Save Quotation
                                  </button>
                                  <button
                                    onClick={async () => {
                                      if (!quotedPrice) {
                                        addNotification('Quoted price is mandatory to continue.', 'warning');
                                        return;
                                      }
                                      try {
                                        const updatedReqs = {
                                          ...selectedLeadForWorkflow.requirements,
                                          recommended_package: selectedTourPackage,
                                          quoted_price: quotedPrice
                                        };
                                        await handleWorkflowAction('TRAVEL_BOOKING_REQUESTED', {
                                          requirements: updatedReqs
                                        });
                                        addNotification('Quotation confirmed! Enter traveler details next.', 'success');
                                      } catch (err) {
                                        console.error(err);
                                      }
                                    }}
                                    className="btn-primary"
                                  >
                                    Process to Booking Request
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // Step 5: Booking Request
                    if (status === 'TRAVEL_BOOKING_REQUESTED') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '450px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--accent-primary)' }}>✍️ Step 5: Booking Request</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Log traveler passenger names and submit booking for Tour Manager approval.</p>
                          
                          <div>
                            <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Traveler Names (CSV format) *</label>
                            <textarea 
                              disabled={!isAssignedToMe || !isAgent}
                              value={travelerNames} 
                              onChange={(e) => setTravelerNames(e.target.value)} 
                              className="form-input" 
                              rows={3}
                              style={{ width: '100%' }}
                              placeholder="e.g. Arjun Kumar, Priya Kumar"
                            />
                          </div>

                          <div>
                            <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Booking Remarks</label>
                            <textarea 
                              disabled={!isAssignedToMe || !isAgent}
                              value={bookingRequestRemarks} 
                              onChange={(e) => setBookingRequestRemarks(e.target.value)} 
                              className="form-input" 
                              rows={2}
                              style={{ width: '100%' }}
                              placeholder="e.g. Window seats preferred for flights, extra room bed requested"
                            />
                          </div>

                          {isAgent && isAssignedToMe && (
                            <button
                              onClick={async () => {
                                if (!travelerNames) {
                                  addNotification('Traveler names list is required.', 'warning');
                                  return;
                                }
                                try {
                                  const updatedReqs = {
                                    ...selectedLeadForWorkflow.requirements,
                                    traveler_names: travelerNames,
                                    booking_remarks: bookingRequestRemarks,
                                    booking_details: {
                                      travelers: travelerNames,
                                      package: selectedLeadForWorkflow.requirements?.recommended_package?.project_name || 'Custom package',
                                      cost: selectedLeadForWorkflow.requirements?.quoted_price || '0',
                                      agent: user.first_name + ' ' + user.last_name,
                                      requested_at: new Date().toISOString().split('T')[0]
                                    }
                                  };
                                  await handleWorkflowAction('TRAVEL_BOOKING_APPROVED', {
                                    requirements: updatedReqs
                                  });
                                  addNotification('Booking request submitted to Tour Manager for approval!', 'success');
                                } catch (err) {
                                  console.error(err);
                                }
                              }}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start', marginTop: '6px' }}
                            >
                              Submit Booking Request
                            </button>
                          )}
                        </div>
                      );
                    }

                    // Step 6: Booking Approval
                    if (status === 'TRAVEL_BOOKING_APPROVED') {
                      const bDetails = selectedLeadForWorkflow.requirements?.booking_details || {};
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
                          <div>
                            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-primary)' }}>👮 Step 6: Booking Approval</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Review the passenger itinerary details, cost estimate, and issue approval status.</p>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '4px' }}>Request Parameters</h5>
                              <div><strong>Tour Agent:</strong> {bDetails.agent || 'N/A'}</div>
                              <div><strong>Requested Date:</strong> {bDetails.requested_at || 'N/A'}</div>
                              <div><strong>Destination:</strong> {selectedLeadForWorkflow.requirements?.destination || 'N/A'}</div>
                              <div><strong>Travelers:</strong> {bDetails.travelers || 'N/A'}</div>
                              <div><strong>Quoted Fare:</strong> ₹{parseFloat(bDetails.cost || 0).toLocaleString('en-IN')}</div>
                              <div><strong>Agent Remarks:</strong> {selectedLeadForWorkflow.requirements?.booking_remarks || 'None'}</div>
                            </div>

                            <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px', justifyContent: 'center' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--accent-warning)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                ⚠️ Awaiting Manager Approval
                              </h5>
                              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                                Please navigate to the **Booking Management** menu in the sidebar to approve or reject this booking request.
                              </p>
                              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, fontStyle: 'italic' }}>
                                Only Tour Managers are permitted to issue booking approvals and advance this lifecycle stage.
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // Step 7: Travel Reservations
                    if (status === 'TRAVEL_RESERVATIONS') {
                      const flightBookings = JSON.parse(localStorage.getItem('flight_reservations') || '[]');
                      const hotelBookings = JSON.parse(localStorage.getItem('hotel_reservations') || '[]');

                      const matchedFlight = flightBookings.find(f => f.customerId === selectedLeadForWorkflow.id && (f.status === 'Confirmed' || f.status === 'Reserved' || f.status === 'Ticket Issued'));
                      const matchedHotel = hotelBookings.find(h => h.customerId === selectedLeadForWorkflow.id && (h.status === 'Confirmed' || h.status === 'Reserved'));

                      const isReservationsComplete = matchedFlight && matchedHotel;

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
                          <div>
                            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-primary)' }}>🏨 Step 7: Travel Reservations</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Log and reserve transport (flights, trains, buses, etc.) and hotel accommodation details using the sidebar menus.</p>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            {/* Transport Reservation Status */}
                            <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--accent-primary)' }}>Transport Reservation Details</h5>
                              {matchedFlight ? (
                                <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <div><strong>Type:</strong> {matchedFlight.transportType || 'Flight'}</div>
                                  <div><strong>Carrier/Operator:</strong> {matchedFlight.airline}</div>
                                  <div><strong>Route / Trip Number:</strong> {matchedFlight.flightNumber}</div>
                                  <div><strong>Route:</strong> {matchedFlight.departure} ➔ {matchedFlight.arrival}</div>
                                  <div><strong>Travel Date:</strong> {matchedFlight.travelDate}</div>
                                  <div>
                                    <strong>Status: </strong> 
                                    <span className="badge badge-won" style={{ fontSize: '0.75rem', padding: '2px 8px' }}>{matchedFlight.status}</span>
                                  </div>
                                </div>
                              ) : (
                                <div style={{ fontSize: '0.85rem', color: 'var(--accent-warning)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <p>⚠️ No active transport reservation found for this client.</p>
                                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Please navigate to the **Transport Reservations** sidebar menu to book a transport (Flight, Train, Bus, etc.) for <strong>{selectedLeadForWorkflow.name}</strong>.</p>
                                </div>
                              )}
                            </div>

                            {/* Hotel Reservation Status */}
                            <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--accent-primary)' }}>Hotel Reservation Details</h5>
                              {matchedHotel ? (
                                <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <div><strong>Hotel Name:</strong> {matchedHotel.hotelName}</div>
                                  <div><strong>Destination:</strong> {matchedHotel.destination}</div>
                                  <div><strong>Room Type:</strong> {matchedHotel.roomType}</div>
                                  <div><strong>Dates:</strong> {matchedHotel.checkIn} to {matchedHotel.checkOut}</div>
                                  <div>
                                    <strong>Status: </strong> 
                                    <span className="badge badge-won" style={{ fontSize: '0.75rem', padding: '2px 8px' }}>{matchedHotel.status}</span>
                                  </div>
                                </div>
                              ) : (
                                <div style={{ fontSize: '0.85rem', color: 'var(--accent-warning)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <p>⚠️ No active hotel reservation found for this client.</p>
                                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Please navigate to the **Hotel Reservations** sidebar menu to book a hotel room for <strong>{selectedLeadForWorkflow.name}</strong>.</p>
                                </div>
                              )}
                            </div>
                          </div>

                          {isSupport ? (
                            isReservationsComplete ? (
                              <button
                                onClick={async () => {
                                  try {
                                    const updatedReqs = {
                                      ...selectedLeadForWorkflow.requirements,
                                      flight_details: `[${matchedFlight.transportType || 'Flight'}] ${matchedFlight.airline} ${matchedFlight.flightNumber} (${matchedFlight.departure} to ${matchedFlight.arrival})`,
                                      flight_status: matchedFlight.status === 'Ticket Issued' ? 'CONFIRMED' : 'PENDING',
                                      hotel_details: `${matchedHotel.hotelName} (${matchedHotel.roomType} at ${matchedHotel.destination})`,
                                      hotel_status: matchedHotel.status === 'Confirmed' ? 'CONFIRMED' : 'PENDING',
                                      transport_details: 'Standard Transfer'
                                    };
                                    await handleWorkflowAction('TRAVEL_VISA_DOCS', {
                                      requirements: updatedReqs
                                    });
                                    addNotification('Reservations verified successfully! Verify travel documents and visas next.', 'success');
                                  } catch (err) {
                                    console.error(err);
                                  }
                                }}
                                className="btn-primary"
                                style={{ alignSelf: 'flex-start', marginTop: '4px' }}
                              >
                                Complete Reservations & Proceed to Documents
                              </button>
                            ) : (
                              <div style={{ padding: '12px', background: 'rgba(245,158,11,0.1)', border: '1px solid var(--accent-warning)', borderRadius: '8px', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                                ℹ️ Please complete the transport and hotel reservations first using their respective sidebar menus. The "Complete Reservations" action will unlock once both are booked.
                              </div>
                            )
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Booking Support can complete this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    // Step 8: Visa & Travel Documents
                    if (status === 'TRAVEL_VISA_DOCS') {
                      const visaRecords = JSON.parse(localStorage.getItem('travel_visas') || '[]');
                      const docRecords = JSON.parse(localStorage.getItem('travel_docs') || '[]');
                      const flightBookings = JSON.parse(localStorage.getItem('flight_reservations') || '[]');

                      const travelType = selectedLeadForWorkflow.requirements?.travel_type || 'Domestic';
                      const matchedFlight = flightBookings.find(f => f.customerId === selectedLeadForWorkflow.id && (f.status === 'Confirmed' || f.status === 'Reserved' || f.status === 'Ticket Issued'));
                      const transportType = matchedFlight?.transportType || 'Flight';
                      const isVisaRequired = travelType !== 'Domestic' && transportType.toLowerCase() === 'flight';

                      const matchedVisa = isVisaRequired
                        ? visaRecords.find(v => v.customerId === selectedLeadForWorkflow.id && (v.status === 'Approved' || v.status === 'NOT_REQUIRED'))
                        : { status: 'NOT_REQUIRED', destinationCountry: 'N/A', visaType: 'N/A', passportNumber: 'N/A' };

                      const matchedDocs = docRecords.find(d => d.customerId === selectedLeadForWorkflow.id && 
                        (d.passport === 'Uploaded' || d.passport === 'Verified') && 
                        (!isVisaRequired || d.visa === 'Uploaded' || d.visa === 'Verified') && 
                        (d.flightTicket === 'Uploaded' || d.flightTicket === 'Verified')
                      );

                      const isVisaAndDocsComplete = matchedVisa && matchedDocs;

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
                          <div>
                            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-primary)' }}>🛂 Step 8: Visa & Travel Documents</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Verify traveler visas and upload required travel documents using the sidebar menus.</p>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            {/* Visa Details */}
                            <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--accent-primary)' }}>Visa Status Details</h5>
                              {!isVisaRequired ? (
                                <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <div style={{ color: 'var(--accent-success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    ✅ Visa Not Required
                                  </div>
                                  <div style={{ color: 'var(--text-secondary)' }}>
                                    This trip is classified as {travelType === 'Domestic' ? 'Domestic travel' : `International travel via ${transportType}`}.
                                  </div>
                                </div>
                              ) : matchedVisa ? (
                                <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <div><strong>Country:</strong> {matchedVisa.destinationCountry}</div>
                                  <div><strong>Visa Type:</strong> {matchedVisa.visaType}</div>
                                  <div><strong>Passport No:</strong> {matchedVisa.passportNumber}</div>
                                  <div>
                                    <strong>Status:</strong>{' '}
                                    <span className="badge badge-won" style={{ fontSize: '0.75rem', padding: '2px 8px' }}>{matchedVisa.status}</span>
                                  </div>
                                </div>
                              ) : (
                                <div style={{ fontSize: '0.85rem', color: 'var(--accent-warning)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <p>⚠️ No approved visa record found for this client.</p>
                                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Please navigate to the **Visa Assistance** sidebar menu to register/approve the visa for <strong>{selectedLeadForWorkflow.name}</strong>.</p>
                                </div>
                              )}
                            </div>

                            {/* Travel Documents Checklist */}
                            <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--accent-primary)' }}>Document Checklist Status</h5>
                              {matchedDocs ? (
                                <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <div><strong>Passport:</strong> {matchedDocs.passport}</div>
                                  {isVisaRequired && <div><strong>Visa Doc:</strong> {matchedDocs.visa}</div>}
                                  <div><strong>Flight Ticket:</strong> {matchedDocs.flightTicket}</div>
                                  <div><strong>Hotel Voucher:</strong> {matchedDocs.hotelVoucher}</div>
                                  <div>
                                    <strong>Verification:</strong>{' '}
                                    <span className="badge badge-won" style={{ fontSize: '0.75rem', padding: '2px 8px' }}>Verified</span>
                                  </div>
                                </div>
                              ) : (
                                <div style={{ fontSize: '0.85rem', color: 'var(--accent-warning)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <p>⚠️ Required travel documents ({isVisaRequired ? 'Passport/Visa/Tickets' : 'Passport/Tickets'}) are missing.</p>
                                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Please navigate to the **Travel Documents** sidebar menu to upload and verify documents for <strong>{selectedLeadForWorkflow.name}</strong>.</p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Final Itinerary Details *</label>
                              {(() => {
                                const travelItineraries = JSON.parse(localStorage.getItem('travel_itineraries') || '[]');
                                const matchedItin = travelItineraries.find(it => it.customerId === selectedLeadForWorkflow.id);
                                if (matchedItin && finalItinerary !== matchedItin.dailySchedule) {
                                  return (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setFinalItinerary(matchedItin.dailySchedule || '');
                                        addNotification('Imported daily schedule from Travel Itineraries module!', 'success');
                                      }}
                                      className="btn-secondary"
                                      style={{ padding: '2px 8px', fontSize: '0.72rem', border: '1px solid var(--accent-primary)', color: 'var(--accent-primary)', cursor: 'pointer' }}
                                    >
                                      Import Itinerary Details
                                    </button>
                                  );
                                }
                                return null;
                              })()}
                            </div>
                            <textarea 
                              disabled={!isSupport || !isVisaAndDocsComplete}
                              value={finalItinerary} 
                              onChange={(e) => setFinalItinerary(e.target.value)} 
                              className="form-input" 
                              rows={3}
                              style={{ width: '100%' }}
                              placeholder="e.g. Day 1: Arrival & Hotel Check-in, Day 2: City tour, Day 3: Checkout and Departure..."
                            />
                            {!finalItinerary && (
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                ℹ️ You can pre-generate and customize a detailed Day-by-Day schedule for this traveler in the <strong>Travel Itineraries</strong> sidebar module.
                              </span>
                            )}
                          </div>

                          {isSupport ? (
                            isVisaAndDocsComplete ? (
                              <button
                                onClick={async () => {
                                  if (!finalItinerary) {
                                    addNotification('Please enter the final itinerary before finalizing the trip documents.', 'warning');
                                    return;
                                  }
                                  try {
                                    const updatedReqs = {
                                      ...selectedLeadForWorkflow.requirements,
                                      visa_status: matchedVisa.status,
                                      visa_details: `Passport No: ${matchedVisa.passportNumber}`,
                                      travel_docs: {
                                        passport: matchedDocs.passport === 'Verified',
                                        photo: true,
                                        tickets: matchedDocs.flightTicket === 'Verified'
                                      }
                                    };
                                    
                                    const budgetAmt = parseFloat(selectedLeadForWorkflow.requirements?.quoted_price) || 0;

                                    // Auto create/convert Customer profile if not exists
                                    const allCusts = await apiService.getCustomers();
                                    const existingCust = allCusts.find(c => c.lead === selectedLeadForWorkflow.id || c.email?.toLowerCase() === selectedLeadForWorkflow.email?.toLowerCase());

                                    const customerPayload = {
                                      lead: selectedLeadForWorkflow.id,
                                      name: selectedLeadForWorkflow.name,
                                      email: selectedLeadForWorkflow.email,
                                      phone: selectedLeadForWorkflow.phone || '9999999999',
                                      handover_status: 'REGISTERED',
                                      outstanding_balance: 0.0,
                                      notes: 'Client converted via Travel Agency sales pipeline.',
                                      company_details: {
                                        assigned_rep: selectedLeadForWorkflow.assigned_to,
                                        assigned_rep_name: selectedLeadForWorkflow.assigned_counselor,
                                        destination: selectedLeadForWorkflow.requirements?.destination || 'Switzerland',
                                        booking_id: "TRV-" + Math.floor(100000 + Math.random() * 900000),
                                        property_price: budgetAmt,
                                        total_paid: budgetAmt,
                                        outstanding_balance: 0,
                                        itinerary: finalItinerary,
                                        payment_history: [{
                                          stage: 'Full Package Booking',
                                          amount: budgetAmt,
                                          date: new Date().toISOString().split('T')[0],
                                          mode: 'Bank Transfer',
                                          reference: 'TRV' + Math.floor(100000 + Math.random() * 900000),
                                          remarks: 'Full Tour Package Payment Captured'
                                        }]
                                      }
                                    };

                                    if (existingCust) {
                                      await apiService.updateCustomer(existingCust.id, customerPayload);
                                    } else {
                                      await apiService.createCustomer(customerPayload);
                                    }

                                    // Also log paid invoice
                                    const allInvoices = await apiService.getInvoices();
                                    const existingInvoice = allInvoices.find(i => i.lead === selectedLeadForWorkflow.id);
                                    if (!existingInvoice) {
                                      await apiService.createInvoice({
                                        lead: selectedLeadForWorkflow.id,
                                        customer_name: selectedLeadForWorkflow.name,
                                        items: [{ name: `Full Tour Package Booking - ${selectedLeadForWorkflow.requirements?.destination || 'Switzerland'}`, qty: 1, price: budgetAmt }],
                                        status: 'PAID',
                                        invoice_number: "INV-" + Math.floor(100000 + Math.random() * 900000),
                                        due_date: new Date().toISOString()
                                      });
                                    }

                                    await handleWorkflowAction('TRAVEL_TRIP_COMPLETED', {
                                      requirements: updatedReqs
                                    });
                                    addNotification('Travel documents generated, invoice printed, and customer converted! Trip is now ready to start.', 'success');
                                  } catch (err) {
                                    console.error(err);
                                    addNotification('Failed to process visa & documents.', 'danger');
                                  }
                                }}
                                className="btn-primary"
                                style={{ alignSelf: 'flex-start', marginTop: '4px' }}
                              >
                                Finalize Trip & Issue Travel Documents
                              </button>
                            ) : (
                              <div style={{ padding: '12px', background: 'rgba(245,158,11,0.1)', border: '1px solid var(--accent-warning)', borderRadius: '8px', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                                ℹ️ Please complete the visa application approval and verify travel documents first using their respective sidebar menus. The "Finalize Trip" action will unlock once both are verified.
                              </div>
                            )
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Booking Support can complete this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    // Step 9: Trip Completion & Follow-up
                    if (status === 'TRAVEL_TRIP_COMPLETED') {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '480px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--accent-primary)' }}>🎉 Step 9: Trip Completion & Follow-up</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Gather traveler post-trip review feedback, log satisfaction rating, and complete client lifecycle.</p>
                          
                          <div style={{ padding: '16px', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: '12px', fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '8px' }}>
                            <p style={{ margin: '0 0 8px 0', fontWeight: 600 }}>ℹ️ Complete this stage via the Sidebar Menu:</p>
                            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                              Please navigate to the **Customer Follow-ups** menu in the sidebar to enter the customer's satisfaction rating, feedback comments, and finalize the trip lifecycle.
                            </p>
                            <p style={{ margin: '8px 0 0 0', fontSize: '0.78rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Note: Logging trip feedback and closing the pipeline can only be done by authorized Travel Agents.
                            </p>
                          </div>
                        </div>
                      );
                    }
                  }

                  if (!isSchools) {
                    const status = selectedLeadForWorkflow.status;

                    if (status === 'NEW' || status === 'NEW_LEAD') {
                      const isSalesExec = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 1: Lead Intake</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Log and register new incoming deal inquiry details.</p>
                          {isSalesExec ? (
                            <button
                              onClick={() => handleWorkflowAction('LEAD_ASSIGNED')}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start' }}
                            >
                              Mark Intake Complete
                            </button>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Sales Executives can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (status === 'LEAD_ASSIGNED') {
                      const canAssign = activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 2: Lead Allocation</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Assign a Sales Representative to allocate this lead.</p>
                          {canAssign ? (
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                              <select
                                id="workflow_rep_select"
                                className="form-input"
                                style={{ maxWidth: '280px' }}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const emp = counselors.find(c => c.id === val);
                                  const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                                  handleWorkflowAction('CONTACTED', {
                                    assigned_to: val,
                                    assigned_counselor: empName
                                  });
                                }}
                                defaultValue=""
                              >
                                <option value="" disabled>Select Representative</option>
                                {counselors.filter(c => c.role === 'SALES_EXECUTIVE').map(c => {
                                  const cName = c.name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.email;
                                  return <option key={c.id} value={c.id}>{cName}</option>;
                                })}
                              </select>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>(Select name to assign & contact)</span>
                            </div>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Sales Managers or Admins can allocate leads.
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (status === 'CONTACTED') {
                      const isSalesExec = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 3: Lead Qualification</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Verify deal details, budget constraints, and purchase timeline requirements.</p>
                          {isSalesExec ? (
                            <button
                              onClick={() => handleWorkflowAction('DEMO_MEETING')}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start' }}
                            >
                              Proceed to Product Demo
                            </button>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Sales Executives can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (status === 'DEMO_MEETING') {
                      const isSalesExec = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 4: Product Demo</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Demonstrate product capabilities and verify functional feature alignment.</p>
                          {isSalesExec ? (
                            <button
                              onClick={() => handleWorkflowAction('QUOTATION_GENERATED')}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start' }}
                            >
                              Complete Demo & Generate Proposal
                            </button>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Sales Executives can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (status === 'QUOTATION_GENERATED') {
                      const isFinance = activeRole === 'DOCTOR' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 5: Price Quoting</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Review pricing models and calculate initial service quotes.</p>
                          {isFinance ? (
                            <button
                              onClick={() => handleWorkflowAction('DISCOUNT_APPROVAL')}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start' }}
                            >
                              Submit Proposal for Discount Audit
                            </button>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Finance Executives can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (status === 'DISCOUNT_APPROVAL') {
                      const isManager = activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 6: Discount Audit</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Authorize final quotation discount policies.</p>
                          {isManager ? (
                            <button
                              onClick={() => handleWorkflowAction('INVOICE_PAYMENT')}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start' }}
                            >
                              Approve Discount & Move to Invoicing
                            </button>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Sales Managers can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (status === 'INVOICE_PAYMENT') {
                      const isFinance = activeRole === 'DOCTOR' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 7: Invoicing & Payments</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Generate invoicing records and verify license payment status.</p>
                          {isFinance ? (
                            <button
                              onClick={async () => {
                                try {
                                  let customerId = null;
                                  const exists = patientsList.find(c => 
                                    (c.lead && c.lead === selectedLeadForWorkflow.id) ||
                                    (c.email && c.email.toLowerCase() === selectedLeadForWorkflow.email?.toLowerCase())
                                  );
                                  if (!exists) {
                                    const newCust = await apiService.createCustomer({
                                      lead: selectedLeadForWorkflow.id,
                                      name: selectedLeadForWorkflow.name,
                                      email: selectedLeadForWorkflow.email,
                                      phone: selectedLeadForWorkflow.phone || '9999999999',
                                      company_details: {
                                        address: selectedLeadForWorkflow.city || 'San Francisco, CA',
                                        industry: 'Technology',
                                        website: 'https://acme.com',
                                        license_count: '10',
                                        subscription_tier: 'Standard',
                                        active_status: 'ACTIVE',
                                        primary_contact: selectedLeadForWorkflow.name
                                      },
                                      notes: selectedLeadForWorkflow.remarks || 'Lead converted via SaaS Deal Workflow'
                                    });
                                    customerId = newCust.id;
                                    addNotification(`Successfully created Customer Profile for ${selectedLeadForWorkflow.name}!`, 'success');
                                  } else {
                                    customerId = exists.id;
                                  }
                                  
                                  // Create PAID Invoice linked to the customer
                                  await apiService.createInvoice({
                                    lead: selectedLeadForWorkflow.id,
                                    customer: customerId,
                                    customer_name: selectedLeadForWorkflow.name,
                                    invoice_number: "INV-" + Math.floor(100000 + Math.random() * 900000),
                                    items: [{ name: "Standard SaaS Subscription License (10 Seats)", qty: 1, price: 20000 }],
                                    subtotal: 20000,
                                    tax: 0,
                                    total: 20000,
                                    status: 'PAID',
                                    due_date: new Date().toISOString()
                                  });

                                  handleWorkflowAction('CUSTOMER_ONBOARDING');
                                } catch (err) {
                                  console.error(err);
                                  addNotification('Failed to promote lead and record invoice.', 'danger');
                                }
                              }}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start' }}
                            >
                              Collect Payment & Onboard Customer
                            </button>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Finance Executives can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (status === 'CUSTOMER_ONBOARDING') {
                      const isCS = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 8: Onboarding & Training</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Configure user accounts and perform system training workshops.</p>
                          {isCS ? (
                            <button
                              onClick={() => handleWorkflowAction('SUPPORT_RENEWAL')}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start' }}
                            >
                              Complete Onboarding & Move to SLA Support
                            </button>
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Only Customer Success Executives can perform this step.
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (status === 'SUPPORT_RENEWAL') {
                      const matchedCust = patientsList.find(
                        p => p.email?.toLowerCase() === selectedLeadForWorkflow.email?.toLowerCase() || 
                             p.name?.toLowerCase() === selectedLeadForWorkflow.name?.toLowerCase()
                      );
                      const isCS = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <h4 style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--accent-success)' }}>🎉 SLA Support & Renewals Active!</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            This lead has been successfully onboarded and is now managed under active customer support & renewals.
                          </p>
                          {matchedCust && isCS && (
                            <div style={{ marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                              <h5 style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: '10px' }}>Raise Support Ticket</h5>
                              <form onSubmit={(e) => handleRaiseWorkflowTicket(e, matchedCust.id, matchedCust.name, matchedCust.email, matchedCust.phone)} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div>
                                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Ticket Summary *</label>
                                  <input 
                                    type="text" 
                                    required 
                                    placeholder="e.g., Database connection issues, Billing discrepancy" 
                                    value={ticketTitle} 
                                    onChange={(e) => setTicketTitle(e.target.value)} 
                                    className="form-input" 
                                    style={{ fontSize: '0.8rem', padding: '6px 10px' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Detailed Description</label>
                                  <textarea 
                                    rows="2" 
                                    placeholder="Provide logs or context..." 
                                    value={ticketDesc} 
                                    onChange={(e) => setTicketDesc(e.target.value)} 
                                    className="form-input" 
                                    style={{ fontSize: '0.8rem', padding: '6px 10px' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Priority</label>
                                  <select 
                                    value={ticketPriority} 
                                    onChange={(e) => setTicketPriority(e.target.value)} 
                                    className="form-input"
                                    style={{ fontSize: '0.8rem', padding: '6px 10px' }}
                                  >
                                    <option value="LOW">Low (24 hrs SLA)</option>
                                    <option value="MEDIUM">Medium (12 hrs SLA)</option>
                                    <option value="HIGH">High (4 hrs SLA)</option>
                                    <option value="CRITICAL">Critical (1 hr SLA)</option>
                                  </select>
                                </div>
                                <button type="submit" className="btn-primary" style={{ fontSize: '0.8rem', padding: '6px 12px', width: 'fit-content', alignSelf: 'flex-start', marginTop: '4px' }}>
                                  Raise Ticket
                                </button>
                              </form>
                            </div>
                          )}
                        </div>
                      );
                    }

                    return null;
                  }

                  // 1. NEW / NEW_LEAD - Step 1: Lead Created
                  if (selectedLeadForWorkflow.status === 'NEW' || selectedLeadForWorkflow.status === 'NEW_LEAD') {
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 1: Lead Created</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Confirm that the student lead has been registered in the admissions directory.</p>
                        <button
                          onClick={() => handleWorkflowAction('COUNSELOR_ASSIGNED')}
                          className="btn-primary"
                          style={{ alignSelf: 'flex-start', padding: '8px 16px' }}
                        >
                          Lead Created
                        </button>
                      </div>
                    );
                  }

                  // 2. COUNSELOR_ASSIGNED - Step 2: Counselor Assigned
                  if (selectedLeadForWorkflow.status === 'COUNSELOR_ASSIGNED') {
                    const isAdmissionHead = activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 2: Counselor Assigned</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Assign a counselor to handle this student lead outreach. (This step only done by Admission Head)</p>
                        
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                          {isAdmissionHead ? (
                            counselors.length > 0 ? (
                              <select
                                id="workflow_counselor_select"
                                className="form-input"
                                style={{ maxWidth: '280px' }}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const emp = counselors.find(c => c.id === val);
                                  const empName = emp ? (emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim()) : '';
                                  handleWorkflowAction('FOLLOW_UP_PENDING', {
                                    assigned_to: val,
                                    assigned_counselor: empName
                                  });
                                }}
                                defaultValue=""
                              >
                                <option value="" disabled>Select Counselor</option>
                                {counselors.map(c => {
                                  const cName = c.name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.email;
                                  return <option key={c.id} value={c.id}>{cName}</option>;
                                })}
                              </select>
                            ) : (
                              <button
                                onClick={() => {
                                  const myName = user?.name || user?.email || 'Logged In Staff';
                                  const myId = user?.id || 'emp-self';
                                  handleWorkflowAction('FOLLOW_UP_PENDING', {
                                    assigned_to: myId,
                                    assigned_counselor: myName
                                  });
                                }}
                                className="btn-primary"
                                style={{ padding: '8px 16px' }}
                              >
                                Auto-Assign to Me & Proceed
                              </button>
                            )
                          ) : (
                            <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                              ⚠️ Waiting for the Admission Head or Principal to assign a counselor.
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  }

                  // 3. FOLLOW_UP_PENDING - Step 3: Follow-Up
                  if (selectedLeadForWorkflow.status === 'FOLLOW_UP_PENDING') {
                    const isAssignedCounselor = activeRole === 'SALES_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'MANAGER' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 3: Follow-Up</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Log follow-ups, qualification outcomes, and campus visits. If interested, promote to application stage.</p>

                        {isAssignedCounselor ? (
                          <button
                            onClick={() => handleWorkflowAction('APPLICATION_SUBMITTED')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Promote to Application Stage
                          </button>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Only the assigned counselor or head can promote the lead.
                          </p>
                        )}
                      </div>
                    );
                  }

                  // 3. APPLICATION_SUBMITTED - Step 3: Application Submitted
                  if (selectedLeadForWorkflow.status === 'APPLICATION_SUBMITTED') {
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '20px', background: 'rgba(59,130,246,0.02)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Zap size={18} /> Step 4: Application Submitted
                        </h4>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.6' }}>
                          This step cannot be completed directly within this modal window.
                        </p>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                          To progress this lead, please navigate to the <strong>Admission Hub</strong> menu in the sidebar and register the candidate's formal admission application details.
                        </p>
                        <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px', fontSize: '0.8rem' }}>
                          <span style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Match Credentials:</span>
                          <span style={{ display: 'block', color: 'var(--text-muted)' }}>Name: {selectedLeadForWorkflow.name}</span>
                          <span style={{ display: 'block', color: 'var(--text-muted)' }}>Email: {selectedLeadForWorkflow.email || 'N/A'}</span>
                          <span style={{ display: 'block', color: 'var(--text-muted)' }}>Phone: {selectedLeadForWorkflow.phone || 'N/A'}</span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--accent-warning)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>⚠️ The workflow stage will automatically progress to "Document Verification" upon successful submission of the application.</span>
                        </div>
                      </div>
                    );
                  }

                  // 4. DOCUMENTS_SUBMITTED - Step 4: Document Verification
                  if (selectedLeadForWorkflow.status === 'DOCUMENTS_SUBMITTED') {
                    const isRegistrar = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 5: Document Verification</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Review the submitted files checklists for verification:</p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                          {[
                            { key: 'birth_certificate', label: 'Birth Certificate' },
                            { key: 'previous_marksheet', label: 'Previous Marksheet (optional)' },
                            { key: 'transfer_certificate', label: 'Transfer Certificate' },
                            { key: 'community_certificate', label: 'Community Certificate (Optional)' },
                            { key: 'passport_photo', label: 'Passport Size Photograph' },
                            { key: 'national_id', label: 'Aadhaar Card / National ID' },
                            { key: 'other_documents', label: 'Other Supporting Documents' }
                          ].map(doc => (
                            <label key={doc.key} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: isRegistrar ? 'pointer' : 'default' }}>
                              <input
                                type="checkbox"
                                checked={!!workflowDocs[doc.key]}
                                onChange={(e) => {
                                  if (isRegistrar) {
                                    setWorkflowDocs(prev => ({ ...prev, [doc.key]: e.target.checked }));
                                  }
                                }}
                                disabled={!isRegistrar}
                              />
                              <span style={{ color: workflowDocs[doc.key] ? 'var(--accent-success)' : 'var(--text-muted)' }}>
                                {doc.label}
                              </span>
                            </label>
                          ))}
                        </div>

                        {isRegistrar ? (
                          <button
                            onClick={() => handleWorkflowAction('DOCUMENTS_VERIFIED')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Verify & Approve Documents
                          </button>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Waiting for Registrar Staff to verify documents.
                          </p>
                        )}
                      </div>
                    );
                  }

                  // 5. DOCUMENTS_VERIFIED - Step 5: Fee Collection
                  if (selectedLeadForWorkflow.status === 'DOCUMENTS_VERIFIED') {
                    const matchedCourse = availableCourses.find(c => c.name === selectedLeadForWorkflow.course_interested);
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 6: Fee Collection</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Collect and log the student's initial tuition fee payment to advance.</p>

                        {matchedCourse && (
                          <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '8px' }}>
                            <span style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>Applied Course Details:</span>
                            <span>📖 Name: {matchedCourse.name}</span>
                            <span>💰 Fee Structure: <strong style={{ color: 'var(--accent-success)' }}>{matchedCourse.feeStructure}</strong></span>
                            <span>🕒 Duration: {matchedCourse.duration}</span>
                          </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px', background: 'rgba(59,130,246,0.02)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.6', margin: 0 }}>
                            This step cannot be completed directly within this modal window.
                          </p>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.6', margin: 0 }}>
                            To progress this lead, navigate to the <strong>Fees Tracking</strong> menu in the sidebar, select the matching student profile, and record their tuition fee payment.
                          </p>
                          <div style={{ fontSize: '0.8rem', color: 'var(--accent-warning)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>⚠️ The workflow stage will automatically progress to "Admission Approval" upon registering the payment in the system.</span>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // 6. FEE_PAID - Step 6: Admission Approval
                  if (selectedLeadForWorkflow.status === 'FEE_PAID') {
                    const isHead = activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 7: Admission Approval</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>The files have been verified and initial fee recorded. Admissions Board must review and approve.</p>

                        {isHead ? (
                          <button
                            onClick={() => handleWorkflowAction('ADMISSION_APPROVED')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Approve Student Admission
                          </button>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Only the Admission Head or Principal can authorize final approval.
                          </p>
                        )}
                      </div>
                    );
                  }

                  // 7. ADMISSION_APPROVED - Step 7: Student Record Creation
                  if (selectedLeadForWorkflow.status === 'ADMISSION_APPROVED') {
                    const isRegistrar = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 8: Student Record Creation</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Admission confirmed! Generate the student record, Student ID, and SIS profile card in database.</p>

                        {isRegistrar ? (
                          <button
                            onClick={() => handleWorkflowAction('STUDENT_CREATED')}
                            className="btn-primary"
                            style={{ alignSelf: 'flex-start' }}
                          >
                            Generate Student SIS Profile Record
                          </button>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Only Registrar Staff can generate the SIS profile.
                          </p>
                        )}
                      </div>
                    );
                  }

                  // 8. STUDENT_CREATED - Step 8: Batch Assignment
                  if (selectedLeadForWorkflow.status === 'STUDENT_CREATED') {
                    const isRegistrar = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 9: Batch Assignment & Enrollment</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{isTraining ? 'Assign the student to their designated batch and timing slot.' : 'Assign the student to their designated batch and section class directory.'}</p>

                        {isRegistrar ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                            <select
                              value={batchInput}
                              onChange={(e) => setBatchInput(e.target.value)}
                              className="form-input"
                              style={{ width: '220px' }}
                            >
                              <option value="" disabled>Select Batch</option>
                              {availableCourses.map(course => (
                                <option key={course.id} value={`${course.courseCode}-2026`}>
                                  {course.name} ({course.courseCode} - 2026 Batch)
                                </option>
                              ))}
                              {availableCourses.length === 0 && (
                                  <>
                                    <option value="BCA-2026">BCA-2026 (BCA - 2026 Batch)</option>
                                    <option value="MBA-2026">MBA-2026 (MBA - 2026 Batch)</option>
                                    <option value="BSc-CS-2027">BSc-CS-2027 (B.Sc. CS - 2027 Batch)</option>
                                  </>
                              )}
                            </select>
                            {isTraining ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <select
                                  value={['9am to 10am', '10am to 11am', '11am to 12pm', '1pm to 2pm', '2pm to 3pm', '3pm to 4pm', '4pm to 5pm'].includes(sectionInput) ? sectionInput : (sectionInput ? 'CUSTOM' : '1pm to 2pm')}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    if (val === 'CUSTOM') {
                                      setSectionInput('');
                                    } else {
                                      setSectionInput(val);
                                    }
                                  }}
                                  className="form-input"
                                  style={{ width: '170px' }}
                                >
                                  <option value="9am to 10am">9am to 10am</option>
                                  <option value="10am to 11am">10am to 11am</option>
                                  <option value="11am to 12pm">11am to 12pm</option>
                                  <option value="1pm to 2pm">1pm to 2pm</option>
                                  <option value="2pm to 3pm">2pm to 3pm</option>
                                  <option value="3pm to 4pm">3pm to 4pm</option>
                                  <option value="4pm to 5pm">4pm to 5pm</option>
                                  <option value="CUSTOM">Custom Time Slot...</option>
                                </select>
                                {!['9am to 10am', '10am to 11am', '11am to 12pm', '1pm to 2pm', '2pm to 3pm', '3pm to 4pm', '4pm to 5pm'].includes(sectionInput) && (
                                  <input
                                    type="text"
                                    placeholder="e.g. 6pm to 8pm"
                                    value={sectionInput}
                                    onChange={(e) => setSectionInput(e.target.value)}
                                    className="form-input"
                                    style={{ width: '170px' }}
                                    required
                                  />
                                )}
                              </div>
                            ) : (
                              <select
                                value={sectionInput}
                                onChange={(e) => setSectionInput(e.target.value)}
                                className="form-input"
                                style={{ width: '150px' }}
                              >
                                <option value="Section A">Section A</option>
                                <option value="Section B">Section B</option>
                                <option value="Section C">Section C</option>
                                <option value="Section D">Section D</option>
                              </select>
                            )}
                            <button
                              onClick={() => handleWorkflowAction('BATCH_ASSIGNED', { batch: batchInput, section: sectionInput })}
                              className="btn-primary"
                            >
                              {isTraining ? 'Assign Batch & Timeslot' : 'Assign Batch & Section'}
                            </button>
                          </div>
                        ) : (
                          <p style={{ fontSize: '0.82rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                            ⚠️ Registrar Staff must assign batches.
                          </p>
                        )}
                      </div>
                    );
                  }

                  // 9. BATCH_ASSIGNED / ENROLLED - Step 9: Enrolled (Monitoring)
                  if (selectedLeadForWorkflow.status === 'BATCH_ASSIGNED' || selectedLeadForWorkflow.status === 'ENROLLED') {
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Step 9: Enrolled (Monitoring)</h4>
                        {selectedLeadForWorkflow.status === 'BATCH_ASSIGNED' ? (
                          <>
                            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Batch assigned successfully! Finalizing student enrollment details.</p>
                            <button
                              onClick={() => handleWorkflowAction('ENROLLED')}
                              className="btn-primary"
                              style={{ alignSelf: 'flex-start' }}
                            >
                              Complete Enrollment Process
                            </button>
                          </>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <h4 style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--accent-success)' }}>🎉 Student Fully Enrolled!</h4>
                            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                              This student is officially admitted.
                              Their record is fully populated in the Student Directory, Attendance Register, Fees Tracking, and Parent Contacts.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  }

                  return null;
                })()}
              </div>
            </div>

            {/* Student metadata summary */}
            <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.82rem', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Email:</span> <span style={{ fontWeight: 500 }}>{selectedLeadForWorkflow.email || 'N/A'}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Phone:</span> <span style={{ fontWeight: 500 }}>{selectedLeadForWorkflow.phone || 'N/A'}</span>
              </div>
              {isSchools ? (
                <>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Parent Name:</span> <span style={{ fontWeight: 500 }}>{selectedLeadForWorkflow.parent_name || 'N/A'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Parent Mobile:</span> <span style={{ fontWeight: 500 }}>{selectedLeadForWorkflow.parent_mobile || 'N/A'}</span>
                  </div>
                </>
              ) : (
                selectedLeadForWorkflow.company_name && (
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Company:</span> <span style={{ fontWeight: 500 }}>{selectedLeadForWorkflow.company_name}</span>
                  </div>
                )
              )}
            </div>
          </>
        )}
          </div>
        </div>,
        document.body
      )}

      {/* AI Insights Power Hub Modal */}
      {selectedLeadForAI && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{
            width: '100%', maxWidth: '640px', background: 'var(--bg-card)',
            border: '1px solid var(--border-color)', borderRadius: '20px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.25)', overflow: 'hidden'
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '20px 24px', borderBottom: '1px solid var(--border-color)',
              background: 'linear-gradient(90deg, rgba(139, 92, 246, 0.05), transparent)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: 'rgba(139, 92, 246, 0.1)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)'
                }}>
                  <Zap size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>AI Insights Power Hub</h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Lead Analysis: {selectedLeadForAI.name}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedLeadForAI(null)}
                style={{
                  background: 'transparent', border: 'none', color: 'var(--text-secondary)',
                  fontSize: '1.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center'
                }}
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '70vh', overflowY: 'auto' }}>
              {(() => {
                let activePlan = company?.subscription_plan || 'BASIC';
                activePlan = activePlan.toUpperCase();
                if (activePlan.includes('BASIC') || activePlan === 'P2') activePlan = 'BASIC';
                else if (activePlan.includes('PREMIUM') || activePlan.includes('PROFESSIONAL') || activePlan === 'P3') activePlan = 'PREMIUM';
                else if (activePlan.includes('TRIAL') || activePlan === 'P1') activePlan = 'TRIAL';
                else if (activePlan.includes('ENTERPRISE') || activePlan === 'P4') activePlan = 'ENTERPRISE';

                const planFeatures = company?.subscription_plan_details?.features || {
                  ai_features: activePlan === 'ENTERPRISE' ? 'AI Chatbot + All AI Features' : activePlan === 'PREMIUM' ? 'AI Chatbot Only' : 'No AI Features / Chatbots'
                };

                if (planFeatures.ai_features !== 'AI Chatbot + All AI Features') {
                  return (
                    <div style={{
                      textAlign: 'center', padding: '30px 20px',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px'
                    }}>
                      <div style={{
                        width: '60px', height: '60px', borderRadius: '50%',
                        background: 'rgba(239, 68, 68, 0.1)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', color: 'var(--accent-danger)'
                      }}>
                        <AlertTriangle size={30} />
                      </div>
                      <div>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '8px' }}>AI Features Blocked</h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', maxWidth: '380px', margin: '0 auto', lineHeight: '1.5' }}>
                          AI Insights are only available on subscription plans configured with 'AI Chatbot + All AI Features'. Please ask your administrator to upgrade.
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedLeadForAI(null)}
                        className="btn-secondary"
                        style={{ padding: '8px 24px', fontSize: '0.85rem' }}
                      >
                        Close
                      </button>
                    </div>
                  );
                }

                const renderAIFeatures = () => {
                  let features = [];
                  
                  if (isSchools) {
                    features = [
                      {
                        title: "AI Enrollment Predictor",
                        desc: "Forecasts the registration probability based on lead source, academic interest, and interaction velocity.",
                        output: aiLoading ? 'Generating AI enrollment metrics...' : (aiInsightsData.enrollment || 'Not calculated'),
                        tier: 'PREMIUM'
                      },
                      {
                        title: "AI Course Path Suggester",
                        desc: "Recommends optimal subjects and study tracks based on student profile and career targets.",
                        output: aiLoading ? 'Generating career path recommendations...' : (aiInsightsData.course || 'Not calculated'),
                        tier: 'PREMIUM'
                      },
                      {
                        title: "AI Attendance & Dropout Risk Watch",
                        desc: "Evaluates academic attendance history and interaction patterns to flag dropout risks before they happen.",
                        output: aiLoading ? 'Calculating dropout risk watch limits...' : (aiInsightsData.dropout || 'Not calculated'),
                        tier: 'ENTERPRISE'
                      }
                    ];
                  } else if (isHospitals) {
                    features = [
                      {
                        title: "AI Diagnosis Helper & Clinic Summary",
                        desc: "Aggregates historical logs to summarize potential patient conditions and suggest medical departments.",
                        output: aiLoading ? 'Analyzing medical symptoms logs...' : (aiInsightsData.diagnosis || 'Not calculated'),
                        tier: 'PREMIUM'
                      },
                      {
                        title: "AI Patient Attendance & No-Show Predictor",
                        desc: "Analyzes appointment logs, timing, and travel distances to predict no-show probabilities.",
                        output: aiLoading ? 'Calculating no-show probability factors...' : (aiInsightsData.noshow || 'Not calculated'),
                        tier: 'PREMIUM'
                      },
                      {
                        title: "AI Smart Billing & Coding Assistant",
                        desc: "Matches symptoms and prescriptions to ICD-10 diagnostic codes to auto-verify billing codes.",
                        output: aiLoading ? 'Evaluating diagnostic codes matches...' : (aiInsightsData.billing || 'Not calculated'),
                        tier: 'ENTERPRISE'
                      }
                    ];
                  } else if (isRealEstate) {
                    features = [
                      {
                        title: "AI Property Value Estimator",
                        desc: "Calculates current local market values using active locations, unit spaces, and market changes.",
                        output: aiLoading ? 'Estimating market property values...' : (aiInsightsData.valuation || 'Not calculated'),
                        tier: 'PREMIUM'
                      },
                      {
                        title: "AI Property Listing Matcher",
                        desc: "Auto-scans listings database to locate the top properties matching buyer configurations.",
                        output: aiLoading ? 'Scans listings compatibility database...' : (aiInsightsData.matcher || 'Not calculated'),
                        tier: 'PREMIUM'
                      },
                      {
                        title: "AI Lead Engagement Plan & Smart Sequence",
                        desc: "Constructs tailored outreach sequences and schedule intervals according to property purpose.",
                        output: aiLoading ? 'Building smart outreach sequences...' : (aiInsightsData.engagement || 'Not calculated'),
                        tier: 'ENTERPRISE'
                      }
                    ];
                  } else if (isTravel) {
                    features = [
                      {
                        title: "AI Destination & Package Matcher",
                        desc: "Scans travel interests, passenger details, and budgets to highlight the ideal vacation package.",
                        output: aiLoading ? 'Scanning travel interest packages...' : (aiInsightsData.matcher || 'Not calculated'),
                        tier: 'PREMIUM'
                      },
                      {
                        title: "AI Visa Approval Success Predictor",
                        desc: "Analyzes traveler profile and uploaded checklist to estimate visa success probability.",
                        output: aiLoading ? 'Evaluating visa approval credentials...' : (aiInsightsData.visa || 'Not calculated'),
                        tier: 'PREMIUM'
                      },
                      {
                        title: "AI Personalized Tour Cost Estimator",
                        desc: "Analyzes group size, seasonal fluctuations, and flight indexes to estimate overall custom tour rates.",
                        output: aiLoading ? 'Evaluating seasonal rates margins...' : (aiInsightsData.cost || 'Not calculated'),
                        tier: 'ENTERPRISE'
                      }
                    ];
                  } else {
                    features = [
                      {
                        title: "AI Deal Win Probability",
                        desc: "Analyzes company size, interactions, and industry template to estimate win conversion chances.",
                        output: aiLoading ? 'Calculating opportunity win metrics...' : (aiInsightsData.win || 'Not calculated'),
                        tier: 'ENTERPRISE'
                      },
                      {
                        title: "AI Follow-Up Pitch Writer",
                        desc: "Generates tailored sales copy based on product catalog and interest signals.",
                        output: aiLoading ? 'Writing sales follow-up copy...' : (aiInsightsData.pitch || 'Not calculated'),
                        tier: 'ENTERPRISE'
                      },
                      {
                        title: "AI Account Revenue Forecast & Expansion Insights",
                        desc: "Scans historical deals data to project potential client lifetime value and cross-sell ideas.",
                        output: aiLoading ? 'Calculating account lifetime value trends...' : (aiInsightsData.forecast || 'Not calculated'),
                        tier: 'ENTERPRISE'
                      }
                    ];
                  }

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {features.map((f, i) => {
                        const isLocked = f.tier === 'ENTERPRISE' && activePlan !== 'ENTERPRISE';
                        return (
                          <div key={i} style={{
                            padding: '16px', borderRadius: '12px',
                            background: isLocked ? 'rgba(255,255,255,0.02)' : 'rgba(139, 92, 246, 0.04)',
                            border: `1px solid ${isLocked ? 'var(--border-color)' : 'rgba(139, 92, 246, 0.15)'}`,
                            position: 'relative', overflow: 'hidden'
                          }}>
                            {isLocked && (
                              <div style={{
                                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                                background: 'var(--bg-card)', opacity: 0.95,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexDirection: 'column', gap: '8px', zIndex: 10
                              }}>
                                <Zap size={20} style={{ color: 'var(--accent-primary)' }} />
                                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>Enterprise Plan Required</span>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Upgrade to unlock {f.title}</span>
                              </div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                              <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{f.title}</h4>
                              <span className="badge" style={{
                                fontSize: '0.65rem',
                                background: f.tier === 'ENTERPRISE' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                                color: f.tier === 'ENTERPRISE' ? 'var(--accent-primary)' : '#60a5fa'
                              }}>{f.tier} FEATURE</span>
                            </div>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.4' }}>{f.desc}</p>
                            
                            {!isLocked && (
                              <div style={{
                                background: 'var(--bg-primary)', padding: '10px 12px',
                                borderRadius: '8px', borderLeft: '3px solid var(--accent-primary)',
                                fontSize: '0.78rem', fontFamily: 'monospace', color: 'var(--accent-primary)'
                              }}>
                                <strong>AI Recommendation:</strong><br />
                                <span style={{ color: 'var(--text-primary)' }}>{f.output}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                };

                return renderAIFeatures();
              })()}
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '16px 24px', borderTop: '1px solid var(--border-color)',
              display: 'flex', justifyContent: 'flex-end', background: 'rgba(255,255,255,0.01)'
            }}>
              <button
                onClick={() => setSelectedLeadForAI(null)}
                className="btn-secondary"
                style={{ padding: '8px 20px', fontSize: '0.85rem' }}
              >
                Dismiss Hub
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}

    </div>
  );
};

export default Leads;
