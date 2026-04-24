import axiosInstance from './axiosConfig';

export const examsAPI = {
  /**
   * Get all exams (optionally filter by upcoming, course, etc.)
   * @param {object} params - query parameters (e.g., { upcoming: true })
   * @returns {Promise} Array of exam objects
   */
  getAllExams: (params) => {
    return axiosInstance.get('/exams', { params });
  },

  /**
   * Get a single exam by ID
   * @param {number|string} id - Exam ID
   * @returns {Promise} Exam object
   */
  getExamById: (id) => {
    return axiosInstance.get(`/exams/${id}`);
  },

  /**
   * Create a new exam
   * @param {object} data - Exam data (name, examDate, type, maxMarks, course, room, participants)
   * @returns {Promise} Created exam object
   */
  createExam: (data) => {
    return axiosInstance.post('/exams', data);
  },

  /**
   * Update an existing exam
   * @param {number|string} id - Exam ID
   * @param {object} data - Updated exam data
   * @returns {Promise} Updated exam object
   */
  updateExam: (id, data) => {
    return axiosInstance.put(`/exams/${id}`, data);
  },

  /**
   * Delete an exam
   * @param {number|string} id - Exam ID
   * @returns {Promise} Deletion confirmation
   */
  deleteExam: (id) => {
    return axiosInstance.delete(`/exams/${id}`);
  },

  /**
   * Get upcoming exams (dates >= today)
   * @returns {Promise} Array of upcoming exam objects
   */
  getUpcomingExams: () => {
    return axiosInstance.get('/exams/upcoming');
  },

  /**
   * Get list of exam types (for dropdown)
   * @returns {Promise} Array of type strings (e.g., ['written', 'oral', 'practical'])
   */
  getExamTypes: () => {
    return axiosInstance.get('/exams/types');
  },

  // ========== NEW METHODS FOR RESULTS & MARKS ==========

  /**
   * Get all results for a specific exam
   * @param {number|string} examId - Exam ID
   * @returns {Promise} Array of { studentId, studentName, marks, ... }
   */
  getExamResults: (examId) => {
    return axiosInstance.get(`/exams/${examId}/results`);
  },

  /**
   * Enter or update marks for a student in a given exam
   * @param {number|string} examId - Exam ID
   * @param {number|string} studentId - Student ID
   * @param {object} marksData - { marks: number, remarks?: string }
   * @returns {Promise} Updated result object
   */
  enterMarks: (examId, studentId, marksData) => {
    return axiosInstance.post(`/exams/${examId}/marks/${studentId}`, marksData);
  },

  /**
   * Get exam summary report for a given year
   * @param {number} year - e.g., 2026
   * @returns {Promise} Object containing { totalExams, totalStudents, averageScore, passRate, chartData }
   */
  getExamSummary: (year) => {
    return axiosInstance.get('/exams/reports/summary', { params: { year } });
  },
};