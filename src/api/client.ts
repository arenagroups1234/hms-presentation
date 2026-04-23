import axios from 'axios';

// Central Axios instance
export const apiClient = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000') + '/api/', 
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor for Auth and Multi-tenancy
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth-token');
    const orgId = localStorage.getItem('organization_id'); // ✅ Updated to match requested key

    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }

    if (orgId) {
      config.headers['X-Organization-ID'] = orgId;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor for handling auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth-token');
      localStorage.removeItem('organization_id'); // ✅ Correctly removed
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
