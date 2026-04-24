import axiosInstance from './axiosConfig';

export const paymentsAPI = {
  getAllPayments: (params) => {
    return axiosInstance.get('/payments', { params });
  },
  
  getPaymentById: (id) => {
    return axiosInstance.get(`/payments/${id}`);
  },
  
  createPayment: (data) => {
    return axiosInstance.post('/payments/create', data);
  },
  
  updatePayment: (id, data) => {
    return axiosInstance.put(`/payments/${id}`, data);
  },
  
  deletePayment: (id) => {
    return axiosInstance.delete(`/payments/${id}`);
  },
  
  getPaymentMethods: () => {
    return axiosInstance.get('/payments/methods');
  },
  
  getPaymentReports: (type, params) => {
    return axiosInstance.get(`/reports/payments/${type}`, { params });
  },
  
  exportPayments: async (params, format = 'pdf') => {
    try {
      const response = await axiosInstance.get('/payments/export', {
        params: { ...params, format },
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    }
  },
};