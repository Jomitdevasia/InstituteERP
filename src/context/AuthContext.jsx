import React, { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

// Mock backend is disabled – using real backend (Render deployment)
const USE_MOCK_BACKEND = false;

// Mock URL kept for reference (not used when USE_MOCK_BACKEND is false)
const MOCK_API_URL = 'http://localhost:5000/api';

// Helper: returns full permissions object for admin
const getAdminFullPermissions = () => ({
  dashboard: { view: true, edit: true },
  students: { view: true, edit: true },
  courses: { view: true, edit: true },
  teachers: { view: true, edit: true },
  schedule: { view: true, edit: true },
  exams: { view: true, edit: true },
  fees: { view: true, edit: true },
  finance: { view: true, edit: true },
  communication: { view: true, edit: true },
  reports: { view: true, edit: true },
  profile: { view: true, edit: true },
  settings: { view: true, edit: true },
});

// Helper: ensures admin user always has the correct permission structure
const ensureAdminPermissions = (userData) => {
  if (userData.role === 'admin') {
    const fullPerms = getAdminFullPermissions();
    // Merge: backend might already send some perms (e.g., extra CRUD flags)
    userData.permissions = { ...fullPerms, ...(userData.permissions || {}) };
  } else if (!userData.permissions) {
    // For non-admin, ensure empty object to avoid errors
    userData.permissions = {};
  }
  return userData;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on app start
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('accessToken');
    
    if (storedUser && token) {
      let parsedUser = JSON.parse(storedUser);
      // Apply admin permission fix if needed (e.g., after a previous login without proper structure)
      if (parsedUser.role === 'admin') {
        const fullPerms = getAdminFullPermissions();
        parsedUser.permissions = { ...fullPerms, ...(parsedUser.permissions || {}) };
      } else if (!parsedUser.permissions) {
        parsedUser.permissions = {};
      }
      setUser(parsedUser);
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    
    try {
      let response;
      
      if (USE_MOCK_BACKEND) {
        // Mock backend (not used)
        response = await axios.post(`${MOCK_API_URL}/auth/login`, {
          email,
          password
        });
      } else {
        // Real backend – uses axiosInstance configured for the deployed API
        const { authAPI } = await import('../api/auth');
        response = await authAPI.login({ email, password });
      }
      
      let { user: userData, accessToken, refreshToken } = response.data;
      
      // Ensure admin has full permissions with correct { view: true } structure
      userData = ensureAdminPermissions(userData);
      
      // Save to localStorage
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      setIsAuthenticated(true);
      setLoading(false);
      
      return { success: true };
    } catch (error) {
      setLoading(false);
      console.error('Login error:', error);
      
      let errorMessage = 'Login failed. Please try again.';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { 
        success: false, 
        error: errorMessage 
      };
    }
  };

  const logout = async () => {
    try {
      if (!USE_MOCK_BACKEND) {
        const { authAPI } = await import('../api/auth');
        await authAPI.logout();
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const updateUser = (userData) => {
    // Re-apply admin permission structure if needed
    const updatedUser = ensureAdminPermissions({ ...userData });
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  // Update only permissions (used by Settings page)
  const updateUserPermissions = useCallback((newPermissions) => {
    setUser(prev => {
      if (!prev) return prev;
      let updated = { ...prev, permissions: newPermissions };
      // For admin, ensure the structure remains correct (e.g., if someone tries to break it)
      if (updated.role === 'admin') {
        const fullPerms = getAdminFullPermissions();
        updated.permissions = { ...fullPerms, ...newPermissions };
      }
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      loading,
      login,
      logout,
      updateUser,
      updateUserPermissions,
    }}>
      {children}
    </AuthContext.Provider>
  );
};