import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
import { getDeviceId, getDeviceInfo } from '@/utils/deviceFingerprint';
 
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  pendingToken: string | null;
  pendingEmail: string | null;
  tempSession: { user: User; token: string; orgId: string | null; branchId: string | null; pendingDeviceName: string } | null;
  login: (email: string, password: string) => Promise<boolean | 'PENDING_APPROVAL'>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  resetLoading: () => void;
  completeLogin: () => void;
  cancelPendingLogin: () => void;
  setPendingLogin: (token: string, email: string) => void;
  clearPendingLogin: () => void;
  setLoginApproved: (userData: any) => void;
}
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const AUTH_TOKEN_KEY = 'auth-token';
const ACTIVE_ORG_KEY = 'organization_id';

// Detect real device/browser name from User Agent
const getRealDeviceName = (): string => {
  const ua = navigator.userAgent;
  let browser = 'Browser';
  let os = 'Unknown OS';

  // Browser detection
  if (ua.includes('Edg/')) browser = 'Edge';
  else if (ua.includes('OPR/') || ua.includes('Opera')) browser = 'Opera';
  else if (ua.includes('Chrome/') && !ua.includes('Chromium')) browser = 'Chrome';
  else if (ua.includes('Firefox/')) browser = 'Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome')) browser = 'Safari';

  // OS detection
  if (ua.includes('iPhone')) os = 'iPhone';
  else if (ua.includes('iPad')) os = 'iPad';
  else if (ua.includes('Android')) {
    const model = ua.match(/Android[^;]*;\s*([^)]+)\)/)?.[1]?.trim();
    os = model ? model : 'Android';
  }
  else if (ua.includes('Windows NT 11')) os = 'Windows 11';
  else if (ua.includes('Windows NT 10')) os = 'Windows 10';
  else if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS X')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';

  return `${browser} - ${os}`;
};

