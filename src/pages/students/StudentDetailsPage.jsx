import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studentsAPI } from '../../api/students';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Modal from '../../components/common/Modal/Modal';
import Table from '../../components/common/Table/Table';
import { useAuth } from '../../hooks/useAuth';
import { IoArrowBack, IoCreate, IoTrash } from 'react-icons/io5';
import './StudentsPages.css';

const StudentDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();   // ✅ get current user for permission check
  const [student, setStudent] = useState(null);
  const [courses, setCourses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Determine edit permission for Students module
  const canEdit = user?.permissions?.students?.edit === true;

  useEffect(() => {
    loadStudent();
    loadCourses();
    loadPayments();
  }, [id]);

  const loadStudent = async () => {
    try {
      const res = await studentsAPI.getStudentById(id);
      setStudent(res.data);
    } catch (err) {
      setError('Failed to load student details');
    }
  };

  const loadCourses = async () => {
    try {
      const res = await studentsAPI.getStudentCourses(id);
      setCourses(res.data || []);
    } catch (err) {
      console.error('Failed to load courses', err);
    }
  };

  const loadPayments = async () => {
    try {
      const res = await studentsAPI.getStudentPayments(id);
      setPayments(res.data || []);
    } catch (err) {
      console.error('Failed to load payments', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    const result = await studentsAPI.deleteStudent(id);
    if (result.data.success) {
      navigate('/students');
    } else {
      setError('Failed to delete student');
    }
    setDeleteLoading(false);
    setDeleteModal(false);
  };

  const courseColumns = [
    { key: 'courseName', title: 'Course' },
    { key: 'batchCode', title: 'Batch' },
    { key: 'enrollmentDate', title: 'Enrolled On', width: '120px' },
    { key: 'status', title: 'Status', width: '100px' }
  ];

  const paymentColumns = [
    { key: 'date', title: 'Date', width: '100px' },
    { key: 'amount', title: 'Amount', render: (val) => `₹${val.toLocaleString()}` },
    { key: 'paymentMethod', title: 'Method' },
    { key: 'receiptNumber', title: 'Receipt' }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Students', path: '/students' },
    { label: student?.name || 'Student Details' }
  ];

  if (loading) return <div className="students-page"><p>Loading...</p></div>;
  if (error) return <div className="students-page"><Alert type="error" message={error} /><Button onClick={() => navigate('/students')}>Back</Button></div>;

  return (
    <div className="students-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/students')} icon={<IoArrowBack />}>Back</Button>
        {canEdit && (
          <div className="header-actions">
            <Button variant="outline" onClick={() => navigate(`/students/${id}/edit`)} icon={<IoCreate />}>Edit</Button>
            <Button variant="danger" onClick={() => setDeleteModal(true)} icon={<IoTrash />}>Delete</Button>
          </div>
        )}
      </div>

      <div className="student-details-grid">
        <Card title="Personal Information">
          <div className="student-info">
            <div className="info-row"><strong>Student ID:</strong> {student.studentId}</div>
            <div className="info-row"><strong>Name:</strong> {student.name}</div>
            <div className="info-row"><strong>Date of Birth:</strong> {student.dob}</div>
            <div className="info-row"><strong>Gender:</strong> {student.gender}</div>
            <div className="info-row"><strong>Phone:</strong> {student.phone}</div>
            <div className="info-row"><strong>Email:</strong> {student.email}</div>
            <div className="info-row"><strong>Address:</strong> {student.address || '—'}</div>
            <div className="info-row"><strong>Enrollment Date:</strong> {student.enrollmentDate}</div>
            <div className="info-row"><strong>Status:</strong> <span className={`status-badge status-${student.status}`}>{student.status}</span></div>
            <div className="info-row"><strong>Guardian:</strong> {student.guardianName} ({student.guardianPhone})</div>
          </div>
        </Card>

        <Card title="Enrolled Courses">
          <Table columns={courseColumns} data={courses} emptyMessage="No courses enrolled" />
        </Card>

        <Card title="Payment History">
          <Table columns={paymentColumns} data={payments} emptyMessage="No payments recorded" />
        </Card>
      </div>

      <Modal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete Student"
        size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Are you sure you want to delete <strong>{student?.name}</strong>? All enrollments and payments will be lost.</p>
      </Modal>
    </div>
  );
};

export default StudentDetailsPage;