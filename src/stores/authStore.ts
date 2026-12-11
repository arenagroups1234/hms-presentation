import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
import { getMockDb, enrichAdmin } from '@/data/mockDb';
import { getDeviceId } from '@/utils/deviceFingerprint';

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

const AUTH_TOKEN_KEY = 'auth-token';
const ACTIVE_ORG_KEY = 'organization_id';

const SEEDED_EMAIL_ROLES: Record<string, { role: User['role']; name: string }> = {
  'superadmin@hms.com': { role: 'super_admin', name: 'Super Admin' },
  'admin@npds.com': { role: 'super_admin', name: 'Super Admin' },
  'hoteladmin@hms.com': { role: 'hotel_admin', name: 'Rajeshwar Mehta' },
  'restaurantadmin@hms.com': { role: 'restaurant_admin', name: 'Chef Vikram Kapoor' },
  'restaurant@hms.com': { role: 'restaurant_admin', name: 'Chef Vikram Kapoor' },
  'manager@hms.com': { role: 'manager', name: 'Ananya Verma' },
  'receptionist@hms.com': { role: 'receptionist', name: 'Neha Nair' },
  'hr@hms.com': { role: 'hr', name: 'Karan Malhotra' },
  'staff@hms.com': { role: 'staff', name: 'Ramesh Kumar' },
  'vendor@hms.com': { role: 'vendor', name: 'Suresh Supplies' },
};

const applySessionStorage = (token: string, orgId: string | null, branchId: string | null, deviceId: string) => {
  localStorage.setItem('device_id', deviceId);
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
  } else {
    localStorage.removeItem('active-branch-id');
    localStorage.removeItem('hotelId');
    localStorage.removeItem('restaurantId');
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      tempSession: null,
      pendingToken: null,
      pendingEmail: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const cleanEmail = email.trim().toLowerCase();
          if (!cleanEmail || !password.trim()) {
            set({ isLoading: false });
            return false;
          }

          const db = getMockDb();
          const matchedAdmin = db.admins.find(
            (a) => a.email.toLowerCase() === cleanEmail
          );

          if (matchedAdmin) {
            if (matchedAdmin.status !== 'active') {
              set({ isLoading: false });
              throw new Error('This account is suspended. Please contact your Super Admin.');
            }
            // Allow stored password or standard demo passwords for seeded users
            const isSeeded = Boolean(SEEDED_EMAIL_ROLES[cleanEmail]);
            const validPassword =
              isSeeded ||
              matchedAdmin.password === password ||
              password === 'password' ||
              password === 'Hotel@123';

            if (!validPassword) {
              set({ isLoading: false });
              return false;
            }

            const enriched = enrichAdmin(matchedAdmin, db);
            const branchId = matchedAdmin.role === 'super_admin' ? null : (matchedAdmin.hotel || 'hotel-1');
            const orgId = 'org-1';
            const deviceId = getDeviceId();
            const token = `mock-token-${matchedAdmin.id}-${Date.now()}`;

            const user: User = {
              id: matchedAdmin.id,
              email: matchedAdmin.email,
              name: matchedAdmin.name,
              role: matchedAdmin.role as User['role'],
              hotelId: branchId || undefined,
              organization_id: orgId,
              createdAt: matchedAdmin.created_at,
              mobile: matchedAdmin.mobile,
              organizations: 'Grand Hospitality Group',
              organizationId: orgId,
              bussinessType: 'Hotel',
              hotel_details: enriched.hotel_details,
            };

            applySessionStorage(token, orgId, branchId, deviceId);
            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              pendingToken: null,
              pendingEmail: null,
              tempSession: null,
            });
            return true;
          }

          // Fallback for convenience emails (e.g. admin@npds.com or demo role emails)
          const seeded = SEEDED_EMAIL_ROLES[cleanEmail];
          const inferredRole: User['role'] = seeded?.role || 'hotel_admin';
          const namePart = cleanEmail.split('@')[0];
          const displayName =
            seeded?.name ||
            namePart.charAt(0).toUpperCase() + namePart.slice(1).replace(/[-_.]/g, ' ');

          const branchId = inferredRole === 'super_admin' ? null : 'hotel-1';
          const orgId = 'org-1';
          const deviceId = getDeviceId();
          const token = `mock-token-${inferredRole}-${Date.now()}`;
          const hotelObj = db.hotels.find((h) => h.id === branchId) || db.hotels[0];

          const user: User = {
            id: `user-${inferredRole}`,
            email: cleanEmail,
            name: displayName,
            role: inferredRole,
            hotelId: branchId || undefined,
            organization_id: orgId,
            createdAt: new Date().toISOString(),
            mobile: '9876543210',
            organizations: 'Grand Hospitality Group',
            organizationId: orgId,
            bussinessType: 'Hotel',
            hotel_details: branchId && hotelObj
              ? { id: hotelObj.id, name: hotelObj.name, mid_feature: hotelObj.mid_feature }
              : null,
          };

          applySessionStorage(token, orgId, branchId, deviceId);
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            pendingToken: null,
            pendingEmail: null,
            tempSession: null,
          });
          return true;
        } catch (error) {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
          throw error;
        }
      },

      logout: async () => {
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
          pendingEmail: null,
          tempSession: null,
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
        const { tempSession } = useAuthStore.getState();
        if (!tempSession) return;

        const { user, token, orgId, branchId } = tempSession;
        applySessionStorage(token, orgId, branchId, getDeviceId());

        set({
          user,
          isAuthenticated: true,
          tempSession: null,
          isLoading: false,
        });
      },

      cancelPendingLogin: () => {
        set({
          tempSession: null,
          isLoading: false,
          pendingToken: null,
          pendingEmail: null,
        });
      },

      setPendingLogin: (token: string, email: string) => {
        set({
          pendingToken: token,
          pendingEmail: email,
        });
      },

      clearPendingLogin: () => {
        set({
          pendingToken: null,
          pendingEmail: null,
        });
      },

      setLoginApproved: (userData: any) => {
        const token = userData.token || userData.access || 'mock-token';
        const deviceId = userData.device_id || getDeviceId();
        const orgId = userData.user?.organization_id || 'org-1';
        const branchId = userData.user?.hotel_id || userData.user?.hotelId || 'hotel-1';

        applySessionStorage(token, orgId, branchId, deviceId);

        set({
          user: userData.user,
          isAuthenticated: true,
          pendingToken: null,
          pendingEmail: null,
          isLoading: false,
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
