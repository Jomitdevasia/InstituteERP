import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { noticesAPI } from '../../api/notices';
import Table from '../../components/common/Table/Table';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import Button from '../../components/common/Button/Button';
import Card from '../../components/common/Card/Card';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import Modal from '../../components/common/Modal/Modal';
import { useTable } from '../../hooks/useTable';
import { useApi } from '../../hooks/useApi';
import { IoAdd, IoDownload, IoPin } from 'react-icons/io5';
import './NoticesPages.css';

const NoticesListPage = () => {
  const navigate = useNavigate();
  const table = useTable({ limit: 10 });
  const [notices, setNotices] = useState([]);
  const [total, setTotal] = useState(0);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { loading, execute: fetchNotices } = useApi(noticesAPI.getAllNotices);
  const { execute: deleteNotice } = useApi(noticesAPI.deleteNotice);

  useEffect(() => {
    loadNotices();
  }, [table.page, table.limit, table.search, table.sortBy, table.sortOrder]);

  const loadNotices = async () => {
    const params = table.getQueryParams();
    const result = await fetchNotices(params);
    if (result.success) {
      setNotices(result.data.notices || []);
      setTotal(result.data.total || 0);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleteLoading(true);
    const result = await deleteNotice(deleteModal.id);
    if (result.success) {
      setSuccessMessage('Notice deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
      loadNotices();
    }
    setDeleteModal(null);
    setDeleteLoading(false);
  };

  const handleExport = async () => {
    try {
      const response = await noticesAPI.exportEvents({}, 'pdf');
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'notices.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const columns = [
    {
      key: 'pinned',
      title: '',
      width: '40px',
      render: (pinned) => pinned ? <IoPin style={{ color: 'var(--primary-gold)' }} /> : null
    },
    { key: 'title', title: 'Title', sortable: true },
    { key: 'content', title: 'Content' },
    { key: 'date', title: 'Date', width: '120px', sortable: true },
    { key: 'author', title: 'Author', width: '120px' },
    {
      key: 'actions',
      title: 'Actions',
      width: '120px',
      render: (_, row) => (
        <div className="action-buttons">
          <button
            className="action-btn view-btn"
            onClick={(e) => { e.stopPropagation(); navigate(`/notices/${row.id}`); }}
            title="View Notice"
          >👁️</button>
          <button
            className="action-btn delete-btn"
            onClick={(e) => { e.stopPropagation(); setDeleteModal({ id: row.id, name: row.title }); }}
            title="Delete Notice"
          >🗑️</button>
        </div>
      )
    }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Notices' }
  ];

  return (
    <div className="notices-page">
      <Breadcrumb items={breadcrumbItems} />
      {successMessage && <Alert type="success" message={successMessage} autoClose />}
      <div className="page-header">
        <div>
          <h1>Notices & Announcements</h1>
          <p>Manage institute bulletin board</p>
        </div>
        <div className="header-actions">
          <Button variant="outline" onClick={handleExport} icon={<IoDownload />}>Export</Button>
          <Button variant="primary" onClick={() => navigate('/notices/add')} icon={<IoAdd />}>Add Notice</Button>
        </div>
      </div>
      <Card>
        <SearchBar onSearch={table.handleSearch} placeholder="Search by title, content, author..." />
        <Table
          columns={columns}
          data={notices}
          loading={loading}
          onSort={table.handleSort}
          sortBy={table.sortBy}
          sortOrder={table.sortOrder}
          onRowClick={(row) => navigate(`/notices/${row.id}`)}
        />
        <div className="pagination-section">
          <div className="pagination-info">Showing {notices.length} of {total} notices</div>
          <div className="pagination-controls">
            <Button variant="outline" size="small" disabled={table.page === 1} onClick={() => table.handlePageChange(table.page - 1)}>Previous</Button>
            <span className="page-number">Page {table.page}</span>
            <Button variant="outline" size="small" disabled={notices.length < table.limit} onClick={() => table.handlePageChange(table.page + 1)}>Next</Button>
          </div>
        </div>
      </Card>
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Notice" size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Are you sure you want to delete <strong>{deleteModal?.name}</strong>?</p>
      </Modal>
    </div>
  );
};

export default NoticesListPage;