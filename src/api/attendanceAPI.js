import axiosInstance from './axiosConfig';

export const attendanceAPI = {
  // Get attendance records for a specific batch and date
  getAttendanceByBatch: (batchId, date) => {
    return axiosInstance.get(`/attendance/batch/${batchId}`, { params: { date } });
  },
  
  // Get attendance records for a specific student
  getStudentAttendance: (studentId, params) => {
    return axiosInstance.get(`/attendance/student/${studentId}`, { params });
  },
  
  // Mark attendance for a batch on a given date
  markAttendance: (batchId, date, attendanceData) => {
    return axiosInstance.post(`/attendance/batch/${batchId}`, { date, attendance: attendanceData });
  },
  
  // Update a single attendance record
  updateAttendance: (attendanceId, data) => {
    return axiosInstance.put(`/attendance/${attendanceId}`, data);
  },
  
  // Get attendance summary for a batch (e.g., percentage per student)
  getBatchAttendanceSummary: (batchId, startDate, endDate) => {
    return axiosInstance.get(`/attendance/batch/${batchId}/summary`, { params: { startDate, endDate } });
  },
  
  // Export attendance report for a batch (PDF/Excel)
  exportAttendance: (batchId, startDate, endDate, format = 'pdf') => {
    return axiosInstance.get(`/attendance/batch/${batchId}/export`, {
      params: { startDate, endDate, format },
      responseType: 'blob'
    });
  }
};