import axiosInstance from './axiosConfig';

export const feeManagementAPI = {
  /**
   * Get all student fee records (dynamic, based on enrollments)
   * @param {object} params - Query parameters (e.g., status, studentId)
   * @returns {Promise} Axios response with array of fee records
   */
  getAllFees: (params) => {
    return axiosInstance.get('/student-fees', { params });
  },

  /**
   * Record a fee payment for a student and course
   * @param {object} data - Payment data (studentId, courseId, amount, paymentMethod, referenceNumber, date)
   * @returns {Promise} Axios response with payment confirmation
   */
  recordPayment: (data) => {
    return axiosInstance.post('/student-fees/pay', data);
  },

  /**
   * Get fee summary statistics (total collected, outstanding, counts)
   * @returns {Promise} Axios response with summary object
   */
  getFeeSummary: () => {
    return axiosInstance.get('/fee-summary');
  },
};