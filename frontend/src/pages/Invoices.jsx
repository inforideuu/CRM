import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { CreditCard, DollarSign, Calendar, FileText, Check, AlertCircle, RefreshCw, Award, Percent, BookOpen, Plus, Clock } from 'lucide-react';
import { createPortal } from 'react-dom';

const Invoices = () => {
  const { addNotification, industryProfile, activeRole, company } = useApp();
  const isSchools = industryProfile === 'schools' || company?.industry === 'Schools & Colleges' || company?.industry === 'Training Institutes';
  const isTraining = company?.industry === 'Training Institutes';
  const isRealEstate = company?.industry === 'Real Estate';
  const isReadOnly = isRealEstate 
    ? (activeRole !== 'DOCTOR' && activeRole !== 'COMPANY_ADMIN' && activeRole !== 'SUPER_ADMIN')
    : isSchools 
      ? (activeRole === 'SUPER_ADMIN' || activeRole === 'MANAGER' || activeRole === 'SALES_EXECUTIVE')
      : (activeRole === 'MANAGER');

  const [invoices, setInvoices] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Fee Payment Modal State
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [discountAmount, setDiscountAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [transactionReference, setTransactionReference] = useState('');
  const [installmentType, setInstallmentType] = useState('Booking Amount');
  const [remarks, setRemarks] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [feeSearchQuery, setFeeSearchQuery] = useState('');
  const [feeStatusFilter, setFeeStatusFilter] = useState('ALL');
  const [feeCourseFilter, setFeeCourseFilter] = useState('ALL');
  
  // Real Estate Receipt States
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [lastRecordedReceipt, setLastRecordedReceipt] = useState(null);
  const [viewingInvoice, setViewingInvoice] = useState(null);
  
  // Real Estate workflow updates from Booking Management
  const [leads, setLeads] = useState([]);
  const [propertiesList, setPropertiesList] = useState([]);
  const [activeTab, setActiveTab] = useState('receipts');
  const [managerComments, setManagerComments] = useState('');
  const [showREPaymentModal, setShowREPaymentModal] = useState(false);
  const [selectedLeadForPayment, setSelectedLeadForPayment] = useState(null);
  const [rePaymentAmount, setRePaymentAmount] = useState('');
  const [reSearchQuery, setReSearchQuery] = useState('');
  const [reStatusFilter, setReStatusFilter] = useState('ALL');

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  // Real Estate variables
  const propertyPrice = selectedStudent ? Number(selectedStudent.company_details?.property_price || 7800000) : 7800000;
  const totalPaid = selectedStudent ? Number(selectedStudent.company_details?.total_paid || 150000) : 150000;
  const outstandingBefore = selectedStudent ? Number(selectedStudent.company_details?.outstanding_balance !== undefined ? selectedStudent.company_details.outstanding_balance : (propertyPrice - totalPaid)) : (7800000 - 150000);

  const currentPayment = Number(paymentAmount) || 0;
  const remainingAfter = outstandingBefore - currentPayment;
  
  const projectName = selectedStudent ? (selectedStudent.company_details?.project_name || "Oakridge Villas") : "Oakridge Villas";
  const unitNumber = selectedStudent ? (selectedStudent.company_details?.unit_number || "UNIT-402") : "UNIT-402";
  const bookingId = selectedStudent ? (selectedStudent.company_details?.booking_id || "BK-100234") : "BK-100234";

  useEffect(() => {
    if (isRealEstate && selectedStudent) {
      const propPrice = Number(selectedStudent.company_details?.property_price || 7800000);
      const outBal = Number(selectedStudent.company_details?.outstanding_balance !== undefined 
        ? selectedStudent.company_details.outstanding_balance 
        : (propPrice - (selectedStudent.company_details?.total_paid || 150000)));
      
      if (installmentType === 'Booking Amount') {
        setPaymentAmount(String(Math.round(propPrice * 0.05)));
      } else if (installmentType === '1st Installment') {
        setPaymentAmount(String(Math.round(propPrice * 0.20)));
      } else if (installmentType === '2nd Installment') {
        setPaymentAmount(String(Math.round(propPrice * 0.20)));
      } else if (installmentType === 'Final Payment') {
        setPaymentAmount(String(outBal));
      } else if (installmentType === 'Custom Payment') {
        setPaymentAmount('');
      }
    }
  }, [installmentType, selectedStudentId, showPayModal, isRealEstate, students]);

  useEffect(() => {
    if (isSchools && selectedStudentId && showPayModal) {
      const studentToPay = students.find(s => s.id === selectedStudentId);
      const matchedCourseToPay = studentToPay && courses.find(c => c.name === studentToPay.company_details?.course_interested);
      if (isTraining) {
        const tuitionFee = matchedCourseToPay ? String(matchedCourseToPay.tuitionFee || '15000').replace(/[^0-9]/g, '') : '15000';
        setPaymentAmount(tuitionFee);
      } else {
        const admissionFee = matchedCourseToPay ? String(matchedCourseToPay.admissionFee || '5000').replace(/[^0-9]/g, '') : '5000';
        setPaymentAmount(admissionFee);
      }
      setDiscountAmount('0');
    }
  }, [selectedStudentId, showPayModal, isSchools, isTraining, courses, students]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await apiService.getInvoices();
      setInvoices(res || []);
      
      const courseList = await apiService.getCourses();
      setCourses(courseList || []);

      const leadsList = await apiService.getLeads();
      setLeads(leadsList || []);

      const props = await apiService.getQuotations();
      setPropertiesList(props || []);
      
      let custRes = await apiService.getCustomers();
      
      if (isRealEstate && (!custRes || custRes.length === 0)) {
        try {
          const defaultCust = await apiService.createCustomer({
            name: "Arjun Kumar",
            email: "arjunkumar@gmail.com",
            phone: "2222222222",
            handover_status: "PENDING",
            outstanding_balance: 7600000.0,
            notes: "Seed customer for real estate billing demo.",
            company_details: {
              project_name: "Oakridge Villas",
              unit_number: "UNIT-979",
              booking_id: "BK-882341",
              property_price: 7800000,
              total_paid: 200000,
              outstanding_balance: 7600000
            }
          });
          custRes = [defaultCust];
        } catch (e) {
          console.warn("Failed to seed default real estate customer", e);
        }
      }
      
      setStudents(custRes || []);
      if (custRes && custRes.length > 0) {
        setSelectedStudentId(custRes[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRecordPayment = async (invId, invNo, total) => {
    try {
      await apiService.updateInvoice(invId, { status: 'PAID' });
      setInvoices(invoices.map(inv => inv.id === invId ? { ...inv, status: 'PAID' } : inv));
      addNotification(`Payment of ₹${total.toLocaleString('en-IN')} recorded for invoice ${invNo}`, 'success');
    } catch (err) {
      console.error(err);
      addNotification("Failed to save payment record", "danger");
    }
  };

  const handleRecordFeePayment = async (e) => {
    e.preventDefault();
    if (!paymentAmount || Number(paymentAmount) <= 0) return;

    const studentToUpdate = students.find(s => s.id === selectedStudentId);
    if (!studentToUpdate) return;

    // Fetch matched course details
    const matchedCourse = courses.find(c => c.name === studentToUpdate.company_details?.course_interested);
    const admissionFee = isTraining ? 0 : (matchedCourse ? Math.round(parseFloat(matchedCourse.admissionFee) || 5000) : 5000);
    const totalCourseFee = matchedCourse ? Math.round(parseFloat(matchedCourse.tuitionFee) || 15000) : 15000;

    const amountCollected = parseFloat(paymentAmount) || 0;
    const scholarshipVal = parseFloat(discountAmount) || 0;
    const finalAmount = Math.max(0, amountCollected - scholarshipVal);
    
    // Auto-generate receipt number
    const generatedReceiptNo = 'RCPT-' + new Date().getFullYear() + '-' + String(Math.floor(100000 + Math.random() * 900000));
    
    // Calculate fee status
    const feeStatus = isTraining 
      ? (amountCollected >= totalCourseFee ? 'Paid' : 'Partially Paid')
      : (amountCollected >= admissionFee ? 'Paid' : 'Partially Paid');

    try {
      const prevPaid = Number(studentToUpdate.company_details?.paid_fees || 0);
      const prevDisc = Number(studentToUpdate.company_details?.scholarship || 0);
      const newPaid = prevPaid + amountCollected;
      const newDisc = prevDisc + scholarshipVal;
      
      const paymentHistory = studentToUpdate.company_details?.payment_history || [];
      const newPaymentRecord = {
        receipt_number: generatedReceiptNo,
        amount_collected: amountCollected,
        scholarship: scholarshipVal,
        final_amount: finalAmount,
        payment_date: paymentDate,
        payment_method: paymentMethod,
        transaction_reference: transactionReference,
        remarks: remarks,
        fee_status: feeStatus,
        stage: 'Admission/Registration Payment'
      };

      const newCompanyDetails = {
        ...studentToUpdate.company_details,
        paid_fees: newPaid,
        scholarship: newDisc,
        admission_fee_status: feeStatus,
        payment_history: [...paymentHistory, newPaymentRecord],
        total_fees: totalCourseFee
      };

      // Call API to update customer details
      await apiService.updateCustomer(selectedStudentId, {
        company_details: newCompanyDetails
      });

      // Call API to create audit log
      await apiService.createAuditLog({
        action: 'Fee Payment',
        details: `Recorded ₹${amountCollected.toLocaleString('en-IN')} admission fee payment (Receipt: ${generatedReceiptNo}) for student ${studentToUpdate.name}`
      });

      // Update local storage fallback
      const db = JSON.parse(localStorage.getItem('crm_mock_db')) || {};
      if (db.customers) {
        db.customers = db.customers.map(c => c.id === selectedStudentId ? { ...c, company_details: newCompanyDetails } : c);
        if (!db.audit_logs) db.audit_logs = [];
        db.audit_logs.unshift({
          id: 'audit_' + Date.now(),
          action: 'Fee Payment',
          user_email: localStorage.getItem('crm_logged_in_email') || 'admin@acme.com',
          details: `Recorded ₹${amountCollected.toLocaleString('en-IN')} admission fee payment (Receipt: ${generatedReceiptNo}) for student ${studentToUpdate.name}`,
          created_at: new Date().toISOString()
        });
        localStorage.setItem('crm_mock_db', JSON.stringify(db));
      }

      addNotification(`Recorded payment of ₹${amountCollected.toLocaleString('en-IN')} for ${studentToUpdate.name}`, 'success');
      
      // Auto-progress matching lead in the workflow ONLY if full Admission Fee is collected
      if (feeStatus === 'Paid') {
        try {
          const leadsRes = await apiService.getLeads();
          const matchingLead = leadsRes.find(l => 
            (l.email && l.email.toLowerCase() === studentToUpdate.email.toLowerCase()) || 
            (l.phone && l.phone === studentToUpdate.phone)
          );
          if (matchingLead && matchingLead.status === 'DOCUMENTS_VERIFIED') {
            await apiService.updateLead(matchingLead.id, {
              status: 'FEE_PAID'
            });
            addNotification(`Linked Lead ${matchingLead.name} progressed to 'Fee Paid'.`, 'success');
          }
        } catch (err) {
          console.error("Failed to auto-progress matching lead in school CRM invoices:", err);
        }
      } else {
        addNotification(isTraining 
          ? `Partial payment received. Complete Course Fee (₹${totalCourseFee.toLocaleString('en-IN')}) is required to progress lead workflow stage.`
          : `Partial payment received. Complete Admission Fee (₹${admissionFee.toLocaleString('en-IN')}) is required to progress lead workflow stage.`, 'warning');
      }

      // Launch printable receipt modal
      setLastRecordedReceipt({
        receiptNo: generatedReceiptNo,
        studentName: studentToUpdate.name,
        applicationId: studentToUpdate.company_details?.application_id || 'APP-' + String(Math.floor(100000 + Math.random() * 900000)),
        courseName: studentToUpdate.company_details?.course_interested || 'Grade 11 Science',
        academicYear: studentToUpdate.company_details?.academic_year || '2026-2027',
        admissionFee: admissionFee,
        totalCourseFee: totalCourseFee,
        amountPaid: amountCollected,
        scholarship: scholarshipVal,
        finalAmount: finalAmount,
        date: paymentDate,
        mode: paymentMethod,
        reference: transactionReference,
        remarks: remarks,
        stage: 'Admission/Registration Payment'
      });
      setShowReceiptModal(true);

      fetchData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to record fee payment", "danger");
    }
    
    setShowPayModal(false);
    setPaymentAmount('');
    setDiscountAmount('');
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setPaymentMethod('UPI');
    setTransactionReference('');
    setInstallmentType('Admission Fee');
    setRemarks('');
  };

  const handleRecordInstallmentPayment = async (e) => {
    e.preventDefault();
    if (!paymentAmount || Number(paymentAmount) <= 0) return;

    const studentToUpdate = students.find(s => s.id === selectedStudentId);
    if (!studentToUpdate) return;

    const propPrice = Number(studentToUpdate.company_details?.property_price || 7800000);
    const totalPaid = Number(studentToUpdate.company_details?.total_paid || 150000);
    const outstandingBefore = Number(studentToUpdate.company_details?.outstanding_balance !== undefined 
      ? studentToUpdate.company_details.outstanding_balance 
      : (propPrice - totalPaid));
    const currentPayment = Number(paymentAmount) || 0;
    const remainingAfter = outstandingBefore - currentPayment;

    if (currentPayment > outstandingBefore) {
      addNotification("Payment amount cannot exceed the outstanding balance!", "danger");
      return;
    }

    const projName = studentToUpdate.company_details?.project_name || "Oakridge Villas";
    const unitNo = studentToUpdate.company_details?.unit_number || "UNIT-402";
    const bookId = studentToUpdate.company_details?.booking_id || "BK-100234";

    try {
      const newPaid = totalPaid + currentPayment;
      const newOutstanding = outstandingBefore - currentPayment;
      
      const newHistoryEntry = {
        stage: installmentType,
        amount: currentPayment,
        date: paymentDate,
        mode: paymentMethod,
        reference: transactionReference,
        remarks: remarks
      };
      
      const prevHistory = studentToUpdate.company_details?.payment_history || [];
      const newHistory = [...prevHistory, newHistoryEntry];
      
      const newCompanyDetails = {
        ...studentToUpdate.company_details,
        total_paid: newPaid,
        outstanding_balance: newOutstanding,
        payment_history: newHistory,
        payment_status: newOutstanding <= 0 ? 'Fully Paid' : 'Partially Paid'
      };

      // Call API to update customer details
      await apiService.updateCustomer(selectedStudentId, {
        outstanding_balance: newOutstanding,
        company_details: newCompanyDetails
      });

      // Generate invoice receipt in the backend for accounting
      const receiptNo = `REC-${Math.floor(100000 + Math.random() * 900000)}`;
      await apiService.createInvoice({
        lead: studentToUpdate.lead,
        customer: selectedStudentId,
        invoice_number: receiptNo,
        items: [{ name: `${installmentType} Payment`, qty: 1, price: currentPayment }],
        status: 'PAID',
        due_date: new Date().toISOString(),
        project_name: projName
      });

      // Call API to create audit log
      await apiService.createAuditLog({
        action: 'Installment Payment',
        details: `Recorded ₹${currentPayment.toLocaleString('en-IN')} payment (${installmentType} via ${paymentMethod}) for client ${studentToUpdate.name}`
      });

      addNotification(`Successfully recorded receipt for ₹${currentPayment.toLocaleString('en-IN')}!`, 'success');
      
      setLastRecordedReceipt({
        receiptNo: receiptNo,
        customerName: studentToUpdate.name,
        projectName: projName,
        unitNumber: unitNo,
        bookingId: bookId,
        stage: installmentType,
        amountPaid: currentPayment,
        date: paymentDate,
        mode: paymentMethod,
        reference: transactionReference,
        remarks: remarks,
        outstandingBefore: outstandingBefore,
        remainingAfter: newOutstanding,
        propertyPrice: propPrice
      });
      
      setShowPayModal(false);
      setShowReceiptModal(true);
      fetchData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to record payment", "danger");
    }
  };

  const calculateOutstanding = () => {
    return invoices
      .filter(inv => inv.status !== 'PAID')
      .reduce((sum, inv) => sum + Number(inv.total), 0);
  };

  const getStatusColorClass = (status) => {
    switch (status) {
      case 'PAID': return 'badge-won';
      case 'UNPAID': return 'badge-contacted';
      case 'OVERDUE': return 'badge-lost';
      default: return 'badge-new';
    }
  };

  // Fees Tracking Calculations (For Schools)
  const totalCourseFees = students.reduce((sum, s) => {
    const matchedCourse = courses.find(c => c.name === s.company_details?.course_interested);
    const feeVal = matchedCourse 
      ? Math.round(
          parseFloat(matchedCourse.tuitionFee || 0) + 
          parseFloat(matchedCourse.admissionFee || 0) + 
          parseFloat(matchedCourse.examinationFee || 0) + 
          parseFloat(matchedCourse.otherFeeValue || 0)
        )
      : 54997;
    return sum + feeVal;
  }, 0);
  const paidCourseFees = students.reduce((sum, s) => sum + Number(s.company_details?.paid_fees || 0), 0);
  const totalScholarships = students.reduce((sum, s) => sum + Number(s.company_details?.scholarship || 0), 0);
  const pendingCourseFees = Math.max(0, totalCourseFees - paidCourseFees - totalScholarships);
  const totalFee = selectedStudent ? (() => {
    const matchedCourse = courses.find(c => c.name === selectedStudent.company_details?.course_interested);
    return matchedCourse 
      ? Math.round(
          parseFloat(matchedCourse.tuitionFee || 0) + 
          parseFloat(matchedCourse.admissionFee || 0) + 
          parseFloat(matchedCourse.examinationFee || 0) + 
          parseFloat(matchedCourse.otherFeeValue || 0)
        )
      : 54997;
  })() : 0;
  const paidFees = selectedStudent ? Number(selectedStudent.company_details?.paid_fees || 0) : 0;
  const scholarship = selectedStudent ? Number(selectedStudent.company_details?.scholarship || 0) : 0;
  const pendingFees = Math.max(0, totalFee - paidFees - scholarship);
  const studentCourse = selectedStudent?.company_details?.course_interested || 'BCA (Computer Science)';
  const academicYear = selectedStudent?.company_details?.academic_year || '2026-2027';

  if (isRealEstate) {
    const totalBookings = students.length;
    const totalCollected = invoices.filter(inv => inv.status === 'PAID').reduce((sum, inv) => sum + Number(inv.subtotal || inv.total), 0);
    const totalOutstanding = students.reduce((sum, s) => sum + Number(s.outstanding_balance || 0), 0);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Real Estate Billing Telemetry */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Booked Properties</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{totalBookings} Units</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Check size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Payments Realized</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>₹{totalCollected.toLocaleString('en-IN')}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertCircle size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Outstanding Balance</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>₹{totalOutstanding.toLocaleString('en-IN')}</h3>
            </div>
          </div>
        </div>

        {/* Header section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Booking & Installment Management</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Approve bookings, record installment receipts, and track outstanding balances.</p>
          </div>
          {activeTab === 'receipts' && !isReadOnly && (
            <button 
              onClick={() => setShowPayModal(true)} 
              className="btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              <span>Record Installment Payment</span>
            </button>
          )}
        </div>

        {/* Tab Selection */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', gap: '8px', marginBottom: '10px' }}>
          <button 
            onClick={() => setActiveTab('receipts')}
            style={{
              padding: '10px 16px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === 'receipts' ? '2px solid var(--accent-primary)' : 'none',
              color: activeTab === 'receipts' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              fontWeight: activeTab === 'receipts' ? 600 : 400,
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            Receipts & Installments
          </button>
          <button 
            onClick={() => setActiveTab('approvals')}
            style={{
              padding: '10px 16px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === 'approvals' ? '2px solid var(--accent-primary)' : 'none',
              color: activeTab === 'approvals' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              fontWeight: activeTab === 'approvals' ? 600 : 400,
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            Pending Approvals ({leads.filter(l => l.status === 'BOOKING_APPROVED').length})
          </button>
          <button 
            onClick={() => setActiveTab('payments')}
            style={{
              padding: '10px 16px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === 'payments' ? '2px solid var(--accent-primary)' : 'none',
              color: activeTab === 'payments' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              fontWeight: activeTab === 'payments' ? 600 : 400,
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            Pending Booking Payments ({leads.filter(l => l.status === 'BOOKING_CONFIRMED').length})
          </button>
        </div>

        {/* Receipts & Installments Tab */}
        {activeTab === 'receipts' && (() => {
          const filteredInvoices = invoices.filter(inv => {
            const matchesSearch = inv.invoice_number.toLowerCase().includes(reSearchQuery.toLowerCase()) ||
                                  (inv.customer_name || '').toLowerCase().includes(reSearchQuery.toLowerCase()) ||
                                  (inv.project_name || '').toLowerCase().includes(reSearchQuery.toLowerCase());
            const matchesStatus = reStatusFilter === 'ALL' || inv.status === reStatusFilter;
            return matchesSearch && matchesStatus;
          });

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Search and Filters Bar */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  placeholder="Search by receipt no, client, project..."
                  value={reSearchQuery}
                  onChange={(e) => setReSearchQuery(e.target.value)}
                  className="form-input"
                  style={{ width: '260px', height: '36px', fontSize: '0.85rem' }}
                />
                <select
                  value={reStatusFilter}
                  onChange={(e) => setReStatusFilter(e.target.value)}
                  className="form-input"
                  style={{ width: '150px', height: '36px', fontSize: '0.85rem' }}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PAID">Paid</option>
                  <option value="UNPAID">Unpaid</option>
                  <option value="OVERDUE">Overdue</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div className="glass-panel" style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '16px' }}>Receipt / Invoice No</th>
                      <th style={{ padding: '16px' }}>Property Client</th>
                      <th style={{ padding: '16px' }}>Description</th>
                      <th style={{ padding: '16px' }}>Due Date</th>
                      <th style={{ padding: '16px' }}>Amount</th>
                      <th style={{ padding: '16px' }}>Status</th>
                      <th style={{ padding: '16px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ padding: '30px', textAlign: 'center', color: 'var(--text-secondary)' }}>No receipts or invoices found.</td>
                      </tr>
                    ) : filteredInvoices.map(inv => (
                      <tr key={inv.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '16px', fontWeight: 600 }}>{inv.invoice_number}</td>
                        <td style={{ padding: '16px' }}>{inv.customer_name || 'Generic Client'}</td>
                        <td style={{ padding: '16px' }}>{inv.project_name || 'Property Allotment Deposit'}</td>
                        <td style={{ padding: '16px' }}>{new Date(inv.due_date).toLocaleDateString()}</td>
                        <td style={{ padding: '16px', fontWeight: 600 }}>₹{Number(inv.subtotal || inv.total).toLocaleString('en-IN')}</td>
                        <td style={{ padding: '16px' }}>
                          <span className={`badge ${inv.status === 'PAID' ? 'badge-won' : 'badge-contacted'}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td style={{ padding: '16px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              onClick={() => setViewingInvoice(inv)}
                              className="btn-secondary"
                              style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                            >
                              Open & View
                            </button>
                            {inv.status !== 'PAID' && !isReadOnly && (
                              <button 
                                onClick={() => handleRecordPayment(inv.id, inv.invoice_number, inv.total)} 
                                className="btn-secondary"
                                style={{ padding: '4px 10px', fontSize: '0.78rem', border: '1px solid var(--accent-success)', color: 'var(--accent-success)' }}
                              >
                                Record Pay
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
          );
        })()}

        {/* Pending Approvals Tab */}
        {activeTab === 'approvals' && (
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Step 8: Booking Approvals</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
                  Review negotiation requests from Property Consultants and approve or reject them.
                </p>
              </div>
            </div>
            {leads.filter(l => l.status === 'BOOKING_APPROVED').length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px' }}>No booking requests awaiting approval.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {leads.filter(l => l.status === 'BOOKING_APPROVED').map(lead => {
                  const bDet = lead.requirements?.booking_details || {};
                  const matchedProp = propertiesList.find(p => p.quote_number === bDet.unit_number);
                  const isUnitAvailable = matchedProp ? matchedProp.status === 'DRAFT' : true;
                  const isManager = activeRole === 'MANAGER' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

                  return (
                    <div key={lead.id} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', border: '1px solid var(--border-color)', background: 'rgba(255, 255, 255, 0.01)' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', fontSize: '0.85rem' }}>
                        <div>
                          <strong>Client Name:</strong> {lead.name} ({lead.email})<br />
                          <strong>Project Name:</strong> {bDet.project_name || 'N/A'}<br />
                          <strong>Unit Number:</strong> {bDet.unit_number || 'N/A'}<br />
                          <strong>Property Type:</strong> {bDet.property_type || 'N/A'}
                        </div>
                        <div>
                          <strong>Original Price:</strong> ₹{(bDet.original_price || 0).toLocaleString('en-IN')}<br />
                          <strong>Negotiated Price:</strong> ₹{(bDet.negotiated_price || 0).toLocaleString('en-IN')}<br />
                          <strong>Booking Amount:</strong> ₹{(bDet.booking_amount || 0).toLocaleString('en-IN')}<br />
                          <strong>Unit Status:</strong> <span style={{ color: isUnitAvailable ? 'var(--accent-success)' : 'var(--accent-danger)', fontWeight: 700 }}>{isUnitAvailable ? 'AVAILABLE' : 'RESERVED / SOLD'}</span>
                        </div>
                      </div>

                      {/* Comment Input */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Manager Comments * (Required for rejection)</label>
                        <textarea
                          placeholder="Enter approval justification or rejection reasons..."
                          value={managerComments}
                          onChange={(e) => setManagerComments(e.target.value)}
                          className="form-input"
                          style={{ width: '100%', minHeight: '60px', padding: '10px' }}
                        />
                      </div>

                      {/* Action Buttons */}
                      {isManager ? (
                        <div style={{ display: 'flex', gap: '12px' }}>
                          <button
                            onClick={async () => {
                              if (!managerComments.trim()) {
                                addNotification('Manager comments are required to reject a booking request!', 'warning');
                                return;
                              }
                              try {
                                const updatedReqs = {
                                  ...lead.requirements,
                                  manager_comments: managerComments,
                                  rejected: true
                                };
                                await apiService.updateLead(lead.id, {
                                  status: 'BOOKING_REQUESTED',
                                  requirements: updatedReqs
                                });
                                addNotification('Booking request rejected. Lead returned to Negotiation.', 'info');
                                setManagerComments('');
                                fetchData();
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
                            onClick={async () => {
                              try {
                                if (matchedProp) {
                                  await apiService.updateQuotation(matchedProp.id, {
                                    ...matchedProp,
                                    status: 'SENT'
                                  });
                                }
                                const updatedReqs = {
                                  ...lead.requirements,
                                  manager_comments: managerComments,
                                  approved: true,
                                  booking_details: {
                                    ...bDet,
                                    booking_id: bDet.booking_id || "BK-" + Math.floor(100000 + Math.random() * 900000)
                                  }
                                };
                                await apiService.updateLead(lead.id, {
                                  status: 'BOOKING_CONFIRMED',
                                  requirements: updatedReqs
                                });
                                addNotification('Booking request approved and unit reserved!', 'success');
                                setManagerComments('');
                                fetchData();
                              } catch (err) {
                                console.error(err);
                                addNotification('Failed to approve booking.', 'danger');
                              }
                            }}
                            disabled={!isUnitAvailable}
                            className="btn-primary"
                          >
                            Approve Booking
                          </button>
                        </div>
                      ) : (
                        <p style={{ fontSize: '0.8rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                          ⚠️ Only Sales Managers are permitted to evaluate approvals.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Pending Booking Payments Tab */}
        {activeTab === 'payments' && (
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Step 9: Pending Booking Payments</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
                Record booking payments and onboard customers into the directory once approved.
              </p>
            </div>
            {leads.filter(l => l.status === 'BOOKING_CONFIRMED').length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px' }}>No bookings awaiting payment collection.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {leads.filter(l => l.status === 'BOOKING_CONFIRMED').map(lead => {
                  const bDet = lead.requirements?.booking_details || {};
                  const isAccounts = activeRole === 'DOCTOR' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

                  return (
                    <div key={lead.id} className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border-color)', background: 'rgba(255, 255, 255, 0.01)' }}>
                      <div>
                        <strong>Client Name:</strong> {lead.name} ({lead.email})<br />
                        <strong>Project & Unit:</strong> {bDet.project_name || 'N/A'} - {bDet.unit_number || 'N/A'}<br />
                        <strong>Booking Amount to Collect:</strong> ₹{(bDet.booking_amount || 150000).toLocaleString('en-IN')}<br />
                        <strong>Selling Price:</strong> ₹{(bDet.negotiated_price || 7800000).toLocaleString('en-IN')}
                      </div>
                      
                      {isAccounts ? (
                        <button
                          onClick={() => {
                            setSelectedLeadForPayment(lead);
                            setRePaymentAmount(String(bDet.booking_amount || 150000));
                            setShowREPaymentModal(true);
                          }}
                          className="btn-primary"
                          style={{ background: 'var(--accent-success)', border: 'none', boxShadow: 'none' }}
                        >
                          Record Payment & Onboard
                        </button>
                      ) : (
                        <p style={{ fontSize: '0.8rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                          ⚠️ Only Accounts Executives can collect payments.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Record Payment Modal */}
        {showPayModal && createPortal(
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '850px', maxHeight: '90vh', overflowY: 'auto', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid rgba(255, 255, 255, 0.15)', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)' }}>
              
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CreditCard size={22} style={{ color: 'var(--accent-primary)' }} />
                    Record Payment Receipt
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Log property purchase installments and booking receipts for developers.</p>
                </div>
                <button onClick={() => setShowPayModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.8rem', padding: '4px' }}>
                  &times;
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleRecordInstallmentPayment} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
                  
                  {/* Left Column: Inputs */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    
                    {/* Section: Customer Information */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>Customer Information</h4>
                      
                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customer Name *</label>
                        <select required value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} className="form-input" style={{ width: '100%', height: '42px' }}>
                          <option value="" disabled>-- Select Confirmed Booking --</option>
                          {students.map(s => (
                            <option key={s.id} value={s.id}>{s.name} ({s.company_details?.unit_number || 'No Unit'})</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Project Name</label>
                          <input type="text" readOnly value={projectName} className="form-input" style={{ width: '100%', background: 'rgba(255,255,255,0.05)', cursor: 'not-allowed' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Unit Number</label>
                          <input type="text" readOnly value={unitNumber} className="form-input" style={{ width: '100%', background: 'rgba(255,255,255,0.05)', cursor: 'not-allowed' }} />
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Booking ID</label>
                        <input type="text" readOnly value={bookingId} className="form-input" style={{ width: '100%', background: 'rgba(255,255,255,0.05)', cursor: 'not-allowed' }} />
                      </div>
                    </div>

                    {/* Section: Payment Information */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>Payment Information</h4>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Payment Stage *</label>
                          <select value={installmentType} onChange={(e) => setInstallmentType(e.target.value)} className="form-input" style={{ width: '100%', height: '42px' }}>
                            <option value="Booking Amount">Booking Amount</option>
                            <option value="1st Installment">1st Installment</option>
                            <option value="2nd Installment">2nd Installment</option>
                            <option value="Final Payment">Final Payment</option>
                            <option value="Custom Payment">Custom Payment</option>
                          </select>
                        </div>
                        
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Amount to Collect (₹) *</label>
                          <input 
                            type="number" 
                            required 
                            value={paymentAmount} 
                            onChange={(e) => setPaymentAmount(e.target.value)} 
                            className="form-input" 
                            style={{ 
                              width: '100%', 
                              height: '42px',
                              border: Number(paymentAmount) > outstandingBefore ? '1px solid var(--accent-danger)' : '1px solid var(--border-color)' 
                            }} 
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Payment Date *</label>
                          <input type="date" required value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className="form-input" style={{ width: '100%', height: '42px' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Payment Mode *</label>
                          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="form-input" style={{ width: '100%', height: '42px' }}>
                            <option value="Cash">Cash</option>
                            <option value="Cheque">Cheque</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                            <option value="UPI">UPI</option>
                            <option value="Credit Card">Credit Card</option>
                            <option value="Debit Card">Debit Card</option>
                            <option value="Net Banking">Net Banking</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Transaction / Reference Number</label>
                        <input type="text" value={transactionReference} onChange={(e) => setTransactionReference(e.target.value)} className="form-input" placeholder="e.g. UPI987654321" style={{ width: '100%' }} />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Summary & Remarks */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    
                    {/* Section: Payment Summary */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>Payment Summary</h4>
                      
                      <div className="glass-panel" style={{ padding: '16px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Property Price:</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>₹{propertyPrice.toLocaleString('en-IN')}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Already Paid:</span>
                          <span style={{ fontWeight: 600, color: 'var(--accent-success)' }}>₹{totalPaid.toLocaleString('en-IN')}</span>
                        </div>
                        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '4px 0' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Outstanding Before:</span>
                          <span style={{ fontWeight: 600, color: 'var(--accent-warning)' }}>₹{outstandingBefore.toLocaleString('en-IN')}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-primary)', fontWeight: 600 }}>
                          <span>Current Payment:</span>
                          <span>₹{currentPayment.toLocaleString('en-IN')}</span>
                        </div>
                        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '4px 0' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: 700 }}>
                          <span style={{ color: 'var(--text-primary)' }}>Remaining Balance:</span>
                          <span style={{ color: remainingAfter <= 0 ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                            ₹{remainingAfter.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                      
                      {Number(paymentAmount) > outstandingBefore && (
                        <div style={{ color: 'var(--accent-danger)', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                          <AlertCircle size={14} />
                          <span>Error: Payment amount cannot exceed the outstanding balance of ₹{outstandingBefore.toLocaleString('en-IN')}.</span>
                        </div>
                      )}
                    </div>

                    {/* Section: Remarks */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Remarks</label>
                      <textarea 
                        value={remarks} 
                        onChange={(e) => setRemarks(e.target.value)} 
                        className="form-input" 
                        rows={4} 
                        placeholder="Customer paid through UPI. Payment successfully verified." 
                        style={{ width: '100%', resize: 'none', padding: '10px' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div style={{ display: 'flex', gap: '12px', marginTop: '16px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                  <button type="button" onClick={() => setShowPayModal(false)} className="btn-secondary" style={{ height: '42px', padding: '0 20px' }}>Cancel</button>
                  <button 
                    type="submit" 
                    className="btn-primary" 
                    disabled={!selectedStudentId || !paymentAmount || Number(paymentAmount) <= 0 || Number(paymentAmount) > outstandingBefore}
                    style={{ 
                      height: '42px', 
                      padding: '0 24px', 
                      opacity: (!selectedStudentId || !paymentAmount || Number(paymentAmount) <= 0 || Number(paymentAmount) > outstandingBefore) ? 0.6 : 1,
                      cursor: (!selectedStudentId || !paymentAmount || Number(paymentAmount) <= 0 || Number(paymentAmount) > outstandingBefore) ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Record Payment
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

        {/* Record Booking Payment Modal for Real Estate */}
        {showREPaymentModal && selectedLeadForPayment && createPortal(
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid rgba(255, 255, 255, 0.15)', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Record Booking Payment</h3>
                <button onClick={() => setShowREPaymentModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.5rem' }}>
                  &times;
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <strong>Client Name:</strong> {selectedLeadForPayment.name}<br />
                  <strong>Property Unit:</strong> {selectedLeadForPayment.requirements?.booking_details?.unit_number} ({selectedLeadForPayment.requirements?.booking_details?.project_name})
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Collect Booking Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={rePaymentAmount}
                    onChange={(e) => setRePaymentAmount(e.target.value)}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                  <button type="button" onClick={() => setShowREPaymentModal(false)} className="btn-secondary">Cancel</button>
                  <button
                    onClick={async () => {
                      try {
                        const bDet = selectedLeadForPayment.requirements?.booking_details || {};
                        const projName = bDet.project_name || "Oakridge Villas";
                        const unitNo = bDet.unit_number || "UNIT-402";
                        const bookingAmt = parseFloat(rePaymentAmount) || 150000;
                        const budgetPrice = bDet.negotiated_price || 7800000;
                        const bookingId = bDet.booking_id || "BK-" + Math.floor(100000 + Math.random() * 900000);

                        // 1. Create Customer
                        const custRes = await apiService.createCustomer({
                          lead: selectedLeadForPayment.id,
                          name: selectedLeadForPayment.name,
                          email: selectedLeadForPayment.email,
                          phone: selectedLeadForPayment.phone || '9999999999',
                          handover_status: 'PENDING',
                          outstanding_balance: budgetPrice - bookingAmt,
                          notes: 'Client converted via Real Estate sales pipeline.',
                          company_details: {
                            assigned_rep: selectedLeadForPayment.assigned_to,
                            assigned_rep_name: selectedLeadForPayment.assigned_counselor,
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

                        // 2. Create Invoice
                        await apiService.createInvoice({
                          lead: selectedLeadForPayment.id,
                          customer: custRes.id,
                          customer_name: selectedLeadForPayment.name,
                          items: [{ name: `Booking Amount - Property Unit Reservation`, qty: 1, price: bookingAmt }],
                          subtotal: bookingAmt,
                          tax: 0,
                          total: bookingAmt,
                          status: 'PAID',
                          invoice_number: "INV-" + Math.floor(100000 + Math.random() * 900000),
                          due_date: new Date().toISOString()
                        });

                        // 3. Update Lead Status
                        await apiService.updateLead(selectedLeadForPayment.id, {
                          status: 'CUSTOMER_HANDOVER'
                        });

                        addNotification(`Booking payment of ₹${bookingAmt.toLocaleString('en-IN')} recorded and customer profile created!`, 'success');
                        setShowREPaymentModal(false);
                        setSelectedLeadForPayment(null);
                        fetchData();
                      } catch (err) {
                        console.error(err);
                        addNotification('Failed to onboard customer and log payment.', 'danger');
                      }
                    }}
                    className="btn-primary"
                    style={{ background: 'var(--accent-success)' }}
                  >
                    Confirm Payment & Onboard
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* Receipt Generation / Print Modal */}
        {showReceiptModal && lastRecordedReceipt && createPortal(
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '600px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
              
              {/* Receipt Area (Print Target) */}
              <div id="payment-receipt-print" style={{ background: '#fff', color: '#0f172a', padding: '24px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px', fontFamily: '"Outfit", sans-serif' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #3b82f6', paddingBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1e3a8a', margin: 0 }}>OFFICIAL PAYMENT RECEIPT</h3>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Zenelait CRM - Property Developer Module</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Receipt No:</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>{lastRecordedReceipt.receiptNo}</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.8rem', padding: '8px 0' }}>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Received From (Client):</span>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{lastRecordedReceipt.customerName}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Booking ID:</span>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{lastRecordedReceipt.bookingId}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Project & Unit:</span>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{lastRecordedReceipt.projectName} ({lastRecordedReceipt.unitNumber})</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Payment Date:</span>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{new Date(lastRecordedReceipt.date).toLocaleDateString()}</span>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                    <span style={{ color: '#64748b' }}>Payment Stage:</span>
                    <span style={{ fontWeight: 700 }}>{lastRecordedReceipt.stage}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                    <span style={{ color: '#64748b' }}>Payment Mode / Ref:</span>
                    <span style={{ fontWeight: 700 }}>{lastRecordedReceipt.mode} ({lastRecordedReceipt.reference || 'N/A'})</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #cbd5e1', paddingTop: '8px', fontSize: '1rem', fontWeight: 800, color: '#1e40af' }}>
                    <span>Amount Paid:</span>
                    <span>₹{lastRecordedReceipt.amountPaid.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.75rem', borderTop: '1px solid #e2e8f0', paddingTop: '12px', color: '#64748b' }}>
                  <div>
                    <span>Total Property Price:</span>
                    <span style={{ display: 'block', fontWeight: 700, color: '#0f172a' }}>₹{lastRecordedReceipt.propertyPrice.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span>Remaining Balance:</span>
                    <span style={{ display: 'block', fontWeight: 700, color: lastRecordedReceipt.remainingAfter <= 0 ? '#16a34a' : '#dc2626' }}>
                      ₹{lastRecordedReceipt.remainingAfter.toLocaleString('en-IN')} {lastRecordedReceipt.remainingAfter <= 0 && '(Fully Paid)'}
                    </span>
                  </div>
                </div>

                {lastRecordedReceipt.remarks && (
                  <div style={{ fontSize: '0.75rem', fontStyle: 'italic', borderTop: '1px dashed #cbd5e1', paddingTop: '8px', color: '#64748b' }}>
                    <strong>Remarks:</strong> {lastRecordedReceipt.remarks}
                  </div>
                )}

                <div style={{ textAlign: 'center', fontSize: '0.7rem', color: '#94a3b8', marginTop: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                  This is a system generated e-receipt. No physical signature required.
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowReceiptModal(false)} className="btn-secondary">Close</button>
                <button 
                  type="button" 
                  onClick={() => {
                    const printContents = document.getElementById('payment-receipt-print').innerHTML;
                    const originalContents = document.body.innerHTML;
                    document.body.innerHTML = printContents;
                    window.print();
                    document.body.innerHTML = originalContents;
                    window.location.reload(); // Reload to restore React state cleanly
                  }} 
                  className="btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <FileText size={16} />
                  <span>Print Receipt</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
        {viewingInvoice && createPortal(
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '600px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
              
              {/* Invoice Area (Print Target) */}
              <div id="invoice-details-print-re" style={{ background: '#fff', color: '#0f172a', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '18px', fontFamily: '"Outfit", sans-serif' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #3b82f6', paddingBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1e3a8a', margin: 0 }}>
                      BOOKING RECEIPT & ALLOTMENT INVOICE
                    </h3>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Zenelait CRM - Property Developer Module
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Invoice No:</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>{viewingInvoice.invoice_number}</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', fontSize: '0.8rem', padding: '6px 0' }}>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Billed To (Customer):</span>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{viewingInvoice.customer_name || 'Virat'}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Due Date:</span>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{new Date(viewingInvoice.due_date).toLocaleDateString()}</span>
                  </div>
                  {(() => {
                    const matchedCustomer = students.find(s => s.id === viewingInvoice.customer || s.name === viewingInvoice.customer_name);
                    return (
                      <>
                        <div>
                          <span style={{ color: '#64748b', display: 'block' }}>Project:</span>
                          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{viewingInvoice.project_name || matchedCustomer?.company_details?.project_name || 'Oakridge Villas'}</span>
                        </div>
                        <div>
                          <span style={{ color: '#64748b', display: 'block' }}>Unit Number:</span>
                          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{matchedCustomer?.company_details?.unit_number || 'N/A'}</span>
                        </div>
                        <div>
                          <span style={{ color: '#64748b', display: 'block' }}>Booking ID:</span>
                          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{matchedCustomer?.company_details?.booking_id || 'N/A'}</span>
                        </div>
                        <div>
                          <span style={{ color: '#64748b', display: 'block' }}>Outstanding Balance:</span>
                          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#ef4444' }}>
                            ₹{Number(matchedCustomer?.company_details?.outstanding_balance || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </>
                    );
                  })()}
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Invoice Status:</span>
                    <span style={{ 
                      fontWeight: 700, 
                      fontSize: '0.9rem',
                      color: viewingInvoice.status === 'PAID' ? '#10b981' : '#f59e0b'
                    }}>
                      {viewingInvoice.status}
                    </span>
                  </div>
                </div>

                {/* Items List */}
                <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '12px' }}>
                  <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #cbd5e1', color: '#64748b', textAlign: 'left' }}>
                        <th style={{ padding: '6px 0' }}>Item Description</th>
                        <th style={{ padding: '6px 0', textAlign: 'center' }}>Qty</th>
                        <th style={{ padding: '6px 0', textAlign: 'right' }}>Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(viewingInvoice.items && viewingInvoice.items.length > 0 ? viewingInvoice.items : [{ name: 'Property Unit Allotment deposit', qty: 1, price: viewingInvoice.total }]).map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '8px 0' }}>{item.name}</td>
                          <td style={{ padding: '8px 0', textAlign: 'center' }}>{item.qty || 1}</td>
                          <td style={{ padding: '8px 0', textAlign: 'right' }}>₹{(item.price || viewingInvoice.total).toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.82rem' }}>
                    <span style={{ color: '#64748b' }}>Subtotal:</span>
                    <span style={{ fontWeight: 700 }}>₹{(viewingInvoice.subtotal || viewingInvoice.total).toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.82rem' }}>
                    <span style={{ color: '#64748b' }}>GST / Tax (0%):</span>
                    <span style={{ fontWeight: 700 }}>₹{(viewingInvoice.tax || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #cbd5e1', paddingTop: '8px', fontSize: '0.95rem', fontWeight: 800, color: '#1e40af' }}>
                    <span>Total Amount Due:</span>
                    <span>₹{viewingInvoice.total.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div style={{ textAlign: 'center', fontSize: '0.7rem', color: '#94a3b8', marginTop: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                  This is a system generated tax invoice. No physical signature required.
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setViewingInvoice(null)} className="btn-secondary">Close</button>
                <button 
                  type="button" 
                  onClick={() => {
                    const printContents = document.getElementById('invoice-details-print-re').innerHTML;
                    const originalContents = document.body.innerHTML;
                    document.body.innerHTML = printContents;
                    window.print();
                    document.body.innerHTML = originalContents;
                    window.location.reload();
                  }} 
                  className="btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <FileText size={16} />
                  <span>Print Invoice</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
      </div>
    );
  }

  if (isSchools) {
    const filteredStudents = students.filter(s => {
      // 1. Search Query filter (matches student name or course)
      const matchesSearch = s.name.toLowerCase().includes(feeSearchQuery.toLowerCase()) || 
                            (s.company_details?.course_interested || '').toLowerCase().includes(feeSearchQuery.toLowerCase());
      
      // 2. Course Filter
      const matchesCourse = feeCourseFilter === 'ALL' || s.company_details?.course_interested === feeCourseFilter;
      
      // 3. Status Filter
      const matchedCourse = courses.find(c => c.name === s.company_details?.course_interested);
      const total = matchedCourse 
        ? Math.round(
            parseFloat(matchedCourse.tuitionFee || 0) + 
            parseFloat(matchedCourse.admissionFee || 0) + 
            parseFloat(matchedCourse.examinationFee || 0) + 
            parseFloat(matchedCourse.otherFeeValue || 0)
          ) 
        : 54997;
      const paid = Number(s.company_details?.paid_fees || 0);
      const disc = Number(s.company_details?.scholarship || 0);
      const pending = Math.max(0, total - paid - disc);
      const status = pending <= 0 ? 'PAID' : paid > 0 ? 'PARTIAL' : 'UNPAID';
      
      const matchesStatus = feeStatusFilter === 'ALL' || status === feeStatusFilter;
      
      return matchesSearch && matchesCourse && matchesStatus;
    });

    const uniqueCourses = [...new Set(students.map(s => s.company_details?.course_interested).filter(Boolean))];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Fees telemetry */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BookOpen size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Expected Fees</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>₹{totalCourseFees.toLocaleString('en-IN')}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Check size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Fees Collected</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>₹{paidCourseFees.toLocaleString('en-IN')}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertCircle size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Outstanding Dues</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>₹{pendingCourseFees.toLocaleString('en-IN')}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(139,92,246,0.1)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Percent size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Scholarships & Discounts</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>₹{totalScholarships.toLocaleString('en-IN')}</h3>
            </div>
          </div>
        </div>

        {/* List of Student Fee Statuses */}
        <div className="glass-panel" style={{ overflowX: 'auto' }}>
          <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem' }}>Student Fee Ledger</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '4px' }}>Review academic program payments, pending balances, and apply scholarships.</p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-secondary" onClick={fetchData} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <RefreshCw size={14} />
              </button>
              {!isReadOnly && (
                <button 
                  onClick={() => setShowPayModal(true)} 
                  className="btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <CreditCard size={16} />
                  <span>Collect Fees Payment</span>
                </button>
              )}
            </div>
          </div>

          {/* Search and Filters Bar */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', flexWrap: 'wrap', gap: '12px', background: 'rgba(255,255,255,0.01)' }}>
            <div style={{ position: 'relative', flex: 2, minWidth: '220px' }}>
              <input 
                type="text" 
                placeholder="Search student name or course..." 
                value={feeSearchQuery}
                onChange={(e) => setFeeSearchQuery(e.target.value)}
                className="form-input"
                style={{ width: '100%', height: '38px', paddingLeft: '12px' }}
              />
            </div>
            <div style={{ flex: 1, minWidth: '150px' }}>
              <select 
                value={feeStatusFilter} 
                onChange={(e) => setFeeStatusFilter(e.target.value)}
                className="form-input"
                style={{ width: '100%', height: '38px' }}
              >
                <option value="ALL">All Fee Status</option>
                <option value="PAID">Paid</option>
                <option value="PARTIAL">Partial</option>
                <option value="UNPAID">Unpaid</option>
              </select>
            </div>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <select 
                value={feeCourseFilter} 
                onChange={(e) => setFeeCourseFilter(e.target.value)}
                className="form-input"
                style={{ width: '100%', height: '38px' }}
              >
                <option value="ALL">All Courses / Programs</option>
                {uniqueCourses.map((cName, idx) => (
                  <option key={idx} value={cName}>{cName}</option>
                ))}
              </select>
            </div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '16px 20px' }}>Student Name</th>
                <th style={{ padding: '16px 20px' }}>Course program</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Total Fee</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Paid Amount</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Discount</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Pending Dues</th>
                <th style={{ padding: '16px 20px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>Loading tuition balances...</td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No matching students found.</td>
                </tr>
              ) : filteredStudents.map((s) => {
                const matchedCourse = courses.find(c => c.name === s.company_details?.course_interested);
                const total = matchedCourse 
                  ? Math.round(
                      parseFloat(matchedCourse.tuitionFee || 0) + 
                      parseFloat(matchedCourse.admissionFee || 0) + 
                      parseFloat(matchedCourse.examinationFee || 0) + 
                      parseFloat(matchedCourse.otherFeeValue || 0)
                    ) 
                  : 54997;
                const paid = Number(s.company_details?.paid_fees || 0);
                const disc = Number(s.company_details?.scholarship || 0);
                const pending = Math.max(0, total - paid - disc);
                const status = pending <= 0 ? 'PAID' : paid > 0 ? 'PARTIAL' : 'UNPAID';
                
                return (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '16px 20px', fontWeight: 600 }}>{s.name}</td>
                    <td style={{ padding: '16px 20px' }}>{s.company_details?.course_interested || 'BCA (Computer Science)'}</td>
                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>₹{total.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '16px 20px', textAlign: 'right', color: 'var(--accent-success)', fontWeight: 600 }}>₹{paid.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>₹{disc.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '16px 20px', textAlign: 'right', color: pending > 0 ? 'var(--accent-danger)' : 'var(--text-secondary)', fontWeight: 600 }}>₹{pending.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className={`badge ${status === 'PAID' ? 'badge-won' : status === 'PARTIAL' ? 'badge-contacted' : 'badge-lost'}`}>
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Collect Fees Modal */}
        {showPayModal && createPortal(
<div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '20px'
          }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: '28px', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{isTraining ? 'Record Course Fee Payment' : 'Record Admission Fee Payment'}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{isTraining ? "Record the student's training program fee payment before final course enrollment." : "Record the student's admission/registration payment before final admission approval."}</p>
                </div>
              </div>
              
              {(() => {
                const currentStudent = students.find(s => s.id === selectedStudentId);
                const matchedCourse = currentStudent && courses.find(c => c.name === currentStudent.company_details?.course_interested);
                const admissionFee = isTraining ? 0 : (matchedCourse ? Math.round(parseFloat(matchedCourse.admissionFee) || 5000) : 5000);
                const totalCourseFee = matchedCourse 
                  ? Math.round(
                      parseFloat(matchedCourse.tuitionFee || 0) + 
                      (isTraining ? 0 : parseFloat(matchedCourse.admissionFee || 0)) + 
                      parseFloat(matchedCourse.examinationFee || 0) + 
                      parseFloat(matchedCourse.otherFeeValue || 0)
                    ) 
                  : 15000;
                
                const amtColl = parseFloat(paymentAmount) || 0;
                const schVal = parseFloat(discountAmount) || 0;
                const finalAmt = Math.max(0, amtColl - schVal);
                
                const previewReceiptNo = 'RCPT-' + new Date().getFullYear() + '-XXXXXX';
                const feeStatus = isTraining 
                  ? (amtColl >= totalCourseFee ? 'Paid' : amtColl > 0 ? 'Partially Paid' : 'Pending')
                  : (amtColl >= admissionFee ? 'Paid' : amtColl > 0 ? 'Partially Paid' : 'Pending');
                const currentFeeStatus = currentStudent?.company_details?.admission_fee_status || 'Pending';

                return (
                  <form onSubmit={handleRecordFeePayment} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {/* Section 1: Student Information */}
                    <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', marginBottom: '4px' }}>Section 1 – Student Information</span>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Student Name</label>
                          <select required value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} className="form-input" style={{ width: '100%' }}>
                            {students.map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Application ID</label>
                          <input type="text" disabled readOnly value={currentStudent?.company_details?.application_id || 'APP-831153'} className="form-input" style={{ width: '100%', opacity: 0.7, background: 'rgba(255,255,255,0.01)' }} />
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Course / Class</label>
                          <input type="text" disabled readOnly value={currentStudent?.company_details?.course_interested || 'N/A'} className="form-input" style={{ width: '100%', opacity: 0.7, background: 'rgba(255,255,255,0.01)' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Academic Year</label>
                          <input type="text" disabled readOnly value={currentStudent?.company_details?.academic_year || '2026–2027'} className="form-input" style={{ width: '100%', opacity: 0.7, background: 'rgba(255,255,255,0.01)' }} />
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Fee Summary */}
                    <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', marginBottom: '4px' }}>Section 2 – Fee Summary</span>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>{isTraining ? 'Training Fee' : 'Admission Fee'}</label>
                          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', padding: '6px 0' }}>
                            ₹{(isTraining ? totalCourseFee : admissionFee).toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Total Course Fee <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>(Ref Only)</span></label>
                          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-muted)', padding: '6px 0' }}>
                            ₹{totalCourseFee.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>{isTraining ? 'Training Fee Status' : 'Admission Fee Status'}</label>
                          <div style={{ padding: '4px 0' }}>
                            <span className={`badge ${currentFeeStatus === 'Paid' ? 'badge-won' : currentFeeStatus === 'Partially Paid' ? 'badge-contacted' : 'badge-lost'}`}>
                              {currentFeeStatus}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Payment Details */}
                    <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', marginBottom: '4px' }}>Section 3 – Payment Details</span>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Amount Collected (₹) *</label>
                          <input
                            type="number"
                            required
                            value={paymentAmount}
                            onChange={(e) => setPaymentAmount(e.target.value)}
                            className="form-input"
                            style={{ width: '100%' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Scholarship / Discount (₹)</label>
                          <input
                            type="number"
                            value={discountAmount}
                            onChange={(e) => setDiscountAmount(e.target.value)}
                            className="form-input"
                            style={{ width: '100%' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Final Amount Received (₹)</label>
                          <input
                            type="text"
                            disabled
                            readOnly
                            value={`₹${finalAmt.toLocaleString('en-IN')}`}
                            className="form-input"
                            style={{ width: '100%', opacity: 0.8, fontWeight: 700, color: 'var(--accent-success)', background: 'rgba(255,255,255,0.01)' }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Payment Date *</label>
                          <input
                            type="date"
                            required
                            value={paymentDate}
                            onChange={(e) => setPaymentDate(e.target.value)}
                            className="form-input"
                            style={{ width: '100%' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Payment Method *</label>
                          <select required value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="form-input" style={{ width: '100%' }}>
                            <option value="Cash">Cash</option>
                            <option value="UPI">UPI</option>
                            <option value="Credit/Debit Card">Credit/Debit Card</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                            <option value="Cheque">Cheque</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Transaction Reference</label>
                          <input
                            type="text"
                            value={transactionReference}
                            onChange={(e) => setTransactionReference(e.target.value)}
                            className="form-input"
                            placeholder="e.g. UPI ID / Cheque No"
                            style={{ width: '100%' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Receipt Number</label>
                          <input
                            type="text"
                            disabled
                            readOnly
                            value={previewReceiptNo}
                            className="form-input"
                            style={{ width: '100%', opacity: 0.7, background: 'rgba(255,255,255,0.01)' }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Remarks</label>
                        <textarea
                          value={remarks}
                          onChange={(e) => setRemarks(e.target.value)}
                          className="form-input"
                          rows={2}
                          placeholder="e.g. Admission fee received successfully through UPI."
                          style={{ width: '100%' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                      <button type="button" onClick={() => setShowPayModal(false)} className="btn-secondary">Cancel</button>
                      <button type="submit" className="btn-primary">Record Payment & Generate Receipt</button>
                    </div>
                  </form>
                );
              })()}
            </div>
          </div>,
          document.body
        )}
        {/* School Admission Receipt Print Modal */}
        {showReceiptModal && lastRecordedReceipt && createPortal(
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '600px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
              
              {/* Receipt Area (Print Target) */}
              <div id="payment-receipt-print" style={{ background: '#fff', color: '#0f172a', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '18px', fontFamily: '"Outfit", sans-serif' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #10b981', paddingBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#065f46', margin: 0 }}>OFFICIAL ADMISSION RECEIPT</h3>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Institutional Admissions Ledger Card</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Receipt No:</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>{lastRecordedReceipt.receiptNo}</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', fontSize: '0.8rem', padding: '6px 0' }}>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Student Name:</span>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{lastRecordedReceipt.studentName}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Application ID:</span>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{lastRecordedReceipt.applicationId}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Course / Program:</span>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{lastRecordedReceipt.courseName}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Academic Year:</span>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{lastRecordedReceipt.academicYear}</span>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.82rem' }}>
                    <span style={{ color: '#64748b' }}>{isTraining ? 'Training Fee Scheduled:' : 'Admission Fee Scheduled:'}</span>
                    <span style={{ fontWeight: 700 }}>₹{(isTraining ? lastRecordedReceipt.totalCourseFee : lastRecordedReceipt.admissionFee).toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.82rem' }}>
                    <span style={{ color: '#64748b' }}>Amount Collected:</span>
                    <span style={{ fontWeight: 700 }}>₹{lastRecordedReceipt.amountPaid.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.82rem' }}>
                    <span style={{ color: '#64748b' }}>Scholarship / Waiver:</span>
                    <span style={{ fontWeight: 700, color: '#059669' }}>- ₹{lastRecordedReceipt.scholarship.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #cbd5e1', paddingTop: '8px', fontSize: '0.95rem', fontWeight: 800, color: '#065f46' }}>
                    <span>Final Amount Received:</span>
                    <span>₹{lastRecordedReceipt.finalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.78rem', borderTop: '1px solid #e2e8f0', paddingTop: '12px', color: '#64748b' }}>
                  <div>
                    <span>Payment Mode & Ref:</span>
                    <span style={{ display: 'block', fontWeight: 700, color: '#0f172a' }}>{lastRecordedReceipt.mode} {lastRecordedReceipt.reference ? `(${lastRecordedReceipt.reference})` : ''}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span>{isTraining ? 'Training Fee Status:' : 'Admission Fee Status:'}</span>
                    <span style={{ display: 'block', fontWeight: 700, color: '#059669' }}>
                      {lastRecordedReceipt.amountPaid >= (isTraining ? lastRecordedReceipt.totalCourseFee : lastRecordedReceipt.admissionFee) ? 'PAID' : 'PARTIALLY PAID'}
                    </span>
                  </div>
                </div>

                {lastRecordedReceipt.remarks && (
                  <div style={{ fontSize: '0.75rem', fontStyle: 'italic', borderTop: '1px dashed #cbd5e1', paddingTop: '8px', color: '#64748b' }}>
                    <strong>Remarks:</strong> {lastRecordedReceipt.remarks}
                  </div>
                )}

                <div style={{ textAlign: 'center', fontSize: '0.7rem', color: '#94a3b8', marginTop: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                  This is a system generated institutional e-receipt. No physical signature required.
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowReceiptModal(false)} className="btn-secondary">Close</button>
                <button 
                  type="button" 
                  onClick={() => {
                    const printContents = document.getElementById('payment-receipt-print').innerHTML;
                    const originalContents = document.body.innerHTML;
                    document.body.innerHTML = printContents;
                    window.print();
                    document.body.innerHTML = originalContents;
                    window.location.reload();
                  }} 
                  className="btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <FileText size={16} />
                  <span>Print Receipt</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
      </div>
    );
  }

  const isTravel = company?.industry === 'Travel Agencies' || company?.industry === 'Travel Agency' || industryProfile === 'travel';

  if (isTravel) {
    const isBookingSupport = activeRole === 'SUPPORT_EXECUTIVE';
    const isCompanyAdmin = activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

    // Filter confirmed bookings
    const confirmedBookings = students.filter(s => s.company_details?.booking_id);

    const filteredBookings = confirmedBookings.filter(b => {
      const q = searchQuery.toLowerCase();
      const bookingId = b.company_details?.booking_id || '';
      const dest = b.company_details?.destination || '';
      const pkg = b.company_details?.package_name || b.company_details?.project_name || '';
      return (
        bookingId.toLowerCase().includes(q) ||
        b.name.toLowerCase().includes(q) ||
        dest.toLowerCase().includes(q) ||
        pkg.toLowerCase().includes(q)
      );
    });

    // Metrics
    const totalConfirmed = confirmedBookings.length;
    const pendingPayments = confirmedBookings.filter(b => {
      const propPrice = Number(b.company_details?.property_price || 0);
      const paid = Number(b.company_details?.total_paid || 0);
      return propPrice - paid > 0;
    }).length;
    const completedTrips = confirmedBookings.filter(b => b.handover_status === 'COMPLETED' || b.company_details?.trip_status === 'Completed').length;
    const totalOutstanding = confirmedBookings.reduce((sum, b) => {
      const propPrice = Number(b.company_details?.property_price || 0);
      const paid = Number(b.company_details?.total_paid || 0);
      return sum + (propPrice - paid);
    }, 0);

    const handleRecordPaymentSubmit = async (e) => {
      e.preventDefault();
      if (!customerId && !selectedStudentId) {
        addNotification("Please select a valid booking.", "warning");
        return;
      }
      const targetId = selectedStudentId || customerId;
      if (!paymentAmount || Number(paymentAmount) <= 0) {
        addNotification("Please enter a valid positive payment amount.", "warning");
        return;
      }

      const client = students.find(s => s.id === targetId);
      if (!client) return;

      const propPrice = Number(client.company_details?.property_price || 0);
      const currentPaid = Number(client.company_details?.total_paid || 0);
      const nextPaid = currentPaid + Number(paymentAmount);
      const outstanding = propPrice - nextPaid;

      const updatedHistory = [
        ...(client.company_details?.payment_history || []),
        {
          date: paymentDate,
          mode: paymentMethod,
          stage: installmentType,
          amount: Number(paymentAmount),
          remarks: remarks,
          reference: transactionReference
        }
      ];

      const updatedDetails = {
        ...client.company_details,
        total_paid: nextPaid,
        outstanding_balance: outstanding,
        payment_history: updatedHistory
      };

      try {
        await apiService.updateCustomer(client.id, {
          ...client,
          company_details: updatedDetails
        });
        addNotification(`Recorded payment of ₹${Number(paymentAmount).toLocaleString('en-IN')} for ${client.name}`, 'success');
        
        await apiService.createInvoice({
          invoice_number: `REC-${Math.floor(100000 + Math.random() * 900000)}`,
          customer: client.id,
          subtotal: Number(paymentAmount),
          tax: 0,
          total: Number(paymentAmount),
          status: 'PAID',
          due_date: paymentDate,
          items: [{ name: installmentType, qty: 1, price: Number(paymentAmount) }]
        });

        fetchData();
        setShowPayModal(false);
        setPaymentAmount('');
        setTransactionReference('');
        setRemarks('');
      } catch (err) {
        console.error(err);
        addNotification("Failed to record payment.", "danger");
      }
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Page Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Booking Management</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Track confirmed customer trips, process invoice payments, and audit receipts.</p>
          </div>
          {isBookingSupport && (
            <button 
              onClick={() => {
                if (confirmedBookings.length === 0) {
                  addNotification("No confirmed customer bookings available.", "warning");
                  return;
                }
                setSelectedStudentId(confirmedBookings[0].id);
                setInstallmentType('1st Installment');
                setShowPayModal(true);
              }} 
              className="btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <CreditCard size={16} />
              <span>Record Payment</span>
            </button>
          )}
        </div>

        {/* Dashboard Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Confirmed Bookings</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{totalConfirmed}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245,158,11,0.1)', color: 'var(--accent-warning)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Pending Payments</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{pendingPayments}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Check size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Completed Trips</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{completedTrips}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 'bold' }}>
              ₹
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Outstanding Balance</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>₹{totalOutstanding.toLocaleString('en-IN')}</h3>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', maxWidth: '380px' }}>
          <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }}>🔍</span>
          <input
            type="text"
            placeholder="Search by Booking ID, Customer, Destination..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '34px', width: '100%', height: '36px', fontSize: '0.85rem' }}
          />
        </div>

        {/* Bookings Directory Table */}
        <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '16px 20px' }}>Booking ID</th>
                <th style={{ padding: '16px 20px' }}>Customer</th>
                <th style={{ padding: '16px 20px' }}>Package</th>
                <th style={{ padding: '16px 20px' }}>Departure Date</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Total Cost</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Amount Paid</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Balance Due</th>
                <th style={{ padding: '16px 20px' }}>Booking Status</th>
                <th style={{ padding: '16px 20px' }}>Payment Status</th>
                <th style={{ padding: '16px 20px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No bookings found matching query.</td>
                </tr>
              ) : filteredBookings.map((b) => {
                const totalCost = Number(b.company_details?.property_price || 0);
                const paid = Number(b.company_details?.total_paid || 0);
                const balance = totalCost - paid;
                const payStatus = balance <= 0 ? 'PAID' : (paid > 0 ? 'PARTIALLY PAID' : 'UNPAID');

                return (
                  <tr key={b.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '16px 20px', fontWeight: 600 }}>{b.company_details?.booking_id || 'N/A'}</td>
                    <td style={{ padding: '16px 20px' }}>{b.name}</td>
                    <td style={{ padding: '16px 20px' }}>{b.company_details?.package_name || b.company_details?.project_name || 'Custom Package'}</td>
                    <td style={{ padding: '16px 20px' }}>{b.company_details?.possession_date || 'N/A'}</td>
                    <td style={{ padding: '16px 20px', textAlign: 'right', fontWeight: 600 }}>₹{totalCost.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '16px 20px', textAlign: 'right', color: 'var(--accent-success)' }}>₹{paid.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '16px 20px', textAlign: 'right', color: 'var(--accent-danger)' }}>₹{balance.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className="badge badge-won">{b.handover_status || 'CONFIRMED'}</span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className={`badge badge-${payStatus === 'PAID' ? 'won' : 'lost'}`}>{payStatus}</span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          onClick={() => {
                            alert(
                              `Booking ID: ${b.company_details?.booking_id}\n` +
                              `Client: ${b.name} (${b.email})\n` +
                              `Total Package Cost: ₹${totalCost.toLocaleString('en-IN')}\n` +
                              `Amount Paid: ₹${paid.toLocaleString('en-IN')}\n` +
                              `Balance Due: ₹${balance.toLocaleString('en-IN')}\n\n` +
                              `Payment History:\n` +
                              (b.company_details?.payment_history || []).map((h, i) => 
                                `${i+1}. ${h.date} - ${h.stage} via ${h.mode}: ₹${(h.amount || 0).toLocaleString('en-IN')} (${h.reference || 'No Ref'})`
                              ).join('\n')
                            );
                          }}
                          className="btn-secondary" 
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                        >
                          View Booking
                        </button>
                        {isBookingSupport && balance > 0 && (
                          <button 
                            onClick={() => {
                              setSelectedStudentId(b.id);
                              setPaymentAmount(String(balance));
                              setShowPayModal(true);
                            }}
                            className="btn-primary" 
                            style={{ padding: '4px 8px', fontSize: '0.75rem', background: 'var(--accent-success)', boxShadow: 'none' }}
                          >
                            Record Payment
                          </button>
                        )}
                        <button 
                          onClick={() => {
                            alert(`Invoice PDF successfully generated for Booking ID ${b.company_details?.booking_id}!`);
                          }}
                          className="btn-secondary" 
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                        >
                          Invoice
                        </button>
                        <button 
                          onClick={() => {
                            alert(`Receipt PDF successfully generated for client ${b.name}!`);
                          }}
                          className="btn-secondary" 
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                        >
                          Receipt
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Record Payment Modal */}
        {showPayModal && createPortal(
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', borderRadius: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Record Booking Payment</h3>
                <button onClick={() => setShowPayModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleRecordPaymentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customer Booking *</label>
                  <select required value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} className="form-input" style={{ width: '100%' }}>
                    {confirmedBookings.map(b => (
                      <option key={b.id} value={b.id}>{b.name} (Booking: {b.company_details?.booking_id})</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Payment Amount (₹) *</label>
                    <input type="number" required value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} className="form-input" style={{ width: '100%' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Payment Date *</label>
                    <input type="date" required value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className="form-input" style={{ width: '100%' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Payment Method *</label>
                    <select required value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="form-input" style={{ width: '100%' }}>
                      <option value="Cash">Cash</option>
                      <option value="UPI">UPI</option>
                      <option value="Card">Card</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Installment / Stage *</label>
                    <select required value={installmentType} onChange={(e) => setInstallmentType(e.target.value)} className="form-input" style={{ width: '100%' }}>
                      <option value="Booking Amount">Booking Amount</option>
                      <option value="1st Installment">1st Installment</option>
                      <option value="2nd Installment">2nd Installment</option>
                      <option value="Final Payment">Final Payment</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Transaction Reference ID</label>
                  <input type="text" value={transactionReference} onChange={(e) => setTransactionReference(e.target.value)} className="form-input" placeholder="e.g. UPI Ref / Txn ID" style={{ width: '100%' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Additional Remarks</label>
                  <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} className="form-input" rows={2} style={{ width: '100%' }} />
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setShowPayModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Record Payment</button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
      </div>
    );
  }

  // Fallback / Standard SaaS view
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 'bold' }}>
            ₹
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Outstanding Balance</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>₹{calculateOutstanding().toLocaleString('en-IN')}</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Check size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Paid Receivables</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>
              ₹{invoices.filter(i => i.status === 'PAID').reduce((sum, i) => sum + Number(i.total), 0).toLocaleString('en-IN')}
            </h3>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ overflowX: 'auto' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.05rem' }}>Billing Invoices</h3>
          <button className="btn-secondary" onClick={fetchData} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <RefreshCw size={14} />
            <span>Sync Records</span>
          </button>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px 20px' }}>Invoice Code</th>
              <th style={{ padding: '16px 20px' }}>Customer</th>
              <th style={{ padding: '16px 20px' }}>Due Date</th>
              <th style={{ padding: '16px 20px', textAlign: 'right' }}>Total</th>
              <th style={{ padding: '16px 20px' }}>Status</th>
              <th style={{ padding: '16px 20px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>Loading billing statements...</td>
              </tr>
            ) : invoices.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No invoices found.</td>
              </tr>
            ) : invoices.map((inv) => (
              <tr key={inv.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 20px', fontWeight: 600 }}>{inv.invoice_number}</td>
                <td style={{ padding: '16px 20px' }}>{inv.customer_name || 'Commercial Client'}</td>
                <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>
                  {new Date(inv.due_date).toLocaleDateString()}
                </td>
                <td style={{ padding: '16px 20px', textAlign: 'right', fontWeight: 700 }}>
                  ₹{inv.total.toLocaleString('en-IN')}
                </td>
                <td style={{ padding: '16px 20px' }}>
                  <span className={`badge ${getStatusColorClass(inv.status)}`}>
                    {inv.status}
                  </span>
                </td>
                <td style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={() => setViewingInvoice(inv)}
                      className="btn-secondary" 
                      style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                    >
                      Open & View
                    </button>
                    {inv.status !== 'PAID' && !isReadOnly && (
                      <button 
                        onClick={() => handleRecordPayment(inv.id, inv.invoice_number, inv.total)}
                        className="btn-primary" 
                        style={{ padding: '4px 10px', fontSize: '0.75rem', background: 'var(--accent-success)', boxShadow: 'none' }}
                      >
                        Record Payment
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* View Invoice Modal */}
      {viewingInvoice && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '600px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
            
            {/* Invoice Area (Print Target) */}
            <div id="invoice-details-print" style={{ background: '#fff', color: '#0f172a', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '18px', fontFamily: '"Outfit", sans-serif' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #3b82f6', paddingBottom: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1e3a8a', margin: 0 }}>
                    {isRealEstate ? 'BOOKING RECEIPT & ALLOTMENT INVOICE' : 'TAX INVOICE'}
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {isRealEstate ? 'Zenelait CRM - Property Developer Module' : 'Zenelait CRM - Software Solutions'}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Invoice No:</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>{viewingInvoice.invoice_number}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', fontSize: '0.8rem', padding: '6px 0' }}>
                <div>
                  <span style={{ color: '#64748b', display: 'block' }}>Billed To (Customer):</span>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{viewingInvoice.customer_name || 'Virat'}</span>
                </div>
                <div>
                  <span style={{ color: '#64748b', display: 'block' }}>Due Date:</span>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{new Date(viewingInvoice.due_date).toLocaleDateString()}</span>
                </div>
                {isRealEstate ? (
                  <>
                    {(() => {
                      const matchedCustomer = students.find(s => s.id === viewingInvoice.customer || s.name === viewingInvoice.customer_name);
                      return (
                        <>
                          <div>
                            <span style={{ color: '#64748b', display: 'block' }}>Project:</span>
                            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{viewingInvoice.project_name || matchedCustomer?.company_details?.project_name || 'Oakridge Villas'}</span>
                          </div>
                          <div>
                            <span style={{ color: '#64748b', display: 'block' }}>Unit Number:</span>
                            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{matchedCustomer?.company_details?.unit_number || 'N/A'}</span>
                          </div>
                          <div>
                            <span style={{ color: '#64748b', display: 'block' }}>Booking ID:</span>
                            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{matchedCustomer?.company_details?.booking_id || 'N/A'}</span>
                          </div>
                          <div>
                            <span style={{ color: '#64748b', display: 'block' }}>Outstanding Balance:</span>
                            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#ef4444' }}>
                              ₹{Number(matchedCustomer?.company_details?.outstanding_balance || 0).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </>
                      );
                    })()}
                  </>
                ) : (
                  <>
                    {viewingInvoice.project_name && (
                      <div>
                        <span style={{ color: '#64748b', display: 'block' }}>Project:</span>
                        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{viewingInvoice.project_name}</span>
                      </div>
                    )}
                  </>
                )}
                <div>
                  <span style={{ color: '#64748b', display: 'block' }}>Invoice Status:</span>
                  <span style={{ 
                    fontWeight: 700, 
                    fontSize: '0.9rem',
                    color: viewingInvoice.status === 'PAID' ? '#10b981' : '#f59e0b'
                  }}>
                    {viewingInvoice.status}
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '12px' }}>
                <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #cbd5e1', color: '#64748b', textAlign: 'left' }}>
                      <th style={{ padding: '6px 0' }}>Item Description</th>
                      <th style={{ padding: '6px 0', textAlign: 'center' }}>Qty</th>
                      <th style={{ padding: '6px 0', textAlign: 'right' }}>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(viewingInvoice.items && viewingInvoice.items.length > 0 ? viewingInvoice.items : [{ name: isRealEstate ? 'Property Unit Allotment deposit' : 'SaaS Software License & Core Integration', qty: 1, price: viewingInvoice.total }]).map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px 0' }}>{item.name}</td>
                        <td style={{ padding: '8px 0', textAlign: 'center' }}>{item.qty || 1}</td>
                        <td style={{ padding: '8px 0', textAlign: 'right' }}>₹{(item.price || viewingInvoice.total).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.82rem' }}>
                  <span style={{ color: '#64748b' }}>Subtotal:</span>
                  <span style={{ fontWeight: 700 }}>₹{(viewingInvoice.subtotal || (viewingInvoice.total / 1.1)).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.82rem' }}>
                  <span style={{ color: '#64748b' }}>GST / Tax (10%):</span>
                  <span style={{ fontWeight: 700 }}>₹{(viewingInvoice.tax || (viewingInvoice.total - (viewingInvoice.total / 1.1))).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #cbd5e1', paddingTop: '8px', fontSize: '0.95rem', fontWeight: 800, color: '#1e40af' }}>
                  <span>Total Amount Due:</span>
                  <span>₹{viewingInvoice.total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div style={{ textAlign: 'center', fontSize: '0.7rem', color: '#94a3b8', marginTop: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                This is a system generated tax invoice. No physical signature required.
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setViewingInvoice(null)} className="btn-secondary">Close</button>
              <button 
                type="button" 
                onClick={() => {
                  const printContents = document.getElementById('invoice-details-print').innerHTML;
                  const originalContents = document.body.innerHTML;
                  document.body.innerHTML = printContents;
                  window.print();
                  document.body.innerHTML = originalContents;
                  window.location.reload();
                }} 
                className="btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <FileText size={16} />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Invoices;
