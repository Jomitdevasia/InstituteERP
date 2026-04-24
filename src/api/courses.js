import axiosInstance from './axiosConfig';

export const coursesAPI = {
  getAllCourses: (params) => {
    return axiosInstance.get('/courses', { params });
  },
  
  getCourseById: (id) => {
    return axiosInstance.get(`/courses/${id}`);
  },
  
  createCourse: (data) => {
    return axiosInstance.post('/courses/create', data);
  },
  
  updateCourse: (id, data) => {
    return axiosInstance.put(`/courses/${id}`, data);
  },
  
  deleteCourse: (id) => {
    return axiosInstance.delete(`/courses/${id}`);
  },
  
  getCourseLevels: () => {
    return axiosInstance.get('/courses/levels');
  },
  
  exportCourses: async (format = 'pdf') => {
    try {
      const response = await axiosInstance.get(`/courses/export/${format}`, {
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    }
  }
};