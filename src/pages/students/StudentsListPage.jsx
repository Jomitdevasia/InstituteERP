import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentsAPI } from '../../api/students';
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
import './StudentsPages.css';

const StudentsListPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();   // ← get current user
  const table = useTable({ limit: 10 });
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { loading, execute: fetchStudents } = useApi(studentsAPI.getAllStudents);
  const { execute: deleteStudent } = useApi(studentsAPI.deleteStudent);

  // Determine edit permission for Students module
  const canEdit = user?.permissions?.students?.edit === true;

  useEffect(() => {
    loadStudents();
  }, [table.page, table.limit, table.search, table.sortBy, table.sortOrder]);

  const loadStudents = async () => {
    const params = table.getQueryParams();
    const result = await fetchStudents(params);
    if (result.success) {
      setStudents(result.data.students || []);
      setTotal(result.data.total || 0);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleteLoading(true);
    const result = await deleteStudent(deleteModal.id);
    if (result.success) {
      setSuccessMessage('Student deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
      loadStudents();
    }
    setDeleteModal(null);
    setDeleteLoading(false);
  };

  const handleExport = async () => {
    try {
      const response = await studentsAPI.exportStudents('pdf');
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'students.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const columns = [
    { key: 'studentId', title: 'Student ID', width: '100px' },
    { key: 'name', title: 'Name', sortable: true },
    { key: 'courseName', title: 'Course' },
    { key: 'phone', title: 'Phone' },
    { key: 'email', title: 'Email' },
    { key: 'enrollmentDate', title: 'Enrolled', width: '120px' },
    {
      key: 'status',
      title: 'Status',
      width: '100px',
      render: (status) => (
        <span className={`status-badge status-${status?.toLowerCase() || 'active'}`}>
          {status || 'Active'}
        </span>
      )
    },
    {
      key: 'actions',
      title: 'Actions',
      width: '120px',
      render: (_, row) => (
        <div className="action-buttons">
          <button className="action-btn view-btn" onClick={(e) => { e.stopPropagation(); navigate(`/students/${row.id}`); }} title="View">👁️</button>
          {canEdit && (
            <>
              <button className="action-btn edit-btn" onClick={(e) => { e.stopPropagation(); navigate(`/students/${row.id}/edit`); }} title="Edit">✏️</button>
              <button className="action-btn delete-btn" onClick={(e) => { e.stopPropagation(); setDeleteModal({ id: row.id, name: row.name }); }} title="Delete">🗑️</button>
            </>
          )}
        </div>
      )
    }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Students' }
  ];

  return (
    <div className="students-page">
      <Breadcrumb items={breadcrumbItems} />
      {successMessage && <Alert type="success" message={successMessage} autoClose />}
      <div className="page-header">
        <div>
          <h1>Students</h1>
          <p>Manage all enrolled students</p>
        </div>
        <div className="header-actions">
          <Button variant="outline" onClick={handleExport} icon={<IoDownload />}>Export</Button>
          {canEdit && (
            <Button variant="primary" onClick={() => navigate('/students/add')} icon={<IoAdd />}>Add Student</Button>
          )}
        </div>
      </div>
      <Card>
        <SearchBar onSearch={table.handleSearch} placeholder="Search by name, student ID, phone..." />
        <Table
          columns={columns}
          data={students}
          loading={loading}
          onSort={table.handleSort}
          sortBy={table.sortBy}
          sortOrder={table.sortOrder}
          onRowClick={(row) => navigate(`/students/${row.id}`)}
        />
        <div className="pagination-section">
          <div className="pagination-info">Showing {students.length} of {total} students</div>
          <div className="pagination-controls">
            <Button variant="outline" size="small" disabled={table.page === 1} onClick={() => table.handlePageChange(table.page - 1)}>Previous</Button>
            <span className="page-number">Page {table.page}</span>
            <Button variant="outline" size="small" disabled={students.length < table.limit} onClick={() => table.handlePageChange(table.page + 1)}>Next</Button>
          </div>
        </div>
      </Card>
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Delete Student"
        size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Are you sure you want to delete <strong>{deleteModal?.name}</strong>? All associated enrollments and payments will be lost.</p>
      </Modal>
    </div>
  );
};

export default StudentsListPage;