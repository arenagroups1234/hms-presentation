// 🔥 NEW FILE

import axios from 'axios';

// 🔥 USE ENV
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// 🔥 ADD TOKEN FROM LOCALSTORAGE
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth-token');

  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }

  return config;
});

// 🔥 API CALL
export const getSuperAdminDashboard = async () => {
  const response = await api.get('/api/superadmin/dashboard/');
  return response.data;
};