import axiosInstance from './axiosConfig';

export const financeAPI = {
  /**
   * Get all financial transactions (income/expense)
   * @param {object} params - Query parameters (e.g., { type, category, paymentMethod, startDate, endDate })
   * @returns {Promise} Axios response with array of transactions
   */
  getAllTransactions: (params) => {
    return axiosInstance.get('/finance/transactions', { params });
  },

  /**
   * Get a single transaction by ID
   * @param {number|string} id - Transaction ID
   * @returns {Promise} Axios response with transaction object
   */
  getTransactionById: (id) => {
    return axiosInstance.get(`/finance/transactions/${id}`);
  },

  /**
   * Create a new transaction (income or expense)
   * @param {object} data - Transaction data (date, description, amount, type, category, paymentMethod, etc.)
   * @returns {Promise} Axios response with created transaction
   */
  createTransaction: (data) => {
    return axiosInstance.post('/finance/transactions', data);
  },

  /**
   * Update an existing transaction
   * @param {number|string} id - Transaction ID
   * @param {object} data - Updated transaction data
   * @returns {Promise} Axios response with updated transaction
   */
  updateTransaction: (id, data) => {
    return axiosInstance.put(`/finance/transactions/${id}`, data);
  },

  /**
   * Delete a transaction
   * @param {number|string} id - Transaction ID
   * @returns {Promise} Axios response with deletion confirmation
   */
  deleteTransaction: (id) => {
    return axiosInstance.delete(`/finance/transactions/${id}`);
  },

  /**
   * Get financial summary (total income, expense, net balance)
   * @param {number} year - Year (e.g., 2026)
   * @param {number} month - Month (1-12, optional)
   * @returns {Promise} Axios response with summary object
   */
  getSummary: (year, month) => {
    return axiosInstance.get('/finance/summary', { params: { year, month } });
  },

  /**
   * Get monthly statistics (for charts)
   * @param {number} year - Year (e.g., 2026)
   * @returns {Promise} Axios response with array of monthly stats (income, expense, net)
   */
  getMonthlyStats: (year) => {
    return axiosInstance.get('/finance/monthly-stats', { params: { year } });
  },

  /**
   * Export transactions to PDF or Excel
   * @param {object} params - Query parameters (filters)
   * @param {string} format - Export format ('pdf' or 'xlsx')
   * @returns {Promise} Axios response with blob data
   */
  exportTransactions: (params, format = 'pdf') => {
    return axiosInstance.get('/finance/export', {
      params: { ...params, format },
      responseType: 'blob',
    });
  },
};