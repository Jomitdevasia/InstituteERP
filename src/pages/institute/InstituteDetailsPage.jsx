import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { instituteAPI } from '../../api/instituteAPI';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import { IoArrowBack, IoCreate, IoStatsChart } from 'react-icons/io5';
import './InstitutePages.css';

const InstituteDetailsPage = () => {
  const navigate = useNavigate();
  const [institute, setInstitute] = useState(null);
  const [stats, setStats] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadInstitute();
    loadStats();
  }, []);

  const loadInstitute = async () => {
    try {
      const res = await instituteAPI.getInstituteDetails();
      setInstitute(res.data);
      setFormData(res.data);
    } catch (err) {
      setError('Failed to load institute details');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const res = await instituteAPI.getInstituteStats();
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load stats', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formDataImg = new FormData();
    formDataImg.append('image', file);
    try {
      await instituteAPI.uploadInstituteImage(formDataImg);
      setSuccess('Logo updated successfully');
      loadInstitute(); // refresh
    } catch (err) {
      setError('Failed to upload image');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await instituteAPI.updateInstitute(formData);
      setInstitute(formData);
      setIsEditing(false);
      setSuccess('Institute details updated');
    } catch (err) {
      setError('Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Institute' }
  ];

  if (loading) return <div className="institute-page"><p>Loading...</p></div>;

  return (
    <div className="institute-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <h1>Institute Profile</h1>
        <div className="header-actions">
          {!isEditing && (
            <Button variant="outline" onClick={() => setIsEditing(true)} icon={<IoCreate />}>Edit</Button>
          )}
        </div>
      </div>
      {success && <Alert type="success" message={success} />}
      {error && <Alert type="error" message={error} />}
      
      <div className="institute-grid">
        <Card title="Institute Information">
          {isEditing ? (
            <form onSubmit={handleSubmit}>
              <Input label="Name" name="name" value={formData.name || ''} onChange={handleChange} required />
              <Input label="Address" name="address" value={formData.address || ''} onChange={handleChange} multiline rows={2} />
              <Input label="Phone" name="phone" value={formData.phone || ''} onChange={handleChange} />
              <Input label="Email" name="email" value={formData.email || ''} onChange={handleChange} />
              <Input label="Director" name="director" value={formData.director || ''} onChange={handleChange} />
              <Input label="Established Year" name="established" value={formData.established || ''} onChange={handleChange} />
              <Input label="Description" name="description" value={formData.description || ''} onChange={handleChange} multiline rows={3} />
              <div className="form-actions">
                <Button type="submit" variant="primary" isLoading={saving}>Save</Button>
                <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
              </div>
            </form>
          ) : (
            <div className="institute-info">
              <div className="info-row"><strong>Name:</strong> {institute?.name}</div>
              <div className="info-row"><strong>Address:</strong> {institute?.address}</div>
              <div className="info-row"><strong>Phone:</strong> {institute?.phone}</div>
              <div className="info-row"><strong>Email:</strong> {institute?.email}</div>
              <div className="info-row"><strong>Director:</strong> {institute?.director}</div>
              <div className="info-row"><strong>Established:</strong> {institute?.established}</div>
              <div className="info-row"><strong>Description:</strong> {institute?.description}</div>
            </div>
          )}
        </Card>

        <Card title="Logo / Image">
          {institute?.logoUrl && <img src={institute.logoUrl} alt="Institute Logo" className="institute-logo" />}
          <input type="file" accept="image/*" onChange={handleImageUpload} />
          <p className="note">Upload a logo or cover image (JPEG, PNG)</p>
        </Card>

        <Card title="Statistics">
          <div className="stats-grid">
            <div className="stat-item"><span>Total Students:</span> <strong>{stats?.totalStudents || 0}</strong></div>
            <div className="stat-item"><span>Total Courses:</span> <strong>{stats?.totalCourses || 0}</strong></div>
            <div className="stat-item"><span>Total Teachers:</span> <strong>{stats?.totalTeachers || 0}</strong></div>
            <div className="stat-item"><span>Active Batches:</span> <strong>{stats?.activeBatches || 0}</strong></div>
          </div>
        </Card>

        <Card title="History / About">
          <div className="history-content">{institute?.history || 'No history provided yet.'}</div>
        </Card>
      </div>
    </div>
  );
};

export default InstituteDetailsPage;