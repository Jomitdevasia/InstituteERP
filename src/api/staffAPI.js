import axiosInstance from './axiosConfig';

export const staffAPI = {
  getAllStaff: (params) => {
    return axiosInstance.get('/staff', { params });
  },
  
  getStaffById: (id) => {
    return axiosInstance.get(`/staff/${id}`);
  },
  
  createStaff: (data) => {
    return axiosInstance.post('/staff/create', data);
  },
  
  updateStaff: (id, data) => {
    return axiosInstance.put(`/staff/${id}`, data);
  },
  
  deleteStaff: (id) => {
    return axiosInstance.delete(`/staff/${id}`);
  },
  
  getStaffBySubject: (subject, params) => {
    return axiosInstance.get(`/staff/subject/${subject}`, { params });
  },
  
  getStaffStatistics: () => {
    return axiosInstance.get('/staff/statistics');
  },
  
  exportStaff: async (format = 'pdf') => {
    try {
      const response = await axiosInstance.get(`/staff/export/${format}`, {
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    }
  }
};