import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { FileText, Plus, Printer, CheckCircle, RefreshCw, X, Trash2, Edit, Award, Layers, BookOpen, Users, Compass, Send, Check, Mail, Clock, ShieldAlert, Upload } from 'lucide-react';

const Quotations = () => {
  const { addNotification, industryProfile, activeRole, company, currentTab } = useApp();
  const isSchools = industryProfile === 'schools' || company?.industry === 'Schools & Colleges' || company?.industry === 'Training Institutes';
  const isTraining = company?.industry === 'Training Institutes';
  const isProductsView = currentTab === 'products_services';
  const isRealEstate = company?.industry === 'Real Estate';
  const isTravel = company?.industry === 'Travel Agencies' || company?.industry === 'Travel Agency' || industryProfile === 'travel';

  // State for generic CRM
  const [quotes, setQuotes] = useState([]);
  const [leads, setLeads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPDFView, setShowPDFView] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [travelFilterType, setTravelFilterType] = useState('ALL'); // 'ALL', 'Domestic', 'International'
  const [travelFilterStatus, setTravelFilterStatus] = useState('ALL'); // 'ALL', 'Active', 'Inactive'

  // Selection
  const [selectedSource, setSelectedSource] = useState({ type: '', id: '' });

  // Form Fields (Software Industry Redesign)
  const [clientName, setClientName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');

  const [quoteNumber, setQuoteNumber] = useState('');
  const [quoteDate, setQuoteDate] = useState(new Date().toISOString().split('T')[0]);
  const [validUntil, setValidUntil] = useState('');

  const [projectName, setProjectName] = useState('');
  const [projectType, setProjectType] = useState('Website Development');
  const [projectDescription, setProjectDescription] = useState('');

  const [items, setItems] = useState([{ name: '', qty: 1, price: 0, description: '' }]);
  const [discountType, setDiscountType] = useState('AMOUNT'); // 'PERCENT' or 'AMOUNT'
  const [discountValue, setDiscountValue] = useState(0);
  const [taxRate, setTaxRate] = useState(18); // default 18% GST for software
  const [paymentTerms, setPaymentTerms] = useState('50% Advance / 50% On Delivery');
  const [deliveryTimeline, setDeliveryTimeline] = useState('30 Days');
  const [termsConditions, setTermsConditions] = useState(
    "- Quotation is valid for 10 days.\n" +
    "- 50% advance payment is required before project commencement.\n" +
    "- Additional features requested after project approval will be charged separately.\n" +
    "- GST will be charged as applicable."
  );
  const [internalNotes, setInternalNotes] = useState('');
  const [editingQuoteId, setEditingQuoteId] = useState(null);

  // Course Catalog states
  const [courses, setCourses] = useState([]);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  // Real Estate states
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState(null);
  const [propertyCode, setPropertyCode] = useState('');
  const [propertyName, setPropertyName] = useState('Oakridge Villas');
  const [propertyType, setPropertyType] = useState('Flat');
  const [isCustomProject, setIsCustomProject] = useState(false);
  const [customProjectName, setCustomProjectName] = useState('');
  const [propertyLocation, setPropertyLocation] = useState('');
  const [propertyPrice, setPropertyPrice] = useState('');
  const [propertyFeatures, setPropertyFeatures] = useState('');
  const [propertyStatus, setPropertyStatus] = useState('DRAFT');
  const [propertyConfiguration, setPropertyConfiguration] = useState('3 BHK');
  const [propertyArea, setPropertyArea] = useState('');
  const [propertyFloor, setPropertyFloor] = useState('');
  const [propertyFacing, setPropertyFacing] = useState('East');
  const [propertyParking, setPropertyParking] = useState('Yes');
  const [propertyBookingAmount, setPropertyBookingAmount] = useState('');
  const [propertyCity, setPropertyCity] = useState('');
  const [propertyState, setPropertyState] = useState('');
  const [propertyPinCode, setPropertyPinCode] = useState('');
  const [propertyDesc, setPropertyDesc] = useState('');
  const [propertyTransportMode, setPropertyTransportMode] = useState('Flight');
  const [mediaImages, setMediaImages] = useState('');
  const [mediaFloorPlan, setMediaFloorPlan] = useState('');
  const [mediaBrochure, setMediaBrochure] = useState('');

  // Course Form States
  const [courseName, setCourseName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [department, setDepartment] = useState('');
  const [duration, setDuration] = useState('');
  const [feeStructure, setFeeStructure] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [description, setDescription] = useState('');
  const [intakeCapacity, setIntakeCapacity] = useState(60);
  const [availableSeats, setAvailableSeats] = useState(60);
  const [syllabusPhoto, setSyllabusPhoto] = useState('');

  // New Course classification & fee states
  const [educationLevel, setEducationLevel] = useState('School');
  const [category, setCategory] = useState('Primary');
  const [academicYear, setAcademicYear] = useState('2026–2027');
  const [admissionStatus, setAdmissionStatus] = useState('Open');
  const [tuitionFee, setTuitionFee] = useState(0);
  const [admissionFee, setAdmissionFee] = useState(0);
  const [examinationFee, setExaminationFee] = useState(0);
  const [otherFeeDetails, setOtherFeeDetails] = useState('');
  const [otherFeeValue, setOtherFeeValue] = useState(0);
  const [subjects, setSubjects] = useState([]);
  const [activeViewSubjectSyllabus, setActiveViewSubjectSyllabus] = useState(null);

  const [isCustomDept, setIsCustomDept] = useState(false);
  const [customDeptVal, setCustomDeptVal] = useState('');
  const [isCustomAcadYear, setIsCustomAcadYear] = useState(false);
  const [customAcadYearVal, setCustomAcadYearVal] = useState('');

  // Syllabus image upload UI helpers
  const [syllabusFileName, setSyllabusFileName] = useState('');
  const [syllabusFileSize, setSyllabusFileSize] = useState(null);
  const [showSyllabusViewer, setShowSyllabusViewer] = useState(false);
  const [viewerZoom, setViewerZoom] = useState(1);
  const [viewerRotate, setViewerRotate] = useState(0);

  const [loading, setLoading] = useState(true);
  const [courseFilter, setCourseFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  // Fetch data
  const fetchData = async () => {
    setLoading(true);
    try {
      if (isSchools || isProductsView) {
        let res = await apiService.getCourses();
        setCourses(res || []);
      } else {
        const res = await apiService.getQuotations();
        setQuotes(res);

        // Fetch leads and customers for autofill dropdown
        const leadRes = await apiService.getLeads();
        setLeads(leadRes);
        const custRes = await apiService.getCustomers();
        setCustomers(custRes);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isSchools, isProductsView]);

  // Autogenerate Quotation Number
  useEffect(() => {
    if (showCreateForm) {
      const dateKey = new Date().getFullYear();
      const serial = (quotes.length + 1).toString().padStart(3, '0');
      setQuoteNumber(`QT-${dateKey}-${serial}`);

      const tenDays = new Date();
      tenDays.setDate(tenDays.getDate() + 10);
      setValidUntil(tenDays.toISOString().split('T')[0]);
    }
  }, [showCreateForm, quotes]);

  // Handle Client Auto-Fill Selection
  const handleClientSelection = (sourceVal) => {
    if (!sourceVal) {
      setSelectedSource({ type: '', id: '' });
      setClientName('');
      setCompanyName('');
      setContactPerson('');
      setClientEmail('');
      setPhone('');
      setCompanyAddress('');
      return;
    }

    const [type, id] = sourceVal.split(':');
    setSelectedSource({ type, id });

    if (type === 'LEAD') {
      const lead = leads.find(l => l.id.toString() === id);
      if (lead) {
        setClientName(lead.company_name || lead.name);
        setCompanyName(lead.company_name || 'Individual Lead');
        setContactPerson(lead.name);
        setClientEmail(lead.email);
        setPhone(lead.phone || '');
        setCompanyAddress(lead.city || '');
        
        // Auto-fill project information from completed product demo
        if (lead.requirements?.demo_details) {
          const dd = lead.requirements.demo_details;
          setProjectName(dd.project_name || '');
          setProjectType(dd.project_type || 'Website Development');
          setProjectDescription(dd.project_description || '');
          if (dd.items && dd.items.length > 0) {
            setItems(dd.items.map(item => ({
              name: item.name || '',
              qty: item.qty || 1,
              price: item.price || 0,
              description: item.description || ''
            })));
          }
        }
      }
    } else if (type === 'CUSTOMER') {
      const cust = customers.find(c => c.id.toString() === id);
      if (cust) {
        setClientName(cust.name);
        setCompanyName(cust.company_details?.company_name || cust.name);
        setContactPerson(cust.name);
        setClientEmail(cust.email);
        setPhone(cust.phone || '');
        setCompanyAddress(cust.company_details?.address || '');
      }
    }
  };

  // Proposal Item Handlers
  const handleAddItemRow = () => setItems([...items, { name: '', qty: 1, price: 0, description: '' }]);
  const handleRemoveItemRow = (idx) => setItems(items.filter((_, i) => i !== idx));
  const handleItemChange = (idx, field, val) => {
    setItems(items.map((item, i) => i === idx ? { ...item, [field]: field === 'name' || field === 'description' ? val : Number(val) } : item));
  };

  // Pricing Calculations
  const calculateFormTotals = () => {
    const rawSubtotal = items.reduce((sum, item) => sum + (item.qty * item.price), 0);

    let discount = 0;
    if (discountType === 'PERCENT') {
      discount = rawSubtotal * (discountValue / 100);
    } else {
      discount = discountValue;
    }

    const subtotalAfterDiscount = Math.max(0, rawSubtotal - discount);
    const calculatedTax = subtotalAfterDiscount * (taxRate / 100);
    const grandTotal = subtotalAfterDiscount + calculatedTax;

    return {
      subtotal: rawSubtotal,
      discount,
      tax: calculatedTax,
      total: grandTotal
    };
  };

  const { subtotal, discount, tax, total } = calculateFormTotals();

  // Create Quotation
  const handleCreateSubmit = async (e, saveStatus = 'SENT') => {
    if (e) e.preventDefault();
    if (!clientName || items.some(i => !i.name || i.price <= 0)) {
      addNotification("Please complete the form and add service line items.", "warning");
      return;
    }

    try {
      const payload = {
        quote_number: quoteNumber,
        customer_name: clientName,
        email: clientEmail,
        phone: phone,
        company_address: companyAddress,
        contact_person: contactPerson,
        valid_until: validUntil,
        project_name: projectName,
        project_type: projectType,
        project_description: projectDescription,
        items: items,
        discount_type: discountType,
        discount_value: Number(discountValue),
        tax_rate: Number(taxRate),
        subtotal: subtotal,
        tax: tax,
        total: total,
        payment_terms: paymentTerms,
        delivery_timeline: deliveryTimeline,
        terms_conditions: termsConditions,
        internal_notes: internalNotes,
        status: saveStatus,
        lead: selectedSource.type === 'LEAD' ? selectedSource.id : null,
        customer: selectedSource.type === 'CUSTOMER' ? selectedSource.id : null
      };

      if (editingQuoteId) {
        const updatedQuote = await apiService.updateQuotation(editingQuoteId, payload);
        setQuotes(quotes.map(q => q.id === editingQuoteId ? updatedQuote : q));
        setShowCreateForm(false);
        addNotification(`Quotation ${updatedQuote.quote_number} updated successfully!`, 'success');
        setEditingQuoteId(null);
      } else {
        const newQuote = await apiService.createQuotation(payload);
        setQuotes([newQuote, ...quotes]);
        setShowCreateForm(false);
        addNotification(`Quotation ${newQuote.quote_number} generated successfully as ${saveStatus}!`, 'success');
      }

      // Reset state
      setClientName('');
      setCompanyName('');
      setContactPerson('');
      setClientEmail('');
      setPhone('');
      setCompanyAddress('');
      setProjectName('');
      setProjectType('Website Development');
      setProjectDescription('');
      setItems([{ name: '', qty: 1, price: 0, description: '' }]);
      setDiscountValue(0);
      setTaxRate(18);
      setInternalNotes('');
    } catch (err) {
      console.error(err);
      addNotification("Failed to generate quotation.", "danger");
    }
  };

  const handleEditQuote = (q) => {
    setEditingQuoteId(q.id);
    setQuoteNumber(q.quote_number);
    setClientName(q.customer_name || q.lead_name || '');
    setClientEmail(q.email || '');
    setPhone(q.phone || '');
    setCompanyAddress(q.company_address || '');
    setContactPerson(q.contact_person || '');
    setValidUntil(q.valid_until || '');
    setProjectName(q.project_name || '');
    setProjectType(q.project_type || 'Website Development');
    setProjectDescription(q.project_description || '');
    setItems(q.items || [{ name: '', qty: 1, price: 0, description: '' }]);
    setDiscountType(q.discount_type || 'AMOUNT');
    setDiscountValue(q.discount_value || 0);
    setTaxRate(q.tax_rate || 18);
    setPaymentTerms(q.payment_terms || '50% Advance / 50% On Delivery');
    setDeliveryTimeline(q.delivery_timeline || '30 Days');
    setTermsConditions(q.terms_conditions || '');
    setInternalNotes(q.internal_notes || '');
    if (q.lead) setSelectedSource({ type: 'LEAD', id: q.lead });
    else if (q.customer) setSelectedSource({ type: 'CUSTOMER', id: q.customer });
    else setSelectedSource({ type: '', id: '' });
    setShowCreateForm(true);
  };

  const handleDeleteQuote = async (id, quoteNumber) => {
    if (window.confirm(`Are you sure you want to delete quotation ${quoteNumber}?`)) {
      try {
        await apiService.deleteQuotation(id);
        addNotification(`Quotation "${quoteNumber}" deleted successfully.`, 'info');
        const quoteRes = await apiService.getQuotations();
        setQuotes(quoteRes);
      } catch (err) {
        console.error(err);
        addNotification("Failed to delete quotation", "danger");
      }
    }
  };

  // Convert Quote directly to Invoice
  const handleConvertToInvoice = async (quoteId) => {
    try {
      await apiService.convertQuoteToInvoice(quoteId);
      addNotification(`Quotation successfully approved and converted to Invoice!`, 'success');
      fetchData();
    } catch (err) {
      console.error(err);
      addNotification("Quotation conversion failed.", "danger");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        alert("Unsupported format. Please upload JPG, JPEG, PNG, or WEBP images.");
        return;
      }

      // Validate file size (10 MB = 10485760 bytes)
      if (file.size > 10485760) {
        alert("File size exceeds 10 MB limit.");
        return;
      }

      setSyllabusFileName(file.name);
      setSyllabusFileSize((file.size / (1024 * 1024)).toFixed(2) + " MB");

      const reader = new FileReader();
      reader.onloadend = () => {
        setSyllabusPhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSubjectField = () => {
    setSubjects([...subjects, { name: '', syllabus_photo: '' }]);
  };

  const handleSubjectNameChange = (index, val) => {
    const updated = [...subjects];
    updated[index].name = val;
    setSubjects(updated);
  };

  const handleRemoveSubjectField = (index) => {
    const updated = subjects.filter((_, i) => i !== index);
    setSubjects(updated);
  };

  const handleSubjectSyllabusUpload = (index, file) => {
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert("Unsupported format. Please upload JPG, JPEG, PNG, or WEBP.");
      return;
    }
    if (file.size > 10485760) {
      alert("File size exceeds 10 MB limit.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const updated = [...subjects];
      updated[index].syllabus_photo = reader.result;
      setSubjects(updated);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveSubjectSyllabus = (index) => {
    const updated = [...subjects];
    updated[index].syllabus_photo = '';
    setSubjects(updated);
  };

  // Course Catalog CRUD Logic
  const handleOpenCourseModal = (course = null) => {
    if (course) {
      setEditingCourse(course);
      setCourseName(course.name);
      setCourseCode(course.courseCode || '');
      setDuration(course.duration || '1 Academic Year');
      setFeeStructure(course.feeStructure || '');
      setEligibility(course.eligibility || 'No prerequisite');
      setDescription(course.description || '');
      setIntakeCapacity(course.intakeCapacity || 60);
      setAvailableSeats(course.availableSeats || 60);
      setSyllabusPhoto(course.syllabus_photo || '');

      setEducationLevel(course.educationLevel || 'School');
      setCategory(course.category || 'Primary');
      setAdmissionStatus(course.admissionStatus || 'Open');
      setTuitionFee(Number(course.tuitionFee || 0));
      setAdmissionFee(Number(course.admissionFee || 0));
      setExaminationFee(Number(course.examinationFee || 0));
      setOtherFeeDetails(course.otherFeeDetails || '');
      setOtherFeeValue(Number(course.otherFeeValue || 0));
      let loadedSubjects = [];
      if (course.subjects) {
        if (Array.isArray(course.subjects)) {
          loadedSubjects = course.subjects;
        } else if (typeof course.subjects === 'string') {
          loadedSubjects = course.subjects.split(',').map(s => ({ name: s.trim(), syllabus_photo: '' }));
        }
      }
      setSubjects(loadedSubjects);

      // Check for custom department/stream
      const stdDepts = ['General', 'Science', 'Commerce', 'Arts', 'Computer Science', 'Business Administration', 'Information Technology'];
      if (course.department && !stdDepts.includes(course.department)) {
        setIsCustomDept(true);
        setCustomDeptVal(course.department);
        setDepartment('CUSTOM');
      } else {
        setIsCustomDept(false);
        setCustomDeptVal('');
        setDepartment(course.department || 'General');
      }

      // Check for custom academic year
      const stdYears = ['2026–2027', '2027–2028'];
      if (course.academicYear && !stdYears.includes(course.academicYear)) {
        setIsCustomAcadYear(true);
        setCustomAcadYearVal(course.academicYear);
        setAcademicYear('CUSTOM');
      } else {
        setIsCustomAcadYear(false);
        setCustomAcadYearVal('');
        setAcademicYear(course.academicYear || '2026–2027');
      }

      setSyllabusFileName(course.syllabus_photo ? 'Syllabus_Curriculum.png' : '');
      setSyllabusFileSize(course.syllabus_photo ? 'Uploaded Outline' : null);
    } else {
      setEditingCourse(null);
      setCourseName('');
      setCourseCode('');
      setDepartment('General');
      setDuration('1 Academic Year');
      setFeeStructure('');
      setEligibility('No prerequisite');
      setDescription('');
      setIntakeCapacity(60);
      setAvailableSeats(60);
      setSyllabusPhoto('');

      setEducationLevel('School');
      setCategory('Primary');
      setAcademicYear('2026–2027');
      setAdmissionStatus('Open');
      setTuitionFee(0);
      setAdmissionFee(0);
      setExaminationFee(0);
      setOtherFeeDetails('');
      setOtherFeeValue(0);
      setSubjects([]);

      setIsCustomDept(false);
      setCustomDeptVal('');
      setIsCustomAcadYear(false);
      setCustomAcadYearVal('');

      setSyllabusFileName('');
      setSyllabusFileSize(null);
    }
    setShowCourseModal(true);
  };

  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    if (!canEditCatalog) {
      alert(company?.industry === 'Training Institutes'
        ? "Access Denied: Only Company Admin or Institute Director/Training Manager has permission to modify training catalog."
        : "Access Denied: Only Company Admin or Principal/Admission Head has permission to modify course catalog.");
      return;
    }

    // Validate course code uniqueness
    const isCodeTaken = courses.some(c =>
      c.courseCode &&
      c.courseCode.trim().toLowerCase() === courseCode.trim().toLowerCase() &&
      (!editingCourse || c.id !== editingCourse.id)
    );
    if (isCodeTaken) {
      alert("Validation Error: Course Code must be unique. This code is already in use.");
      addNotification("Course Code must be unique.", "danger");
      return;
    }

    const totalEst = Number(tuitionFee) + Number(admissionFee) + Number(examinationFee) + Number(otherFeeValue);
    const resolvedDept = isCustomDept ? customDeptVal : (department || 'General');
    const resolvedAcadYear = isCustomAcadYear ? customAcadYearVal : academicYear;

    const payload = {
      name: courseName,
      courseCode,
      department: resolvedDept,
      duration,
      feeStructure: `₹${totalEst.toLocaleString('en-IN')}`,
      eligibility,
      description,
      intakeCapacity: Number(intakeCapacity),
      availableSeats: editingCourse ? Number(availableSeats) : Number(intakeCapacity), // Automatically default available to intake for new
      syllabus_photo: syllabusPhoto,

      educationLevel,
      category,
      academicYear: resolvedAcadYear,
      admissionStatus,
      tuitionFee: Number(tuitionFee),
      admissionFee: Number(admissionFee),
      examinationFee: Number(examinationFee),
      otherFeeDetails,
      otherFeeValue: Number(otherFeeValue),
      subjects
    };

    try {
      if (editingCourse) {
        await apiService.updateCourse(editingCourse.id, payload);
        addNotification(`Course "${courseName}" updated successfully!`, 'success');
      } else {
        await apiService.createCourse(payload);
        addNotification(`Course "${courseName}" added to the catalog!`, 'success');
      }
      fetchData();
      setShowCourseModal(false);
    } catch (err) {
      console.error(err);
      addNotification("Failed to save course program", "danger");
    }
  };

  const handleCourseDelete = async (id, name) => {
    if (!canEditCatalog) {
      alert(company?.industry === 'Training Institutes'
        ? "Access Denied: Only Company Admin or Institute Director/Training Manager has permission to delete training program catalog."
        : "Access Denied: Only Company Admin or Principal/Admission Head has permission to delete course catalog.");
      return;
    }
    if (window.confirm(`Are you sure you want to remove ${name} from the catalog?`)) {
      try {
        await apiService.deleteCourse(id);
        addNotification(`Course "${name}" deleted from catalog.`, 'info');
        fetchData();
      } catch (err) {
        console.error(err);
        addNotification("Failed to delete course", "danger");
      }
    }
  };

  // Real Estate Property Listings Methods
  const handleOpenPropertyModal = (p = null) => {
    if (isTravel) {
      if (p) {
        setEditingPropertyId(p.id);
        setPropertyCode(p.quote_number || '');
        setPropertyName(p.project_name || '');
        setPropertyLocation(p.project_type || '');
        setPropertyCity(p.company_address || '');
        setPropertyPrice(p.total ? String(p.total) : '');
        setPropertyStatus(p.status || 'DRAFT');
        setPropertyConfiguration(p.payment_terms || '5D / 4N');
        setPropertyArea(p.delivery_timeline || 'Domestic');
        setPropertyTransportMode(p.discount_type || 'Flight');
        setPropertyDesc(p.project_description || '');
        setPropertyFeatures(p.terms_conditions || '');
        setMediaImages(p.internal_notes || '');
      } else {
        setEditingPropertyId(null);
        const serial = (quotes.filter(q => q.quote_number && q.quote_number.startsWith('PKG-')).length + 1).toString().padStart(3, '0');
        setPropertyCode(`PKG-${serial}`);
        setPropertyName('');
        setPropertyLocation('');
        setPropertyCity('');
        setPropertyPrice('');
        setPropertyStatus('DRAFT');
        setPropertyConfiguration('5D / 4N');
        setPropertyArea('Domestic');
        setPropertyTransportMode('Flight');
        setPropertyDesc('');
        setPropertyFeatures('');
        setMediaImages('');
      }
      setShowPropertyModal(true);
      return;
    }

    if (p) {
      setEditingPropertyId(p.id);
      setPropertyCode(p.quote_number || '');
      setPropertyName(p.project_name || '');
      setPropertyType(p.project_type || 'Flat');
      setPropertyLocation(p.company_address || '');
      setPropertyPrice(p.total ? String(p.total) : '');
      setPropertyStatus(p.status || 'DRAFT');

      const item = p.items?.[0] || {};
      setPropertyConfiguration(item.configuration || '3 BHK');
      setPropertyArea(item.built_up_area ? String(item.built_up_area) : '');
      setPropertyFloor(item.floor_number || '');
      setPropertyFacing(item.facing || 'East');
      setPropertyParking(item.parking || 'Yes');
      setPropertyBookingAmount(item.booking_amount ? String(item.booking_amount) : '');
      setPropertyCity(item.city || '');
      setPropertyState(item.state || '');
      setPropertyPinCode(item.pin_code || '');
      setPropertyDesc(item.description || '');
      setMediaImages(item.media_images || '');
      setMediaFloorPlan(item.media_floor_plan || '');
      setMediaBrochure(item.media_brochure || '');
    } else {
      setEditingPropertyId(null);
      // Auto-generate code
      const serial = (quotes.length + 1).toString().padStart(3, '0');
      setPropertyCode(`PKG-${serial}`);

      setIsCustomProject(false);
      setCustomProjectName('');
      setPropertyName('Oakridge Villas');
      setPropertyType('Flat');
      setPropertyLocation('');
      setPropertyPrice('');
      setPropertyStatus('DRAFT');

      setPropertyConfiguration('3 BHK');
      setPropertyArea('');
      setPropertyFloor('');
      setPropertyFacing('East');
      setPropertyParking('Yes');
      setPropertyBookingAmount('');
      setPropertyCity('');
      setPropertyState('');
      setPropertyPinCode('');
      setPropertyDesc('');
      setMediaImages('');
      setMediaFloorPlan('');
      setMediaBrochure('');
    }
    setShowPropertyModal(true);
  };

  const handlePropertySubmit = async (e) => {
    e.preventDefault();
    if (isTravel) {
      if (Number(propertyPrice) <= 0) {
        addNotification("Price must be a positive numeric value.", "warning");
        return;
      }
      const payload = {
        quote_number: propertyCode,
        project_name: propertyName,
        project_type: propertyLocation,
        company_address: propertyCity,
        total: Number(propertyPrice),
        subtotal: Number(propertyPrice),
        payment_terms: propertyConfiguration,
        delivery_timeline: propertyArea,
        discount_type: propertyTransportMode,
        status: propertyStatus,
        project_description: propertyDesc,
        terms_conditions: propertyFeatures,
        internal_notes: mediaImages,
        items: [{
          name: propertyName,
          qty: 1,
          price: Number(propertyPrice),
          description: propertyDesc
        }]
      };

      try {
        if (editingPropertyId) {
          await apiService.updateQuotation(editingPropertyId, payload);
          addNotification(`Tour Package "${propertyName}" updated successfully!`, 'success');
        } else {
          await apiService.createQuotation(payload);
          addNotification(`Tour Package "${propertyName}" added to catalog!`, 'success');
        }
        const quoteRes = await apiService.getQuotations();
        setQuotes(quoteRes);
        setShowPropertyModal(false);
      } catch (err) {
        console.error(err);
        addNotification("Failed to save Tour Package", "danger");
      }
      return;
    }

    if (Number(propertyPrice) <= 0 || (propertyBookingAmount && Number(propertyBookingAmount) <= 0)) {
      addNotification("Prices and booking amounts must be positive numeric values.", "warning");
      return;
    }
    const payload = {
      quote_number: propertyCode,
      project_name: propertyName,
      project_type: propertyType,
      company_address: propertyLocation,
      total: Number(propertyPrice),
      subtotal: Number(propertyPrice),
      items: [{
        name: `${propertyConfiguration}, ${propertyArea} sqft, ${propertyFacing} facing`,
        qty: 1,
        price: Number(propertyPrice),
        description: propertyDesc,
        configuration: propertyConfiguration,
        built_up_area: Number(propertyArea),
        floor_number: propertyFloor,
        facing: propertyFacing,
        parking: propertyParking,
        booking_amount: Number(propertyBookingAmount),
        city: propertyCity,
        state: propertyState,
        pin_code: propertyPinCode,
        media_images: mediaImages,
        media_floor_plan: mediaFloorPlan,
        media_brochure: mediaBrochure
      }],
      status: propertyStatus
    };

    try {
      if (editingPropertyId) {
        await apiService.updateQuotation(editingPropertyId, payload);
        addNotification(`Property listing "${propertyName} ${propertyCode}" updated successfully!`, 'success');
      } else {
        await apiService.createQuotation(payload);
        addNotification(`Property listing "${propertyName} ${propertyCode}" added to catalog!`, 'success');
      }
      const quoteRes = await apiService.getQuotations();
      setQuotes(quoteRes);
      setShowPropertyModal(false);
    } catch (err) {
      console.error(err);
      addNotification("Failed to save property listing", "danger");
    }
  };

  const handlePropertyDelete = async (id, code) => {
    if (window.confirm(`Are you sure you want to remove property unit ${code}?`)) {
      try {
        await apiService.deleteQuotation(id);
        addNotification(`Property unit "${code}" removed from catalog.`, 'info');
        const quoteRes = await apiService.getQuotations();
        setQuotes(quoteRes);
      } catch (err) {
        console.error(err);
        addNotification("Failed to delete property listing", "danger");
      }
    }
  };

  // Check Permissions
  const isSoftware = company?.industry === 'Software Companies';
  const canEditCatalog = activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN' || (isSchools && activeRole === 'MANAGER');

  const canGenerateQuote = isSchools
    ? canEditCatalog
    : (isSoftware
      ? ['DOCTOR', 'MANAGER', 'COMPANY_ADMIN', 'SUPER_ADMIN'].includes(activeRole)
      : true);

  const canApproveAndInvoice = !isSchools && (isSoftware
    ? ['MANAGER', 'COMPANY_ADMIN', 'SUPER_ADMIN'].includes(activeRole)
    : true);

  const canCrudQuote = isSoftware
    ? ['DOCTOR', 'MANAGER', 'COMPANY_ADMIN', 'SUPER_ADMIN'].includes(activeRole)
    : true;

  // Search Filter
  const filteredQuotes = quotes.filter(q => {
    const term = searchQuery.toLowerCase();
    return (
      (q.quote_number && q.quote_number.toLowerCase().includes(term)) ||
      (q.project_name && q.project_name.toLowerCase().includes(term)) ||
      (q.customer_name && q.customer_name.toLowerCase().includes(term)) ||
      (q.lead_name && q.lead_name.toLowerCase().includes(term))
    );
  });

  if (isSchools || isProductsView) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Course / Product Catalog Header & Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BookOpen size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{isTraining ? 'Total Programs' : isSchools ? 'Total Courses' : 'Total Products & Services'}</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{courses.length}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{isTraining ? 'Trainee Capacity' : isSchools ? 'Total Intake Capacity' : 'Active Licenses Subscribed'}</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>
                {courses.reduce((acc, c) => acc + (c.intakeCapacity || 0), 0)}
              </h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Compass size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{isTraining ? 'Open Slots Left' : isSchools ? 'Available Seats Left' : 'Open Slots Left'}</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>
                {courses.reduce((acc, c) => acc + (c.availableSeats || 0), 0)}
              </h3>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{isTraining ? 'Training Program Catalog' : isSchools ? 'Active Course Catalog' : 'Products & Services Catalog'}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{isTraining ? 'Configure training bootcamps, eligibility criteria, and student capacities.' : isSchools ? 'Configure institution courses, eligibility criteria, and seat plans.' : 'Configure SaaS software packages, hourly consulting services, and client training modules.'}</p>
          </div>
          {canEditCatalog && (
            <button
              onClick={() => handleOpenCourseModal()}
              className="btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              <span>{isTraining ? 'Add Program' : isSchools ? 'Add Course' : 'Add Product / Service'}</span>
            </button>
          )}
        </div>

        {/* Filters Section */}
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Filter by Course Name / Code</label>
            <input 
              type="text" 
              placeholder="Search course..." 
              value={courseFilter} 
              onChange={(e) => setCourseFilter(e.target.value)} 
              className="form-input" 
              style={{ width: '100%' }} 
            />
          </div>
          <div style={{ width: '200px' }}>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Filter by Department</label>
            <select 
              value={deptFilter} 
              onChange={(e) => setDeptFilter(e.target.value)} 
              className="form-input" 
              style={{ width: '100%' }}
            >
              <option value="ALL">All Departments</option>
              {Array.from(new Set([
                "General", "Science", "Commerce", "Arts", 
                "Computer Science", "Business Administration", "Information Technology",
                ...courses.map(c => c.department).filter(Boolean)
              ])).map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
          {(courseFilter || deptFilter !== 'ALL') && (
            <button 
              onClick={() => { setCourseFilter(''); setDeptFilter('ALL'); }} 
              className="btn-secondary" 
              style={{ marginTop: '22px', padding: '8px 16px', fontSize: '0.85rem' }}
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Course Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {loading ? (
            <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px' }}>Loading catalog...</p>
          ) : courses.filter(c => {
            const matchesCourse = !courseFilter || c.name.toLowerCase().includes(courseFilter.toLowerCase()) || (c.courseCode && c.courseCode.toLowerCase().includes(courseFilter.toLowerCase()));
            const matchesDept = deptFilter === 'ALL' || c.department === deptFilter;
            return matchesCourse && matchesDept;
          }).length === 0 ? (
            <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No items found matching the filters.</p>
          ) : courses.filter(c => {
            const matchesCourse = !courseFilter || c.name.toLowerCase().includes(courseFilter.toLowerCase()) || (c.courseCode && c.courseCode.toLowerCase().includes(courseFilter.toLowerCase()));
            const matchesDept = deptFilter === 'ALL' || c.department === deptFilter;
            return matchesCourse && matchesDept;
          }).map(c => {
            const filledSeats = c.intakeCapacity - c.availableSeats;
            const fillRatio = Math.round((filledSeats / c.intakeCapacity) * 100);
            return (
              <div key={c.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px', position: 'relative' }}>
                {c.syllabus_photo && (
                  <div style={{ width: '100%', height: '140px', borderRadius: '12px', overflow: 'hidden', background: '#0f172a', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <img src={c.syllabus_photo} alt="Syllabus" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--accent-primary)', fontWeight: 700, textTransform: 'uppercase' }}>
                      {c.department}
                    </span>
                    <h3 style={{ fontSize: '1.15rem', marginTop: '4px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>{c.name}</span>
                      {c.courseCode && (
                        <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                          {c.courseCode}
                        </span>
                      )}
                    </h3>
                  </div>
                  {canEditCatalog && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleOpenCourseModal(c)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}>
                        <Edit size={16} />
                      </button>
                      <button onClick={() => handleCourseDelete(c.id, c.name)} style={{ background: 'transparent', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer', padding: '4px' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>

                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  {c.description}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.82rem', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>{isTraining ? 'Program Duration:' : isSchools ? 'Duration:' : 'Billing Term:'}</span>
                    <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.duration}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>{isTraining ? 'Program Fee:' : isSchools ? 'Tuition Fee:' : 'License Fee:'}</span>
                    <p style={{ fontWeight: 600, color: 'var(--accent-success)' }}>{isTraining ? `₹${(c.tuitionFee || 0).toLocaleString('en-IN')}` : c.feeStructure}</p>
                  </div>
                </div>

                <div style={{ fontSize: '0.82rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{isTraining ? 'Prerequisite:' : isSchools ? 'Eligibility:' : 'Target Segment:'}</span>
                  <p style={{ fontWeight: 500, color: 'var(--text-secondary)', marginTop: '2px' }}>{c.eligibility}</p>
                </div>

                {c.subjects && Array.isArray(c.subjects) && c.subjects.length > 0 && (
                  <div style={{ fontSize: '0.82rem', marginTop: '8px', borderTop: '1px dashed var(--border-color)', paddingTop: '8px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{isTraining ? 'Modules/Topics:' : 'Subjects/Modules:'}</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                      {c.subjects.map((subj, idx) => (
                        <div 
                          key={idx} 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (subj.syllabus_photo) {
                              setActiveViewSubjectSyllabus(subj);
                            }
                          }}
                          style={{ 
                            fontSize: '0.72rem', 
                            background: subj.syllabus_photo ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.05)', 
                            color: subj.syllabus_photo ? 'var(--accent-success)' : 'var(--text-secondary)', 
                            padding: '3px 8px', 
                            borderRadius: '12px', 
                            border: subj.syllabus_photo ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid var(--border-color)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            cursor: subj.syllabus_photo ? 'pointer' : 'default'
                          }}
                        >
                          {subj.name}
                          {subj.syllabus_photo && (
                            <span style={{ fontSize: '0.7rem', marginLeft: '4px' }}>👁️</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                    <span>{isTraining ? `Enrolled Trainees (${filledSeats}/${c.intakeCapacity})` : isSchools ? `Enrollments (${filledSeats}/${c.intakeCapacity})` : `Installs (${filledSeats}/${c.intakeCapacity})`}</span>
                    <span>{fillRatio}% Filled</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${fillRatio}%`, height: '100%', background: 'linear-gradient(to right, var(--accent-primary), var(--accent-success))' }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal for Courses Catalog */}
        {showCourseModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', overflowY: 'auto' }}>
            {activeViewSubjectSyllabus && (
              <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.98)', backdropFilter: 'blur(8px)', zIndex: 200000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                <div style={{ position: 'relative', maxWidth: '90%', maxHeight: '80%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <h3 style={{ color: '#ffffff', marginBottom: '16px', fontWeight: 600 }}>{activeViewSubjectSyllabus.name} - Syllabus Outline</h3>
                  {activeViewSubjectSyllabus.syllabus_photo ? (
                    <img 
                      src={activeViewSubjectSyllabus.syllabus_photo} 
                      alt={`${activeViewSubjectSyllabus.name} Syllabus`} 
                      style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: '8px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)', objectFit: 'contain' }} 
                    />
                  ) : (
                    <p style={{ color: '#94a3b8' }}>No syllabus image uploaded for this subject.</p>
                  )}
                  <button 
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setActiveViewSubjectSyllabus(null); }} 
                    className="btn-primary" 
                    style={{ marginTop: '20px', padding: '8px 24px', cursor: 'pointer' }}
                  >
                    Close Viewer
                  </button>
                </div>
              </div>
            )}
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '800px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)' }}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {isTraining ? 'Add New Training Program' : 'Add New Course / Program'}
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {isTraining ? 'Create a new training program, bootcamp, or certification course offered by the institute.' : 'Create a new academic course, class, or program offered by the institution.'}
                  </p>
                </div>
                <button onClick={() => setShowCourseModal(false)} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCourseSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                {/* SECTION 1: Basic Information */}
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Section 1 – Basic Information</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>{isTraining ? 'Program Name *' : 'Course / Program Name *'}</label>
                        <input type="text" required placeholder={isTraining ? "e.g. Full Stack Developer Bootcamp, Digital Marketing Masterclass" : "e.g. BCA, Grade 10, MBA"} value={courseName} onChange={(e) => setCourseName(e.target.value)} className="form-input" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>{isTraining ? 'Program Code *' : 'Course Code *'}</label>
                        <input type="text" required placeholder={isTraining ? "e.g. FSD-2026" : "e.g. BCA-101, G10"} value={courseCode} onChange={(e) => setCourseCode(e.target.value)} className="form-input" style={{ width: '100%' }} />
                      </div>
                    </div>

                    {isTraining ? (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Training Stream / Category *</label>
                          <select value={department} onChange={(e) => setDepartment(e.target.value)} className="form-input" style={{ width: '100%' }}>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Business Administration">Business Administration</option>
                            <option value="Information Technology">Information Technology</option>
                            <option value="Digital Marketing">Digital Marketing</option>
                            <option value="Creative Design">Creative Design</option>
                            <option value="Finance & Accounting">Finance & Accounting</option>
                          </select>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Enrollment Year *</label>
                            <select 
                              value={academicYear} 
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === 'CUSTOM') {
                                  setIsCustomAcadYear(true);
                                  setAcademicYear('CUSTOM');
                                } else {
                                  setIsCustomAcadYear(false);
                                  setAcademicYear(val);
                                }
                              }} 
                              className="form-input" 
                              style={{ width: '100%' }}
                            >
                              <option value="2026–2027">2026–2027</option>
                              <option value="2027–2028">2027–2028</option>
                              <option value="CUSTOM">Custom...</option>
                            </select>
                            {isCustomAcadYear && (
                              <input
                                type="text"
                                placeholder="e.g. 2028–2029"
                                value={customAcadYearVal}
                                onChange={(e) => setCustomAcadYearVal(e.target.value)}
                                className="form-input"
                                style={{ width: '100%', marginTop: '8px' }}
                                required
                              />
                            )}
                          </div>
                          <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Program Duration *</label>
                            <input type="text" required placeholder="e.g. 6 Months, 1 Year" value={duration} onChange={(e) => setDuration(e.target.value)} className="form-input" style={{ width: '100%' }} />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Education Level *</label>
                            <select value={educationLevel} onChange={(e) => {
                              const val = e.target.value;
                              setEducationLevel(val);
                              if (val === 'School') {
                                setCategory('Primary');
                              } else {
                                setCategory('Undergraduate');
                              }
                            }} className="form-input" style={{ width: '100%' }}>
                              <option value="School">School</option>
                              <option value="College">College</option>
                              <option value="Diploma">Diploma</option>
                              <option value="Certificate">Certificate</option>
                            </select>
                          </div>
                          <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Category *</label>
                            <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-input" style={{ width: '100%' }}>
                              {educationLevel === 'School' ? (
                                <>
                                  <option value="Primary">Primary</option>
                                  <option value="Middle School">Middle School</option>
                                  <option value="High School">High School</option>
                                  <option value="Higher Secondary">Higher Secondary</option>
                                </>
                              ) : (
                                <>
                                  <option value="Undergraduate">Undergraduate</option>
                                  <option value="Postgraduate">Postgraduate</option>
                                  <option value="Diploma">Diploma</option>
                                  <option value="Certificate">Certificate</option>
                                </>
                              )}
                            </select>
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Department / Stream *</label>
                            <select 
                              value={department} 
                              required
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === 'CUSTOM') {
                                  setIsCustomDept(true);
                                  setDepartment('CUSTOM');
                                } else {
                                  setIsCustomDept(false);
                                  setDepartment(val);
                                }
                              }} 
                              className="form-input" 
                              style={{ width: '100%' }}
                            >
                              <option value="General">General</option>
                              <option value="Science">Science</option>
                              <option value="Commerce">Commerce</option>
                              <option value="Arts">Arts</option>
                              <option value="Computer Science">Computer Science</option>
                              <option value="Business Administration">Business Administration</option>
                              <option value="Information Technology">Information Technology</option>
                              <option value="CUSTOM">Custom...</option>
                            </select>
                            {isCustomDept && (
                              <input
                                type="text"
                                placeholder="Enter custom department/stream"
                                value={customDeptVal}
                                onChange={(e) => setCustomDeptVal(e.target.value)}
                                className="form-input"
                                style={{ width: '100%', marginTop: '8px' }}
                                required
                              />
                            )}
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                            <div>
                              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Academic Year *</label>
                              <select 
                                value={academicYear} 
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val === 'CUSTOM') {
                                    setIsCustomAcadYear(true);
                                    setAcademicYear('CUSTOM');
                                  } else {
                                    setIsCustomAcadYear(false);
                                    setAcademicYear(val);
                                  }
                                }} 
                                className="form-input" 
                                style={{ width: '100%' }}
                              >
                                <option value="2026–2027">2026–2027</option>
                                <option value="2027–2028">2027–2028</option>
                                <option value="CUSTOM">Custom...</option>
                              </select>
                              {isCustomAcadYear && (
                                <input
                                  type="text"
                                  placeholder="e.g. 2028–2029"
                                  value={customAcadYearVal}
                                  onChange={(e) => setCustomAcadYearVal(e.target.value)}
                                  className="form-input"
                                  style={{ width: '100%', marginTop: '8px' }}
                                  required
                                />
                              )}
                            </div>
                            <div>
                              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Duration *</label>
                              <input type="text" required placeholder="e.g. 1 Academic Year, 3 Years" value={duration} onChange={(e) => setDuration(e.target.value)} className="form-input" style={{ width: '100%' }} />
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* SECTION 2: Admission Details */}
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {isTraining ? 'Section 2 – Enrollment Details' : 'Section 2 – Admission Details'}
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Eligibility Prerequisite *</label>
                      <input type="text" required placeholder={isTraining ? "e.g. Basic coding knowledge, Graduate" : "e.g. Completed Grade 9, Passed 10+2"} value={eligibility} onChange={(e) => setEligibility(e.target.value)} className="form-input" style={{ width: '100%' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Intake Capacity *</label>
                        <input type="number" required min="1" value={intakeCapacity} onChange={(e) => {
                          const val = Number(e.target.value);
                          setIntakeCapacity(val);
                          if (!editingCourse) {
                            setAvailableSeats(val); // Default available seats to intake capacity for new courses
                          }
                        }} className="form-input" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Available Seats *</label>
                        <input type="number" required min="0" max={intakeCapacity} value={availableSeats} onChange={(e) => setAvailableSeats(Number(e.target.value))} className="form-input" style={{ width: '100%' }} />
                      </div>
                    </div>
                  </div>
                  <div style={{ marginTop: '14px', maxWidth: '300px' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
                      {isTraining ? 'Enrollment Status *' : 'Admission Status *'}
                    </label>
                    <select value={admissionStatus} onChange={(e) => setAdmissionStatus(e.target.value)} className="form-input" style={{ width: '100%' }}>
                      <option value="Open">Open</option>
                      <option value="Closed">Closed</option>
                      <option value="Upcoming">Upcoming</option>
                    </select>
                  </div>
                </div>

                {/* SECTION 3: Fee Information */}
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {isTraining ? 'Section 3 – Training Program Fee' : 'Section 3 – Fee Information'}
                  </h4>
                  {isTraining ? (
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Training Program Fee (₹) *</label>
                      <input type="number" required min="0" value={tuitionFee} onChange={(e) => {
                        const val = Number(e.target.value);
                        setTuitionFee(val);
                        setAdmissionFee(0);
                        setExaminationFee(0);
                        setOtherFeeValue(0);
                      }} className="form-input" style={{ maxWidth: '300px' }} />
                    </div>
                  ) : (
                    <>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Tuition Fee (₹) *</label>
                          <input type="number" required min="0" value={tuitionFee} onChange={(e) => setTuitionFee(Number(e.target.value))} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Admission Fee (₹)</label>
                          <input type="number" min="0" value={admissionFee} onChange={(e) => setAdmissionFee(Number(e.target.value))} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Examination Fee (₹)</label>
                          <input type="number" min="0" value={examinationFee} onChange={(e) => setExaminationFee(Number(e.target.value))} className="form-input" style={{ width: '100%' }} />
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginTop: '14px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Other Fees Description (Optional)</label>
                          <input type="text" placeholder="e.g. Lab Fee, Activity Fee, Hostel Fee" value={otherFeeDetails} onChange={(e) => setOtherFeeDetails(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Other Fee Amount (₹)</label>
                          <input type="number" min="0" value={otherFeeValue} onChange={(e) => setOtherFeeValue(Number(e.target.value))} className="form-input" style={{ width: '100%' }} />
                        </div>
                      </div>
                    </>
                  )}

                  <div style={{ marginTop: '20px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', padding: '16px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>Total Estimated Fee</span>
                    <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-success)' }}>
                      ₹{(Number(tuitionFee) + Number(admissionFee) + Number(examinationFee) + Number(otherFeeValue)).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* SECTION 4: Course Overview */}
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {isTraining ? 'Section 4 – Program Overview' : 'Section 4 – Course Overview'}
                  </h4>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Description</label>
                    <textarea rows={4} placeholder={isTraining ? "Provide training curriculum outline, modules description, and career outcomes..." : "Provide academic outline, subject overviews, and learning outcomes..."} value={description} onChange={(e) => setDescription(e.target.value)} className="form-input" style={{ width: '100%' }} />
                  </div>
                  <div style={{ marginTop: '14px', borderTop: '1px solid var(--border-color)', paddingTop: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                        {isTraining ? 'Program Modules / Topics' : 'Course Subjects / Modules'}
                      </label>
                      <button 
                        type="button" 
                        onClick={handleAddSubjectField} 
                        className="btn-secondary" 
                        style={{ padding: '4px 10px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        + Add Subject
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {subjects.map((subj, idx) => (
                        <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <input 
                              type="text" 
                              placeholder={isTraining ? "Module Name (e.g. React)" : "Subject Name (e.g. Mathematics)"} 
                              value={subj.name} 
                              onChange={(e) => handleSubjectNameChange(idx, e.target.value)} 
                              className="form-input" 
                              style={{ flex: 1 }} 
                              required 
                            />
                            <button 
                              type="button" 
                              onClick={() => handleRemoveSubjectField(idx)} 
                              className="btn-secondary" 
                              style={{ color: 'var(--accent-danger)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '6px' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.78rem' }}>
                            {!subj.syllabus_photo ? (
                              <>
                                <span style={{ color: 'var(--text-muted)' }}>No syllabus image uploaded</span>
                                <label className="btn-secondary" style={{ cursor: 'pointer', padding: '4px 8px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  <Upload size={12} /> Upload Syllabus
                                  <input 
                                    type="file" 
                                    accept="image/*" 
                                    style={{ display: 'none' }} 
                                    onChange={(e) => handleSubjectSyllabusUpload(idx, e.target.files[0])} 
                                  />
                                </label>
                              </>
                            ) : (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
                                <img 
                                  src={subj.syllabus_photo} 
                                  alt="Syllabus" 
                                  style={{ width: '32px', height: '32px', borderRadius: '4px', objectFit: 'cover', border: '1px solid var(--border-color)' }} 
                                />
                                <span style={{ color: 'var(--accent-success)', fontWeight: 500 }}>Syllabus image uploaded</span>
                                <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
                                  <button 
                                    type="button" 
                                    onClick={(e) => { e.stopPropagation(); setActiveViewSubjectSyllabus(subj); }} 
                                    className="btn-secondary" 
                                    style={{ padding: '2px 8px', fontSize: '0.72rem', cursor: 'pointer' }}
                                  >
                                    View
                                  </button>
                                  <button 
                                    type="button" 
                                    onClick={() => handleRemoveSubjectSyllabus(idx)} 
                                    className="btn-secondary" 
                                    style={{ padding: '2px 8px', fontSize: '0.72rem', color: 'var(--accent-danger)' }}
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                      {subjects.length === 0 && (
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', margin: '10px 0' }}>
                          No subjects defined yet. Click "Add Subject" above to build the curriculum.
                        </p>
                      )}
                    </div>
                  </div>
                </div>


                {/* Submit Actions */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: '10px' }}>
                  <button type="button" onClick={() => setShowCourseModal(false)} className="btn-secondary" style={{ padding: '10px 24px' }}>Cancel</button>
                  <button type="submit" className="btn-primary" style={{ padding: '10px 24px' }}>Save Course / Program</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* FULL SCREEN SYLLABUS IMAGE VIEWER OVERLAY */}
        {showSyllabusViewer && syllabusPhoto && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(10, 15, 30, 0.95)', zIndex: 100000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
            {/* Header controls bar */}
            <div style={{ position: 'absolute', top: '24px', display: 'flex', gap: '16px', background: 'rgba(255,255,255,0.06)', padding: '10px 24px', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.1)', zIndex: 100001 }}>
              <button onClick={() => setViewerZoom(prev => Math.min(prev + 0.25, 3))} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' }}>Zoom In (+)</button>
              <button onClick={() => setViewerZoom(prev => Math.max(prev - 0.25, 0.5))} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' }}>Zoom Out (-)</button>
              <button onClick={() => setViewerRotate(prev => prev + 90)} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' }}>Rotate (↻)</button>
              <button onClick={() => { setViewerZoom(1); setViewerRotate(0); }} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' }}>Fit to Screen</button>
              <span style={{ borderLeft: '1px solid rgba(255,255,255,0.15)', margin: '0 4px' }} />
              <button onClick={() => { setShowSyllabusViewer(false); setViewerZoom(1); setViewerRotate(0); }} style={{ background: 'transparent', border: 'none', color: 'var(--accent-danger)', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' }}>Close (X)</button>
            </div>

            {/* Syllabus Image Container */}
            <div style={{ overflow: 'auto', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '40px' }}>
              <img
                src={syllabusPhoto}
                alt="Syllabus Full"
                style={{
                  maxHeight: '80vh',
                  maxWidth: '90%',
                  objectFit: 'contain',
                  transition: 'transform 0.2s ease-in-out',
                  transform: `scale(${viewerZoom}) rotate(${viewerRotate}deg)`
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  if (isTravel) {
    const isCompanyAdmin = activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

    const filteredPackages = quotes.filter(p => {
      const q = searchQuery.toLowerCase();

      const matchesSearch =
        (p.quote_number || '').toLowerCase().includes(q) ||
        (p.project_name || '').toLowerCase().includes(q) ||
        (p.project_type || '').toLowerCase().includes(q) ||
        (p.company_address || '').toLowerCase().includes(q);

      const matchesType = travelFilterType === 'ALL' || p.delivery_timeline === travelFilterType;

      const pkgStatus = p.status === 'DECLINED' ? 'Inactive' : 'Active';
      const matchesStatus = travelFilterStatus === 'ALL' || pkgStatus === travelFilterStatus;

      return matchesSearch && matchesType && matchesStatus;
    });

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Page Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Tour Packages</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Manage domestic and international travel packages available for customers.</p>
          </div>
          {isCompanyAdmin && (
            <button
              onClick={() => handleOpenPropertyModal()}
              className="btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              <span>Add Tour Package</span>
            </button>
          )}
        </div>

        {/* Search & Filter Bar */}
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', minWidth: '280px', flex: 1 }}>
            <span style={{ position: 'absolute', left: '12px', top: '9px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>🔍</span>
            <input
              type="text"
              placeholder="Search by Package Code, Name, Destination, Country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '34px', width: '100%', height: '36px', fontSize: '0.85rem' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <select
              value={travelFilterType}
              onChange={(e) => setTravelFilterType(e.target.value)}
              className="form-input"
              style={{ height: '36px', fontSize: '0.85rem' }}
            >
              <option value="ALL">All Types</option>
              <option value="Domestic">Domestic</option>
              <option value="International">International</option>
            </select>

            <select
              value={travelFilterStatus}
              onChange={(e) => setTravelFilterStatus(e.target.value)}
              className="form-input"
              style={{ height: '36px', fontSize: '0.85rem' }}
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive Only</option>
            </select>
          </div>
        </div>

        {/* Table View */}
        <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '16px 20px' }}>Package Code</th>
                <th style={{ padding: '16px 20px' }}>Package Name</th>
                <th style={{ padding: '16px 20px' }}>Destination</th>
                <th style={{ padding: '16px 20px' }}>Country</th>
                <th style={{ padding: '16px 20px' }}>Duration</th>
                <th style={{ padding: '16px 20px' }}>Transport</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Starting Price</th>
                <th style={{ padding: '16px 20px' }}>Package Type</th>
                <th style={{ padding: '16px 20px' }}>Status</th>
                <th style={{ padding: '16px 20px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPackages.length === 0 ? (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No tour packages found.</td>
                </tr>
              ) : filteredPackages.map((p) => {
                const isActive = p.status !== 'DECLINED';
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '16px 20px', fontWeight: 600 }}>{p.quote_number}</td>
                    <td style={{ padding: '16px 20px', fontWeight: 500 }}>{p.project_name}</td>
                    <td style={{ padding: '16px 20px' }}>{p.project_type || 'N/A'}</td>
                    <td style={{ padding: '16px 20px' }}>{p.company_address || 'N/A'}</td>
                    <td style={{ padding: '16px 20px' }}>{p.payment_terms || 'N/A'}</td>
                    <td style={{ padding: '16px 20px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)' }}>
                        {p.discount_type || 'Flight'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'right', fontWeight: 700 }}>₹{parseFloat(p.total || 0).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className={`badge badge-${p.delivery_timeline === 'International' ? 'new' : 'contacted'}`}>
                        {p.delivery_timeline || 'Domestic'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className={`badge badge-${isActive ? 'won' : 'lost'}`}>
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => {
                            alert(
                              `Package: ${p.project_name} (${p.quote_number})\n` +
                              `Destination: ${p.project_type}, ${p.company_address}\n` +
                              `Duration: ${p.payment_terms} | Type: ${p.delivery_timeline}\n` +
                              `Price: ₹${parseFloat(p.total || 0).toLocaleString('en-IN')}\n\n` +
                              `Inclusions:\n${p.project_description || 'None'}\n\n` +
                              `Exclusions:\n${p.terms_conditions || 'None'}\n\n` +
                              `Availability:\n${p.internal_notes || 'None'}`
                            );
                          }}
                          className="btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                        >
                          View
                        </button>
                        {isCompanyAdmin && (
                          <>
                            <button
                              onClick={() => handleOpenPropertyModal(p)}
                              className="btn-secondary"
                              style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={async () => {
                                if (window.confirm(`Are you sure you want to ${isActive ? 'Disable' : 'Enable'} package ${p.project_name}?`)) {
                                  try {
                                    const nextStatus = isActive ? 'DECLINED' : 'DRAFT';
                                    await apiService.updateQuotation(p.id, { ...p, status: nextStatus });
                                    addNotification(`Successfully marked "${p.project_name}" as ${isActive ? 'Inactive' : 'Active'}.`, 'success');
                                    const quoteRes = await apiService.getQuotations();
                                    setQuotes(quoteRes);
                                  } catch (err) {
                                    console.error(err);
                                    addNotification("Failed to update status", "danger");
                                  }
                                }
                              }}
                              className="btn-secondary"
                              style={{ padding: '4px 10px', fontSize: '0.78rem', color: isActive ? 'var(--accent-danger)' : 'var(--accent-success)' }}
                            >
                              {isActive ? 'Disable' : 'Enable'}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Add/Edit Tour Package Modal */}
        {showPropertyModal && createPortal(
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '650px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{editingPropertyId ? 'Edit Tour Package' : 'Add Tour Package'}</h3>
                <button onClick={() => setShowPropertyModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handlePropertySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Package Code *</label>
                    <input type="text" readOnly required value={propertyCode} className="form-input" style={{ width: '100%', background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Package Name *</label>
                    <input type="text" required placeholder="e.g. Dubai Explorer" value={propertyName} onChange={(e) => setPropertyName(e.target.value)} className="form-input" style={{ width: '100%' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Destination *</label>
                    <input type="text" required placeholder="e.g. Dubai" value={propertyLocation} onChange={(e) => setPropertyLocation(e.target.value)} className="form-input" style={{ width: '100%' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Country *</label>
                    <input type="text" required placeholder="e.g. UAE" value={propertyCity} onChange={(e) => setPropertyCity(e.target.value)} className="form-input" style={{ width: '100%' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Duration *</label>
                    <input type="text" required placeholder="e.g. 5D / 4N" value={propertyConfiguration} onChange={(e) => setPropertyConfiguration(e.target.value)} className="form-input" style={{ width: '100%' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Starting Price (₹) *</label>
                    <input type="number" required placeholder="e.g. 65000" value={propertyPrice} onChange={(e) => setPropertyPrice(e.target.value)} className="form-input" style={{ width: '100%' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Package Type *</label>
                    <select required value={propertyArea} onChange={(e) => setPropertyArea(e.target.value)} className="form-input" style={{ width: '100%' }}>
                      <option value="Domestic">Domestic</option>
                      <option value="International">International</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Transport Mode *</label>
                    <select required value={propertyTransportMode} onChange={(e) => setPropertyTransportMode(e.target.value)} className="form-input" style={{ width: '100%' }}>
                      <option value="Flight">✈️ Flight</option>
                      <option value="Train">🚆 Train</option>
                      <option value="Bus">🚌 Bus</option>
                      <option value="Cruise">🚢 Cruise</option>
                      <option value="Self">🚗 None / Self</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Status *</label>
                    <select required value={propertyStatus} onChange={(e) => setPropertyStatus(e.target.value)} className="form-input" style={{ width: '100%' }}>
                      <option value="DRAFT">Active</option>
                      <option value="DECLINED">Inactive</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Inclusions *</label>
                  <textarea required rows={2} placeholder="Transport (Flights/Train/etc.), Hotel, Transfers..." value={propertyDesc} onChange={(e) => setPropertyDesc(e.target.value)} className="form-input" style={{ width: '100%' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Exclusions *</label>
                  <textarea required rows={2} placeholder="Lunch, Visas, Personal Expenses..." value={propertyFeatures} onChange={(e) => setPropertyFeatures(e.target.value)} className="form-input" style={{ width: '100%' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Availability Details</label>
                  <input type="text" placeholder="e.g. Weekly departures, max 15 pax" value={mediaImages} onChange={(e) => setMediaImages(e.target.value)} className="form-input" style={{ width: '100%' }} />
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '14px', marginTop: '10px' }}>
                  <button type="button" onClick={() => setShowPropertyModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Save Tour Package</button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
      </div>
    );
  }

  if (isRealEstate && !isProductsView) {
    const isCompanyAdmin = activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';
    const filteredProperties = quotes.filter(p => {
      const q = searchQuery.toLowerCase();
      return (
        (p.quote_number || '').toLowerCase().includes(q) ||
        (p.project_name || '').toLowerCase().includes(q) ||
        (p.project_type || '').toLowerCase().includes(q) ||
        (p.company_address || '').toLowerCase().includes(q)
      );
    });

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Property Listings Directory</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Track available, blocked, and sold real estate inventory units.</p>
          </div>
          {isCompanyAdmin && (
            <button
              onClick={() => handleOpenPropertyModal()}
              className="btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              <span>Add Property Unit</span>
            </button>
          )}
        </div>

        {/* Search & Filter Bar */}
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
          <div style={{ position: 'relative', maxWidth: '380px', flex: 1 }}>
            <span style={{ position: 'absolute', left: '12px', top: '9px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>🔍</span>
            <input
              type="text"
              placeholder="Search by Unit No, Project Name, Location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '34px', width: '100%', height: '36px', fontSize: '0.85rem' }}
            />
          </div>
        </div>

        {/* Properties Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {filteredProperties.length === 0 ? (
            <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No property units found in the directory.</p>
          ) : filteredProperties.map(p => {
            const statusLabel = p.status === 'DRAFT' ? 'AVAILABLE' : p.status === 'SENT' ? 'BLOCKED' : 'SOLD';
            const statusColor = p.status === 'DRAFT' ? 'var(--accent-success)' : p.status === 'SENT' ? 'var(--accent-warning)' : 'var(--accent-danger)';
            return (
              <div key={p.id} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{(p.project_type || 'FLAT').toUpperCase()}</span>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '2px' }}>{p.project_name} - {p.quote_number}</h3>
                  </div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '12px', background: `${statusColor}15`, color: statusColor, border: `1px solid ${statusColor}30` }}>
                    {statusLabel}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <div>📍 {p.company_address || 'No Address Logged'}</div>
                  <div>📐 Features: {p.items?.[0]?.name || 'N/A'}</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '8px' }}>₹{(p.total || 0).toLocaleString('en-IN')}</div>
                </div>

                {isCompanyAdmin && (
                  <div style={{ display: 'flex', gap: '10px', marginTop: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                    <button onClick={() => handleOpenPropertyModal(p)} className="btn-secondary" style={{ padding: '4px 10px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Edit size={12} /> Edit
                    </button>
                    <button onClick={() => handlePropertyDelete(p.id, p.quote_number)} className="btn-secondary" style={{ padding: '4px 10px', fontSize: '0.78rem', color: 'var(--accent-danger)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add/Edit Property Modal */}
        {showPropertyModal && createPortal(
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', overflowY: 'auto' }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '750px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{editingPropertyId ? 'Edit Property Details' : 'Add Property Unit'}</h3>
                <button onClick={() => setShowPropertyModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handlePropertySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                {/* SECTION 1: Project Information */}
                <div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '14px', borderLeft: '3px solid var(--accent-primary)', paddingLeft: '8px' }}>Project Information</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Project Name *</label>
                      <select
                        required
                        value={isCustomProject ? "NEW_PROJECT" : propertyName}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === "NEW_PROJECT") {
                            setIsCustomProject(true);
                            setPropertyName(customProjectName);
                          } else {
                            setIsCustomProject(false);
                            setPropertyName(val);
                          }
                        }}
                        className="form-input"
                        style={{ width: '100%' }}
                      >
                        <option value="Oakridge Villas">Oakridge Villas</option>
                        <option value="Zenith Heights">Zenith Heights</option>
                        <option value="Pinecrest Plots">Pinecrest Plots</option>
                        <option value="Grand Horizon">Grand Horizon</option>
                        <option value="Sapphire Estates">Sapphire Estates</option>
                        <option value="NEW_PROJECT">+ Add New Project...</option>
                      </select>
                      {isCustomProject && (
                        <div style={{ marginTop: '10px' }}>
                          <input
                            type="text"
                            required
                            placeholder="Type new project name..."
                            value={customProjectName}
                            onChange={(e) => {
                              setCustomProjectName(e.target.value);
                              setPropertyName(e.target.value);
                            }}
                            className="form-input"
                            style={{ width: '100%' }}
                          />
                        </div>
                      )}
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Unit Number * (Auto-generated)</label>
                      <input type="text" readOnly required value={propertyCode} className="form-input" style={{ width: '100%', background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Property Type *</label>
                      <select required value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className="form-input" style={{ width: '100%' }}>
                        <option value="Flat">Flat</option>
                        <option value="Villa">Villa</option>
                        <option value="Plot">Plot</option>
                        <option value="Commercial Office">Commercial Office</option>
                        <option value="Retail Shop">Retail Shop</option>
                        <option value="Warehouse">Warehouse</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* SECTION 2: Property Details */}
                <div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '14px', borderLeft: '3px solid var(--accent-primary)', paddingLeft: '8px' }}>Property Details</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Configuration *</label>
                      <select required value={propertyConfiguration} onChange={(e) => setPropertyConfiguration(e.target.value)} className="form-input" style={{ width: '100%' }}>
                        <option value="1 BHK">1 BHK</option>
                        <option value="2 BHK">2 BHK</option>
                        <option value="3 BHK">3 BHK</option>
                        <option value="4 BHK">4 BHK</option>
                        <option value="5+ BHK">5+ BHK</option>
                        <option value="Studio">Studio</option>
                        <option value="Custom">Custom</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Built-up Area (sq.ft.) *</label>
                      <input type="number" required placeholder="e.g. 1800" value={propertyArea} onChange={(e) => setPropertyArea(e.target.value)} className="form-input" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Floor Number</label>
                      <input type="number" placeholder="e.g. 8" value={propertyFloor} onChange={(e) => setPropertyFloor(e.target.value)} className="form-input" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Facing</label>
                      <select value={propertyFacing} onChange={(e) => setPropertyFacing(e.target.value)} className="form-input" style={{ width: '100%' }}>
                        <option value="North">North</option>
                        <option value="South">South</option>
                        <option value="East">East</option>
                        <option value="West">West</option>
                        <option value="North-East">North-East</option>
                        <option value="North-West">North-West</option>
                        <option value="South-East">South-East</option>
                        <option value="South-West">South-West</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Parking Availability</label>
                      <select value={propertyParking} onChange={(e) => setPropertyParking(e.target.value)} className="form-input" style={{ width: '100%' }}>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* SECTION 3: Pricing */}
                <div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '14px', borderLeft: '3px solid var(--accent-primary)', paddingLeft: '8px' }}>Pricing & Availability</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Selling Price (₹) *</label>
                      <input type="number" required placeholder="e.g. 7500000" value={propertyPrice} onChange={(e) => setPropertyPrice(e.target.value)} className="form-input" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Booking Amount (₹)</label>
                      <input type="number" placeholder="e.g. 200000" value={propertyBookingAmount} onChange={(e) => setPropertyBookingAmount(e.target.value)} className="form-input" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Listing Status *</label>
                      <select required value={propertyStatus} onChange={(e) => setPropertyStatus(e.target.value)} className="form-input" style={{ width: '100%' }}>
                        <option value="DRAFT">Available</option>
                        <option value="SENT">Reserved</option>
                        <option value="APPROVED">Booked</option>
                        <option value="SOLD">Sold</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* SECTION 4: Location */}
                <div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '14px', borderLeft: '3px solid var(--accent-primary)', paddingLeft: '8px' }}>Location Details</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '16px' }}>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Project Address *</label>
                      <input type="text" required placeholder="e.g. Sector 5, HSR Layout" value={propertyLocation} onChange={(e) => setPropertyLocation(e.target.value)} className="form-input" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City *</label>
                      <input type="text" required placeholder="e.g. Bangalore" value={propertyCity} onChange={(e) => setPropertyCity(e.target.value)} className="form-input" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>State *</label>
                      <input type="text" required placeholder="e.g. Karnataka" value={propertyState} onChange={(e) => setPropertyState(e.target.value)} className="form-input" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>PIN Code</label>
                      <input type="text" placeholder="e.g. 560102" value={propertyPinCode} onChange={(e) => setPropertyPinCode(e.target.value)} className="form-input" style={{ width: '100%' }} />
                    </div>
                  </div>
                </div>

                {/* SECTION 5: Description & Media */}
                <div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '14px', borderLeft: '3px solid var(--accent-primary)', paddingLeft: '8px' }}>Description & Media Uploads</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Property Description</label>
                      <textarea placeholder="Spacious BHK apartment with modular kitchen, clubhouse..." value={propertyDesc} onChange={(e) => setPropertyDesc(e.target.value)} className="form-input" style={{ width: '100%', minHeight: '80px' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Property Image URL</label>
                        <input type="text" placeholder="https://..." value={mediaImages} onChange={(e) => setMediaImages(e.target.value)} className="form-input" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Floor Plan URL (Optional)</label>
                        <input type="text" placeholder="https://..." value={mediaFloorPlan} onChange={(e) => setMediaFloorPlan(e.target.value)} className="form-input" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Brochure URL (Optional)</label>
                        <input type="text" placeholder="https://..." value={mediaBrochure} onChange={(e) => setMediaBrochure(e.target.value)} className="form-input" style={{ width: '100%' }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                  <button type="button" onClick={() => setShowPropertyModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Save Property Unit</button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {!showPDFView && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Create proposals with custom line items, taxes, and approved templates.</p>
          {canGenerateQuote ? (
            <button
              onClick={() => { setShowCreateForm(!showCreateForm); setShowPDFView(null); }}
              className="btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              <span>{showCreateForm ? 'View Proposals List' : 'Generate Quotation'}</span>
            </button>
          ) : (
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.03)', padding: '6px 12px', borderRadius: '8px' }}>
              Only authorised staff (Finance Executives and Sales Managers) can generate quotations.
            </div>
          )}
        </div>
      )}

      {/* Quotation Records List */}
      {!showCreateForm && !showPDFView && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ position: 'relative', maxWidth: '380px' }}>
            <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }}>🔍</span>
            <input
              type="text"
              placeholder="Search by quote no, client, project..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '34px', width: '100%', height: '36px', fontSize: '0.85rem' }}
            />
          </div>

          <div className="glass-panel" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '16px 20px' }}>Quote Code</th>
                  <th style={{ padding: '16px 20px' }}>Project Name</th>
                  <th style={{ padding: '16px 20px' }}>Client</th>
                  <th style={{ padding: '16px 20px', textAlign: 'right' }}>Total Cost</th>
                  <th style={{ padding: '16px 20px' }}>Status</th>
                  <th style={{ padding: '16px 20px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>Loading proposal records...</td>
                  </tr>
                ) : filteredQuotes.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No quotes found.</td>
                  </tr>
                ) : filteredQuotes.map((q) => (
                  <tr key={q.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '16px 20px', fontWeight: 600 }}>{q.quote_number}</td>
                    <td style={{ padding: '16px 20px' }}>{q.project_name || 'N/A'}</td>
                    <td style={{ padding: '16px 20px' }}>{q.customer_name || q.lead_name || 'Commercial Client'}</td>
                    <td style={{ padding: '16px 20px', textAlign: 'right', fontWeight: 700 }}>₹{parseFloat(q.total).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className={`badge ${q.status === 'APPROVED' ? 'badge-won' : q.status === 'DRAFT' ? 'badge-contacted' : 'badge-new'}`}>
                        {q.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          onClick={() => setShowPDFView(q)}
                          className="btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '0.78rem' }}
                        >
                          Print/PDF View
                        </button>
                        {canCrudQuote && (
                          <>
                            <button
                              onClick={() => handleEditQuote(q)}
                              className="btn-secondary"
                              style={{ padding: '4px 8px', fontSize: '0.78rem' }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteQuote(q.id, q.quote_number)}
                              className="btn-secondary"
                              style={{ padding: '4px 8px', fontSize: '0.78rem', color: 'var(--accent-danger)' }}
                            >
                              Delete
                            </button>
                          </>
                        )}
                        {q.status !== 'APPROVED' && canApproveAndInvoice && (
                          <button
                            onClick={() => handleConvertToInvoice(q.id)}
                            className="btn-primary"
                            style={{ padding: '4px 8px', fontSize: '0.78rem', background: 'var(--accent-success)', boxShadow: 'none' }}
                          >
                            Approve & Invoice
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Redesigned Premium Custom Quotation Form */}
      {showCreateForm && (
        <div className="glass-panel" style={{ padding: '28px', border: '1px solid var(--border-color)' }}>

          {/* Header Info */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Create Custom Quotation</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Draft a premium B2B software proposal with real-time tax calculations.</p>
            </div>
            <button onClick={() => setShowCreateForm(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>

          <form onSubmit={(e) => handleCreateSubmit(e, 'SENT')} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* Auto-Fill Selection Banner */}
            <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '8px' }}>Auto-Fill Client from CRM Directory</label>
              <select
                className="form-input"
                style={{ maxWidth: '400px' }}
                onChange={(e) => handleClientSelection(e.target.value)}
                defaultValue=""
              >
                <option value="">-- Choose Lead or Customer Profile --</option>
                <optgroup label="Leads Inquiries">
                  {leads.map(l => (
                    <option key={l.id} value={`LEAD:${l.id}`}>{l.name} ({l.company_name || 'No Company'})</option>
                  ))}
                </optgroup>
                <optgroup label="Active Customers">
                  {customers.map(c => (
                    <option key={c.id} value={`CUSTOMER:${c.id}`}>{c.name}</option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Grid 1: Client Info & Quote Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

              {/* Client Info Card */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>Client Information</h4>

                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Client Name *</label>
                  <input type="text" required value={clientName} onChange={(e) => setClientName(e.target.value)} className="form-input" placeholder="e.g. Acme Corp Solutions" />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Company Name *</label>
                  <input type="text" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="form-input" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Contact Person *</label>
                    <input type="text" required value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} className="form-input" placeholder="e.g. John Doe" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Email Address *</label>
                    <input type="email" required value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className="form-input" />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Mobile Number</label>
                    <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="form-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Company Address</label>
                    <input type="text" value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} className="form-input" placeholder="City / Headquarters" />
                  </div>
                </div>
              </div>

              {/* Quotation Details Card */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>Quotation Details</h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Quotation Number</label>
                    <input type="text" disabled value={quoteNumber} className="form-input" style={{ background: 'rgba(255,255,255,0.03)', cursor: 'not-allowed' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Quotation Date</label>
                    <input type="date" disabled value={quoteDate} className="form-input" style={{ background: 'rgba(255,255,255,0.03)', cursor: 'not-allowed' }} />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Valid Until</label>
                  <input type="date" required value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="form-input" />
                </div>

                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', marginTop: '10px' }}>Project Information</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Project Name *</label>
                    <input type="text" required value={projectName} onChange={(e) => setProjectName(e.target.value)} className="form-input" placeholder="e.g. Mobile CRM App" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Project Type *</label>
                    <select value={projectType} onChange={(e) => setProjectType(e.target.value)} className="form-input">
                      <option value="Website Development">Website Development</option>
                      <option value="Mobile App Development">Mobile App Development</option>
                      <option value="CRM Development">CRM Development</option>
                      <option value="ERP Software">ERP Software</option>
                      <option value="AI Solution">AI Solution</option>
                      <option value="SaaS Platform">SaaS Platform</option>
                      <option value="UI/UX Design">UI/UX Design</option>
                      <option value="Digital Marketing">Digital Marketing</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Project Description</label>
                  <textarea rows={2} value={projectDescription} onChange={(e) => setProjectDescription(e.target.value)} className="form-input" placeholder="Short description of the system architecture..." />
                </div>
              </div>

            </div>

            {/* Line Items Table */}
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700 }}>Proposal Line Items</h4>
                <button type="button" onClick={handleAddItemRow} className="btn-secondary" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                  + Add Service Row
                </button>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                    <th style={{ padding: '10px', width: '25%' }}>Service / Module *</th>
                    <th style={{ padding: '10px', width: '35%' }}>Description</th>
                    <th style={{ padding: '10px', width: '12%', textAlign: 'center' }}>Quantity</th>
                    <th style={{ padding: '10px', width: '15%', textAlign: 'right' }}>Unit Price (₹)</th>
                    <th style={{ padding: '10px', width: '13%', textAlign: 'right' }}>Amount (₹)</th>
                    <th style={{ padding: '10px', width: '50px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '8px' }}>
                        <input type="text" required placeholder="CRM Integration / App development" value={item.name} onChange={(e) => handleItemChange(idx, 'name', e.target.value)} className="form-input" style={{ fontSize: '0.82rem' }} />
                      </td>
                      <td style={{ padding: '8px' }}>
                        <input type="text" placeholder="Explain details/features included" value={item.description} onChange={(e) => handleItemChange(idx, 'description', e.target.value)} className="form-input" style={{ fontSize: '0.82rem' }} />
                      </td>
                      <td style={{ padding: '8px' }}>
                        <input type="number" required min={1} value={item.qty} onChange={(e) => handleItemChange(idx, 'qty', e.target.value)} className="form-input" style={{ textAlign: 'center', fontSize: '0.82rem' }} />
                      </td>
                      <td style={{ padding: '8px' }}>
                        <input type="number" required min={0} value={item.price} onChange={(e) => handleItemChange(idx, 'price', e.target.value)} className="form-input" style={{ textAlign: 'right', fontSize: '0.82rem' }} />
                      </td>
                      <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>
                        ₹{(item.qty * item.price).toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '8px', textAlign: 'center' }}>
                        <button type="button" disabled={items.length === 1} onClick={() => handleRemoveItemRow(idx)} style={{ background: 'transparent', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer' }}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pricing Summary & Payment Terms Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>

              {/* Payment & Timelines Card */}
              <div style={{ padding: '16px', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>Terms & Logistics</h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Payment Terms</label>
                    <select value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} className="form-input">
                      <option value="100% Advance">100% Advance</option>
                      <option value="50% Advance / 50% On Delivery">50% Advance / 50% On Delivery</option>
                      <option value="40% Advance / 40% Mid Project / 20% On Delivery">40% Advance / 40% Mid Project / 20% On Delivery</option>
                      <option value="Custom Payment Terms">Custom Payment Terms</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Estimated Delivery Timeline</label>
                    <input type="text" value={deliveryTimeline} onChange={(e) => setDeliveryTimeline(e.target.value)} className="form-input" placeholder="e.g. 30 Days, 45 Days" />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Standard Terms & Conditions</label>
                  <textarea rows={3} value={termsConditions} onChange={(e) => setTermsConditions(e.target.value)} className="form-input" style={{ fontSize: '0.8rem' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Internal Notes <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>(Visible only in CRM)</span></label>
                  <textarea rows={2} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} className="form-input" style={{ fontSize: '0.8rem' }} placeholder="Customer negotiated 10%... potential upsell in phase 2." />
                </div>
              </div>

              {/* Real-time Pricing Summary Calculator Card */}
              <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>Pricing Summary</h4>

                {/* Calculator Inputs */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: 'rgba(0,0,0,0.15)', padding: '12px', borderRadius: '8px' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Discount Type</label>
                    <select value={discountType} onChange={(e) => setDiscountType(e.target.value)} className="form-input" style={{ height: '40px', fontSize: '0.7rem' }}>
                      <option value="AMOUNT">Flat Amount (₹)</option>
                      <option value="PERCENT">Percentage (%)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Discount Value</label>
                    <input type="number" min={0} value={discountValue} onChange={(e) => setDiscountValue(Number(e.target.value))} className="form-input" style={{ height: '40px', fontSize: '0.8rem' }} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Tax Rate (GST)</label>
                    <select value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} className="form-input" style={{ height: '40px', fontSize: '0.7rem' }}>
                      <option value={0}>0% Tax (GST)</option>
                      <option value={5}>5% GST</option>
                      <option value={12}>12% GST</option>
                      <option value={18}>18% GST (Standard Software Services)</option>
                      <option value={28}>28% GST</option>
                    </select>
                  </div>
                </div>

                {/* Calculations Output */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem', marginTop: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Gross Subtotal:</span>
                    <span>₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  {discount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-warning)' }}>
                      <span>Discount Authorized:</span>
                      <span>- ₹{discount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Tax ({taxRate}%):</span>
                    <span>₹{tax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.08)' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--accent-primary)' }}>
                    <span>Grand Total:</span>
                    <span>₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Action Buttons Panel */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <button type="button" onClick={() => setShowCreateForm(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={(e) => handleCreateSubmit(null, 'DRAFT')} className="btn-secondary" style={{ border: '1px dashed var(--border-color)' }}>
                Save as Draft
              </button>
              <button type="submit" className="btn-primary">
                Create & Send Quotation
              </button>
            </div>

          </form>
        </div>
      )}

      {/* High-Fidelity Print / Preview PDF Section */}
      {showPDFView && (
        <div className="glass-panel animate-fade-in" style={{ padding: '40px', background: '#fff', color: '#1e293b', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>

          {/* Actions Banner */}
          <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0', marginBottom: '30px' }}>
            <button onClick={() => setShowPDFView(null)} className="btn-secondary" style={{ color: '#1e293b', border: '1px solid #cbd5e1' }}>
              Back to Proposals
            </button>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => {
                  addNotification("Quotation emailed to client successfully!", "success");
                }}
                className="btn-secondary"
                style={{ color: '#1e293b', border: '1px solid #cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Mail size={14} />
                <span>Email Client</span>
              </button>
              <button onClick={() => window.print()} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Printer size={16} />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>

          {/* PDF Invoice Document */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>

            {/* Invoice Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ color: '#0ea5e9', fontSize: '2.2rem', margin: 0, fontWeight: 800, letterSpacing: '-0.02em' }}>{company?.name || 'Software Company Solutions'}</h2>
                <p style={{ margin: '6px 0 0 0', fontSize: '0.88rem', color: '#64748b' }}>Premium B2B Development Services</p>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>GSTIN: 27AAAAA1111A1Z1</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <h3 style={{ fontSize: '1.6rem', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#0f172a', fontWeight: 800 }}>Quotation</h3>
                <p style={{ margin: '6px 0 0 0', fontWeight: 700, fontSize: '1rem', color: '#0ea5e9' }}>No: {showPDFView.quote_number}</p>
                <div style={{ marginTop: '8px', fontSize: '0.82rem', color: '#64748b', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span><strong>Date:</strong> {new Date(showPDFView.created_at || Date.now()).toLocaleDateString('en-IN')}</span>
                  <span><strong>Valid Until:</strong> {showPDFView.valid_until ? new Date(showPDFView.valid_until).toLocaleDateString('en-IN') : 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Client Info Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', borderTop: '2px solid #f1f5f9', paddingTop: '20px' }}>
              <div>
                <p style={{ fontWeight: 700, margin: '0 0 8px 0', fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Bill To:</p>
                <p style={{ fontWeight: 800, margin: 0, fontSize: '1.1rem', color: '#0f172a' }}>{showPDFView.customer_name || showPDFView.lead_name}</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#334155' }}><strong>Company:</strong> {showPDFView.customer_name || 'Commercial Client'}</p>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.88rem', color: '#334155' }}><strong>Contact Person:</strong> {showPDFView.contact_person || 'N/A'}</p>
                {showPDFView.phone && <p style={{ margin: '2px 0 0 0', fontSize: '0.88rem', color: '#334155' }}><strong>Phone:</strong> {showPDFView.phone}</p>}
                {showPDFView.email && <p style={{ margin: '2px 0 0 0', fontSize: '0.88rem', color: '#334155' }}><strong>Email:</strong> {showPDFView.email}</p>}
                {showPDFView.company_address && <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748b' }}><strong>Address:</strong> {showPDFView.company_address}</p>}
              </div>
              <div style={{ borderLeft: '1px solid #f1f5f9', paddingLeft: '20px' }}>
                <p style={{ fontWeight: 700, margin: '0 0 8px 0', fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Project Description:</p>
                <p style={{ fontWeight: 700, margin: 0, fontSize: '1.05rem', color: '#0f172a' }}>{showPDFView.project_name || 'General Project Scope'}</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#0ea5e9', fontWeight: 600 }}>Type: {showPDFView.project_type || 'Custom App Development'}</p>
                <p style={{ margin: '6px 0 0 0', fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>{showPDFView.project_description || 'Custom software design, API implementations, and deployment workflows.'}</p>
              </div>
            </div>

            {/* Line Items Table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem', marginTop: '10px' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                  <th style={{ padding: '14px 12px', fontWeight: 700, color: '#475569' }}>Service / Module</th>
                  <th style={{ padding: '14px 12px', fontWeight: 700, color: '#475569' }}>Scope Description</th>
                  <th style={{ padding: '14px 12px', textAlign: 'center', width: '80px', fontWeight: 700, color: '#475569' }}>Qty</th>
                  <th style={{ padding: '14px 12px', textAlign: 'right', width: '130px', fontWeight: 700, color: '#475569' }}>Unit Price</th>
                  <th style={{ padding: '14px 12px', textAlign: 'right', width: '130px', fontWeight: 700, color: '#475569' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {showPDFView.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '14px 12px', fontWeight: 600, color: '#0f172a' }}>{item.name}</td>
                    <td style={{ padding: '14px 12px', color: '#64748b', fontSize: '0.82rem' }}>{item.description || 'Deliverable package'}</td>
                    <td style={{ padding: '14px 12px', textAlign: 'center', color: '#334155' }}>{item.qty}</td>
                    <td style={{ padding: '14px 12px', textAlign: 'right', color: '#334155' }}>₹{parseFloat(item.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    <td style={{ padding: '14px 12px', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>₹{(item.qty * item.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Calculations Summary */}
            <div style={{ alignSelf: 'flex-end', width: '320px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem', borderTop: '2px solid #cbd5e1', paddingTop: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>Gross Subtotal:</span>
                <span>₹{parseFloat(showPDFView.subtotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              {showPDFView.discount_value > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#d97706', fontWeight: 600 }}>
                  <span>Discount Applied:</span>
                  <span>- ₹{parseFloat(showPDFView.discount_value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>Tax Rate (GST {showPDFView.tax_rate || 18}%):</span>
                <span>₹{parseFloat(showPDFView.tax).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, borderTop: '2px solid #cbd5e1', paddingTop: '10px', fontSize: '1.25rem', color: '#0ea5e9' }}>
                <span>Grand Total:</span>
                <span>₹{parseFloat(showPDFView.total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Terms, Timelines, & Payment Conditions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px', borderTop: '1px solid #f1f5f9', paddingTop: '20px', fontSize: '0.8rem', color: '#475569' }}>
              <div>
                <p style={{ fontWeight: 800, margin: '0 0 6px 0', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Terms & Conditions:</p>
                <p style={{ margin: 0, whiteSpace: 'pre-line', lineHeight: '1.5' }}>{showPDFView.terms_conditions}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>Payment Term:</span>
                  <p style={{ margin: '2px 0 0 0', color: '#334155' }}>{showPDFView.payment_terms || '50% Advance / 50% On Delivery'}</p>
                </div>
                <div>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>Delivery Logistics:</span>
                  <p style={{ margin: '2px 0 0 0', color: '#334155' }}>Estimated {showPDFView.delivery_timeline || '30 Days'}</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
      {activeViewSubjectSyllabus && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(8px)', zIndex: 200000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ position: 'relative', maxWidth: '90%', maxHeight: '80%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h3 style={{ color: '#ffffff', marginBottom: '16px', fontWeight: 600 }}>{activeViewSubjectSyllabus.name} - Syllabus Outline</h3>
            {activeViewSubjectSyllabus.syllabus_photo ? (
              <img 
                src={activeViewSubjectSyllabus.syllabus_photo} 
                alt={`${activeViewSubjectSyllabus.name} Syllabus`} 
                style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: '8px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)', objectFit: 'contain' }} 
              />
            ) : (
              <p style={{ color: '#94a3b8' }}>No syllabus image uploaded for this subject.</p>
            )}
            <button 
              type="button"
              onClick={() => setActiveViewSubjectSyllabus(null)} 
              className="btn-primary" 
              style={{ marginTop: '20px', padding: '8px 24px', cursor: 'pointer' }}
            >
              Close Viewer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quotations;
