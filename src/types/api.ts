// utils/api.ts
import axios from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/features/auth/authSlice';
import { getBaseUrl } from '../utils/baseURL';

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 10000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Token không hợp lệ, logout
      store.dispatch(logout());
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Chuyển hướng đến login nếu không phải trang login
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;