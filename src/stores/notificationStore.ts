import { create } from 'zustand';
import apiClient from '@/api/client';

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
    if (!authData) return;

    let user = null;
    try {
      const parsed = JSON.parse(authData);
      user = parsed?.state?.user;
    } catch (err) {
      console.error('Error parsing auth data', err);
      return;
    }

    const apiUrl = '/communication/notifications/';

    set({ loading: true });
    try {
      const res = await apiClient.get(apiUrl);
      const data = res.data;
      let notifications = Array.isArray(data) ? data : data?.data || data?.results || [];
      
      if (user && (user.role === 'super_admin' || user.is_superuser)) {
        notifications = notifications.filter((n: any) => String(n.created_by) !== String(user.id) && n.created_by_name !== user.name);
      }

      const unreadCount = notifications.filter((n: any) => !n.is_read).length;
      set({ notifications, unreadCount });
    } catch (err) {
      console.error('Error fetching notifications', err);
    } finally {
      set({ loading: false });
    }
  },
}));
