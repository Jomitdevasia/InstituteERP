import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { registrationAdminAPI } from '../../api/registration';
import Table from '../../components/common/Table/Table';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import Button from '../../components/common/Button/Button';
import Card from '../../components/common/Card/Card';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import Modal from '../../components/common/Modal/Modal';
import { useTable } from '../../hooks/useTable';
import { useApi } from '../../hooks/useApi';
import { IoDownload, IoFilter } from 'react-icons/io5';
import './RegistrationPages.css';

const LeadsListPage = () => {
  const navigate = useNavigate();
  const table = useTable({ limit: 10 });
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { loading, execute: fetchLeads } = useApi(registrationAdminAPI.getAllLeads);
  const { execute: deleteLead } = useApi(registrationAdminAPI.deleteLead);
  const { execute: updateStatus } = useApi(registrationAdminAPI.updateLeadStatus);

  useEffect(() => {
    loadLeads();
  }, [table.page, table.limit, table.search, statusFilter]);

  const loadLeads = async () => {
    const params = { ...table.getQueryParams(), status: statusFilter };
    const result = await fetchLeads(params);
    if (result.success) {
      setLeads(result.data.leads || []);
      setTotal(result.data.total || 0);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    await updateStatus(id, newStatus, '');
    loadLeads();
    setSuccessMessage('Status updated');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleteLoading(true);
    const result = await deleteLead(deleteModal.id);
    if (result.success) {
      setSuccessMessage('Lead deleted');
      loadLeads();
    }
    setDeleteModal(null);
    setDeleteLoading(false);
  };

  const handleExport = async () => {
    try {
      const params = { status: statusFilter, search: table.search };
      const response = await registrationAdminAPI.exportLeads(params, 'csv');
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `leads_${new Date().toISOString()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const columns = [
    { key: 'name', title: 'Name', sortable: true },
    { key: 'email', title: 'Email' },
    { key: 'phone', title: 'Phone' },
    { key: 'courseInterest', title: 'Course Interest' },
    { key: 'createdAt', title: 'Submitted', width: '120px' },
    {
      key: 'status',
      title: 'Status',
      width: '130px',
      render: (status, row) => (
        <select
          value={status}
          onChange={(e) => handleStatusChange(row.id, e.target.value)}
          className="status-select"
        >
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="enrolled">Enrolled</option>
          <option value="converted">Converted</option>
        </select>
      )
    },
    {
      key: 'actions',
      title: 'Actions',
      width: '100px',
      render: (_, row) => (
        <div className="action-buttons">
          <button className="action-btn view-btn" onClick={() => navigate(`/leads/${row.id}`)}>👁️</button>
          <button className="action-btn delete-btn" onClick={() => setDeleteModal({ id: row.id, name: row.name })}>🗑️</button>
        </div>
      )
    }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Leads' }
  ];

  return (
    <div className="leads-page">
      <Breadcrumb items={breadcrumbItems} />
      {successMessage && <Alert type="success" message={successMessage} autoClose />}
      <div className="page-header">
        <div><h1>Student Inquiries</h1><p>Manage registration leads</p></div>
        <div className="header-actions">
          <Button variant="outline" onClick={handleExport} icon={<IoDownload />}>Export CSV</Button>
        </div>
      </div>
      <Card>
        <div className="filters-section">
          <SearchBar onSearch={table.handleSearch} placeholder="Search by name, email, phone..." />
          <div className="status-filter">
            <label><IoFilter /> Status:</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select-field">
              <option value="">All</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="enrolled">Enrolled</option>
              <option value="converted">Converted</option>
            </select>
          </div>
        </div>
        <Table columns={columns} data={leads} loading={loading} onRowClick={(row) => navigate(`/leads/${row.id}`)} />
        <div className="pagination-section">
          <div className="pagination-info">Showing {leads.length} of {total} leads</div>
          <div className="pagination-controls">
            <Button variant="outline" size="small" disabled={table.page === 1} onClick={() => table.handlePageChange(table.page - 1)}>Previous</Button>
            <span className="page-number">Page {table.page}</span>
            <Button variant="outline" size="small" disabled={leads.length < table.limit} onClick={() => table.handlePageChange(table.page + 1)}>Next</Button>
          </div>
        </div>
      </Card>
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Lead" size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Delete lead <strong>{deleteModal?.name}</strong>?</p>
      </Modal>
    </div>
  );
};

export default LeadsListPage;