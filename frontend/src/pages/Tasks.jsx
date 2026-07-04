import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { Plus, CheckSquare, Square, Calendar as CalendarIcon, Clock, AlertCircle, RefreshCw, Star, PhoneCall, CheckCircle } from 'lucide-react';
import { createPortal } from 'react-dom';

const Tasks = () => {
  const { addNotification, industryProfile, activeRole, company, user } = useApp();
  const isSchools = industryProfile === 'schools' || company?.industry === 'Schools & Colleges' || company?.industry === 'Training Institutes';
  const isTraining = company?.industry === 'Training Institutes';
  const isHospitals = company?.industry === 'Hospitals';
  const isReadOnly = (isSchools && (activeRole === 'SALES_EXECUTIVE' || activeRole === 'SUPPORT_EXECUTIVE')) || (isHospitals && (activeRole === 'SUPER_ADMIN' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SALES_EXECUTIVE' || activeRole === 'MANAGER'));
  const isSoftware = !isSchools && !isHospitals;
  const canCreateTask = isSoftware
    ? ['SALES_EXECUTIVE', 'MANAGER', 'SUPPORT_EXECUTIVE'].includes(activeRole)
    : !isReadOnly;

  const [tasks, setTasks] = useState([]);
  const [students, setStudents] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [studentId, setStudentId] = useState('');
  const [assignedCounselor, setAssignedCounselor] = useState('');
  const [followUpType, setFollowUpType] = useState('Phone Call');
  const [purpose, setPurpose] = useState('Course Information');
  const [dueDate, setDueDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('10:00');
  const [interestLevel, setInterestLevel] = useState(isSchools ? 'New' : 'MEDIUM');
  const [notes, setNotes] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  // Training specific form state
  const [selectedTrainer, setSelectedTrainer] = useState('');
  const [classroomOrLink, setClassroomOrLink] = useState('');

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const trainerRes = await apiService.getDoctors();
      setTrainers(trainerRes || []);
      if (trainerRes && trainerRes.length > 0) {
        setSelectedTrainer(trainerRes[0].name);
      }

      const res = await apiService.getTasks();
      if (isTraining && activeRole === 'DOCTOR') {
        const loggedInEmail = user?.email || '';
        const myTrainerProfile = (trainerRes || []).find(t => t.email && t.email.toLowerCase() === loggedInEmail.toLowerCase());
        const trainerName = myTrainerProfile ? myTrainerProfile.name : (user?.name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim());

        const filteredTasks = res.filter(t => t.trainer_name && (
          t.trainer_name.toLowerCase() === trainerName.toLowerCase() ||
          t.trainer_name.toLowerCase() === (user?.name || '').toLowerCase() ||
          t.trainer_name.toLowerCase() === `${user?.first_name || ''} ${user?.last_name || ''}`.trim().toLowerCase()
        ));
        setTasks(filteredTasks);
      } else {
        setTasks(res);
      }
      const studentRes = await apiService.getLeads();
      setStudents(studentRes);
      if (studentRes.length > 0) {
        setStudentId(studentRes[0].id);
      }
      const empRes = await apiService.getEmployees();
      setEmployees(empRes);
      if (empRes.length > 0) {
        const loggedInEmp = empRes.find(emp => emp.email === user?.email);
        if (activeRole === 'SALES_EXECUTIVE' && loggedInEmp) {
          setAssignedCounselor(loggedInEmp.id);
        } else {
          setAssignedCounselor(empRes[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [company, user, activeRole]);

  const handleToggleComplete = async (taskId, currentStatus, title) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await apiService.updateTask(taskId, { status: nextStatus });
      setTasks(tasks.map(t => t.id === taskId ? { ...t, status: nextStatus } : t));
      addNotification(`Follow-up "${title}" marked as ${nextStatus.toLowerCase()}`, 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isTraining) {
      if (!title || !dueDate) return;

      try {
        const newTask = await apiService.createTask({
          title: title,
          description: notes || '',
          priority: 'MEDIUM',
          due_date: new Date(`${dueDate}T${scheduledTime || '09:00'}`).toISOString(),
          trainer_name: selectedTrainer,
          classroom_or_link: classroomOrLink
        });
        setTasks([newTask, ...tasks]);
        setShowAddModal(false);
        addNotification(`Class scheduled: ${title}`, 'success');

        // Reset form
        setTitle('');
        setNotes('');
        setDueDate('');
        setScheduledTime('10:00');
        setSelectedTrainer(trainers[0]?.name || '');
        setClassroomOrLink('');
      } catch (err) {
        console.error(err);
      }
    } else if (isSchools) {
      if (!studentId || !dueDate) return;

      const selectedStud = students.find(s => s.id === studentId);
      const selectedCounselorObj = employees.find(emp => emp.id === assignedCounselor) || employees[0];
      const followUpTitle = `${followUpType} - ${purpose}`;

      try {
        const newTask = await apiService.createTask({
          title: followUpTitle,
          description: notes || '',
          priority: interestLevel === 'Highly Interested' || interestLevel === 'Interested' ? 'HIGH' : 'MEDIUM',
          due_date: new Date(`${dueDate}T${scheduledTime || '09:00'}`).toISOString(),
          related_lead: studentId,
          related_lead_name: selectedStud ? selectedStud.name : '',
          assigned_to: assignedCounselor,
          counselor_name: selectedCounselorObj ? (selectedCounselorObj.name || `${selectedCounselorObj.first_name || ''} ${selectedCounselorObj.last_name || ''}`.trim()) : '',
          follow_up_type: followUpType,
          purpose: purpose,
          interest_level: interestLevel
        });
        setTasks([newTask, ...tasks]);
        setShowAddModal(false);
        addNotification(`Follow-up scheduled: ${followUpTitle}`, 'success');
        
        // Reset form
        setFollowUpType('Phone Call');
        setPurpose('Course Information');
        setInterestLevel('New');
        setNotes('');
        setDueDate('');
        setScheduledTime('10:00');
      } catch (err) {
        console.error(err);
      }
    } else {
      if (!title || !dueDate) return;

      try {
        const newTask = await apiService.createTask({
          title: title,
          description: desc || '',
          priority: interestLevel || 'MEDIUM',
          due_date: new Date(`${dueDate}T09:00`).toISOString()
        });
        setTasks([newTask, ...tasks]);
        setShowAddModal(false);
        addNotification(`Task scheduled: ${title}`, 'success');

        // Reset form
        setTitle('');
        setDesc('');
        setInterestLevel('MEDIUM');
        setDueDate('');
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Stats calculation for School Follow-ups
  const todayStr = new Date().toISOString().split('T')[0];
  const todayFollowUps = tasks.filter(t => t.due_date && t.due_date.startsWith(todayStr) && t.status !== 'COMPLETED').length;
  const missedFollowUps = tasks.filter(t => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'COMPLETED').length;
  const upcomingFollowUps = tasks.filter(t => t.due_date && new Date(t.due_date) > new Date() && t.status !== 'COMPLETED').length;

  if (isHospitals) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', alignItems: 'start' }}>
        {/* Left Column: Follow-up list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Clinical Follow-Up Directory</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Track scheduled checkups, laboratory reviews, and post-treatment evaluations.</p>
            </div>
            {!isReadOnly && (
              <button 
                onClick={() => setShowAddModal(true)} 
                className="btn-primary" 
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Plus size={16} />
                <span>Schedule Follow-Up</span>
              </button>
            )}
          </div>

          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Follow-Up Checklist</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {loading ? (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>Loading follow-ups...</p>
              ) : tasks.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>No clinical follow-ups scheduled.</p>
              ) : tasks.map((task) => {
                const isCompleted = task.status === 'COMPLETED';
                return (
                  <div 
                    key={task.id} 
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '12px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px',
                      opacity: isCompleted ? 0.6 : 1,
                      transition: 'var(--transition-smooth)'
                    }}
                  >
                    <button 
                      onClick={() => !isReadOnly && handleToggleComplete(task.id, task.status, task.title)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--accent-primary)', cursor: isReadOnly ? 'default' : 'pointer', marginTop: '2px' }}
                    >
                      {isCompleted ? <CheckCircle size={18} style={{ color: 'var(--accent-success)' }} /> : <Square size={18} />}
                    </button>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <p style={{
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          textDecoration: isCompleted ? 'line-through' : 'none'
                        }}>{task.title}</p>
                        {task.related_lead_name && (
                          <span className="badge badge-qualified" style={{ fontSize: '0.65rem', padding: '2px 8px' }}>
                            Patient: {task.related_lead_name}
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{task.description}</p>
                      
                      <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {task.follow_up_type && (
                          <span style={{ fontSize: '0.68rem', background: 'rgba(59,130,246,0.1)', color: '#60a5fa', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(59,130,246,0.2)' }}>
                            {task.follow_up_type}
                          </span>
                        )}
                        {task.purpose && (
                          <span style={{ fontSize: '0.68rem', background: 'rgba(16,185,129,0.1)', color: '#34d399', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(16,185,129,0.2)' }}>
                            {task.purpose}
                          </span>
                        )}
                        {task.counselor_name && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            Doctor: Dr. {task.counselor_name}
                          </span>
                        )}
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: 'auto' }}>
                          <Clock size={12} />
                          Due: {new Date(task.due_date).toLocaleDateString()} {new Date(task.due_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Telemetry */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Star size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Follow-Up Telemetry</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <span>Today's Follow-Ups</span>
                <strong style={{ color: 'var(--accent-primary)' }}>{todayFollowUps}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--accent-danger)' }}>Missed / Overdue</span>
                <strong style={{ color: 'var(--accent-danger)' }}>{missedFollowUps}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span>Upcoming Scheduled</span>
                <strong>{upcomingFollowUps}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Hospital Record Call Modal */}
        {showAddModal && createPortal(
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '20px'
          }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', maxHeight: '85vh', overflowY: 'auto', padding: '24px' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Schedule Clinical Follow-Up</h3>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Patient *</label>
                    <select required value={studentId} onChange={(e) => setStudentId(e.target.value)} className="form-input" style={{ width: '100%' }}>
                      <option value="">-- Choose Patient --</option>
                      {students.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.phone})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Attending Doctor *</label>
                    <select 
                      required 
                      value={assignedCounselor} 
                      onChange={(e) => setAssignedCounselor(e.target.value)} 
                      className="form-input" 
                      style={{ width: '100%' }}
                    >
                      <option value="">-- Choose Doctor --</option>
                      {employees.map(emp => {
                        const empName = emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || emp.email;
                        return <option key={emp.id} value={emp.id}>{empName}</option>;
                      })}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Follow-Up Type *</label>
                    <select required value={followUpType} onChange={(e) => setFollowUpType(e.target.value)} className="form-input" style={{ width: '100%' }}>
                      <option value="Phone Call">Phone Call</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Email">Email</option>
                      <option value="Clinic Visit">Clinic Visit</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Purpose *</label>
                    <select required value={purpose} onChange={(e) => setPurpose(e.target.value)} className="form-input" style={{ width: '100%' }}>
                      <option value="Post-Op Check">Post-Op Check</option>
                      <option value="Lab Results Review">Lab Results Review</option>
                      <option value="Prescription Refill">Prescription Refill</option>
                      <option value="Routine Check">Routine Check</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Scheduled Date *</label>
                    <input type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="form-input" style={{ width: '100%' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Scheduled Time *</label>
                    <input type="time" required value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} className="form-input" style={{ width: '100%' }} />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Instructions / Notes</label>
                  <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="form-input" rows={3} style={{ width: '100%' }} />
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Schedule Follow-Up</button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
      </div>
    );
  }

  if (isSchools) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', alignItems: 'start' }}>
        {/* Left Column: Follow-up list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{isTraining ? 'Class Schedule Directory' : 'Counselor Callback Directory'}</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{isTraining ? 'Track active classes, assigned trainers, and timings.' : 'Track enquiry follow-ups, trial classes, and interest levels.'}</p>
            </div>
            {!isReadOnly && (
              <button 
                onClick={() => setShowAddModal(true)} 
                className="btn-primary" 
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Plus size={16} />
                <span>{isTraining ? 'Schedule New Class' : 'Record Follow-Up Call'}</span>
              </button>
            )}
          </div>

          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckSquare size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>{isTraining ? 'Class Schedule Checklist' : 'Call Log Checklist'}</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {loading ? (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>Loading log...</p>
              ) : tasks.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>{isTraining ? 'No classes scheduled.' : 'No student callbacks pending.'}</p>
              ) : tasks.map((task) => {
                const isCompleted = task.status === 'COMPLETED';
                return (
                  <div 
                    key={task.id} 
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '12px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px',
                      opacity: isCompleted ? 0.6 : 1,
                      transition: 'var(--transition-smooth)'
                    }}
                  >
                    <button 
                      onClick={() => !isReadOnly && handleToggleComplete(task.id, task.status, task.title)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--accent-primary)', cursor: isReadOnly ? 'default' : 'pointer', marginTop: '2px' }}
                    >
                      {isCompleted ? <CheckCircle size={18} style={{ color: 'var(--accent-success)' }} /> : <Square size={18} />}
                    </button>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <p style={{
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          textDecoration: isCompleted ? 'line-through' : 'none'
                        }}>{task.title}</p>
                        {isTraining && task.classroom_or_link && (
                          <span className="badge badge-new" style={{ fontSize: '0.65rem', padding: '2px 8px' }}>
                            Room/Link: {task.classroom_or_link}
                          </span>
                        )}
                        {!isTraining && task.related_lead_name && (
                          <span className="badge badge-qualified" style={{ fontSize: '0.65rem', padding: '2px 8px' }}>
                            Student: {task.related_lead_name}
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{task.description}</p>
                      
                      <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {isTraining && task.trainer_name && (
                          <span style={{ fontSize: '0.68rem', background: 'rgba(139,92,246,0.1)', color: '#a78bfa', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(139,92,246,0.2)' }}>
                            Trainer: {task.trainer_name}
                          </span>
                        )}
                        {!isTraining && task.follow_up_type && (
                          <span style={{ fontSize: '0.68rem', background: 'rgba(59,130,246,0.1)', color: '#60a5fa', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(59,130,246,0.2)' }}>
                            {task.follow_up_type}
                          </span>
                        )}
                        {!isTraining && task.purpose && (
                          <span style={{ fontSize: '0.68rem', background: 'rgba(16,185,129,0.1)', color: '#34d399', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(16,185,129,0.2)' }}>
                            {task.purpose}
                          </span>
                        )}
                        {!isTraining && task.interest_level && (
                          <span style={{ fontSize: '0.68rem', background: 'rgba(245,158,11,0.1)', color: '#fbbf24', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(245,158,11,0.2)' }}>
                            {task.interest_level}
                          </span>
                        )}
                        {!isTraining && (task.assigned_to_details || task.counselor_name) && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            Counselor: {task.assigned_to_details 
                              ? `${task.assigned_to_details.first_name || ''} ${task.assigned_to_details.last_name || ''}`.trim() || task.assigned_to_details.email 
                              : task.counselor_name}
                          </span>
                        )}
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: 'auto' }}>
                          <Clock size={12} />
                          Scheduled: {new Date(task.due_date).toLocaleDateString()} {new Date(task.due_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Follow-up metrics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Star size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>{isTraining ? 'Class Schedule Telemetry' : 'Follow-Up Telemetry'}</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', borderBottom: '1px solid var(--border-color)', pb: '8px', paddingBottom: '8px' }}>
                <span>{isTraining ? "Today's Classes" : "Today's Follow-Ups"}</span>
                <strong style={{ color: 'var(--accent-primary)' }}>{todayFollowUps}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', borderBottom: '1px solid var(--border-color)', pb: '8px', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--accent-danger)' }}>{isTraining ? 'Missed Classes' : 'Missed / Overdue'}</span>
                <strong style={{ color: 'var(--accent-danger)' }}>{missedFollowUps}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span>{isTraining ? 'Upcoming Classes' : 'Upcoming Scheduled'}</span>
                <strong>{upcomingFollowUps}</strong>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CalendarIcon size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>{isTraining ? 'Class Calendar' : 'Follow-Up Calendar'}</span>
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', textAlign: 'center', fontSize: '0.8rem' }}>
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d, i) => (
                <span key={i} style={{ fontWeight: 'bold', color: 'var(--text-secondary)' }}>{d}</span>
              ))}
              {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
                const isSelected = new Date().getDate() === day;
                const hasClasses = tasks.some(t => {
                  if (!t.due_date) return false;
                  const d = new Date(t.due_date);
                  return d.getDate() === day && d.getMonth() === new Date().getMonth();
                });

                return (
                  <div key={day} style={{ position: 'relative' }}>
                    <button
                      style={{
                        width: '100%',
                        padding: '8px 0',
                        background: isSelected ? 'var(--accent-primary)' : 'transparent',
                        color: isSelected ? '#fff' : 'var(--text-primary)',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'default',
                        fontSize: '0.78rem',
                        fontWeight: isSelected ? 'bold' : 'normal'
                      }}
                    >
                      {day}
                    </button>
                    {hasClasses && (
                      <span style={{
                        position: 'absolute',
                        bottom: '2px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: '4px',
                        height: '4px',
                        borderRadius: '50%',
                        background: isSelected ? '#fff' : 'var(--accent-primary)'
                      }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Record Call Modal */}
        {showAddModal && createPortal(
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '20px'
          }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', maxHeight: '85vh', overflowY: 'auto', padding: '24px' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>{isTraining ? 'Schedule New Class' : 'Schedule Student Follow-Up'}</h3>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                
                {isTraining ? (
                  <>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Class Title / Subject *</label>
                      <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="form-input" style={{ width: '100%' }} placeholder="e.g., Python Basics, Web Dev Lab" />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Appointed Trainer *</label>
                        <select required value={selectedTrainer} onChange={(e) => setSelectedTrainer(e.target.value)} className="form-input" style={{ width: '100%' }}>
                          {trainers.map(t => (
                            <option key={t.id} value={t.name}>{t.name} ({t.specialization})</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Class Room / Link</label>
                        <input type="text" value={classroomOrLink} onChange={(e) => setClassroomOrLink(e.target.value)} className="form-input" style={{ width: '100%' }} placeholder="e.g., Room 102, Zoom URL" />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Scheduled Date *</label>
                        <input type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="form-input" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Scheduled Time *</label>
                        <input type="time" required value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} className="form-input" style={{ width: '100%' }} />
                      </div>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Instructions / Syllabus Notes</label>
                      <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="form-input" rows={3} style={{ width: '100%' }} />
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Student Lead *</label>
                        <select required value={studentId} onChange={(e) => setStudentId(e.target.value)} className="form-input" style={{ width: '100%' }}>
                          {students.map(s => (
                            <option key={s.id} value={s.id}>{s.name} ({s.course_interested || 'General'})</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Assigned Counselor *</label>
                        <select 
                          required 
                          value={assignedCounselor} 
                          onChange={(e) => setAssignedCounselor(e.target.value)} 
                          className="form-input" 
                          style={{ width: '100%' }}
                          disabled={activeRole === 'SALES_EXECUTIVE'}
                        >
                          {employees.map(emp => {
                            const empName = emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || emp.email;
                            return <option key={emp.id} value={emp.id}>{empName}</option>;
                          })}
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Follow-Up Type *</label>
                        <select required value={followUpType} onChange={(e) => setFollowUpType(e.target.value)} className="form-input" style={{ width: '100%' }}>
                          <option value="Phone Call">Phone Call</option>
                          <option value="WhatsApp">WhatsApp</option>
                          <option value="Email">Email</option>
                          <option value="Campus Visit">Campus Visit</option>
                          <option value="Video Meeting">Video Meeting</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Purpose *</label>
                        <select required value={purpose} onChange={(e) => setPurpose(e.target.value)} className="form-input" style={{ width: '100%' }}>
                          <option value="Course Information">Course Information</option>
                          <option value="Fee Discussion">Fee Discussion</option>
                          <option value="Admission Guidance">Admission Guidance</option>
                          <option value="Document Reminder">Document Reminder</option>
                          <option value="Admission Confirmation">Admission Confirmation</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Scheduled Date *</label>
                        <input type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="form-input" style={{ width: '100%' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Scheduled Time *</label>
                        <input type="time" required value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} className="form-input" style={{ width: '100%' }} />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Lead Interest Status *</label>
                      <select required value={interestLevel} onChange={(e) => setInterestLevel(e.target.value)} className="form-input" style={{ width: '100%' }}>
                        <option value="New">New</option>
                        <option value="Interested">Interested</option>
                        <option value="Highly Interested">Highly Interested</option>
                        <option value="Call Back Later">Call Back Later</option>
                        <option value="Not Interested">Not Interested</option>
                        <option value="Application Submitted">Application Submitted</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Notes</label>
                      <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="form-input" rows={3} style={{ width: '100%' }} />
                    </div>
                  </>
                )}

                <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">{isTraining ? 'Schedule Class' : 'Schedule Follow-Up'}</button>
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
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Manage followups, customer meetings, and task lists.</p>
          {canCreateTask && (
            <button 
              onClick={() => setShowAddModal(true)} 
              className="btn-primary" 
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              <span>Create Task</span>
            </button>
          )}
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckSquare size={18} style={{ color: 'var(--accent-primary)' }} />
            <span>Operational Checklist</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {loading ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>Loading tasks...</p>
            ) : tasks.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>No tasks scheduled.</p>
            ) : tasks.map((task) => {
              const isCompleted = task.status === 'COMPLETED';
              return (
                <div 
                  key={task.id} 
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    padding: '12px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    opacity: isCompleted ? 0.6 : 1,
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  <button 
                    onClick={() => handleToggleComplete(task.id, task.status, task.title)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', marginTop: '2px' }}
                  >
                    {isCompleted ? <CheckSquare size={18} /> : <Square size={18} />}
                  </button>
                  <div style={{ flex: 1 }}>
                    <p style={{
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      textDecoration: isCompleted ? 'line-through' : 'none'
                    }}>{task.title}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{task.description}</p>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '8px', flexWrap: 'wrap' }}>
                      <span className={`badge badge-new`} style={{ fontSize: '0.65rem', padding: '2px 8px' }}>
                        Priority: {task.priority}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} />
                        Due: {new Date(task.due_date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CalendarIcon size={18} style={{ color: 'var(--accent-primary)' }} />
          <span>Calendar</span>
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', textAlign: 'center', fontSize: '0.8rem' }}>
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d, i) => (
            <span key={i} style={{ fontWeight: 'bold', color: 'var(--text-secondary)' }}>{d}</span>
          ))}
          {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
            const isSelected = 15 === day; // default highlight
            return (
              <button
                key={day}
                style={{
                  padding: '8px 4px',
                  background: isSelected ? 'var(--accent-primary)' : 'transparent',
                  color: isSelected ? '#fff' : 'var(--text-primary)',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.78rem'
                }}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      {showAddModal && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '450px', padding: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Schedule Task</h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Task Title</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="form-input" />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Description</label>
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} className="form-input" rows={3} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Priority</label>
                  <select value={interestLevel} onChange={(e) => setInterestLevel(e.target.value)} className="form-input">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Due Date</label>
                  <input type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="form-input" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Schedule</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Tasks;
