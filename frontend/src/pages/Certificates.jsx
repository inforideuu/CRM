import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import { FileText, Printer, ShieldCheck, Download, Award, UserCheck } from 'lucide-react';

const Certificates = () => {
  const { addNotification, company, industryProfile, activeRole } = useApp();
  const isSchools = industryProfile === 'schools' || company?.industry === 'Schools & Colleges' || company?.industry === 'Training Institutes';
  const isReadOnly = isSchools && (activeRole === 'SUPER_ADMIN' || activeRole === 'COMPANY_ADMIN' || activeRole === 'MANAGER');

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Selection States
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedType, setSelectedType] = useState('BONAFIDE');
  const [academicYear, setAcademicYear] = useState('2026-2027');
  const [rollNumber, setRollNumber] = useState('REG-2026-0941');
  const [customText, setCustomText] = useState('He/She has conducted themselves with good moral character throughout the term.');

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      try {
        const data = await apiService.getCustomers();
        setStudents(data);
        if (data.length > 0) {
          setSelectedStudentId(data[0].id);
        }
      } catch (err) {
        console.error("Failed to load students", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  const handlePrint = async () => {
    if (!selectedStudent) {
      addNotification("Please select a student first", "warning");
      return;
    }
    
    // Add audit log
    try {
      await apiService.createAuditLog({
        action: 'Certificate Generation',
        details: `Generated ${selectedType} Certificate for student: ${selectedStudent.name}`
      });

      const db = JSON.parse(localStorage.getItem('crm_mock_db')) || {};
      if (!db.audit_logs) db.audit_logs = [];
      db.audit_logs.unshift({
        id: 'audit_' + Date.now(),
        action: 'Certificate Generation',
        user_email: localStorage.getItem('crm_logged_in_email') || 'admin@acme.com',
        details: `Generated ${selectedType} Certificate for student: ${selectedStudent.name}`,
        created_at: new Date().toISOString()
      });
      localStorage.setItem('crm_mock_db', JSON.stringify(db));
      addNotification(`${selectedType} Certificate generated successfully!`, 'success');
      
      // Trigger print window
      window.print();
    } catch (e) {
      console.error(e);
    }
  };

  if (!isSchools) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Redirection Required</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
          The Certificate Manager is configured specifically for educational profiles. Please switch your industry settings to Schools & Colleges.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '24px', alignItems: 'start' }}>
      
      {/* Certificate Configuration Form */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileText size={18} style={{ color: 'var(--accent-primary)' }} />
          <span>Certificate Settings</span>
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Select Student</label>
            <select 
              value={selectedStudentId} 
              onChange={(e) => setSelectedStudentId(e.target.value)} 
              className="form-input"
            >
              {loading ? (
                <option>Loading student list...</option>
              ) : students.length === 0 ? (
                <option>No registered students</option>
              ) : students.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Certificate Template Type</label>
            <select 
              value={selectedType} 
              disabled={isReadOnly}
              onChange={(e) => setSelectedType(e.target.value)} 
              className="form-input"
              style={{ opacity: isReadOnly ? 0.7 : 1 }}
            >
              <option value="BONAFIDE">Bonafide Certificate</option>
              <option value="COMPLETION">Course Completion Certificate</option>
              <option value="TRANSFER">Transfer Certificate</option>
              <option value="CONDUCT">Conduct Certificate</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Academic Year</label>
              <input type="text" value={academicYear} disabled={isReadOnly} onChange={(e) => setAcademicYear(e.target.value)} className="form-input" style={{ opacity: isReadOnly ? 0.7 : 1 }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Registration / Roll No</label>
              <input type="text" value={rollNumber} disabled={isReadOnly} onChange={(e) => setRollNumber(e.target.value)} className="form-input" style={{ opacity: isReadOnly ? 0.7 : 1 }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Additional Remarks / Conduct Text</label>
            <textarea 
              rows={3} 
              value={customText} 
              disabled={isReadOnly}
              onChange={(e) => setCustomText(e.target.value)} 
              className="form-input"
              style={{ opacity: isReadOnly ? 0.7 : 1 }}
            />
          </div>

          {!isReadOnly && (
            <button 
              type="button" 
              onClick={handlePrint}
              className="btn-primary" 
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '10px' }}
            >
              <Printer size={16} />
              <span>Generate & Print Certificate</span>
            </button>
          )}
        </div>
      </div>

      {/* Certificate Live Preview */}
      <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <h4 style={{ alignSelf: 'flex-start', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ShieldCheck size={14} />
          <span>Interactive Preview Document</span>
        </h4>

        {selectedStudent ? (
          <div 
            id="printable-certificate-card"
            style={{
              width: '100%',
              aspectRatio: '1.414', // A4 Landscape ratio
              background: 'linear-gradient(to bottom, #111827, #0f172a)',
              border: '6px double rgba(59,130,246,0.3)',
              borderRadius: '8px',
              padding: '40px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
              color: '#fff',
              fontFamily: '"Georgia", serif'
            }}
          >
            {/* Watermark / Logo background */}
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.05, pointerEvents: 'none' }}>
              <Award size={200} />
            </div>

            {/* Institution Header */}
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ fontSize: '1.6rem', color: '#60a5fa', margin: 0, textTransform: 'uppercase', letterSpacing: '2px' }}>
                {company?.name || 'INSTITUTION OF ACADEMIC EXCELLENCE'}
              </h2>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '4px 0 0 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Accredited & Affiliated Education Board
              </p>
            </div>

            {/* Certificate Title */}
            <div style={{ textAlign: 'center', margin: '15px 0' }}>
              <h1 style={{ fontSize: '1.8rem', color: '#fbbf24', margin: 0, fontWeight: 'normal', fontStyle: 'italic' }}>
                {selectedType === 'BONAFIDE' && 'Bonafide Certificate'}
                {selectedType === 'COMPLETION' && 'Course Completion Certificate'}
                {selectedType === 'TRANSFER' && 'Transfer Certificate'}
                {selectedType === 'CONDUCT' && 'Certificate of Conduct'}
              </h1>
              <div style={{ width: '80px', height: '2px', background: '#fbbf24', margin: '8px auto 0 auto' }} />
            </div>

            {/* Certificate Content Body */}
            <div style={{ textAlign: 'center', fontSize: '0.92rem', lineHeight: '1.8', color: '#e2e8f0', margin: '10px 0' }}>
              {selectedType === 'BONAFIDE' && (
                <p>
                  This is to certify that <strong>{selectedStudent.name}</strong>, registration number <strong>{rollNumber}</strong>, is a bonafide student of this institution pursuing the <strong>{selectedStudent.company_details?.course_interested || 'Selected Program'}</strong> course for the academic year <strong>{academicYear}</strong>.
                </p>
              )}
              {selectedType === 'COMPLETION' && (
                <p>
                  This certificate is proudly presented to <strong>{selectedStudent.name}</strong> in recognition of successfully completing the academic curriculum for the <strong>{selectedStudent.company_details?.course_interested || 'Selected Program'}</strong> program under the register number <strong>{rollNumber}</strong> in the year <strong>{academicYear}</strong>.
                </p>
              )}
              {selectedType === 'TRANSFER' && (
                <p>
                  This is to certify that <strong>{selectedStudent.name}</strong>, student of <strong>{selectedStudent.company_details?.course_interested || 'Selected Program'}</strong>, register number <strong>{rollNumber}</strong>, has successfully transferred out of the rolls of this institution during academic session <strong>{academicYear}</strong>.
                </p>
              )}
              {selectedType === 'CONDUCT' && (
                <p>
                  This is to certify that <strong>{selectedStudent.name}</strong> was enrolled in the <strong>{selectedStudent.company_details?.course_interested || 'Selected Program'}</strong> program. {customText}
                </p>
              )}
            </div>

            {/* Signatures Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '15px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Date of Issue:</span>
                <span style={{ fontSize: '0.85rem' }}>{new Date().toLocaleDateString()}</span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: '"Brush Script MT", cursive', fontSize: '1.2rem', color: '#60a5fa', marginBottom: '2px' }}>Authorized Officer</div>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', borderTop: '1px solid rgba(255,255,255,0.2)', width: '150px', padding: '4px 0 0 0' }}>
                  {company?.industry === 'Training Institutes' ? 'Student Co-ordinator / Institute Director' : 'Registrar / Principal'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px' }}>
            Please select a student from the directory checklist on the left side configuration panel.
          </div>
        )}
      </div>

    </div>
  );
};

export default Certificates;
