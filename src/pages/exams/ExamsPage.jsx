import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { examsAPI } from '../../api/examsAPI';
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
import { IoAdd, IoDocumentText, IoStatsChart, IoCreate } from 'react-icons/io5';
import './ExamsPages.css';

const ExamsPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('list'); // 'list', 'marks', 'results', 'reports'
  
  // State for list
  const table = useTable({ limit: 10 });
  const [exams, setExams] = useState([]);
  const [total, setTotal] = useState(0);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const { loading, execute: fetchExams } = useApi(examsAPI.getAllExams);
  const { execute: deleteExam } = useApi(examsAPI.deleteExam);

  // State for marks entry
  const [selectedExamForMarks, setSelectedExamForMarks] = useState(null);
  const [studentsForMarks, setStudentsForMarks] = useState([]);
  const [marks, setMarks] = useState({});
  const [savingMarks, setSavingMarks] = useState(false);
  const [marksSuccess, setMarksSuccess] = useState('');

  // State for results view
  const [selectedExamForResults, setSelectedExamForResults] = useState(null);
  const [examResults, setExamResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(false);

  // State for reports
  const [year, setYear] = useState(new Date().getFullYear());
  const [summary, setSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  useEffect(() => {
    if (activeTab === 'list') {
      loadExams();
    }
  }, [table.page, table.limit, table.search, table.sortBy, table.sortOrder, activeTab]);

  const loadExams = async () => {
    const params = table.getQueryParams();
    const result = await fetchExams(params);
    if (result.success) {
      setExams(result.data || []);
      setTotal(result.data?.length || 0);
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

  // Load students for selected exam (marks entry)
  const loadStudentsForExam = async (examId) => {
    try {
      // Assuming you have an endpoint to get enrolled students for an exam's course
      // Fallback: get all students (you can refine)
      const res = await studentsAPI.getAllStudents({ limit: 100 });
      setStudentsForMarks(res.data?.students || []);
    } catch (err) {
      console.error('Failed to load students', err);
    }
  };

  const handleExamSelectForMarks = async (examId) => {
    const exam = exams.find(e => e.id === parseInt(examId));
    setSelectedExamForMarks(exam);
    setMarks({});
    if (exam) {
      await loadStudentsForExam(exam.id);
    }
  };

  const handleMarkChange = (studentId, value) => {
    setMarks({ ...marks, [studentId]: parseFloat(value) || 0 });
  };

  const handleSaveMarks = async () => {
    if (!selectedExamForMarks) return;
    setSavingMarks(true);
    try {
      const promises = studentsForMarks.map(student => {
        const mark = marks[student.id];
        if (mark !== undefined) {
          return examsAPI.enterMarks(selectedExamForMarks.id, student.id, { marks: mark });
        }
        return Promise.resolve();
      });
      await Promise.all(promises);
      setMarksSuccess('Marks saved successfully');
      setTimeout(() => setMarksSuccess(''), 3000);
    } catch (err) {
      alert('Failed to save marks');
    } finally {
      setSavingMarks(false);
    }
  };

  // Load results for selected exam
  const handleExamSelectForResults = async (examId) => {
    const exam = exams.find(e => e.id === parseInt(examId));
    setSelectedExamForResults(exam);
    if (exam) {
      setLoadingResults(true);
      try {
        const res = await examsAPI.getExamResults(exam.id);
        setExamResults(res.data || []);
      } catch (err) {
        console.error('Failed to load results', err);
      } finally {
        setLoadingResults(false);
      }
    }
  };

  // Load report summary
  const loadSummary = async () => {
    setLoadingSummary(true);
    try {
      const res = await examsAPI.getExamSummary(year);
      setSummary(res.data);
    } catch (err) {
      console.error('Failed to load summary', err);
    } finally {
      setLoadingSummary(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'reports') {
      loadSummary();
    }
  }, [year, activeTab]);

  const columns = [
    { key: 'name', title: 'Exam Name', sortable: true },
    { key: 'course', title: 'Course' },
    { key: 'examDate', title: 'Date', width: '120px', sortable: true },
    { key: 'type', title: 'Type', width: '100px' },
    { key: 'maxMarks', title: 'Max Marks', width: '100px' },
    { key: 'participants', title: 'Participants', width: '100px' },
    { key: 'room', title: 'Room', width: '100px' },
    {
      key: 'actions',
      title: 'Actions',
      width: '180px',
      render: (_, row) => (
        <div className="action-buttons">
          <button className="action-btn view-btn" onClick={() => alert('View details coming soon')} title="View">👁️</button>
          <button className="action-btn edit-btn" onClick={() => navigate(`/exams/edit/${row.id}`)} title="Edit">✏️</button>
          <button className="action-btn marks-btn" onClick={() => { setActiveTab('marks'); handleExamSelectForMarks(row.id); }} title="Enter Marks">📝</button>
          <button className="action-btn results-btn" onClick={() => { setActiveTab('results'); handleExamSelectForResults(row.id); }} title="View Results">📊</button>
          <button className="action-btn delete-btn" onClick={() => setDeleteModal({ id: row.id, name: row.name })} title="Delete">🗑️</button>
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
          <p>Manage exams, enter marks, view results, and reports</p>
        </div>
        <div className="header-actions">
          <Button variant="primary" onClick={() => navigate('/exams/add')} icon={<IoAdd />}>Create Exam</Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="exams-tabs">
        <button className={`tab-btn ${activeTab === 'list' ? 'active' : ''}`} onClick={() => setActiveTab('list')}>Exams List</button>
        <button className={`tab-btn ${activeTab === 'marks' ? 'active' : ''}`} onClick={() => setActiveTab('marks')}>Enter Marks</button>
        <button className={`tab-btn ${activeTab === 'results' ? 'active' : ''}`} onClick={() => setActiveTab('results')}>View Results</button>
        <button className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>Reports</button>
      </div>

      {/* Tab Content: Exams List */}
      {activeTab === 'list' && (
        <Card>
          <SearchBar onSearch={table.handleSearch} placeholder="Search by exam name or course..." />
          <Table columns={columns} data={exams} loading={loading} onSort={table.handleSort} sortBy={table.sortBy} sortOrder={table.sortOrder} />
          <div className="pagination-section">
            <div className="pagination-info">Showing {exams.length} of {total} exams</div>
            <div className="pagination-controls">
              <Button variant="outline" size="small" disabled={table.page === 1} onClick={() => table.handlePageChange(table.page - 1)}>Previous</Button>
              <span className="page-number">Page {table.page}</span>
              <Button variant="outline" size="small" disabled={exams.length < table.limit} onClick={() => table.handlePageChange(table.page + 1)}>Next</Button>
            </div>
          </div>
        </Card>
      )}

      {/* Tab Content: Enter Marks */}
      {activeTab === 'marks' && (
        <Card title="Enter Marks">
          {marksSuccess && <Alert type="success" message={marksSuccess} autoClose />}
          <div className="marks-controls">
            <select className="exam-select" value={selectedExamForMarks?.id || ''} onChange={(e) => handleExamSelectForMarks(e.target.value)}>
              <option value="">Select Exam</option>
              {exams.map(exam => (
                <option key={exam.id} value={exam.id}>{exam.name} ({exam.course})</option>
              ))}
            </select>
          </div>
          {selectedExamForMarks && (
            <>
              <h3>{selectedExamForMarks.name} - Max Marks: {selectedExamForMarks.maxMarks}</h3>
              <table className="marks-table">
                <thead>
                  <tr><th>Student ID</th><th>Student Name</th><th>Marks</th></tr>
                </thead>
                <tbody>
                  {studentsForMarks.map(student => (
                    <tr key={student.id}>
                      <td>{student.studentId}</td>
                      <td>{student.name}</td>
                      <td>
                        <input
                          type="number"
                          step="0.01"
                          value={marks[student.id] || ''}
                          onChange={(e) => handleMarkChange(student.id, e.target.value)}
                          className="marks-input"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="form-actions">
                <Button variant="primary" onClick={handleSaveMarks} isLoading={savingMarks}>Save Marks</Button>
              </div>
            </>
          )}
        </Card>
      )}

      {/* Tab Content: View Results */}
      {activeTab === 'results' && (
        <Card title="Exam Results">
          <div className="results-controls">
            <select className="exam-select" value={selectedExamForResults?.id || ''} onChange={(e) => handleExamSelectForResults(e.target.value)}>
              <option value="">Select Exam</option>
              {exams.map(exam => (
                <option key={exam.id} value={exam.id}>{exam.name} ({exam.course})</option>
              ))}
            </select>
          </div>
          {selectedExamForResults && (
            <>
              <h3>{selectedExamForResults.name} Results</h3>
              {loadingResults ? <p>Loading...</p> : (
                <table className="results-table">
                  <thead>
                    <tr><th>Student ID</th><th>Student Name</th><th>Marks</th><th>Percentage</th><th>Grade</th></tr>
                  </thead>
                  <tbody>
                    {examResults.map(result => {
                      const percent = (result.marks / selectedExamForResults.maxMarks) * 100;
                      let grade = 'F';
                      if (percent >= 90) grade = 'A+';
                      else if (percent >= 80) grade = 'A';
                      else if (percent >= 70) grade = 'B';
                      else if (percent >= 60) grade = 'C';
                      else if (percent >= 50) grade = 'D';
                      return (
                        <tr key={result.studentId}>
                          <td>{result.studentIdNumber}</td>
                          <td>{result.studentName}</td>
                          <td>{result.marks}</td>
                          <td>{percent.toFixed(1)}%</td>
                          <td>{grade}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </>
          )}
        </Card>
      )}

      {/* Tab Content: Reports */}
      {activeTab === 'reports' && (
        <Card title="Exam Reports">
          <div className="report-filters">
            <label>Year:</label>
            <select value={year} onChange={(e) => setYear(parseInt(e.target.value))}>
              {[2026, 2025, 2024].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <Button variant="primary" onClick={loadSummary} isLoading={loadingSummary}>Generate</Button>
          </div>
          {summary && (
            <div>
              <div className="summary-stats">
                <div>Total Exams: {summary.totalExams}</div>
                <div>Total Students: {summary.totalStudents}</div>
                <div>Average Score: {summary.averageScore?.toFixed(1)}%</div>
                <div>Pass Rate: {summary.passRate?.toFixed(1)}%</div>
              </div>
              {summary.chartData && (
                <div className="chart-container">
                  <h4>Average Marks per Exam</h4>
                  <ul>
                    {summary.chartData.map(item => (
                      <li key={item.name}>{item.name}: {item.value.toFixed(1)}%</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      {/* Delete Modal */}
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

export default ExamsPage;