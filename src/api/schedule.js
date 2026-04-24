import axiosInstance from './axiosConfig';

export const scheduleAPI = {
  /**
   * Get all schedule entries (optionally filtered by date)
   * @param {object} params - query parameters (e.g., { date: '2026-04-15' })
   * @returns {Promise} Array of schedule items
   */
  getAllSchedule: async (params) => {
    try {
      const response = await axiosInstance.get('/schedule', { params });
      return response;
    } catch (error) {
      console.error('Error fetching schedule:', error);
      throw error;
    }
  },

  /**
   * Get schedule for the current day
   * @returns {Promise} Array of schedule items
   */
  getTodaySchedule: async () => {
    try {
      const response = await axiosInstance.get('/schedule/today');
      return response;
    } catch (error) {
      console.error('Error fetching today\'s schedule:', error);
      throw error;
    }
  },

  /**
   * Get schedule for the current week (Monday–Sunday)
   * @returns {Promise} Object with dates as keys and arrays of schedule items
   */
  getWeeklySchedule: async () => {
    try {
      const response = await axiosInstance.get('/schedule/weekly');
      return response;
    } catch (error) {
      console.error('Error fetching weekly schedule:', error);
      throw error;
    }
  },

  /**
   * Get schedule for a specific date
   * @param {string} date - ISO date string (YYYY-MM-DD)
   * @returns {Promise} Array of schedule items for that date
   */
  getScheduleByDate: async (date) => {
    try {
      const response = await axiosInstance.get(`/schedule/date/${date}`);
      return response;
    } catch (error) {
      console.error(`Error fetching schedule for date ${date}:`, error);
      throw error;
    }
  },

  /**
   * Create a new schedule entry
   * @param {object} data - Schedule entry data (date, time, kurs, course, room, teacher, status)
   * @returns {Promise} Created schedule entry
   */
  createSchedule: async (data) => {
    try {
      const response = await axiosInstance.post('/schedule', data);
      return response;
    } catch (error) {
      console.error('Error creating schedule entry:', error);
      throw error;
    }
  },

  /**
   * Update an existing schedule entry
   * @param {number} id - Schedule entry ID
   * @param {object} data - Updated schedule data
   * @returns {Promise} Updated schedule entry
   */
  updateSchedule: async (id, data) => {
    try {
      const response = await axiosInstance.put(`/schedule/${id}`, data);
      return response;
    } catch (error) {
      console.error(`Error updating schedule entry ${id}:`, error);
      throw error;
    }
  },

  /**
   * Delete a schedule entry
   * @param {number} id - Schedule entry ID
   * @returns {Promise} Deletion confirmation
   */
  deleteSchedule: async (id) => {
    try {
      const response = await axiosInstance.delete(`/schedule/${id}`);
      return response;
    } catch (error) {
      console.error(`Error deleting schedule entry ${id}:`, error);
      throw error;
    }
  },
};