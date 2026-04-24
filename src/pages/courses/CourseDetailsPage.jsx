import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { coursesAPI } from '../../api/courses';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Modal from '../../components/common/Modal/Modal';
import Table from '../../components/common/Table/Table';
import { IoArrowBack, IoCreate, IoTrash } from 'react-icons/io5';
import './CoursesPages.css';

const CourseDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]); // enrolled students (optional)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    loadCourse();
    loadEnrolledStudents(); // optional
  }, [id]);

  const loadCourse = async () => {
    try {
      const res = await coursesAPI.getCourseById(id);
      setCourse(res.data);
    } catch (err) {
      setError('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const loadEnrolledStudents = async () => {
    // optional: fetch enrolled students from backend
    // setStudents(res.data);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    const result = await coursesAPI.deleteCourse(id);
    if (result.data.success) {
      navigate('/courses');
    } else {
      setError('Failed to delete course');
    }
    setDeleteLoading(false);
    setDeleteModal(false);
  };

  const studentColumns = [
    { key: 'studentId', title: 'Student ID' },
    { key: 'name', title: 'Name' },
    { key: 'enrollmentDate', title: 'Enrolled On' }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Courses', path: '/courses' },
    { label: course?.name || 'Course Details' }
  ];

  if (loading) return <div className="courses-page"><p>Loading...</p></div>;
  if (error) return <div className="courses-page"><Alert type="error" message={error} /><Button onClick={() => navigate('/courses')}>Back</Button></div>;

  return (
    <div className="courses-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/courses')} icon={<IoArrowBack />}>Back</Button>
        <div className="header-actions">
          <Button variant="outline" onClick={() => navigate(`/courses/${id}/edit`)} icon={<IoCreate />}>Edit</Button>
          <Button variant="danger" onClick={() => setDeleteModal(true)} icon={<IoTrash />}>Delete</Button>
        </div>
      </div>

      <div className="course-details-grid">
        <Card title="Course Information">
          <div className="course-info">
            <div className="info-row"><strong>Course Name:</strong> {course.name}</div>
            <div className="info-row"><strong>Duration:</strong> {course.duration}</div>
            <div className="info-row"><strong>Fee:</strong> ₹{course.fee?.toLocaleString()}</div>
            <div className="info-row"><strong>Teacher:</strong> {course.teacherName || 'Not assigned'}</div>
            <div className="info-row"><strong>Status:</strong> <span className={`status-badge status-${course.status}`}>{course.status}</span></div>
            <div className="info-row"><strong>Description:</strong> {course.description || '—'}</div>
          </div>
        </Card>

        <Card title="Enrolled Students">
          <Table columns={studentColumns} data={students} emptyMessage="No students enrolled" />
        </Card>
      </div>

      <Modal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete Course"
        size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Are you sure you want to delete <strong>{course?.name}</strong>? Enrollments will be removed.</p>
      </Modal>
    </div>
  );
};

export default CourseDetailsPage;