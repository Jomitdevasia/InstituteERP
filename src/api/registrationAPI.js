import axiosInstance from './axiosConfig';

// Public endpoints – no authentication required
export const registrationAPI = {
  // Submit a new registration inquiry (public form)
  submitInquiry: (data) => {
    return axiosInstance.post('/registration/inquire', data);
  },
  
  // Get list of courses (for dropdown in the form)
  getAvailableCourses: () => {
    return axiosInstance.get('/registration/courses');
  },
  
  // Check if email/phone already has an active lead (optional)
  checkExistingLead: (email, phone) => {
    return axiosInstance.get('/registration/check', { params: { email, phone } });
  }
};

// Admin-only endpoints (require authentication)
export const registrationAdminAPI = {
  // Get all leads (with pagination, filters)
  getAllLeads: (params) => {
    return axiosInstance.get('/registration/leads', { params });
  },
  
  // Get a single lead by ID
  getLeadById: (id) => {
    return axiosInstance.get(`/registration/leads/${id}`);
  },
  
  // Update lead status (e.g., new, contacted, enrolled, converted)
  updateLeadStatus: (id, status, notes) => {
    return axiosInstance.put(`/registration/leads/${id}`, { status, notes });
  },
  
  // Delete a lead
  deleteLead: (id) => {
    return axiosInstance.delete(`/registration/leads/${id}`);
  },
  
  // Export leads to CSV/Excel
  exportLeads: (params, format = 'csv') => {
    return axiosInstance.get('/registration/leads/export', {
      params: { ...params, format },
      responseType: 'blob'
    });
  },
  
  // Get lead statistics (by status, course, month)
  getLeadStatistics: () => {
    return axiosInstance.get('/registration/statistics');
  }
};