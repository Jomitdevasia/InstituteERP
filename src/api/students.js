import axiosInstance from './axiosConfig';

export const studentsAPI = {
  getAllStudents: (params) => {
    return axiosInstance.get('/students', { params });
  },
  
  getStudentById: (id) => {
    return axiosInstance.get(`/students/${id}`);
  },
  
  createStudent: (data) => {
    return axiosInstance.post('/students/create', data);
  },
  
  updateStudent: (id, data) => {
    return axiosInstance.put(`/students/${id}`, data);
  },
  
  deleteStudent: (id) => {
    return axiosInstance.delete(`/students/${id}`);
  },
  
  getStudentCourses: (id, params) => {
    return axiosInstance.get(`/students/${id}/courses`, { params });
  },
  
  getStudentPayments: (id, params) => {
    return axiosInstance.get(`/students/${id}/payments`, { params });
  },
  
  exportStudents: async (format = 'pdf') => {
    try {
      const response = await axiosInstance.get(`/students/export/${format}`, {
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    }
  },

  getStudentStatistics: () => {
    return axiosInstance.get('/students/statistics');
  }
};