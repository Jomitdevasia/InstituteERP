import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { examsAPI } from '../../api/examsAPI';
import { coursesAPI } from '../../api/courses';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import { IoArrowBack } from 'react-icons/io5';
import './ExamsPages.css';

const AddExamPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    courseId: '',
    examDate: new Date().toISOString().split('T')[0],
    type: 'written',
    maxMarks: 100,
    description: ''
  });
  const [courses, setCourses] = useState([]);
  const [examTypes, setExamTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCoursesAndTypes();
    if (isEdit) {
      setFetching(true);
      examsAPI.getExamById(id)
        .then(res => setFormData(res.data))
        .catch(err => setError('Failed to load exam'))
        .finally(() => setFetching(false));
    }
  }, [id, isEdit]);

  const loadCoursesAndTypes = async () => {
    try {
      const [coursesRes, typesRes] = await Promise.all([
        coursesAPI.getAllCourses({ limit: 100 }),
        examsAPI.getExamTypes()
      ]);
      setCourses(coursesRes.data.courses || []);
      setExamTypes(typesRes.data || ['written', 'oral', 'practical', 'mixed']);
    } catch (err) {
      console.error('Failed to load data', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isEdit) {
        await examsAPI.updateExam(id, formData);
        navigate(`/exams/${id}`);
      } else {
        const response = await examsAPI.createExam(formData);
        navigate(`/exams/${response.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save exam');
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Exams', path: '/exams' },
    { label: isEdit ? 'Edit Exam' : 'Add Exam' }
  ];

  if (fetching) return <div className="exams-page"><p>Loading...</p></div>;

  return (
    <div className="exams-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/exams')} icon={<IoArrowBack />}>Back to Exams</Button>
        <h1>{isEdit ? 'Edit Exam' : 'Create New Exam'}</h1>
      </div>
      {error && <Alert type="error" message={error} />}
      <Card>
        <form onSubmit={handleSubmit} className="exam-form">
          <Input label="Exam Name" name="name" value={formData.name} onChange={handleChange} required />
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Course</label>
              <select name="courseId" value={formData.courseId} onChange={handleChange} className="select-field" required>
                <option value="">Select course</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <Input label="Exam Date" name="examDate" type="date" value={formData.examDate} onChange={handleChange} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Exam Type</label>
              <select name="type" value={formData.type} onChange={handleChange} className="select-field">
                {examTypes.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <Input label="Max Marks" name="maxMarks" type="number" value={formData.maxMarks} onChange={handleChange} required />
          </div>
          <Input label="Description" name="description" value={formData.description} onChange={handleChange} multiline rows={3} placeholder="Optional" />
          <div className="form-actions">
            <Button type="submit" variant="primary" isLoading={loading}>{isEdit ? 'Update Exam' : 'Create Exam'}</Button>
            <Button type="button" variant="outline" onClick={() => navigate('/exams')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddExamPage;