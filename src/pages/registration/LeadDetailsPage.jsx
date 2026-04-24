import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { registrationAdminAPI } from '../../api/registration';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Modal from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import { IoArrowBack, IoTrash } from 'react-icons/io5';
import './RegistrationPages.css';

const LeadDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadLead();
  }, [id]);

  const loadLead = async () => {
    try {
      const res = await registrationAdminAPI.getLeadById(id);
      setLead(res.data);
      setStatus(res.data.status || 'new');
      setNotes(res.data.notes || '');
    } catch (err) {
      setError('Failed to load lead details');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    setUpdating(true);
    try {
      await registrationAdminAPI.updateLeadStatus(id, status, notes);
      await loadLead();
      alert('Status updated successfully');
    } catch (err) {
      setError('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    const result = await registrationAdminAPI.deleteLead(id);
    if (result.data.success) {
      navigate('/leads');
    } else {
      setError('Failed to delete lead');
    }
    setDeleteLoading(false);
    setDeleteModal(false);
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Leads', path: '/leads' },
    { label: lead?.name || 'Lead Details' }
  ];

  if (loading) return <div className="leads-page"><p>Loading...</p></div>;
  if (error) return <div className="leads-page"><Alert type="error" message={error} /><Button onClick={() => navigate('/leads')}>Back</Button></div>;

  return (
    <div className="leads-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/leads')} icon={<IoArrowBack />}>Back</Button>
        <div className="header-actions">
          <Button variant="danger" onClick={() => setDeleteModal(true)} icon={<IoTrash />}>Delete Lead</Button>
        </div>
      </div>
      <div className="lead-details-grid">
        <Card title="Lead Information">
          <div className="lead-info">
            <div className="info-row"><strong>Name:</strong> <span>{lead.name}</span></div>
            <div className="info-row"><strong>Email:</strong> <span>{lead.email}</span></div>
            <div className="info-row"><strong>Phone:</strong> <span>{lead.phone}</span></div>
            <div className="info-row"><strong>Course Interest:</strong> <span>{lead.courseInterest}</span></div>
            <div className="info-row"><strong>Message:</strong> <span>{lead.message || '—'}</span></div>
            <div className="info-row"><strong>Submitted:</strong> <span>{new Date(lead.createdAt).toLocaleString()}</span></div>
          </div>
        </Card>
        <Card title="Update Status">
          <div className="status-update">
            <div className="form-group">
              <label className="input-label">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="select-field">
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="enrolled">Enrolled</option>
                <option value="converted">Converted</option>
              </select>
            </div>
            <Input
              label="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              multiline
              rows={3}
              placeholder="Add internal notes..."
            />
            <Button variant="primary" onClick={handleStatusUpdate} isLoading={updating}>Update Status</Button>
          </div>
        </Card>
      </div>
      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Lead" size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Are you sure you want to delete lead <strong>{lead.name}</strong>?</p>
      </Modal>
    </div>
  );
};

export default LeadDetailsPage;