// Get approximate IP (client-side only gets local, real IP via backend ideally)
const getClientIp = (): string => '(detecting...)';

 
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      tempSession: null,
      pendingToken: null,
      pendingEmail: null,

      // 🔥 LOGIN FUNCTION
      login: async (email: string, password: string) => {
        set({ isLoading: true });
        const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

        // 🛠️ MOCK LOGIN FOR DEVELOPMENT
        const mockUsers: Record<string, any> = {
          'superadmin@hms.com': { role: 'super_admin', name: 'Super Admin', id: 'mock-sa-1' },
          'hoteladmin@hms.com': { role: 'hotel_admin', name: 'Hotel Admin', id: 'mock-ha-1' },
          'manager@hms.com': { role: 'manager', name: 'Hotel Manager', id: 'mock-hm-1' },
          'staff@hms.com': { role: 'staff', name: 'Hotel Staff', id: 'mock-st-1' },
          'receptionist@hms.com': { role: 'receptionist', name: 'Receptionist', id: 'mock-re-1' },
          'vendor@hms.com': { role: 'vendor', name: 'Vendor User', id: 'mock-vn-1' },
          'hr@hms.com': { role: 'hr', name: 'HR Manager', id: 'mock-hr-1' },
        };

        let mock = mockUsers[email.toLowerCase()];
        if (!mock && USE_MOCK) {
          // Dynamic mock login support for admin impersonation
          const namePart = email.split('@')[0];
          const displayName = namePart.charAt(0).toUpperCase() + namePart.slice(1).replace(/[-_.]/g, ' ');
          mock = { 
            role: 'hotel_admin', 
            name: displayName + ' (Admin)', 
            id: `mock-dynamic-${Date.now()}` 
          };
        }

        if (USE_MOCK && mock) {
          const user: User = {
            id: mock.id,
            email: email.toLowerCase(),
            name: mock.name,
            role: mock.role,
            hotelId: 'mock-hotel-1',
            organization_id: 'mock-org-1',
            createdAt: new Date().toISOString(),
            mobile: '1234567890',
            organizations: 'Mock Organization',
            organizationId: 'mock-org-1',
            bussinessType: 'Hotel',
          };

          const token = 'mock-token-' + mock.role;
          const orgId = 'mock-org-1';
          const branchId = 'mock-hotel-1';

          // Super admin bypasses device authorization entirely
          // Intercept device authorization check only for non-super-admin roles
          if (user.role !== 'super_admin' && user.role === 'hotel_admin') {
            const reqsStr = localStorage.getItem('hms-device-requests-v2');
            let reqs: Record<string, any[]> = {};
            if (reqsStr) {
              try { reqs = JSON.parse(reqsStr); } catch (e) { console.error(e); }
            }

            const userRequests = reqs[user.id] || [];
            const hasApprovedDevice = userRequests.some(d => d.status === 'Approved');

            if (!hasApprovedDevice) {
              // Auto-approve first device
              const initialDevice = {
                id: `dev-${user.id}-init`,
                deviceName: getRealDeviceName(),
                ipAddress: getClientIp(),
                status: 'Approved',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              };
              reqs[user.id] = [initialDevice];
              localStorage.setItem('hms-device-requests-v2', JSON.stringify(reqs));
              
              localStorage.setItem(AUTH_TOKEN_KEY, token);
              localStorage.setItem(ACTIVE_ORG_KEY, orgId);
              localStorage.setItem('active-branch-id', branchId);

              set({
                user,
                isAuthenticated: true,
                isLoading: false,
                tempSession: null
              });
              return true;
            } else {
              // Already has an approved device. So this login is a second device.
              const hasPendingDevice = userRequests.some(d => d.status === 'Pending');
              const pendingDeviceName = getRealDeviceName();

              if (!hasPendingDevice) {
                const newPendingDevice = {
                  id: `dev-${Date.now()}`,
                  deviceName: pendingDeviceName,
                  ipAddress: getClientIp(),
                  status: 'Pending',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                };
                reqs[user.id] = [...userRequests, newPendingDevice];
                localStorage.setItem('hms-device-requests-v2', JSON.stringify(reqs));
              }

              set({
                tempSession: { user, token, orgId, branchId, pendingDeviceName },
                isLoading: false
              });
              return 'PENDING_APPROVAL';
            }
          }

          localStorage.setItem(AUTH_TOKEN_KEY, token);
          localStorage.setItem(ACTIVE_ORG_KEY, orgId);
          localStorage.setItem('active-branch-id', branchId);

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        }

        if (USE_MOCK) {
          set({ isLoading: false });
          return false;
        }

        try {
          const deviceId = getDeviceId();
          const deviceInfo = getDeviceInfo();
          
          const response = await fetch(`${API_BASE_URL}/api/accounts/login/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
              email, 
              password,
              device_id: deviceId,
              device_info: deviceInfo
            }),
          });

          const data = await response.json();
          console.log('✅ LOGIN RESPONSE:', data);

          // Check if waiting for approval — but skip this check for super_admin
          const responseRole = (data.user?.role || data.role || '').toLowerCase();
          const isSuperAdmin = responseRole.includes('super');
          if (data.status === 'waiting_for_approval' && !isSuperAdmin) {
            set({
              pendingToken: data.pending_token,
              pendingEmail: email,
              isLoading: false
            });
            return 'PENDING_APPROVAL';
          }

          if (!response.ok) {
            throw new Error(data.message || 'Login failed');
          }

          const token = data.token || data.access || 'api-token';

          // 2️⃣ Robust Org ID Extraction (Fix for 403)
          let orgId =
            data.organization?.id ||   
            data.organization_id ||
            data.org_id ||
            data.user?.organization_id ||
            data.user?.organization?.id ||
            (typeof data.user?.organization === 'string' || typeof data.user?.organization === 'number' ? data.user.organization : null) ||
            data.user?.org_id ||
            data.user?.hotel?.organization_id || 
            data.user?.hotel?.organization?.id;

          // Convert to string if it's a number
          if (orgId !== null && orgId !== undefined) {
            orgId = String(orgId);
          }

          // 2.5️⃣ Branch ID Extraction (Hotel/Restaurant ID)
          let branchId = 
            data.assigned_branch?.id ||   
            data.user?.assigned_branch?.id || 
            data.user?.hotel_id || 
            data.user?.hotelId || 
            data.hotel_id || 
            data.hotelId ||
            data.user?.restaurant_id ||
            data.restaurant_id ||
            data.user?.branch_id ||
            data.branch_id ||
            data.assigned_branch_id ||
            data.user?.assigned_branch;

          if (branchId && typeof branchId === 'object') {
            branchId = branchId.id;
          }

          if (branchId !== null && branchId !== undefined) {
            branchId = String(branchId);
          }

          let role = (data.user?.role || data.role || '').toLowerCase();

          if (role.includes('super')) role = 'super_admin';
          else if (role.includes('hotel')) role = 'hotel_admin';
          else if (role.includes('restaurant')) role = 'restaurant_admin';
          else if (role.includes('manager')) role = 'manager';
          else if (role.includes('reception')) role = 'receptionist';
          else if (role.includes('staff')) role = 'staff';
          else if (role.includes('vendor')) role = 'vendor';
          else if (role.includes('hr')) role = 'hr';

          const user: User = {
            id: String(data.user?.id || data.id || email).toLowerCase(),
            email: data.user?.email || data.email || email,
            name: data.user?.name || data.name || email,
            role: role as User['role'],
            hotelId: data.user?.hotelId || data.hotelId || data.hotel_id,
            organization_id: orgId,
            createdAt: data.user?.createdAt || data.createdAt || new Date().toISOString(),
            mobile: data.user?.mobile || data.mobile || data.phone || null,
            organizations: data.organization?.name || data.organization || [],
            organizationId: orgId,
            bussinessType: data.organization?.business_type || data.bussiness_type || null,
            hotel_details: data.user?.hotel_details || data.hotel_details || null,
          };

          // Store device ID
          localStorage.setItem('device_id', deviceId);
          
          // Normal login success
          localStorage.setItem(AUTH_TOKEN_KEY, token);
          if (orgId) {
            localStorage.setItem(ACTIVE_ORG_KEY, orgId);
            localStorage.setItem('active-org-id', orgId);
            localStorage.setItem('orgId', orgId);
            localStorage.setItem('organization_Id', orgId);
          }
          if (branchId) {
            localStorage.setItem('active-branch-id', branchId);
            localStorage.setItem('hotelId', branchId);
            localStorage.setItem('restaurantId', branchId);
          }

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            pendingToken: null,
            pendingEmail: null
          });

          return true;
        }  catch (error) {
  console.error('Login Error:', error);

  set({
    user: null,
    isAuthenticated: false,
    isLoading: false,
  });

  return false;
}
      },

      // 🔥 LOGOUT FUNCTION
      logout: async () => {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        const deviceId = getDeviceId();

        // Fire and forget logout request
        if (token && deviceId) {
          fetch(`${API_BASE_URL}/api/accounts/logout/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ device_id: deviceId }),
          }).catch(() => {});
        }

        // 🧹 Clean up ALL keys IMMEDIATELY
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem('token');
        localStorage.removeItem(ACTIVE_ORG_KEY);
        localStorage.removeItem('active-org-id');
        localStorage.removeItem('orgId');
        localStorage.removeItem('organization_Id');
        localStorage.removeItem('active-branch-id');
        localStorage.removeItem('hotelId');
        localStorage.removeItem('restaurantId');
        localStorage.removeItem('device_id');

        set({
          user: null,
          isAuthenticated: false,
          pendingToken: null,
          pendingEmail: null
        });
        
        window.location.href = '/login';
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
        if (user.organization_id) {
          localStorage.setItem(ACTIVE_ORG_KEY, user.organization_id);
        }
      },

      completeLogin: () => {
        const { tempSession } = useAuthStore.getState() as any;
        if (!tempSession) return;

        const { user, token, orgId, branchId } = tempSession;

        localStorage.setItem(AUTH_TOKEN_KEY, token);
        if (orgId) {
          localStorage.setItem(ACTIVE_ORG_KEY, orgId);
          localStorage.setItem('active-org-id', orgId);
          localStorage.setItem('orgId', orgId);
          localStorage.setItem('organization_Id', orgId);
        }
        if (branchId) {
          localStorage.setItem('active-branch-id', branchId);
          localStorage.setItem('hotelId', branchId);
          localStorage.setItem('restaurantId', branchId);
        }

        set({
          user,
          isAuthenticated: true,
          tempSession: null,
          isLoading: false
        });
      },

      cancelPendingLogin: () => {
        const { pendingToken, pendingEmail } = useAuthStore.getState() as any;
        // Notify backend to clear the pending request
        if (pendingToken && pendingEmail) {
          fetch(`${API_BASE_URL}/api/accounts/cancel-pending-login/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pending_token: pendingToken, email: pendingEmail }),
          }).catch(() => {});
        }
        set({
          tempSession: null,
          isLoading: false,
          pendingToken: null,
          pendingEmail: null
        });
      },

      setPendingLogin: (token: string, email: string) => {
        set({
          pendingToken: token,
          pendingEmail: email
        });
      },

      clearPendingLogin: () => {
        set({
          pendingToken: null,
          pendingEmail: null
        });
      },

      setLoginApproved: (userData: any) => {
        const token = userData.token || userData.access;
        const deviceId = userData.device_id;
        
        localStorage.setItem(AUTH_TOKEN_KEY, token);
        if (deviceId) {
          localStorage.setItem('device_id', deviceId);
        }

        const orgId = userData.user?.organization_id;
        const branchId = userData.user?.hotel_id || userData.user?.hotelId;

        if (orgId) {
          localStorage.setItem(ACTIVE_ORG_KEY, orgId);
          localStorage.setItem('active-org-id', orgId);
          localStorage.setItem('orgId', orgId);
          localStorage.setItem('organization_Id', orgId);
        }
        if (branchId) {
          localStorage.setItem('active-branch-id', branchId);
          localStorage.setItem('hotelId', branchId);
          localStorage.setItem('restaurantId', branchId);
        }

        set({
          user: userData.user,
          isAuthenticated: true,
          pendingToken: null,
          pendingEmail: null,
          isLoading: false
        });
      },

      

      resetLoading: () => {
        set({ isLoading: false });
      },
    }),
    {
      name: 'hotel-auth-storage',
    }
  )
);