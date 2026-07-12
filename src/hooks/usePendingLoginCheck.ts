import { useState, useEffect, useRef } from 'react';
import api from '@/api/client';
import { useAuthStore } from '@/stores/authStore';

interface PendingLoginInfo {
  hasPending: boolean;
  deviceInfo?: {
    browser: string;
    os: string;
  };
  timestamp?: string;
}

export const usePendingLoginCheck = (enabled: boolean = false) => {
  const [pendingLogin, setPendingLogin] = useState<PendingLoginInfo>({
    hasPending: false,
  });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const checkPendingLogin = async () => {
    try {
      const deviceId = localStorage.getItem('device_id');
      const params = deviceId ? { device_id: deviceId } : {};

      const response = await api.get('/accounts/check-pending-login/', { params });

      // Session was revoked — another device got approved, force logout
      if (response.data.session_revoked) {
        const { logout } = useAuthStore.getState();
        if (intervalRef.current) clearInterval(intervalRef.current);
        logout();
        return;
      }

      // Check if mid_feature has changed
      if (typeof response.data.mid_feature === 'boolean') {
        const { user, setUser } = useAuthStore.getState();
        if (user && user.hotel_details && user.hotel_details.mid_feature !== response.data.mid_feature) {
          setUser({
            ...user,
            hotel_details: {
              ...user.hotel_details,
              mid_feature: response.data.mid_feature,
            }
          });
        }
      }

      if (response.data.has_pending) {
        setPendingLogin({
          hasPending: true,
          deviceInfo: response.data.pending_device_info,
          timestamp: response.data.pending_timestamp,
        });
      } else {
        setPendingLogin({ hasPending: false });
      }
    } catch (error) {
      // 401 means token invalid — axios interceptor will handle redirect
      console.error('Error checking pending login:', error);
    }
  };

  useEffect(() => {
    if (!enabled) return;

    checkPendingLogin();
    intervalRef.current = setInterval(checkPendingLogin, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [enabled]);

  const refresh = () => {
    checkPendingLogin();
  };

  return { ...pendingLogin, refresh };
};
