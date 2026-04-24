import React, { useState, useEffect } from 'react';
import { communicationAPI } from '../../api/communication';
import { coursesAPI } from '../../api/courses';
import { teachersAPI } from '../../api/teachers';
import { studentsAPI } from '../../api/students';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Alert from '../../components/common/Alert/Alert';
import Modal from '../../components/common/Modal/Modal';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import { IoLogoWhatsapp, IoMail, IoChatbubbles, IoPeople, IoPerson } from 'react-icons/io5';
import './CommunicationPages.css';

const CommunicationPage = () => {
  // Mode: 'bulk' or 'individual'
  const [mode, setMode] = useState('bulk');

  // Bulk messaging state
  const [filterType, setFilterType] = useState('course'); // 'course' or 'teacher'
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [recipients, setRecipients] = useState([]);
  const [selectedRecipients, setSelectedRecipients] = useState([]);

  // Individual messaging state
  const [allStudents, setAllStudents] = useState([]);
  const [allTeachers, setAllTeachers] = useState([]);
  const [individualType, setIndividualType] = useState('student'); // 'student' or 'teacher'
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedTeacherInd, setSelectedTeacherInd] = useState('');

  // Common message and UI state
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ open: false, channel: '', recipientsList: [] });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Load dropdown options
  useEffect(() => {
    loadCourses();
    loadTeachers();
    loadAllStudents();
    loadAllTeachersForIndividual();
  }, []);

  const loadCourses = async () => {
    try {
      const res = await coursesAPI.getAllCourses();
      setCourses(res.data.courses || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadTeachers = async () => {
    try {
      const res = await teachersAPI.getAllTeachers();
      setTeachers(res.data.teachers || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadAllStudents = async () => {
    try {
      const res = await studentsAPI.getAllStudents({ limit: 500 });
      setAllStudents(res.data.students || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadAllTeachersForIndividual = async () => {
    try {
      const res = await teachersAPI.getAllTeachers();
      setAllTeachers(res.data.teachers || []);
    } catch (err) {
      console.error(err);
    }
  };

  // Bulk: load recipients when course/teacher changes
  useEffect(() => {
    if (mode !== 'bulk') return;
    if (filterType === 'course' && selectedCourse) {
      loadStudentsByCourse(selectedCourse);
    } else if (filterType === 'teacher' && selectedTeacher) {
      loadStudentsByTeacher(selectedTeacher);
    } else {
      setRecipients([]);
      setSelectedRecipients([]);
    }
  }, [mode, filterType, selectedCourse, selectedTeacher]);

  const loadStudentsByCourse = async (courseId) => {
    try {
      const res = await communicationAPI.getStudentsByCourse(courseId);
      setRecipients(res.data);
      setSelectedRecipients(res.data.map(r => r.id));
    } catch (err) {
      console.error(err);
    }
  };

  const loadStudentsByTeacher = async (teacherId) => {
    try {
      const res = await communicationAPI.getStudentsByTeacher(teacherId);
      setRecipients(res.data);
      setSelectedRecipients(res.data.map(r => r.id));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSelectAll = () => {
    if (selectedRecipients.length === recipients.length) {
      setSelectedRecipients([]);
    } else {
      setSelectedRecipients(recipients.map(r => r.id));
    }
  };

  const toggleRecipient = (id) => {
    if (selectedRecipients.includes(id)) {
      setSelectedRecipients(selectedRecipients.filter(rid => rid !== id));
    } else {
      setSelectedRecipients([...selectedRecipients, id]);
    }
  };

  // Individual: get selected recipient details
  const getIndividualRecipient = () => {
    if (individualType === 'student' && selectedStudent) {
      const student = allStudents.find(s => s.id == selectedStudent);
      if (student) return { id: student.id, name: student.name, phone: student.phone, email: student.email };
    } else if (individualType === 'teacher' && selectedTeacherInd) {
      const teacher = allTeachers.find(t => t.id == selectedTeacherInd);
      if (teacher) return { id: teacher.id, name: teacher.name, phone: teacher.phone, email: teacher.email };
    }
    return null;
  };

  const handleSend = (channel) => {
    let recipientList = [];
    if (mode === 'bulk') {
      if (selectedRecipients.length === 0) {
        setError('Please select at least one recipient');
        setTimeout(() => setError(''), 3000);
        return;
      }
      recipientList = recipients.filter(r => selectedRecipients.includes(r.id));
    } else {
      const recipient = getIndividualRecipient();
      if (!recipient) {
        setError('Please select a student or a teacher');
        setTimeout(() => setError(''), 3000);
        return;
      }
      recipientList = [recipient];
    }

    if (!message.trim()) {
      setError('Please enter a message');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setConfirmModal({ open: true, channel, recipientsList: recipientList });
  };

  const confirmSend = async () => {
    const { channel, recipientsList } = confirmModal;
    setConfirmModal({ open: false, channel: '', recipientsList: [] });
    setLoading(true);
    try {
      await communicationAPI.sendNotification({
        channel,
        recipients: recipientsList,
        message: message,
      });
      setSuccess(`Message sent via ${channel.toUpperCase()} to ${recipientsList.length} recipient(s)`);
      setTimeout(() => setSuccess(''), 5000);
      // Optionally clear message after send? Not clearing to allow resend.
    } catch (err) {
      setError('Failed to send messages');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Communication' },
  ];

  return (
    <div className="communication-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <div>
          <h1>Communication Center</h1>
          <p>Send messages to students and teachers</p>
        </div>
      </div>
      {success && <Alert type="success" message={success} autoClose />}
      {error && <Alert type="error" message={error} autoClose />}

      <div className="mode-selector">
        <button className={`mode-btn ${mode === 'bulk' ? 'active' : ''}`} onClick={() => setMode('bulk')}>
          <IoPeople /> Bulk Messaging
        </button>
        <button className={`mode-btn ${mode === 'individual' ? 'active' : ''}`} onClick={() => setMode('individual')}>
          <IoPerson /> Individual Messaging
        </button>
      </div>

      {mode === 'bulk' && (
        <Card title="Select Recipients (Bulk)">
          <div className="filter-group">
            <label>
              <input
                type="radio"
                value="course"
                checked={filterType === 'course'}
                onChange={() => { setFilterType('course'); setSelectedCourse(''); setSelectedTeacher(''); }}
              /> By Course
            </label>
            <label>
              <input
                type="radio"
                value="teacher"
                checked={filterType === 'teacher'}
                onChange={() => { setFilterType('teacher'); setSelectedCourse(''); setSelectedTeacher(''); }}
              /> By Teacher
            </label>
          </div>

          {filterType === 'course' && (
            <div className="form-group">
              <label className="input-label">Select Course</label>
              <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} className="select-field">
                <option value="">-- Choose a course --</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>{course.name}</option>
                ))}
              </select>
            </div>
          )}

          {filterType === 'teacher' && (
            <div className="form-group">
              <label className="input-label">Select Teacher</label>
              <select value={selectedTeacher} onChange={(e) => setSelectedTeacher(e.target.value)} className="select-field">
                <option value="">-- Choose a teacher --</option>
                {teachers.map(teacher => (
                  <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
                ))}
              </select>
            </div>
          )}

          {recipients.length > 0 && (
            <div className="recipients-list">
              <div className="select-all">
                <label>
                  <input type="checkbox" checked={selectedRecipients.length === recipients.length} onChange={toggleSelectAll} />
                  Select All ({recipients.length} students)
                </label>
              </div>
              <div className="recipients-grid">
                {recipients.map(recipient => (
                  <label key={recipient.id} className="recipient-item">
                    <input
                      type="checkbox"
                      checked={selectedRecipients.includes(recipient.id)}
                      onChange={() => toggleRecipient(recipient.id)}
                    />
                    {recipient.name} ({recipient.phone})
                  </label>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {mode === 'individual' && (
        <Card title="Select Recipient (Individual)">
          <div className="filter-group">
            <label>
              <input
                type="radio"
                value="student"
                checked={individualType === 'student'}
                onChange={() => { setIndividualType('student'); setSelectedStudent(''); setSelectedTeacherInd(''); }}
              /> Student
            </label>
            <label>
              <input
                type="radio"
                value="teacher"
                checked={individualType === 'teacher'}
                onChange={() => { setIndividualType('teacher'); setSelectedStudent(''); setSelectedTeacherInd(''); }}
              /> Teacher
            </label>
          </div>

          {individualType === 'student' && (
            <div className="form-group">
              <label className="input-label">Select Student</label>
              <select value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)} className="select-field">
                <option value="">-- Choose a student --</option>
                {allStudents.map(student => (
                  <option key={student.id} value={student.id}>{student.name} ({student.studentId})</option>
                ))}
              </select>
            </div>
          )}

          {individualType === 'teacher' && (
            <div className="form-group">
              <label className="input-label">Select Teacher</label>
              <select value={selectedTeacherInd} onChange={(e) => setSelectedTeacherInd(e.target.value)} className="select-field">
                <option value="">-- Choose a teacher --</option>
                {allTeachers.map(teacher => (
                  <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
                ))}
              </select>
            </div>
          )}
        </Card>
      )}

      <Card title="Message Content">
        <textarea
          className="message-textarea"
          rows="5"
          placeholder="Type your message here..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        ></textarea>
        <div className="action-buttons bulk-actions">
          <button className="action-btn whatsapp-btn" onClick={() => handleSend('whatsapp')} disabled={loading}>
            <IoLogoWhatsapp /> WhatsApp
          </button>
          <button className="action-btn email-btn" onClick={() => handleSend('email')} disabled={loading}>
            <IoMail /> Email
          </button>
          <button className="action-btn sms-btn" onClick={() => handleSend('sms')} disabled={loading}>
            <IoChatbubbles /> SMS
          </button>
        </div>
      </Card>

      <Modal
        isOpen={confirmModal.open}
        onClose={() => setConfirmModal({ open: false, channel: '', recipientsList: [] })}
        title="Confirm Send"
        size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmModal({ open: false, channel: '', recipientsList: [] })}>Cancel</Button>
            <Button variant="primary" onClick={confirmSend}>Send Now</Button>
          </>
        }
      >
        <p>Send message via <strong>{confirmModal.channel?.toUpperCase()}</strong> to <strong>{confirmModal.recipientsList.length}</strong> recipient(s)?</p>
        <p className="warning-text">Click OK to send immediately.</p>
      </Modal>
    </div>
  );
};

export default CommunicationPage;