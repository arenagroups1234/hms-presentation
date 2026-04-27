import axios from 'axios';

// ✅ Base URL (safe)
const BASE_URL =
  (import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ||
    'http://127.0.0.1:8000') + '/api/';

// ✅ Create instance
export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ REQUEST INTERCEPTOR (Final Fix for 403)
apiClient.interceptors.request.use(
  (config) => {
    // 🔥 Get keys from localStorage (Supporting all variants seen in code)
    const token = localStorage.getItem('auth-token') || localStorage.getItem('token');
    const orgId = localStorage.getItem('organization_id');

    // ✅ Attach token with correct format
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }

    // ✅ Attach organization ID (Critical for backend multi-tenancy)
    if (orgId) {
      config.headers['x-organization-id'] = orgId;
    }

    // 🔍 Debug log for 403 troubleshooting (Check Console)
    console.log(`📡 [${config.method?.toUpperCase()}] ${config.url}`, {
      hasToken: !!token,
      orgId: orgId
    });

    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ RESPONSE INTERCEPTOR
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      console.error('🔴 401 Unauthorized - Redirecting to login');
      localStorage.removeItem('auth-token');
      localStorage.removeItem('token');
      localStorage.removeItem('organization_id');
      window.location.href = '/login';
    }

    if (status === 403) {
      console.error('🟠 403 Forbidden - Check permissions or organization header');
    }

    return Promise.reject(error);
  }
);

export default apiClient;