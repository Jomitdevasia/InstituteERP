import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { staffAPI } from '../../api/staffAPI';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import { IoArrowBack } from 'react-icons/io5';
import './StaffPages.css';

const AddStaffPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    qualification: '',
    phone: '',
    email: '',
    subjects: '',
    joiningDate: new Date().toISOString().split('T')[0],
    employmentType: 'full_time', // full_time, part_time
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      setFetching(true);
      staffAPI.getStaffById(id)
        .then(res => setFormData(res.data))
        .catch(err => setError('Failed to load staff details'))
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
        await staffAPI.updateStaff(id, formData);
        navigate(`/staff/${id}`);
      } else {
        const response = await staffAPI.createStaff(formData);
        navigate(`/staff/${response.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save staff');
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Staff', path: '/staff' },
    { label: isEdit ? 'Edit Staff' : 'Add Staff' }
  ];

  if (fetching) return <div className="staff-page"><p>Loading...</p></div>;

  return (
    <div className="staff-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/staff')} icon={<IoArrowBack />}>Back to Staff</Button>
        <h1>{isEdit ? 'Edit Staff Member' : 'Add New Staff'}</h1>
      </div>
      {error && <Alert type="error" message={error} />}
      <Card>
        <form onSubmit={handleSubmit} className="staff-form">
          <Input label="Full Name" name="name" value={formData.name} onChange={handleChange} required />
          <Input label="Qualification" name="qualification" value={formData.qualification} onChange={handleChange} required />
          <div className="form-row">
            <Input label="Phone" name="phone" value={formData.phone} onChange={handleChange} required />
            <Input label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required />
          </div>
          <Input label="Subjects Taught" name="subjects" value={formData.subjects} onChange={handleChange} placeholder="e.g., German A1, A2" required />
          <div className="form-row">
            <Input label="Joining Date" name="joiningDate" type="date" value={formData.joiningDate} onChange={handleChange} required />
            <div className="form-group">
              <label className="input-label">Employment Type</label>
              <select name="employmentType" value={formData.employmentType} onChange={handleChange} className="select-field">
                <option value="full_time">Full-time</option>
                <option value="part_time">Part-time</option>
              </select>
            </div>
          </div>
          <Input label="Address" name="address" value={formData.address} onChange={handleChange} multiline rows={2} />
          <div className="form-actions">
            <Button type="submit" variant="primary" isLoading={loading}>{isEdit ? 'Update Staff' : 'Add Staff'}</Button>
            <Button type="button" variant="outline" onClick={() => navigate('/staff')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddStaffPage;