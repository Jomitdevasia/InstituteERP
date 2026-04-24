import axiosInstance from './axiosConfig';

export const noticesAPI = {
  // ==================== Events ====================
  getAllEvents: (params) => {
    return axiosInstance.get('/events', { params });
  },
  
  getEventById: (id) => {
    return axiosInstance.get(`/events/${id}`);
  },
  
  createEvent: (data) => {
    return axiosInstance.post('/events/create', data);
  },
  
  updateEvent: (id, data) => {
    return axiosInstance.put(`/events/${id}`, data);
  },
  
  deleteEvent: (id) => {
    return axiosInstance.delete(`/events/${id}`);
  },
  
  // ==================== Notices / Bulletin Board ====================
  getAllNotices: (params) => {
    return axiosInstance.get('/notices', { params });
  },
  
  getNoticeById: (id) => {
    return axiosInstance.get(`/notices/${id}`);
  },
  
  createNotice: (data) => {
    return axiosInstance.post('/notices/create', data);
  },
  
  updateNotice: (id, data) => {
    return axiosInstance.put(`/notices/${id}`, data);
  },
  
  deleteNotice: (id) => {
    return axiosInstance.delete(`/notices/${id}`);
  },
  
  // Get pinned/important notices
  getPinnedNotices: () => {
    return axiosInstance.get('/notices/pinned');
  },
  
  // ==================== Reports & Utilities ====================
  getUpcomingEvents: (limit = 5) => {
    return axiosInstance.get('/events/upcoming', { params: { limit } });
  },
  
  getEventCategories: () => {
    return axiosInstance.get('/events/categories');
  },
  
  exportEvents: async (params, format = 'pdf') => {
    try {
      const response = await axiosInstance.get('/events/export', {
        params: { ...params, format },
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    }
  }
};