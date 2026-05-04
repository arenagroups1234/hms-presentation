import { create } from 'zustand';

interface Notification {
  id: string;
  title: string;
  message: string;
  level: string;
  is_read: boolean;
  created_at: string;
  [key: string]: any;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  setNotifications: (notifications: Notification[]) => void;
  setLoading: (loading: boolean) => void;
  fetchNotifications: () => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,

  setNotifications: (notifications) => {
    const unreadCount = notifications.filter((n) => !n.is_read).length;
    set({ notifications, unreadCount });
  },

  setLoading: (loading) => set({ loading }),

  fetchNotifications: async () => {
    const authData = localStorage.getItem('hotel-auth-storage');
    const token = localStorage.getItem('auth-token');
    const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

    if (!token || !authData) return;

    let user = null;
    try {
      const parsed = JSON.parse(authData);
      user = parsed?.state?.user;
    } catch (err) {
      console.error('Error parsing auth data', err);
      return;
    }

    const apiUrl =
      user?.role === 'super_admin'
        ? `${BASE_URL}/api/superadmin/notifications/`
        : `${BASE_URL}/api/notifications/`;

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Token ${token}`,
    };

    set({ loading: true });
    try {
      const res = await fetch(apiUrl, {
        method: 'GET',
        headers,
      });

      const data = await res.json();
      const notifications = Array.isArray(data) ? data : data?.data || data?.results || [];
      
      const unreadCount = notifications.filter((n: any) => !n.is_read).length;
      set({ notifications, unreadCount });
    } catch (err) {
      console.error('Error fetching notifications', err);
    } finally {
      set({ loading: false });
    }
  },
}));
