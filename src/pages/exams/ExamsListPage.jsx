import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { examsAPI } from '../../api/examsAPI';
import Table from '../../components/common/Table/Table';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import Button from '../../components/common/Button/Button';
import Card from '../../components/common/Card/Card';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import Modal from '../../components/common/Modal/Modal';
import { useTable } from '../../hooks/useTable';
import { useApi } from '../../hooks/useApi';
import { IoAdd, IoDocumentText, IoStatsChart } from 'react-icons/io5';
import './ExamsPages.css';

const ExamsListPage = () => {
  const navigate = useNavigate();
  const table = useTable({ limit: 10 });
  const [exams, setExams] = useState([]);
  const [total, setTotal] = useState(0);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { loading, execute: fetchExams } = useApi(examsAPI.getAllExams);
  const { execute: deleteExam } = useApi(examsAPI.deleteExam);

  useEffect(() => {
    loadExams();
  }, [table.page, table.limit, table.search, table.sortBy, table.sortOrder]);

  const loadExams = async () => {
    const params = table.getQueryParams();
    const result = await fetchExams(params);
    if (result.success) {
      setExams(result.data.exams || []);
      setTotal(result.data.total || 0);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleteLoading(true);
    const result = await deleteExam(deleteModal.id);
    if (result.success) {
      setSuccessMessage('Exam deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
      loadExams();
    }
    setDeleteModal(null);
    setDeleteLoading(false);
  };

  const columns = [
    { key: 'name', title: 'Exam Name', sortable: true },
    { key: 'course', title: 'Course' },
    { key: 'examDate', title: 'Date', width: '120px', sortable: true },
    { key: 'type', title: 'Type', width: '100px' },
    { key: 'maxMarks', title: 'Max Marks', width: '100px' },
    {
      key: 'actions',
      title: 'Actions',
      width: '180px',
      render: (_, row) => (
        <div className="action-buttons">
          <button className="action-btn view-btn" onClick={(e) => { e.stopPropagation(); navigate(`/exams/${row.id}`); }} title="View">👁️</button>
          <button className="action-btn edit-btn" onClick={(e) => { e.stopPropagation(); navigate(`/exams/${row.id}/edit`); }} title="Edit">✏️</button>
          <button className="action-btn marks-btn" onClick={(e) => { e.stopPropagation(); navigate(`/exams/${row.id}/marks`); }} title="Enter Marks">📝</button>
          <button className="action-btn results-btn" onClick={(e) => { e.stopPropagation(); navigate(`/exams/${row.id}/results`); }} title="View Results">📊</button>
          <button className="action-btn delete-btn" onClick={(e) => { e.stopPropagation(); setDeleteModal({ id: row.id, name: row.name }); }} title="Delete">🗑️</button>
        </div>
      )
    }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Exams' }
  ];

  return (
    <div className="exams-page">
      <Breadcrumb items={breadcrumbItems} />
      {successMessage && <Alert type="success" message={successMessage} autoClose />}
      <div className="page-header">
        <div>
          <h1>Exams</h1>
          <p>Manage exams, enter marks, view results</p>
        </div>
        <div className="header-actions">
          <Button variant="outline" onClick={() => navigate('/exams/reports')} icon={<IoStatsChart />}>Reports</Button>
          <Button variant="primary" onClick={() => navigate('/exams/add')} icon={<IoAdd />}>Create Exam</Button>
        </div>
      </div>
      <Card>
        <SearchBar onSearch={table.handleSearch} placeholder="Search by exam name or course..." />
        <Table columns={columns} data={exams} loading={loading} onSort={table.handleSort} sortBy={table.sortBy} sortOrder={table.sortOrder} onRowClick={(row) => navigate(`/exams/${row.id}`)} />
        <div className="pagination-section">
          <div className="pagination-info">Showing {exams.length} of {total} exams</div>
          <div className="pagination-controls">
            <Button variant="outline" size="small" disabled={table.page === 1} onClick={() => table.handlePageChange(table.page - 1)}>Previous</Button>
            <span className="page-number">Page {table.page}</span>
            <Button variant="outline" size="small" disabled={exams.length < table.limit} onClick={() => table.handlePageChange(table.page + 1)}>Next</Button>
          </div>
        </div>
      </Card>
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Exam" size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Are you sure you want to delete <strong>{deleteModal?.name}</strong>? All associated marks will be lost.</p>
      </Modal>
    </div>
  );
};

export default ExamsListPage;