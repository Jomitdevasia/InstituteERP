import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { staffAPI } from '../../api/staffAPI';
import Table from '../../components/common/Table/Table';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import Button from '../../components/common/Button/Button';
import Card from '../../components/common/Card/Card';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import Modal from '../../components/common/Modal/Modal';
import { useTable } from '../../hooks/useTable';
import { useApi } from '../../hooks/useApi';
import { IoAdd, IoDownload, IoStatsChart } from 'react-icons/io5';
import './StaffPages.css';

const StaffListPage = () => {
  const navigate = useNavigate();
  const table = useTable({ limit: 10 });
  const [staff, setStaff] = useState([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { loading, execute: fetchStaff } = useApi(staffAPI.getAllStaff);
  const { execute: deleteStaff } = useApi(staffAPI.deleteStaff);

  useEffect(() => {
    loadStaff();
    loadStats();
  }, [table.page, table.limit, table.search, table.sortBy, table.sortOrder]);

  const loadStaff = async () => {
    const params = table.getQueryParams();
    const result = await fetchStaff(params);
    if (result.success) {
      setStaff(result.data.staff || []);
      setTotal(result.data.total || 0);
    }
  };

  const loadStats = async () => {
    try {
      const res = await staffAPI.getStaffStatistics();
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load stats', err);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleteLoading(true);
    const result = await deleteStaff(deleteModal.id);
    if (result.success) {
      setSuccessMessage('Staff member deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
      loadStaff();
      loadStats();
    }
    setDeleteModal(null);
    setDeleteLoading(false);
  };

  const handleExport = async () => {
    try {
      const response = await staffAPI.exportStaff('pdf');
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'staff.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const columns = [
    { key: 'name', title: 'Name', sortable: true },
    { key: 'qualification', title: 'Qualification' },
    { key: 'subjects', title: 'Subjects' },
    { key: 'phone', title: 'Phone' },
    { key: 'email', title: 'Email' },
    {
      key: 'actions',
      title: 'Actions',
      width: '120px',
      render: (_, row) => (
        <div className="action-buttons">
          <button className="action-btn view-btn" onClick={(e) => { e.stopPropagation(); navigate(`/staff/${row.id}`); }} title="View">👁️</button>
          <button className="action-btn edit-btn" onClick={(e) => { e.stopPropagation(); navigate(`/staff/${row.id}/edit`); }} title="Edit">✏️</button>
          <button className="action-btn delete-btn" onClick={(e) => { e.stopPropagation(); setDeleteModal({ id: row.id, name: row.name }); }} title="Delete">🗑️</button>
        </div>
      )
    }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Staff' }
  ];

  return (
    <div className="staff-page">
      <Breadcrumb items={breadcrumbItems} />
      {successMessage && <Alert type="success" message={successMessage} autoClose />}
      <div className="page-header">
        <div>
          <h1>Staff / Teachers</h1>
          <p>Manage institute staff and teachers</p>
        </div>
        <div className="header-actions">
          <Button variant="outline" onClick={handleExport} icon={<IoDownload />}>Export</Button>
          <Button variant="primary" onClick={() => navigate('/staff/add')} icon={<IoAdd />}>Add Staff</Button>
        </div>
      </div>

      {stats && (
        <div className="staff-summary">
          <Card>
            <div className="summary-stats">
              <div className="summary-stat">
                <span className="stat-label">Total Staff</span>
                <span className="stat-value">{stats.total}</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Full-time</span>
                <span className="stat-value">{stats.fullTime || 0}</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Part-time</span>
                <span className="stat-value">{stats.partTime || 0}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      <Card>
        <SearchBar onSearch={table.handleSearch} placeholder="Search by name, qualification, subject..." />
        <Table
          columns={columns}
          data={staff}
          loading={loading}
          onSort={table.handleSort}
          sortBy={table.sortBy}
          sortOrder={table.sortOrder}
          onRowClick={(row) => navigate(`/staff/${row.id}`)}
        />
        <div className="pagination-section">
          <div className="pagination-info">Showing {staff.length} of {total} staff</div>
          <div className="pagination-controls">
            <Button variant="outline" size="small" disabled={table.page === 1} onClick={() => table.handlePageChange(table.page - 1)}>Previous</Button>
            <span className="page-number">Page {table.page}</span>
            <Button variant="outline" size="small" disabled={staff.length < table.limit} onClick={() => table.handlePageChange(table.page + 1)}>Next</Button>
          </div>
        </div>
      </Card>
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Staff" size="small"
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

export default StaffListPage;