import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { teachersAPI } from '../../api/teachers';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import { IoArrowBack } from 'react-icons/io5';
import './TeachersPages.css';

const AddTeacherPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    qualification: '',
    subjects: '',
    phone: '',
    email: '',
    joiningDate: new Date().toISOString().split('T')[0],
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      setFetching(true);
      teachersAPI.getTeacherById(id)
        .then(res => setFormData(res.data))
        .catch(err => setError('Failed to load teacher details'))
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
        await teachersAPI.updateTeacher(id, formData);
        navigate(`/teachers/${id}`);
      } else {
        const response = await teachersAPI.createTeacher(formData);
        navigate(`/teachers/${response.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save teacher');
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Teachers', path: '/teachers' },
    { label: isEdit ? 'Edit Teacher' : 'Add Teacher' }
  ];

  if (fetching) return <div className="teachers-page"><p>Loading...</p></div>;

  return (
    <div className="teachers-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/teachers')} icon={<IoArrowBack />}>Back to Teachers</Button>
        <h1>{isEdit ? 'Edit Teacher' : 'Add New Teacher'}</h1>
      </div>
      {error && <Alert type="error" message={error} />}
      <Card>
        <form onSubmit={handleSubmit} className="teacher-form">
          <Input label="Full Name" name="name" value={formData.name} onChange={handleChange} required />
          <Input label="Qualification" name="qualification" value={formData.qualification} onChange={handleChange} required />
          <Input label="Subjects Taught" name="subjects" value={formData.subjects} onChange={handleChange} required />
          <div className="form-row">
            <Input label="Phone" name="phone" value={formData.phone} onChange={handleChange} required />
            <Input label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required />
          </div>
          <Input label="Joining Date" name="joiningDate" type="date" value={formData.joiningDate} onChange={handleChange} required />
          <Input label="Address" name="address" value={formData.address} onChange={handleChange} multiline rows={2} />
          <div className="form-actions">
            <Button type="submit" variant="primary" isLoading={loading}>{isEdit ? 'Update Teacher' : 'Add Teacher'}</Button>
            <Button type="button" variant="outline" onClick={() => navigate('/teachers')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddTeacherPage;