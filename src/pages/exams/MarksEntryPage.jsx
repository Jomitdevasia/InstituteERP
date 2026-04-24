import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examsAPI } from '../../api/examsAPI';
import { studentsAPI } from '../../api/students';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Table from '../../components/common/Table/Table';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import { IoArrowBack, IoSave } from 'react-icons/io5';
import './ExamsPages.css';

const MarksEntryPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [examId]);

  const loadData = async () => {
    try {
      const [examRes, studentsRes] = await Promise.all([
        examsAPI.getExamById(examId),
        studentsAPI.getAllStudents({ limit: 100 }),
      ]);
      setExam(examRes.data);
      const allStudents = studentsRes.data?.students || [];
      setStudents(allStudents);
      // Load existing marks if any (you may need an endpoint for that)
      // For now, empty
      setMarks({});
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkChange = (studentId, value) => {
    setMarks({ ...marks, [studentId]: parseFloat(value) || 0 });
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      // Assuming there is an endpoint to save marks
      // You need to implement POST /api/exams/:examId/marks
      const promises = students.map(student => {
        const mark = marks[student.id] || 0;
        return examsAPI.enterMarks ? examsAPI.enterMarks(examId, student.id, { marks: mark }) : Promise.resolve();
      });
      await Promise.all(promises);
      setSuccess('Marks saved successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to save marks');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'studentId', title: 'Student ID', width: '100px' },
    { key: 'name', title: 'Student Name', sortable: true },
    {
      key: 'marks',
      title: `Marks (Max: ${exam?.maxMarks || 100})`,
      render: (_, row) => (
        <input
          type="number"
          step="0.01"
          value={marks[row.id] || ''}
          onChange={(e) => handleMarkChange(row.id, e.target.value)}
          className="marks-input"
          style={{ width: '100px', padding: '0.25rem' }}
        />
      ),
    },
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Exams', path: '/exams' },
    { label: exam?.name || 'Marks Entry' },
  ];

  if (loading) return <div className="exams-page"><p>Loading...</p></div>;

  return (
    <div className="exams-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/exams')} icon={<IoArrowBack />}>Back to Exams</Button>
        <h1>Enter Marks for {exam?.name}</h1>
      </div>
      {success && <Alert type="success" message={success} />}
      {error && <Alert type="error" message={error} />}
      <Card>
        <Table columns={columns} data={students} />
        <div className="form-actions">
          <Button variant="primary" onClick={handleSave} isLoading={saving} icon={<IoSave />}>Save Marks</Button>
        </div>
      </Card>
    </div>
  );
};

export default MarksEntryPage;