import React, { useState, useEffect } from 'react';
import { financeAPI } from '../../api/financeAPI';
import { feeManagementAPI } from '../../api/feeManagementAPI';
import { studentsAPI } from '../../api/students';
import { coursesAPI } from '../../api/courses';
import { teachersAPI } from '../../api/teachers';
import { reportsAPI } from '../../api/reports';
import Card from '../../components/common/Card/Card';
import StatCard from '../../components/dashboard/StatCard/StatCard';
import DonationChart from '../../components/dashboard/DonationChart/DonationChart';
import { IoPeople, IoWallet, IoBook, IoPerson, IoStatsChart } from 'react-icons/io5';
import './ReportsDashboard.css';

const ReportsDashboard = () => {
  const [financeSummary, setFinanceSummary] = useState({ totalIncome: 0, totalExpense: 0, netBalance: 0 });
  const [feeSummary, setFeeSummary] = useState({ totalCollected: 0, totalOutstanding: 0, totalDue: 0 });
  const [studentStats, setStudentStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [courseCount, setCourseCount] = useState(0);
  const [teacherCount, setTeacherCount] = useState(0);
  const [enrollmentByCourse, setEnrollmentByCourse] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [financeRes, feeRes, studentStatsRes, coursesRes, teachersRes, enrollRes, monthlyStatsRes] = await Promise.all([
        financeAPI.getSummary(),
        feeManagementAPI.getFeeSummary(),
        studentsAPI.getStudentStatistics(),
        coursesAPI.getAllCourses(),
        teachersAPI.getAllTeachers(),
        reportsAPI.getEnrollmentsByCourse(),
        financeAPI.getMonthlyStats(),
      ]);
      setFinanceSummary(financeRes.data);
      setFeeSummary(feeRes.data);
      setStudentStats(studentStatsRes.data);
      setCourseCount(coursesRes.data.total || coursesRes.data.courses?.length || 0);
      setTeacherCount(teachersRes.data.total || teachersRes.data.teachers?.length || 0);
      setEnrollmentByCourse(enrollRes.data);
      setMonthlyStats(monthlyStatsRes.data);
    } catch (error) {
      console.error('Failed to load report data', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'Total Students', value: studentStats.total, icon: <IoPeople />, color: 'gold', link: '/students' },
    { title: 'Total Teachers', value: teacherCount, icon: <IoPerson />, color: 'crimson', link: '/teachers' },
    { title: 'Total Courses', value: courseCount, icon: <IoBook />, color: 'blue', link: '/courses' },
    { title: 'Fees Collected', value: `₹${(feeSummary.totalCollected || 0).toLocaleString()}`, icon: <IoWallet />, color: 'purple', link: '/fees' },
    { title: 'Outstanding', value: `₹${(feeSummary.totalOutstanding || 0).toLocaleString()}`, icon: <IoStatsChart />, color: 'crimson', link: '/fees' },
    { title: 'Net Balance', value: `₹${(financeSummary.netBalance || 0).toLocaleString()}`, icon: <IoWallet />, color: 'gold', link: '/finance' },
  ];

  return (
    <div className="reports-dashboard">
      <div className="page-header">
        <h1>Analytics & Reports</h1>
        <p>Financial overview, student enrollment, and performance metrics</p>
      </div>
      {loading ? (
        <div className="loading-container">Loading reports...</div>
      ) : (
        <>
          <div className="stats-grid">
            {statCards.map((card, idx) => (
              <div key={idx} onClick={() => window.location.href = card.link} className="stat-card-clickable">
                <StatCard title={card.title} value={card.value} icon={card.icon} color={card.color} />
              </div>
            ))}
          </div>
          <div className="charts-row">
            <Card title="Monthly Income vs Expense" className="chart-card">
              {monthlyStats.length ? (
                <DonationChart data={monthlyStats.map(item => ({ name: item.month, income: item.income, expense: item.expense }))} type="bar" title="" />
              ) : <p>No data available</p>}
            </Card>
            <Card title="Students per Course" className="chart-card">
              {enrollmentByCourse.length ? <DonationChart data={enrollmentByCourse} type="pie" title="" /> : <p>No enrollment data</p>}
            </Card>
          </div>
          <div className="charts-row">
            <Card title="Monthly Fee Collection" className="chart-card">
              {monthlyStats.length ? (
                <DonationChart data={monthlyStats.map(item => ({ name: item.month, value: item.income }))} type="line" title="" />
              ) : <p>No data available</p>}
            </Card>
            <Card title="Financial Snapshot" className="snapshot-card">
              <div className="snapshot-list">
                <div className="snapshot-item"><span>Total Income</span><strong>₹{financeSummary.totalIncome?.toLocaleString() || 0}</strong></div>
                <div className="snapshot-item"><span>Total Expense</span><strong>₹{financeSummary.totalExpense?.toLocaleString() || 0}</strong></div>
                <div className="snapshot-item"><span>Fees Collected</span><strong>₹{feeSummary.totalCollected?.toLocaleString() || 0}</strong></div>
                <div className="snapshot-item"><span>Outstanding Fees</span><strong>₹{feeSummary.totalOutstanding?.toLocaleString() || 0}</strong></div>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportsDashboard;