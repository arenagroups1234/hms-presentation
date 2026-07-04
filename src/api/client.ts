import axios from 'axios';
import * as mockData from '@/data/mockData';

type MockNotification = {
  id: string;
  title: string;
  message: string;
  level: string;
  is_read: boolean;
  created_at: string;
  hotelId?: string;
  type: string;
};

type StoredAuthUser = {
  role?: string;
  hotelId?: string;
} | null;

const parseJson = <T,>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch (error) {
    console.warn('Failed to parse stored JSON:', error);
    return fallback;
  }
};

// ✅ Base URL
const BASE_URL =
  (import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '') + '/api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// ✅ Axios instance
export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ MOCK INTERCEPTOR
if (USE_MOCK) {
  apiClient.interceptors.request.use(async (config) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const url = config.url || '';
    let data: unknown = null;

    // SuperAdmin Mock Endpoints
    if (url.includes('/support/inquiries/')) {
      if (config.method === 'post') {
        const payload = JSON.parse(config.data || '{}');
        const newInquiry = {
          id: `inq-${Math.random().toString(36).substr(2, 9)}`,
          fullName: payload.fullName || 'Anonymous User',
          hotelName: payload.hotelName || 'No Property',
          email: payload.email || 'no-email@example.com',
          message: payload.message || '',
          created_at: new Date().toISOString()
        };
        const inquiries = parseJson<Array<Record<string, unknown>>>(localStorage.getItem('hms-landing-inquiries'), []);
        inquiries.unshift(newInquiry);
        localStorage.setItem('hms-landing-inquiries', JSON.stringify(inquiries));
        data = newInquiry;
      } else {
        data = parseJson<Array<Record<string, unknown>>>(localStorage.getItem('hms-landing-inquiries'), [
          { id: 'inq-1', fullName: 'Ramesh Patel', hotelName: 'Royal Palace', email: 'ramesh@royalpalace.com', message: 'I want a quote for 25 rooms POS plan.', created_at: new Date().toISOString() },
          { id: 'inq-2', fullName: 'Sophia Loren', hotelName: 'Paradise Suites', email: 'sophia@paradise.com', message: 'Do you support multi-currency invoices?', created_at: new Date().toISOString() }
        ]);
      }
    } else if (url.includes('/superadmin/subscription-plans/')) {
      data = mockData.mockSubscriptionPlans;
    } else if (url.includes('/superadmin/available-options/')) {
      data = {
        feature_codes: [
          { code: 'ROOM_MGMT', name: 'Room Management' },
          { code: 'RESTAURANT', name: 'Restaurant POS' },
          { code: 'INVENTORY', name: 'Inventory Control' },
          { code: 'HRMS', name: 'Staff & HRMS' }
        ],
        limit_codes: [
          { code: 'MAX_ROOMS', name: 'Max Rooms' },
          { code: 'MAX_STAFF', name: 'Max Staff' },
          { code: 'MAX_HOTELS', name: 'Max Hotels' }
        ]
      };
    } else if (url.includes('/superadmin/stats/')) {
      data = {
        total_hotels: mockData.mockHotels.length,
        total_hotel_admins: 12,
        total_subscription_plans: mockData.mockSubscriptionPlans.length,
        total_revenue: 1250000
      };
    }
    
    // Hotel Admin Mock Endpoints
    else if (url.includes('/hotels/')) {
      data = mockData.mockHotels;
    } else if (url.includes('/rooms/')) {
      data = mockData.mockRooms;
    } else if (url.includes('/bookings/')) {
      data = mockData.mockBookings;
    } else if (url.includes('/guests/')) {
      data = mockData.mockGuests;
    } else if (url.includes('/inventory/')) {
      data = mockData.mockInventory;
    } else if (url.includes('/staff/')) {
      data = mockData.mockStaff;
    } else if (url.includes('/attendance/')) {
      data = mockData.mockAttendance;
    } else if (url.includes('/dashboard/stats/')) {
      data = mockData.mockDashboardStats;
    } else if (url.includes('/notifications/') || url.includes('/superadmin/notifications/')) {
      const localNotifs = localStorage.getItem('hms-notifications');
      let notifs: MockNotification[] = [];
      if (localNotifs) {
        notifs = parseJson<MockNotification[]>(localNotifs, []);
      } else {
        notifs = [
          { id: '1', title: 'System Update', message: 'The HMS grid has been updated to version 2.4.', level: 'info', is_read: false, created_at: new Date().toISOString(), hotelId: 'hotel-1', type: 'info' },
          { id: '2', title: 'New Booking', message: 'A new reservation has been confirmed for Grand Plaza.', level: 'success', is_read: false, created_at: new Date().toISOString(), hotelId: 'hotel-1', type: 'order' },
          { id: '3', title: 'Security Alert', message: 'Multiple failed login attempts detected in Sector 7.', level: 'warning', is_read: true, created_at: new Date().toISOString(), hotelId: 'hotel-2', type: 'inventory' }
        ];
        localStorage.setItem('hms-notifications', JSON.stringify(notifs));
      }

      const authState = parseJson<{ state?: { user?: StoredAuthUser } } | null>(localStorage.getItem('hotel-auth-storage'), null);
      const currentUser = authState?.state?.user ?? null;

      if (currentUser && currentUser.role !== 'super_admin') {
        const userHotelId = currentUser.hotelId || localStorage.getItem('active-branch-id') || 'hotel-1';
        data = notifs.filter((n) => !n.hotelId || n.hotelId === userHotelId);
      } else {
        data = notifs;
      }
    }

    // Default Fallback
    if (!data) {
      data = [];
    }

    // Return a resolved promise with the mock data to skip the actual request
    return Promise.reject({
      config,
      response: {
        data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      },
      isMock: true
    });
  }, (error) => Promise.reject(error));
}

// ✅ REQUEST INTERCEPTOR (Real Backend)
apiClient.interceptors.request.use(
  (config) => {
    const headers = new axios.AxiosHeaders(config.headers || {});
    config.headers = headers;

    const token = localStorage.getItem('auth-token') || localStorage.getItem('token');
    const orgId = localStorage.getItem('organization_id') || localStorage.getItem('active-org-id');
    const branchId = localStorage.getItem('active-branch-id') || localStorage.getItem('hotelId');

    if (token) config.headers.Authorization = `Bearer ${token}`;
    if (orgId) config.headers['X-Organization-Id'] = String(orgId);
    if (branchId) config.headers['X-Hotel-Id'] = String(branchId);

    console.log(`📡 [${config.method?.toUpperCase()}] ${config.url}`, { params: config.params });
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ RESPONSE INTERCEPTOR
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // If it's a mock response, resolve it instead of rejecting
    if (error.isMock) {
      return Promise.resolve(error.response);
    }

    const status = error.response?.status;
    if (status === 401) {
      // Don't redirect to login if we're on a public QR page
      const isPublicPage = window.location.pathname.includes('/new-order-public');
      if (!isPublicPage) {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
