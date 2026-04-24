import axiosInstance from './axiosConfig';

export const reportsAPI = {
  // Families reports (legacy)
  getFamiliesByWard: () => axiosInstance.get('/reports/families-by-ward'),
  
  // Members reports (legacy)
  getMembersByGender: () => axiosInstance.get('/reports/members-by-gender'),
  getMemberGrowth: (year) => axiosInstance.get('/reports/member-growth', { params: { year } }),
  
  // Sacraments reports (legacy)
  getSacramentsSummary: (year) => axiosInstance.get('/reports/sacraments-summary', { params: { year } }),
  
  // Donations reports (legacy)
  getDonationsByType: (year) => axiosInstance.get('/reports/donations-by-type', { params: { year } }),
  getMonthlyDonations: (year) => axiosInstance.get('/reports/monthly-donations', { params: { year } }),
  
  // Finance reports
  getFinanceSummary: (year) => axiosInstance.get('/finance/reports/summary', { params: { year } }),
  getMonthlyFinance: (year) => axiosInstance.get('/finance/reports/monthly', { params: { year } }),
  
  // Events reports
  getEventsSummary: (year) => axiosInstance.get('/reports/events-summary', { params: { year } }),
  
  // Hall Bookings (legacy, may be empty)
  getHallBookingsRevenue: (year) => axiosInstance.get('/reports/hall-bookings-revenue', { params: { year } }),
  
  // Export report (mock)
  exportReport: (type, params, format = 'pdf') => {
    return axiosInstance.get(`/reports/export/${type}`, {
      params: { ...params, format },
      responseType: 'blob'
    });
  },

  // ============ New reports for dashboard analytics ============
  getEnrollmentsByCourse: () => axiosInstance.get('/reports/enrollments-by-course'),
};