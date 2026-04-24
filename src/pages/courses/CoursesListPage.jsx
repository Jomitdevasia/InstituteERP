import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { coursesAPI } from '../../api/courses';
import Table from '../../components/common/Table/Table';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import Button from '../../components/common/Button/Button';
import Card from '../../components/common/Card/Card';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import Modal from '../../components/common/Modal/Modal';
import { useTable } from '../../hooks/useTable';
import { useApi } from '../../hooks/useApi';
import { IoAdd, IoDownload } from 'react-icons/io5';
import './CoursesPages.css';

const CoursesListPage = () => {
  const navigate = useNavigate();
  const table = useTable({ limit: 10 });
  const [courses, setCourses] = useState([]);
  const [total, setTotal] = useState(0);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { loading, execute: fetchCourses } = useApi(coursesAPI.getAllCourses);
  const { execute: deleteCourse } = useApi(coursesAPI.deleteCourse);

  useEffect(() => {
    loadCourses();
  }, [table.page, table.limit, table.search, table.sortBy, table.sortOrder]);

  const loadCourses = async () => {
    const params = table.getQueryParams();
    const result = await fetchCourses(params);
    if (result.success) {
      setCourses(result.data.courses || []);
      setTotal(result.data.total || 0);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleteLoading(true);
    const result = await deleteCourse(deleteModal.id);
    if (result.success) {
      setSuccessMessage('Course deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
      loadCourses();
    }
    setDeleteModal(null);
    setDeleteLoading(false);
  };

  const handleExport = async () => {
    try {
      const response = await coursesAPI.exportCourses('pdf');
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'courses.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const columns = [
    { key: 'name', title: 'Course Name', sortable: true },
    { key: 'duration', title: 'Duration' },
    { key: 'fee', title: 'Fee (₹)', render: (val) => `₹${val?.toLocaleString() || 0}` },
    { key: 'teacherName', title: 'Teacher' },
    { key: 'status', title: 'Status', render: (status) => (
      <span className={`status-badge status-${status?.toLowerCase() || 'active'}`}>
        {status || 'Active'}
      </span>
    )},
    {
      key: 'actions',
      title: 'Actions',
      width: '120px',
      render: (_, row) => (
        <div className="action-buttons">
          <button className="action-btn view-btn" onClick={(e) => { e.stopPropagation(); navigate(`/courses/${row.id}`); }} title="View">👁️</button>
          <button className="action-btn edit-btn" onClick={(e) => { e.stopPropagation(); navigate(`/courses/${row.id}/edit`); }} title="Edit">✏️</button>
          <button className="action-btn delete-btn" onClick={(e) => { e.stopPropagation(); setDeleteModal({ id: row.id, name: row.name }); }} title="Delete">🗑️</button>
        </div>
      )
    }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Courses' }
  ];

  return (
    <div className="courses-page">
      <Breadcrumb items={breadcrumbItems} />
      {successMessage && <Alert type="success" message={successMessage} autoClose />}
      <div className="page-header">
        <div>
          <h1>Courses</h1>
          <p>Manage language courses offered</p>
        </div>
        <div className="header-actions">
          <Button variant="outline" onClick={handleExport} icon={<IoDownload />}>Export</Button>
          <Button variant="primary" onClick={() => navigate('/courses/add')} icon={<IoAdd />}>Add Course</Button>
        </div>
      </div>
      <Card>
        <SearchBar onSearch={table.handleSearch} placeholder="Search by course name, teacher..." />
        <Table
          columns={columns}
          data={courses}
          loading={loading}
          onSort={table.handleSort}
          sortBy={table.sortBy}
          sortOrder={table.sortOrder}
          onRowClick={(row) => navigate(`/courses/${row.id}`)}
        />
        <div className="pagination-section">
          <div className="pagination-info">Showing {courses.length} of {total} courses</div>
          <div className="pagination-controls">
            <Button variant="outline" size="small" disabled={table.page === 1} onClick={() => table.handlePageChange(table.page - 1)}>Previous</Button>
            <span className="page-number">Page {table.page}</span>
            <Button variant="outline" size="small" disabled={courses.length < table.limit} onClick={() => table.handlePageChange(table.page + 1)}>Next</Button>
          </div>
        </div>
      </Card>
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Delete Course"
        size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Are you sure you want to delete <strong>{deleteModal?.name}</strong>? All related enrollments will be affected.</p>
      </Modal>
    </div>
  );
};

export default CoursesListPage;