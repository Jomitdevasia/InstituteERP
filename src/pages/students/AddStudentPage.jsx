import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { studentsAPI } from '../../api/students';
import { coursesAPI } from '../../api/courses';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import { IoArrowBack } from 'react-icons/io5';
import './StudentsPages.css';

const AddStudentPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    gender: 'male',
    phone: '',
    email: '',
    address: '',
    enrollmentDate: new Date().toISOString().split('T')[0],
    status: 'active',
    guardianName: '',
    guardianPhone: '',
    courseId: '',
    dueDate: '', // Fee due date
  });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch courses for dropdown
    const loadCourses = async () => {
      try {
        const res = await coursesAPI.getAllCourses();
        setCourses(res.data.courses || []);
      } catch (err) {
        console.error('Failed to load courses', err);
      }
    };
    loadCourses();

    if (isEdit) {
      setFetching(true);
      studentsAPI.getStudentById(id)
        .then(res => setFormData(res.data))
        .catch(err => setError('Failed to load student details'))
        .finally(() => setFetching(false));
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isEdit) {
        await studentsAPI.updateStudent(id, formData);
        navigate(`/students/${id}`);
      } else {
        const response = await studentsAPI.createStudent(formData);
        navigate(`/students/${response.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save student');
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Students', path: '/students' },
    { label: isEdit ? 'Edit Student' : 'Add Student' }
  ];

  if (fetching) return <div className="students-page"><p>Loading...</p></div>;

  return (
    <div className="students-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/students')} icon={<IoArrowBack />}>Back to Students</Button>
        <h1>{isEdit ? 'Edit Student' : 'Add New Student'}</h1>
      </div>
      {error && <Alert type="error" message={error} />}
      <Card>
        <form onSubmit={handleSubmit} className="student-form">
          <Input label="Full Name" name="name" value={formData.name} onChange={handleChange} required />
          <div className="form-row">
            <Input label="Date of Birth" name="dob" type="date" value={formData.dob} onChange={handleChange} required />
            <div className="form-group">
              <label className="input-label">Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="select-field">
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <Input label="Phone" name="phone" value={formData.phone} onChange={handleChange} required />
            <Input label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required />
          </div>
          <Input label="Address" name="address" value={formData.address} onChange={handleChange} multiline rows={2} />
          <div className="form-row">
            <Input label="Enrollment Date" name="enrollmentDate" type="date" value={formData.enrollmentDate} onChange={handleChange} required />
            <div className="form-group">
              <label className="input-label">Status</label>
              <select name="status" value={formData.status} onChange={handleChange} className="select-field">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <Input label="Guardian Name" name="guardianName" value={formData.guardianName} onChange={handleChange} />
            <Input label="Guardian Phone" name="guardianPhone" value={formData.guardianPhone} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="input-label">Course</label>
            <select name="courseId" value={formData.courseId} onChange={handleChange} className="select-field">
              <option value="">Select a course</option>
              {courses.map(course => (
                <option key={course.id} value={course.id}>{course.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <Input
              label="Fee Due Date"
              name="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={handleChange}
              placeholder="Optional"
            />
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary" isLoading={loading}>{isEdit ? 'Update Student' : 'Add Student'}</Button>
            <Button type="button" variant="outline" onClick={() => navigate('/students')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddStudentPage;