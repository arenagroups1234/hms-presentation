import { create } from 'zustand';
import apiClient from '@/api/client';

export const playNotificationSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    const now = ctx.currentTime;
    
    // Tone 1: Ding
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now);
    gain1.gain.setValueAtTime(0, now);
    gain1.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    
    osc1.start(now);
    osc1.stop(now + 0.4);
    
    // Tone 2: Dong
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(659.25, now + 0.15);
    gain2.gain.setValueAtTime(0, now + 0.15);
    gain2.gain.linearRampToValueAtTime(0.3, now + 0.2);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    
    osc2.start(now + 0.15);
    osc2.stop(now + 0.6);
  } catch (error) {
    console.warn("Could not play notification sound:", error);
  }
};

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

      const previousUnread = get().unreadCount;
      const unreadCount = notifications.filter((n: any) => !n.is_read).length;
      if (unreadCount > previousUnread) {
        playNotificationSound();
      }
      set({ notifications, unreadCount });
    } catch (err) {
      console.error('Error fetching notifications', err);
    } finally {
      set({ loading: false });
    }
  },
}));
