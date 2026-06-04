import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Avoid sending Content-Type: application/json on GET/binary requests
  const method = (config.method || 'get').toLowerCase();
  if (method === 'get' || config.responseType === 'arraybuffer' || config.responseType === 'blob') {
    delete config.headers['Content-Type'];
  } else if (config.data && !config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isBlob = error.config?.responseType === 'blob';
    if (isBlob && error.response?.data instanceof Blob) {
      return Promise.reject(error);
    }
    const isArrayBuffer = error.config?.responseType === 'arraybuffer';
    if (isArrayBuffer && error.response?.data instanceof ArrayBuffer) {
      return Promise.reject(error);
    }
    const url = error.config?.url || '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthAttempt) {
      localStorage.removeItem('token');
      toast.error('Session expired. Please login again.');
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      toast.error('You do not have permission to perform this action.');
    } else if (error.response?.status === 500) {
      toast.error('Server error. Please try again later.');
    }
    return Promise.reject(error);
  }
);

export default api;
