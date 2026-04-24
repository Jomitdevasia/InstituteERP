import axiosInstance from './axiosConfig';

export const dashboardAPI = {
  getDashboardStats: async () => {
    try {
      const response = await axiosInstance.get('/dashboard');
      // Backend returns { data: { totalStudents, totalCourses, totalPayments, totalStaff, ... } }
      const data = response?.data?.data || {};
      return {
        data: {
          totalStudents: data.totalStudents || 0,
          totalCourses: data.totalCourses || 0,
          totalPayments: data.totalPayments || 0,
          totalStaff: data.totalStaff || 0
        }
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      return { data: { totalStudents: 0, totalCourses: 0, totalPayments: 0, totalStaff: 0 } };
    }
  },
  
  getMonthlyEnrollments: async (year) => {
    try {
      const response = await axiosInstance.get('/reports/monthly-enrollments', {
        params: { year }
      });
      // Backend returns { data: [...] }
      return { data: response?.data?.data || [] };
    } catch (error) {
      console.error('Error fetching monthly enrollments:', error);
      return { data: [] };
    }
  },
  
  getStudentGrowth: async (period = 'monthly') => {
    try {
      const response = await axiosInstance.get('/reports/student-growth', {
        params: { period }
      });
      return { data: response?.data?.data || [] };
    } catch (error) {
      console.error('Error fetching student growth:', error);
      return { data: [] };
    }
  },
  
  getRecentActivities: async (limit = 10) => {
    try {
      const response = await axiosInstance.get('/dashboard/recent-activities', {
        params: { limit }
      });
      // Backend returns { data: [...] }
      return { data: response?.data?.data || [] };
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      return { data: [] };
    }
  },
  
  getUpcomingEvents: async (limit = 5) => {
    try {
      const response = await axiosInstance.get('/dashboard/upcoming-events', {
        params: { limit }
      });
      return { data: response?.data?.data || [] };
    } catch (error) {
      console.error('Error fetching upcoming events:', error);
      return { data: [] };
    }
  },
  
  getCourseStats: async () => {
    try {
      const response = await axiosInstance.get('/dashboard/course-stats');
      console.log('Course stats API Response:', response);
      // Backend returns { data: { totalCourses, activeBatches, studentsEnrolled } }
      return { data: response?.data?.data || { totalCourses: 0, activeBatches: 0, studentsEnrolled: 0 } };
    } catch (error) {
      console.error('Error fetching course stats:', error);
      return { data: { totalCourses: 0, activeBatches: 0, studentsEnrolled: 0 } };
    }
  },
  
  getDashboardTrends: async () => {
    try {
      const response = await axiosInstance.get('/dashboard/trends');
      console.log('Trends API Response:', response);
      // Backend returns { data: { students, courses, payments, attendance } }
      const trends = response?.data?.data || {};
      return {
        data: {
          students: trends.students || { positive: true, value: 0 },
          courses: trends.courses || { positive: true, value: 0 },
          payments: trends.payments || { positive: true, value: 0 },
          attendance: trends.attendance || { positive: true, value: 0 }
        }
      };
    } catch (error) {
      console.error('Error fetching dashboard trends:', error);
      return { 
        data: { 
          students: { positive: true, value: 0 }, 
          courses: { positive: true, value: 0 }, 
          payments: { positive: true, value: 0 }, 
          attendance: { positive: true, value: 0 } 
        } 
      };
    }
  }
};