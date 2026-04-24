import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { teachersAPI } from '../../api/teachers';
import Table from '../../components/common/Table/Table';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import Button from '../../components/common/Button/Button';
import Card from '../../components/common/Card/Card';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import Modal from '../../components/common/Modal/Modal';
import { useTable } from '../../hooks/useTable';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../hooks/useAuth';
import { IoAdd, IoDownload } from 'react-icons/io5';
import './TeachersPages.css';

const TeachersListPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();   // ← get current user
  const table = useTable({ limit: 10 });
  const [teachers, setTeachers] = useState([]);
  const [total, setTotal] = useState(0);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { loading, execute: fetchTeachers } = useApi(teachersAPI.getAllTeachers);
  const { execute: deleteTeacher } = useApi(teachersAPI.deleteTeacher);

  // Determine edit permission for Teachers module
  const canEdit = user?.permissions?.teachers?.edit === true;

  useEffect(() => {
    loadTeachers();
  }, [table.page, table.limit, table.search, table.sortBy, table.sortOrder]);

  const loadTeachers = async () => {
    const params = table.getQueryParams();
    const result = await fetchTeachers(params);
    if (result.success) {
      setTeachers(result.data.teachers || []);
      setTotal(result.data.total || 0);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleteLoading(true);
    const result = await deleteTeacher(deleteModal.id);
    if (result.success) {
      setSuccessMessage('Teacher deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
      loadTeachers();
    }
    setDeleteModal(null);
    setDeleteLoading(false);
  };

  const handleExport = async () => {
    try {
      const response = await teachersAPI.exportTeachers('pdf');
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'teachers.pdf');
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
          <button className="action-btn view-btn" onClick={(e) => { e.stopPropagation(); navigate(`/teachers/${row.id}`); }} title="View">👁️</button>
          {canEdit && (
            <>
              <button className="action-btn edit-btn" onClick={(e) => { e.stopPropagation(); navigate(`/teachers/${row.id}/edit`); }} title="Edit">✏️</button>
              <button className="action-btn delete-btn" onClick={(e) => { e.stopPropagation(); setDeleteModal({ id: row.id, name: row.name }); }} title="Delete">🗑️</button>
            </>
          )}
        </div>
      )
    }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Teachers' }
  ];

  return (
    <div className="teachers-page">
      <Breadcrumb items={breadcrumbItems} />
      {successMessage && <Alert type="success" message={successMessage} autoClose />}
      <div className="page-header">
        <div>
          <h1>Teachers</h1>
          <p>Manage institute teachers</p>
        </div>
        <div className="header-actions">
          <Button variant="outline" onClick={handleExport} icon={<IoDownload />}>Export</Button>
          {canEdit && (
            <Button variant="primary" onClick={() => navigate('/teachers/add')} icon={<IoAdd />}>Add Teacher</Button>
          )}
        </div>
      </div>
      <Card>
        <SearchBar onSearch={table.handleSearch} placeholder="Search by name, qualification, subject..." />
        <Table
          columns={columns}
          data={teachers}
          loading={loading}
          onSort={table.handleSort}
          sortBy={table.sortBy}
          sortOrder={table.sortOrder}
          onRowClick={(row) => navigate(`/teachers/${row.id}`)}
        />
        <div className="pagination-section">
          <div className="pagination-info">Showing {teachers.length} of {total} teachers</div>
          <div className="pagination-controls">
            <Button variant="outline" size="small" disabled={table.page === 1} onClick={() => table.handlePageChange(table.page - 1)}>Previous</Button>
            <span className="page-number">Page {table.page}</span>
            <Button variant="outline" size="small" disabled={teachers.length < table.limit} onClick={() => table.handlePageChange(table.page + 1)}>Next</Button>
          </div>
        </div>
      </Card>
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Delete Teacher"
        size="small"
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

export default TeachersListPage;