import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examsAPI } from '../../api/examsAPI';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Table from '../../components/common/Table/Table';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import { IoArrowBack, IoDownload, IoPrint } from 'react-icons/io5';
import './ExamsPages.css';

const ExamResultsPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadResults();
  }, [examId]);

  const loadResults = async () => {
    try {
      const [examRes, resultsRes] = await Promise.all([
        examsAPI.getExamById(examId),
        examsAPI.getExamResults ? examsAPI.getExamResults(examId) : Promise.resolve({ data: [] }),
      ]);
      setExam(examRes.data);
      setResults(resultsRes.data || []);
    } catch (err) {
      setError('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    // Implement CSV/PDF export if needed
    alert('Export functionality coming soon');
  };

  const columns = [
    { key: 'studentName', title: 'Student Name', sortable: true },
    { key: 'studentId', title: 'Student ID' },
    { key: 'marks', title: `Marks (Max: ${exam?.maxMarks || 100})`, render: (val) => val ?? '-' },
    {
      key: 'percentage',
      title: 'Percentage',
      render: (_, row) => (row.marks ? ((row.marks / exam?.maxMarks) * 100).toFixed(1) + '%' : '-'),
    },
    {
      key: 'grade',
      title: 'Grade',
      render: (_, row) => {
        if (!row.marks) return '-';
        const percent = (row.marks / exam?.maxMarks) * 100;
        if (percent >= 90) return 'A+';
        if (percent >= 80) return 'A';
        if (percent >= 70) return 'B';
        if (percent >= 60) return 'C';
        if (percent >= 50) return 'D';
        return 'F';
      },
    },
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Exams', path: '/exams' },
    { label: exam?.name || 'Results' },
  ];

  if (loading) return <div className="exams-page"><p>Loading...</p></div>;

  return (
    <div className="exams-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/exams')} icon={<IoArrowBack />}>Back to Exams</Button>
        <div className="header-actions">
          <Button variant="outline" onClick={handleExport} icon={<IoDownload />}>Export</Button>
        </div>
        <h1>Results for {exam?.name}</h1>
      </div>
      {error && <Alert type="error" message={error} />}
      <Card>
        <Table columns={columns} data={results} emptyMessage="No results available" />
      </Card>
    </div>
  );
};

export default ExamResultsPage;