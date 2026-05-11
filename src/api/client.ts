 import axios from 'axios';

// ✅ Base URL
const BASE_URL =
  (import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '') + '/api/';

// ✅ Axios instance
export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ REQUEST INTERCEPTOR
apiClient.interceptors.request.use(
  (config) => {
    const headers = new axios.AxiosHeaders(config.headers || {});
    config.headers = headers;

    // 🔐 Token
    const token =
      localStorage.getItem('auth-token') ||
      localStorage.getItem('token');

    // 🏢 Organization ID
    const orgId =
      localStorage.getItem('organization_id') ||
      localStorage.getItem('orgId') ||
      localStorage.getItem('active-org-id') ||
      localStorage.getItem('organization_Id');

    // 🏨 Branch / Hotel ID
    const branchId =
      localStorage.getItem('active-branch-id') ||
      localStorage.getItem('hotelId');

    // 🍽️ Restaurant ID
    const restaurantId = localStorage.getItem('restaurantId');

    // ✅ Authorization Header
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }

    // ✅ Organization Header
    if (
      orgId &&
      orgId !== 'null' &&
      orgId !== 'undefined'
    ) {
      const orgValue = String(orgId);

      // ONLY ONE HEADER
      config.headers['X-Organization-Id'] = orgValue;

      // Optional query param
      if (
        config.method?.toLowerCase() === 'get' &&
        !config.params?.organization
      ) {
        config.params = {
          ...(config.params || {}),
          organization: orgValue,
        };
      }
    }

    // ✅ Hotel Header
    if (
      branchId &&
      branchId !== 'null' &&
      branchId !== 'undefined'
    ) {
      const branchValue = String(branchId);

      // ONLY ONE HEADER
      config.headers['X-Hotel-Id'] = branchValue;
    }

    // ✅ Restaurant Header
    if (
      restaurantId &&
      restaurantId !== 'null' &&
      restaurantId !== 'undefined'
    ) {
      config.headers['X-Restaurant-Id'] = String(restaurantId);
    }

    // 🔍 Debug Logs
    console.log(
      `📡 [${config.method?.toUpperCase()}] ${config.url}`,
      {
        hasToken: !!token,
        orgId,
        branchId,
        restaurantId,
        params: config.params,
      }
    );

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
      console.error(
        '🔴 401 Unauthorized - Redirecting to login'
      );

      // Clear auth data
      localStorage.removeItem('auth-token');
      localStorage.removeItem('token');
      localStorage.removeItem('organization_id');
      localStorage.removeItem('active-org-id');
      localStorage.removeItem('orgId');
      localStorage.removeItem('active-branch-id');
      localStorage.removeItem('hotelId');
      localStorage.removeItem('restaurantId');

      window.location.href = '/login';
    }

    if (status === 403) {
      console.error(
        '🟠 403 Forbidden - Permission or role issue'
      );
    }

    return Promise.reject(error);
  }
);

export default apiClient;