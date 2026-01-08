import axios from "axios";

// Use environment variable for production
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});

// Response Interceptor for Global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Global Error handling
    if (error.response) {
      switch (error.response.status) {
        case 401: // Unauthorized
          authService.logout();
          window.location.href = '/login';
          break;
        case 403: // Access Forbidden
          // Silently handle
          break;
        case 404: // Resource not found
          // Silently handle
          break;
        case 500: // Internal server error
          // Silently handle
          break;
      }
    }
    return Promise.reject(error);
  }
);

const generateUserColor = () => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export const authService = {
  login: async (username, password) => {
    try {
      const response = await api.post('/auth/login', {
        username,
        password
      });

      // After successful login
      const userColor = generateUserColor();
      const userData = {
        ...response.data,
        color: userColor,
        loginTime: new Date().toISOString()
      };

      localStorage.setItem('currentUser', JSON.stringify(userData));
      localStorage.setItem('user', JSON.stringify(response.data));

      return {
        success: true,
        user: userData
      };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed, Please check your credentials';
      throw new Error(errorMessage);
    }
  },

  signup: async (username, email, password) => {
    try {
      const response = await api.post('/auth/signup', {
        username,
        email,
        password
      });

      return {
        success: true,
        user: response.data
      };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Signup failed, Please check your credentials';
      throw new Error(errorMessage);
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Silently handle logout error
    } finally {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('user');
    }
  },

  fetchCurrentUser: async () => {
    try {
      const response = await api.get('/auth/getcurrentuser');
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      // If unauthorized, needs to logout
      if (error.response && error.response.status === 401) {
        await authService.logout();
      }
    }
  },

  getCurrentUser: () => {
    const currentUserStr = localStorage.getItem('currentUser');
    const userStr = localStorage.getItem('user');

    try {
      if (currentUserStr) {
        return JSON.parse(currentUserStr);
      } else if (userStr) {
        const userData = JSON.parse(userStr);
        const userColor = generateUserColor();
        return {
          ...userData,
          color: userColor
        };
      }
      return null;
    } catch (error) {
      return null;
    }
  },

  isAuthenticated: () => {
    const user = localStorage.getItem('user') || localStorage.getItem('currentUser');
    return !!user;
  },

  getOnlineUsers: async () => {
    try {
      const response = await api.get('/auth/getonlineusers');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  fetchPrivateMessages: async (user1, user2) => {
    try {
      const response = await api.get(`/api/messages/private?user1=${encodeURIComponent(user1)}&user2=${encodeURIComponent(user2)}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};
