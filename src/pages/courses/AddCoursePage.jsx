import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { coursesAPI } from '../../api/courses';
import { teachersAPI } from '../../api/teachers'; // we'll create teachers module later – for now, mock
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import { IoArrowBack } from 'react-icons/io5';
import './CoursesPages.css';

const AddCoursePage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    duration: '',
    fee: '',
    teacherId: '',
    description: '',
    status: 'active'
  });
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load teachers for dropdown (if teachersAPI exists)
    // For now, use mock or empty
    const loadTeachers = async () => {
      try {
        // Replace with teachersAPI.getAllTeachers when ready
        setTeachers([]);
      } catch (err) {
        console.error('Failed to load teachers');
      }
    };
    loadTeachers();

    if (isEdit) {
      setFetching(true);
      coursesAPI.getCourseById(id)
        .then(res => setFormData(res.data))
        .catch(err => setError('Failed to load course'))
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
        await coursesAPI.updateCourse(id, formData);
        navigate(`/courses/${id}`);
      } else {
        const response = await coursesAPI.createCourse(formData);
        navigate(`/courses/${response.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Courses', path: '/courses' },
    { label: isEdit ? 'Edit Course' : 'Add Course' }
  ];

  if (fetching) return <div className="courses-page"><p>Loading...</p></div>;

  return (
    <div className="courses-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/courses')} icon={<IoArrowBack />}>Back to Courses</Button>
        <h1>{isEdit ? 'Edit Course' : 'Add New Course'}</h1>
      </div>
      {error && <Alert type="error" message={error} />}
      <Card>
        <form onSubmit={handleSubmit} className="course-form">
          <Input label="Course Name" name="name" value={formData.name} onChange={handleChange} required />
          <div className="form-row">
            <Input label="Duration (e.g., 2 months)" name="duration" value={formData.duration} onChange={handleChange} required />
            <Input label="Fee (₹)" name="fee" type="number" value={formData.fee} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="input-label">Teacher (optional)</label>
            <select name="teacherId" value={formData.teacherId} onChange={handleChange} className="select-field">
              <option value="">Select teacher</option>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <Input label="Description" name="description" value={formData.description} onChange={handleChange} multiline rows={3} />
          <div className="form-group">
            <label className="input-label">Status</label>
            <select name="status" value={formData.status} onChange={handleChange} className="select-field">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary" isLoading={loading}>{isEdit ? 'Update Course' : 'Add Course'}</Button>
            <Button type="button" variant="outline" onClick={() => navigate('/courses')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddCoursePage;