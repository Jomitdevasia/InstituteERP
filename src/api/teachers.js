import axiosInstance from './axiosConfig';

export const teachersAPI = {
  getAllTeachers: (params) => axiosInstance.get('/teachers', { params }),
  getTeacherById: (id) => axiosInstance.get(`/teachers/${id}`),
  createTeacher: (data) => axiosInstance.post('/teachers/create', data),
  updateTeacher: (id, data) => axiosInstance.put(`/teachers/${id}`, data),
  deleteTeacher: (id) => axiosInstance.delete(`/teachers/${id}`),
  exportTeachers: async (format = 'pdf') => {
    try {
      const response = await axiosInstance.get(`/teachers/export/${format}`, {
        responseType: 'blob',
      });
      return response;
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    }
  },
};