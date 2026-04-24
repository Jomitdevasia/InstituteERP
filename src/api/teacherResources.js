import axiosInstance from './axiosConfig';

export const teacherResourcesAPI = {
  getByTeacher: (teacherId) => axiosInstance.get(`/teacher-resources/${teacherId}`),
  create: (data) => axiosInstance.post('/teacher-resources', data),
  delete: (id) => axiosInstance.delete(`/teacher-resources/${id}`),
};