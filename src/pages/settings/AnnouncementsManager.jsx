import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosConfig';
import Button from '../../components/common/Button/Button';
import Card from '../../components/common/Card/Card';
import Alert from '../../components/common/Alert/Alert';
import './AnnouncementsManager.css';

const AnnouncementsManager = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ heading: '', description: '', pinned: false });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const res = await axiosInstance.get('/announcements');
      setAnnouncements(res.data);
    } catch (err) {
      setError('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await axiosInstance.put(`/announcements/${editingId}`, formData);
        setSuccess('Announcement updated');
      } else {
        await axiosInstance.post('/announcements', formData);
        setSuccess('Announcement added');
      }
      setFormData({ heading: '', description: '', pinned: false });
      setEditingId(null);
      fetchAnnouncements();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to save announcement');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      try {
        await axiosInstance.delete(`/announcements/${id}`);
        setSuccess('Announcement deleted');
        fetchAnnouncements();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Failed to delete');
      }
    }
  };

  const startEdit = (ann) => {
    setEditingId(ann.id);
    setFormData({ heading: ann.heading, description: ann.description, pinned: ann.pinned });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({ heading: '', description: '', pinned: false });
  };

  if (loading) return <p>Loading announcements...</p>;

  return (
    <div className="announcements-manager">
      <Card title="Manage News & Announcements">
        {error && <Alert type="error" message={error} autoClose />}
        {success && <Alert type="success" message={success} autoClose />}
        
        <form onSubmit={handleSubmit} className="announcement-form">
          <div className="form-group">
            <label>Heading *</label>
            <input
              type="text"
              value={formData.heading}
              onChange={(e) => setFormData({ ...formData, heading: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
            />
          </div>
          <div className="form-group checkbox">
            <label>
              <input
                type="checkbox"
                checked={formData.pinned}
                onChange={(e) => setFormData({ ...formData, pinned: e.target.checked })}
              />
              Pin this announcement (show at top)
            </label>
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary">
              {editingId ? 'Update' : 'Add'} Announcement
            </Button>
            {editingId && (
              <Button type="button" variant="outline" onClick={cancelEdit}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <hr />

        <div className="announcements-list">
          <h3>Existing Announcements</h3>
          {announcements.length === 0 && <p>No announcements yet.</p>}
          {announcements.map(ann => (
            <div key={ann.id} className="announcement-item">
              <div className="announcement-header">
                <h4>{ann.heading} {ann.pinned && <span className="pinned-badge">📌 Pinned</span>}</h4>
                <div className="announcement-actions">
                  <button onClick={() => startEdit(ann)} className="edit-btn">✏️ Edit</button>
                  <button onClick={() => handleDelete(ann.id)} className="delete-btn">🗑️ Delete</button>
                </div>
              </div>
              <p>{ann.description}</p>
              <small>Created: {new Date(ann.createdAt).toLocaleString()}</small>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AnnouncementsManager;