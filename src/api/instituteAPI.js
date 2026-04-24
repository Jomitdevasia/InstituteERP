import axiosInstance from './axiosConfig';

export const instituteAPI = {
  getInstituteDetails: () => {
    return axiosInstance.get('/institute');
  },
  
  updateInstitute: (data) => {
    return axiosInstance.put('/institute/update', data);
  },
  
  getInstituteStats: () => {
    return axiosInstance.get('/institute/stats');
  },
  
  getInstituteHistory: () => {
    return axiosInstance.get('/institute/history');
  },
  
  uploadInstituteImage: (formData) => {
    return axiosInstance.post('/institute/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  // Optional: keep if you have a similar concept (e.g., holiday schedules, term dates)
  getHolidaySchedule: () => {
    return axiosInstance.get('/institute/holiday-schedule');
  },
  
  updateHolidaySchedule: (schedule) => {
    return axiosInstance.put('/institute/holiday-schedule', schedule);
  }
};