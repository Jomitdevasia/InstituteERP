import axiosInstance from './axiosConfig';

export const communicationAPI = {
  // Send a notification to a specific recipient
  sendNotification: (data) => axiosInstance.post('/communication/send', data),
  
  // Send bulk notifications to multiple recipients
  sendBulkNotification: (data) => axiosInstance.post('/communication/send-bulk', data),
  
  // Get notification history
  getNotificationHistory: (params) => axiosInstance.get('/communication/history', { params }),
  
  // Get a specific notification by ID
  getNotificationById: (id) => axiosInstance.get(`/communication/history/${id}`),
  
  // Get notification templates
  getTemplates: () => axiosInstance.get('/communication/templates'),
  
  // Create or update a template
  saveTemplate: (id, data) => id ? axiosInstance.put(`/communication/templates/${id}`, data) : axiosInstance.post('/communication/templates', data),
  
  // Delete a template
  deleteTemplate: (id) => axiosInstance.delete(`/communication/templates/${id}`),
  
  // Get delivery status
  getDeliveryStatus: (notificationId) => axiosInstance.get(`/communication/status/${notificationId}`),
  
  // Get communication statistics
  getStatistics: (params) => axiosInstance.get('/communication/statistics', { params }),
  
  // Export notification logs
  exportLogs: (params, format = 'pdf') => axiosInstance.get('/communication/export', { params: { ...params, format }, responseType: 'blob' }),
  
  // Bulk messaging helpers
  getStudentsByCourse: (courseId) => axiosInstance.get(`/communication/students-by-course/${courseId}`),
  getStudentsByTeacher: (teacherId) => axiosInstance.get(`/communication/students-by-teacher/${teacherId}`),
};