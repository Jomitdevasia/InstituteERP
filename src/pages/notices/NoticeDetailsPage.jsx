import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { noticesAPI } from '../../api/notices';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Modal from '../../components/common/Modal/Modal';
import { IoArrowBack, IoCreate, IoTrash, IoPin } from 'react-icons/io5';
import './NoticesPages.css';

const NoticeDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    loadNotice();
  }, [id]);

  const loadNotice = async () => {
    try {
      const res = await noticesAPI.getNoticeById(id);
      setNotice(res.data);
    } catch (err) {
      setError('Failed to load notice');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    const result = await noticesAPI.deleteNotice(id);
    if (result.data.success) {
      navigate('/notices');
    } else {
      setError('Failed to delete notice');
    }
    setDeleteLoading(false);
    setDeleteModal(false);
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Notices', path: '/notices' },
    { label: notice?.title || 'Notice Details' }
  ];

  if (loading) return <div className="notices-page"><p>Loading...</p></div>;
  if (error) return <div className="notices-page"><Alert type="error" message={error} /><Button onClick={() => navigate('/notices')}>Back</Button></div>;

  return (
    <div className="notices-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/notices')} icon={<IoArrowBack />}>Back</Button>
        <div className="header-actions">
          <Button variant="outline" onClick={() => navigate(`/notices/${id}/edit`)} icon={<IoCreate />}>Edit</Button>
          <Button variant="danger" onClick={() => setDeleteModal(true)} icon={<IoTrash />}>Delete</Button>
        </div>
      </div>
      <Card title={notice.title}>
        <div className="notice-meta">
          <span><strong>Date:</strong> {notice.date}</span>
          <span><strong>Author:</strong> {notice.author}</span>
          {notice.pinned && <span className="pinned-badge"><IoPin /> Pinned</span>}
        </div>
        <div className="notice-content">{notice.content}</div>
      </Card>
      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Notice" size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Are you sure you want to delete <strong>{notice?.title}</strong>?</p>
      </Modal>
    </div>
  );
};

export default NoticeDetailsPage;