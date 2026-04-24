import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { noticesAPI } from '../../api/notices';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import { IoArrowBack } from 'react-icons/io5';
import './NoticesPages.css';

const AddNoticePage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    pinned: false,
    date: new Date().toISOString().split('T')[0],
    author: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (isEdit) {
      setFetching(true);
      noticesAPI.getNoticeById(id)
        .then(res => setFormData(res.data))
        .catch(err => setError('Failed to load notice'))
        .finally(() => setFetching(false));
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isEdit) {
        await noticesAPI.updateNotice(id, formData);
        navigate(`/notices/${id}`);
      } else {
        const response = await noticesAPI.createNotice(formData);
        navigate(`/notices/${response.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save notice');
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Notices', path: '/notices' },
    { label: isEdit ? 'Edit Notice' : 'Add Notice' }
  ];

  if (fetching) return <div className="notices-page"><p>Loading...</p></div>;

  return (
    <div className="notices-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/notices')} icon={<IoArrowBack />}>Back to Notices</Button>
        <h1>{isEdit ? 'Edit Notice' : 'Add New Notice'}</h1>
      </div>
      {error && <Alert type="error" message={error} />}
      <Card>
        <form onSubmit={handleSubmit} className="notice-form">
          <Input
            label="Title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
          <Input
            label="Content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            multiline
            rows={5}
            required
          />
          <div className="form-row">
            <Input
              label="Date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
            <Input
              label="Author"
              name="author"
              value={formData.author}
              onChange={handleChange}
              placeholder="Your name"
              required
            />
          </div>
          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input type="checkbox" name="pinned" checked={formData.pinned} onChange={handleChange} />
              <span>Pin this notice (shows at top)</span>
            </label>
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary" isLoading={loading}>{isEdit ? 'Update Notice' : 'Create Notice'}</Button>
            <Button type="button" variant="outline" onClick={() => navigate('/notices')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddNoticePage;