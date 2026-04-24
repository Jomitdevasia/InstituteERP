import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { staffAPI } from '../../api/staffAPI';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Modal from '../../components/common/Modal/Modal';
import { IoArrowBack, IoCreate, IoTrash } from 'react-icons/io5';
import './StaffPages.css';

const StaffDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    loadStaff();
  }, [id]);

  const loadStaff = async () => {
    try {
      const res = await staffAPI.getStaffById(id);
      setStaff(res.data);
    } catch (err) {
      setError('Failed to load staff details');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    const result = await staffAPI.deleteStaff(id);
    if (result.data.success) {
      navigate('/staff');
    } else {
      setError('Failed to delete staff');
    }
    setDeleteLoading(false);
    setDeleteModal(false);
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Staff', path: '/staff' },
    { label: staff?.name || 'Staff Details' }
  ];

  if (loading) return <div className="staff-page"><p>Loading...</p></div>;
  if (error) return <div className="staff-page"><Alert type="error" message={error} /><Button onClick={() => navigate('/staff')}>Back</Button></div>;

  return (
    <div className="staff-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/staff')} icon={<IoArrowBack />}>Back</Button>
        <div className="header-actions">
          <Button variant="outline" onClick={() => navigate(`/staff/${id}/edit`)} icon={<IoCreate />}>Edit</Button>
          <Button variant="danger" onClick={() => setDeleteModal(true)} icon={<IoTrash />}>Delete</Button>
        </div>
      </div>
      <Card title="Staff Information">
        <div className="staff-info">
          <div className="info-row"><strong>Name:</strong> {staff.name}</div>
          <div className="info-row"><strong>Qualification:</strong> {staff.qualification}</div>
          <div className="info-row"><strong>Subjects:</strong> {staff.subjects}</div>
          <div className="info-row"><strong>Phone:</strong> {staff.phone}</div>
          <div className="info-row"><strong>Email:</strong> {staff.email}</div>
          <div className="info-row"><strong>Joining Date:</strong> {staff.joiningDate}</div>
          <div className="info-row"><strong>Employment Type:</strong> {staff.employmentType === 'full_time' ? 'Full-time' : 'Part-time'}</div>
          <div className="info-row"><strong>Address:</strong> {staff.address || 'Not provided'}</div>
        </div>
      </Card>
      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Staff" size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Are you sure you want to delete <strong>{staff?.name}</strong>? This will remove them from all assignments.</p>
      </Modal>
    </div>
  );
};

export default StaffDetailsPage;