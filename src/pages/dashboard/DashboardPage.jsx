import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { scheduleAPI } from '../../api/schedule';
import { dashboardAPI } from '../../api/dashboard';
import { examsAPI } from '../../api/examsAPI';
import axiosInstance from '../../api/axiosConfig';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import './DashboardPage.css';

const DashboardPage = () => {
  const { user } = useAuth();
  const [scheduleData, setScheduleData] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState({
    schedule: true,
    announcements: true,
    exams: true,
    activities: true,
  });

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  // Fetch today's schedule
  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const response = await scheduleAPI.getTodaySchedule();
        setScheduleData(response.data || []);
      } catch (error) {
        console.error('Failed to load schedule:', error);
        setScheduleData([
          { time: '09:00', kurs: 'Deutsch A1.2', course: '101', room: 'Schmidt', teacher: 'Schmidt', status: 'Läuft' },
          { time: '10:30', kurs: 'Deutsch B2.1', course: '203', room: 'Meyer', teacher: 'Meyer', status: 'Geplant' },
          { time: '13:00', kurs: 'Konversation', course: 'Café', room: 'Wagner', teacher: 'Wagner', status: 'Geplant' },
        ]);
      } finally {
        setLoading(prev => ({ ...prev, schedule: false }));
      }
    };
    fetchSchedule();
  }, []);

  // Fetch announcements from the new backend endpoint
  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const response = await axiosInstance.get('/announcements');
        // response.data is an array of { id, heading, description, pinned, createdAt }
        setAnnouncements(response.data);
      } catch (error) {
        console.error('Failed to load announcements:', error);
        // Fallback mock announcements (object format)
        setAnnouncements([
          { id: 1, heading: 'New German C1 course', description: 'C1 course begins next month! Enroll now.', pinned: true, createdAt: new Date().toISOString() },
          { id: 2, heading: 'Holiday Notice', description: 'Institute closed on May 1st.', pinned: false, createdAt: new Date().toISOString() },
          { id: 3, heading: 'Payment Updates', description: 'Online payment gateway is now active.', pinned: false, createdAt: new Date().toISOString() },
        ]);
      } finally {
        setLoading(prev => ({ ...prev, announcements: false }));
      }
    };
    fetchAnnouncements();
  }, []);

  // Fetch upcoming exams
  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await examsAPI.getAllExams({ upcoming: true });
        const exams = response.data || [];
        setUpcomingExams(exams.map(exam => ({
          date: exam.examDate ? new Date(exam.examDate).toLocaleDateString('de-DE', { day: '2-digit', month: 'short' }) : '',
          exam: exam.name,
          course: exam.course || exam.courseId,
          participants: exam.participants || 0,
          room: exam.room || 'TBD',
        })));
      } catch (error) {
        console.error('Failed to load exams:', error);
        setUpcomingExams([
          { date: '25. Okt', exam: 'B1 Zertifikat', course: 'B1.4', participants: 25, room: 'Halle 1' },
          { date: '02. Nov', exam: 'TestDaF', course: 'TD-Prep', participants: 42, room: 'H2' },
        ]);
      } finally {
        setLoading(prev => ({ ...prev, exams: false }));
      }
    };
    fetchExams();
  }, []);

  // Fetch recent activities
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await dashboardAPI.getRecentActivities(5);
        setRecentActivities(response.data || []);
      } catch (error) {
        console.error('Failed to load activities:', error);
        setRecentActivities([
          { name: 'Lisa Becker', activity: 'Registration A2.2', time: '5 Mins Ago' },
          { name: 'Mark Huber', activity: 'Payment received', time: 'Yesterday' },
        ]);
      } finally {
        setLoading(prev => ({ ...prev, activities: false }));
      }
    };
    fetchActivities();
  }, []);

  const scheduleColumns = [
    { key: 'time', title: 'Time' },
    { key: 'course', title: 'Course' },
    { key: 'room', title: 'Room' },
    { key: 'teacher', title: 'Teacher' },
    { key: 'status', title: 'Status' },
  ];

  const examColumns = [
    { key: 'date', title: 'Date' },
    { key: 'exam', title: 'Exam' },
    { key: 'course', title: 'Course' },
    { key: 'participants', title: 'Participants' },
    { key: 'room', title: 'Room' },
  ];

  const activityColumns = [
    { key: 'name', title: 'Name' },
    { key: 'activity', title: 'Activity' },
    { key: 'time', title: 'Time' },
  ];

  // Show loading only if any of the four sections is still loading
  const isLoading = loading.schedule || loading.announcements || loading.exams || loading.activities;

  if (isLoading) {
    return (
      <div className="dashboard-page">
        <div className="welcome-section">
          <h1>Welcome back, {user?.name || 'Admin User'}!</h1>
          <p className="dashboard-date">{formattedDate}</p>
          <p className="dashboard-role">Role: {user?.role || 'Admin'}</p>
        </div>
        <div>Loading dashboard data...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="welcome-section">
        <h1>Welcome back, {user?.name || 'Admin User'}!</h1>
        <p className="dashboard-date">{formattedDate}</p>
        <p className="dashboard-role">Role: {user?.role || 'Admin'}</p>
      </div>

      <div className="dashboard-grid">
        <Card title="My Schedule (Today)" className="schedule-card">
          <Table columns={scheduleColumns} data={scheduleData} />
        </Card>

        <Card title="News & Announcements" className="announcements-card">
          {announcements.length === 0 ? (
            <p>No announcements yet.</p>
          ) : (
            <ul className="announcements-list">
              {announcements.map(ann => (
                <li key={ann.id} className="announcement-item">
                  <h4>
                    {ann.heading}
                    {ann.pinned && <span className="pinned-icon"> 📌</span>}
                  </h4>
                  <p>{ann.description}</p>
                  <small>{new Date(ann.createdAt).toLocaleDateString()}</small>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Upcoming Exams" className="exams-card">
          <Table columns={examColumns} data={upcomingExams} />
        </Card>

        <Card title="Recent Student Activities" className="activities-card">
          <Table columns={activityColumns} data={recentActivities} />
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;