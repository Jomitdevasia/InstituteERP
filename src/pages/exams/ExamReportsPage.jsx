import React, { useState, useEffect } from 'react';
import { examsAPI } from '../../api/examsAPI';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import FeeChart from '../../components/dashboard/FeeChart/FeeChart';
import { IoArrowBack } from 'react-icons/io5';
import './ExamsPages.css';

const ExamReportsPage = () => {
  const [year, setYear] = useState(new Date().getFullYear());
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSummary();
  }, [year]);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const res = await examsAPI.getExamSummary(year);
      setSummary(res.data);
    } catch (err) {
      console.error('Failed to load exam summary', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="exams-page">
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Exams', path: '/exams' }, { label: 'Reports' }]} />
      <div className="page-header">
        <Button variant="outline" onClick={() => window.history.back()} icon={<IoArrowBack />}>Back</Button>
        <h1>Exam Reports</h1>
      </div>
      <div className="report-filters">
        <Card>
          <div className="filter-group">
            <label>Year:</label>
            <select value={year} onChange={(e) => setYear(parseInt(e.target.value))} className="select-field">
              {[2026, 2025, 2024].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <Button variant="primary" onClick={loadSummary} isLoading={loading}>Generate</Button>
          </div>
        </Card>
      </div>
      {summary && (
        <>
          <div className="report-summary">
            <Card>
              <h3>Summary</h3>
              <div className="summary-stats">
                <div className="summary-stat"><span className="stat-label">Total Exams</span><span className="stat-value">{summary.totalExams}</span></div>
                <div className="summary-stat"><span className="stat-label">Students Appeared</span><span className="stat-value">{summary.totalStudents}</span></div>
                <div className="summary-stat"><span className="stat-label">Average Score</span><span className="stat-value">{summary.averageScore?.toFixed(1)}%</span></div>
                <div className="summary-stat"><span className="stat-label">Pass Rate</span><span className="stat-value">{summary.passRate?.toFixed(1)}%</span></div>
              </div>
            </Card>
          </div>
          {summary.chartData && <FeeChart data={summary.chartData} type="bar" title="Exam Performance by Course" />}
        </>
      )}
    </div>
  );
};

export default ExamReportsPage;