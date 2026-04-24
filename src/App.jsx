import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/auth/LoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ContactPage from './pages/contact/ContactPage';
import MainLayout from './components/layout/MainLayout/MainLayout';
import DashboardPage from './pages/dashboard/DashboardPage';
import InstituteDetailsPage from './pages/institute/InstituteDetailsPage';
import StudentsListPage from './pages/students/StudentsListPage';
import AddStudentPage from './pages/students/AddStudentPage';
import StudentDetailsPage from './pages/students/StudentDetailsPage';
import PaymentsListPage from './pages/payments/PaymentsListPage';
import AddPaymentPage from './pages/payments/AddPaymentPage';
import './styles/global.css';
import CoursesListPage from './pages/courses/CoursesListPage';
import AddCoursePage from './pages/courses/AddCoursePage';
import CourseDetailsPage from './pages/courses/CourseDetailsPage';
import TeachersListPage from './pages/teachers/TeachersListPage';
import AddTeacherPage from './pages/teachers/AddTeacherPage';
import TeacherDetailsPage from './pages/teachers/TeacherDetailsPage';
import SchedulePage from './pages/schedule/SchedulePage';
// Exams module - correct filenames
import ExamsPage from './pages/exams/ExamsPage';              // was ExamsListPage
import AddExamPage from './pages/exams/AddExamPage';          // create exam form
import MarksEntryPage from './pages/exams/MarksEntryPage';
import ExamResultsPage from './pages/exams/ExamResultsPage';
import ExamReportsPage from './pages/exams/ExamReportsPage';

import FinanceListPage from './pages/finance/FinanceListPage';
import AddTransactionPage from './pages/finance/AddTransactionPage';
import StudentFeesPage from './pages/fees/StudentFeesPage';
// Communication module
import CommunicationPage from './pages/communication/CommunicationPage';
import ReportsDashboard from './pages/reports/ReportsDashboard';
import SettingsPage from './pages/settings/SettingsPage';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading Institute System...</p>
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <AlertProvider>
        <ThemeProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="institute" element={<InstituteDetailsPage />} />

              {/* Students */}
              <Route path="students" element={<StudentsListPage />} />
              <Route path="students/add" element={<AddStudentPage />} />
              <Route path="students/:id" element={<StudentDetailsPage />} />
              <Route path="students/:id/edit" element={<AddStudentPage />} />

              {/* Payments */}
              <Route path="payments" element={<PaymentsListPage />} />
              <Route path="payments/add" element={<AddPaymentPage />} />

              {/* Courses */}
              <Route path="courses" element={<CoursesListPage />} />
              <Route path="courses/add" element={<AddCoursePage />} />
              <Route path="courses/:id" element={<CourseDetailsPage />} />
              <Route path="courses/:id/edit" element={<AddCoursePage />} />

              {/* Teachers */}
              <Route path="teachers" element={<TeachersListPage />} />
              <Route path="teachers/add" element={<AddTeacherPage />} />
              <Route path="teachers/:id" element={<TeacherDetailsPage />} />
              <Route path="teachers/:id/edit" element={<AddTeacherPage />} />

              <Route path="schedule" element={<SchedulePage />} />
              <Route path="fees" element={<StudentFeesPage />} />
              <Route path="finance" element={<FinanceListPage />} />
              <Route path="finance/add" element={<AddTransactionPage />} />
              <Route path="finance/edit/:id" element={<AddTransactionPage />} />

              {/* Exams - all routes */}
              <Route path="/exams" element={<ExamsPage />} />
              <Route path="/exams/add" element={<AddExamPage />} />
              <Route path="/exams/:examId/marks" element={<MarksEntryPage />} />
              <Route path="/exams/:examId/results" element={<ExamResultsPage />} />
              <Route path="/exams/reports" element={<ExamReportsPage />} />

              
              <Route path="/exams/:examId/edit" element={<AddExamPage />} />

              {/* Communication & Reports & Settings */}
              <Route path="communication" element={<CommunicationPage />} />
              <Route path="reports" element={<ReportsDashboard />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </ThemeProvider>
      </AlertProvider>
    </AuthProvider>
  );
}

export default App;