import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import { Calendar, Users, CheckCircle, XCircle, Clock, AlertCircle, Save, Award, RefreshCw } from 'lucide-react';

const Attendance = () => {
  const { addNotification, company, industryProfile, activeRole } = useApp();
  const isSchools = industryProfile === 'schools' || company?.industry === 'Schools & Colleges' || company?.industry === 'Training Institutes';
  const isReadOnly = isSchools && (activeRole === 'SUPER_ADMIN' || activeRole === 'COMPANY_ADMIN' || activeRole === 'MANAGER');

  const normalize = (str) => {
    if (!str) return '';
    return str
      .toString()
      .toLowerCase()
      .replace(/[\s–—_-]/g, '')
      .trim();
  };

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedAcadYear, setSelectedAcadYear] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState({}); // studentId -> status ('PRESENT', 'ABSENT', 'LATE', 'LEAVE')
  const [existingLogId, setExistingLogId] = useState(null);
  const [courses, setCourses] = useState([]);
  
  const isTraining = company?.industry === 'Training Institutes';

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await apiService.getCourses();
        setCourses(res || []);
        if (res && res.length > 0) {
          setSelectedCourse(res[0].name);
          setSelectedDept(res[0].department || 'General');
          setSelectedAcadYear(res[0].academicYear || '2026–2027');
        }
      } catch (err) {
        console.error("Error loading courses for attendance:", err);
      }
    };
    fetchCourses();
  }, []);

  const uniqueCourses = Array.from(new Set(courses.map(c => c.name)));
  const uniqueDepts = Array.from(new Set(courses.map(c => c.department || 'General')));
  const uniqueYears = Array.from(new Set(courses.map(c => c.academicYear || '2026–2027')));

  // Fetch students
  useEffect(() => {
    const loadStudents = async () => {
      setLoading(true);
      try {
        const data = await apiService.getCustomers();
        const filtered = data.filter(s => {
          const sDetails = s.company_details || {};
          
          if (isTraining) {
            const batchVal = (sDetails.batch || '').toLowerCase();
            const courseIntVal = (sDetails.course_interested || '').toLowerCase();
            const courseVal = (sDetails.course || '').toLowerCase();
            const selCourse = selectedCourse.toLowerCase();
            
            return (
              batchVal === selCourse ||
              batchVal.includes(selCourse) ||
              courseIntVal === selCourse ||
              courseIntVal.includes(selCourse) ||
              courseVal === selCourse ||
              courseVal.includes(selCourse)
            );
          }
          
          const studentCourse = sDetails.course_interested || sDetails.course || '';
          const matchedCourse = courses.find(c => normalize(c.name) === normalize(studentCourse));
          const studentDept = sDetails.department || (matchedCourse ? matchedCourse.department : '') || 'General';
          const studentAcadYear = sDetails.academic_year || sDetails.academicYear || (matchedCourse ? matchedCourse.academicYear : '') || '2026–2027';
          
          return (
            normalize(studentCourse) === normalize(selectedCourse) &&
            normalize(studentDept) === normalize(selectedDept) &&
            normalize(studentAcadYear) === normalize(selectedAcadYear)
          );
        });
        setStudents(filtered);
        
        // Match attendance log by a unique batch key
        const logBatchKey = isTraining 
          ? selectedCourse 
          : `${selectedCourse}_${selectedDept}_${selectedAcadYear}`;
          
        const logs = await apiService.getAttendanceLogs();
        const matchingLog = logs.find(log => log.batch === logBatchKey && log.date === selectedDate);
        
        if (matchingLog) {
          setAttendanceRecords(matchingLog.records);
          setExistingLogId(matchingLog.id);
        } else {
          // Default all to Present
          const initial = {};
          filtered.forEach(s => {
            initial[s.id] = 'PRESENT';
          });
          setAttendanceRecords(initial);
          setExistingLogId(null);
        }
      } catch (err) {
        console.error("Error loading students:", err);
      } finally {
        setLoading(false);
      }
    };

    if (selectedCourse) {
      loadStudents();
    }
  }, [selectedCourse, selectedDept, selectedAcadYear, selectedDate]);

  const handleStatusChange = (studentId, status) => {
    if (isReadOnly) return;
    setAttendanceRecords(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const logBatchKey = isTraining 
      ? selectedCourse 
      : `${selectedCourse}_${selectedDept}_${selectedAcadYear}`;
    const displayName = isTraining 
      ? selectedCourse 
      : `${selectedCourse} (${selectedDept} - ${selectedAcadYear})`;
      
    try {
      if (existingLogId) {
        await apiService.updateAttendanceLog(existingLogId, {
          batch: logBatchKey,
          date: selectedDate,
          records: attendanceRecords
        });
      } else {
        const newLog = await apiService.createAttendanceLog({
          batch: logBatchKey,
          date: selectedDate,
          records: attendanceRecords
        });
        if (newLog && newLog.id) {
          setExistingLogId(newLog.id);
        }
      }
      
      // Save audit log to backend
      await apiService.createAuditLog({
        action: 'Attendance Logging',
        details: `Saved attendance for batch ${displayName} on date ${selectedDate}`
      });

      // Update local storage fallback as well for compatibility
      const db = JSON.parse(localStorage.getItem('crm_mock_db')) || {};
      if (!db.attendance_logs) db.attendance_logs = {};
      const logKey = `${logBatchKey}_${selectedDate}`;
      db.attendance_logs[logKey] = attendanceRecords;
      if (!db.audit_logs) db.audit_logs = [];
      db.audit_logs.unshift({
        id: 'audit_' + Date.now(),
        action: 'Attendance Logging',
        user_email: localStorage.getItem('crm_logged_in_email') || 'admin@acme.com',
        details: `Saved attendance for batch ${displayName} on date ${selectedDate}`,
        created_at: new Date().toISOString()
      });
      localStorage.setItem('crm_mock_db', JSON.stringify(db));

      addNotification(`Attendance successfully saved for Batch ${displayName} on ${selectedDate}`, 'success');
    } catch (e) {
      console.error(e);
      addNotification(`Failed to save attendance`, 'danger');
    } finally {
      setSaving(false);
    }
  };

  // Stats calculation
  const totalStudents = students.length;
  const statusCounts = Object.values(attendanceRecords).reduce(
    (acc, status) => {
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    },
    { PRESENT: 0, ABSENT: 0, LATE: 0, LEAVE: 0 }
  );

  const presentPercentage = totalStudents > 0 
    ? Math.round(((statusCounts.PRESENT + statusCounts.LATE) / totalStudents) * 100) 
    : 0;

  if (!isSchools) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <AlertCircle size={48} style={{ color: 'var(--accent-warning)', marginBottom: '16px' }} />
        <h2>Redirection Required</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
          The Attendance Register is configured specifically for educational profiles. Please switch your industry settings to Schools & Colleges.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Attendance Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Award size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Present Rate</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{presentPercentage}%</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Present / Late</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>
              {statusCounts.PRESENT} / {statusCounts.LATE}
            </h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <XCircle size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Absent / Leave</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>
              {statusCounts.ABSENT} / {statusCounts.LEAVE}
            </h3>
          </div>
        </div>
      </div>

      {/* Filter and Action Header */}
      <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Course / Program Name *</label>
            <select 
              value={selectedCourse} 
              onChange={(e) => setSelectedCourse(e.target.value)} 
              className="form-input"
              style={{ minWidth: '180px' }}
            >
              {uniqueCourses.map(cName => (
                <option key={cName} value={cName}>{cName}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Department / Stream *</label>
            <select 
              value={selectedDept} 
              onChange={(e) => setSelectedDept(e.target.value)} 
              className="form-input"
              style={{ minWidth: '150px' }}
            >
              {uniqueDepts.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Academic Year *</label>
            <select 
              value={selectedAcadYear} 
              onChange={(e) => setSelectedAcadYear(e.target.value)} 
              className="form-input"
              style={{ minWidth: '130px' }}
            >
              {uniqueYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Attendance Date</label>
            <input 
              type="date" 
              value={selectedDate} 
              onChange={(e) => setSelectedDate(e.target.value)} 
              className="form-input" 
            />
          </div>
        </div>

        {!isReadOnly && (
          <div>
            <button 
              onClick={handleSave}
              disabled={saving}
              className="btn-primary" 
              style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: saving ? 0.75 : 1, cursor: saving ? 'not-allowed' : 'pointer' }}
            >
              {saving ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              <span>{saving ? 'Saving Register...' : 'Save Attendance Register'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Student List Table */}
      <div className="glass-panel" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px 20px' }}>Student Name</th>
              <th style={{ padding: '16px 20px' }}>Email</th>
              <th style={{ padding: '16px 20px' }}>Academic Year</th>
              <th style={{ padding: '16px 20px' }}>Enrollment Course</th>
              <th style={{ padding: '16px 20px', textAlign: 'center' }}>Attendance Status Toggle</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>Loading batch list...</td>
              </tr>
            ) : students.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No registered students found in this course.</td>
              </tr>
            ) : students.map((s) => {
              const currentStatus = attendanceRecords[s.id] || 'PRESENT';
              return (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '16px 20px', fontWeight: 600 }}>{s.name}</td>
                  <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>{s.email}</td>
                  <td style={{ padding: '16px 20px' }}>{s.company_details?.academic_year || '2026-2027'}</td>
                  <td style={{ padding: '16px 20px' }}>{s.company_details?.course_interested || s.company_details?.course || 'General'}</td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button 
                        type="button"
                        onClick={() => handleStatusChange(s.id, 'PRESENT')}
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.75rem',
                          borderRadius: '8px',
                          cursor: isReadOnly ? 'default' : 'pointer',
                          fontWeight: 'bold',
                          transition: 'var(--transition-smooth)',
                          background: currentStatus === 'PRESENT' ? 'var(--accent-success)' : 'rgba(255,255,255,0.05)',
                          color: currentStatus === 'PRESENT' ? '#fff' : 'var(--text-secondary)',
                          border: '1px solid transparent'
                        }}
                      >
                        Present
                      </button>
                      <button 
                        type="button"
                        onClick={() => handleStatusChange(s.id, 'LATE')}
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.75rem',
                          borderRadius: '8px',
                          cursor: isReadOnly ? 'default' : 'pointer',
                          fontWeight: 'bold',
                          transition: 'var(--transition-smooth)',
                          background: currentStatus === 'LATE' ? 'var(--accent-warning)' : 'rgba(255,255,255,0.05)',
                          color: currentStatus === 'LATE' ? '#fff' : 'var(--text-secondary)',
                          border: '1px solid transparent'
                        }}
                      >
                        Late
                      </button>
                      <button 
                        type="button"
                        onClick={() => handleStatusChange(s.id, 'LEAVE')}
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.75rem',
                          borderRadius: '8px',
                          cursor: isReadOnly ? 'default' : 'pointer',
                          fontWeight: 'bold',
                          transition: 'var(--transition-smooth)',
                          background: currentStatus === 'LEAVE' ? '#3b82f6' : 'rgba(255,255,255,0.05)',
                          color: currentStatus === 'LEAVE' ? '#fff' : 'var(--text-secondary)',
                          border: '1px solid transparent'
                        }}
                      >
                        Leave
                      </button>
                      <button 
                        type="button"
                        onClick={() => handleStatusChange(s.id, 'ABSENT')}
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.75rem',
                          borderRadius: '8px',
                          cursor: isReadOnly ? 'default' : 'pointer',
                          fontWeight: 'bold',
                          transition: 'var(--transition-smooth)',
                          background: currentStatus === 'ABSENT' ? 'var(--accent-danger)' : 'rgba(255,255,255,0.05)',
                          color: currentStatus === 'ABSENT' ? '#fff' : 'var(--text-secondary)',
                          border: '1px solid transparent'
                        }}
                      >
                        Absent
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default Attendance;
