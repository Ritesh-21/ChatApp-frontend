import axios from "axios";

// ✅ FIXED: Use Railway backend URL directly
const API_URL = 'https://web-production-9c04f.up.railway.app';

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

      console.log('✅ Login response:', response.data); // Debug log

      // ✅ FIXED: Backend returns { token, user }
      const { token, user } = response.data;
      
      // Store token
      localStorage.setItem('token', token);
      
      // Store user with color
      const userColor = generateUserColor();
      const userData = {
        ...user,
        color: userColor,
        loginTime: new Date().toISOString()
      };

      localStorage.setItem('currentUser', JSON.stringify(userData));
      localStorage.setItem('user', JSON.stringify(userData));

      console.log('✅ User saved to localStorage:', userData); // Debug log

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
      localStorage.removeItem('token');
    }
  },

  fetchCurrentUser: async () => {
    try {
      const response = await api.get('/auth/getcurrentuser');
      
      const userColor = generateUserColor();
      const userData = {
        ...response.data,
        color: userColor
      };
      
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('currentUser', JSON.stringify(userData));
      
      return userData;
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
        const user = JSON.parse(currentUserStr);
        console.log('✅ getCurrentUser from currentUser:', user); // Debug log
        return user;
      } else if (userStr) {
        const userData = JSON.parse(userStr);
        console.log('✅ getCurrentUser from user:', userData); // Debug log
        return userData;
      }
      console.log('❌ No user found in localStorage'); // Debug log
      return null;
    } catch (error) {
      console.error('❌ Error parsing user:', error); // Debug log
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

