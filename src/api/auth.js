import axiosInstance from './axiosConfig';

export const authAPI = {
  // Authenticate user (admin, teacher, staff)
  login: (credentials) => {
    return axiosInstance.post('/auth/login', credentials);
  },
  
  // Register a new user (student, teacher, or admin)
  register: (userData) => {
    return axiosInstance.post('/auth/register', userData);
  },
  
  // Request password reset link
  forgotPassword: (email) => {
    return axiosInstance.post('/auth/forgot-password', { email });
  },
  
  // Reset password using token
  resetPassword: (token, password) => {
    return axiosInstance.post('/auth/reset-password', { token, password });
  },
  
  // Logout current user
  logout: () => {
    return axiosInstance.post('/auth/logout');
  },
  
  // Change password while logged in
  changePassword: (oldPassword, newPassword) => {
    return axiosInstance.post('/auth/change-password', { oldPassword, newPassword });
  },
  
  // Verify email address
  verifyEmail: (token) => {
    return axiosInstance.post('/auth/verify-email', { token });
  },
  
  // Get current authenticated user's profile
  getProfile: () => {
    return axiosInstance.get('/auth/profile');
  },
  
  // Update user profile
  updateProfile: (data) => {
    return axiosInstance.put('/auth/profile', data);
  }
};