import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
 
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  resetLoading: () => void;
}
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const AUTH_TOKEN_KEY = 'auth-token';
const ACTIVE_ORG_KEY = 'organization_id';

 
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      // 🔥 LOGIN FUNCTION
      login: async (email: string, password: string) => {
        set({ isLoading: true });
        const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true' || !import.meta.env.VITE_API_BASE_URL;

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

        if ((password === 'admin123' || USE_MOCK) && mock) {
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

          localStorage.setItem(AUTH_TOKEN_KEY, 'mock-token-' + mock.role);
          localStorage.setItem(ACTIVE_ORG_KEY, 'mock-org-1');
          localStorage.setItem('active-branch-id', 'mock-hotel-1');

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
          const response = await fetch(`${API_BASE_URL}/api/accounts/login/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          });

          const data = await response.json();
          console.log('✅ LOGIN RESPONSE:', data);

          if (!response.ok) {
            throw new Error(data.message || 'Login failed');
          }

          // 1️⃣ Save Token
          if (data.token) {
            localStorage.setItem(AUTH_TOKEN_KEY, data.token);
          }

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

          if (orgId && orgId !== 'null' && orgId !== 'undefined') {
            console.log('🏢 Saving Organization ID:', orgId);
            localStorage.setItem(ACTIVE_ORG_KEY, orgId);
            localStorage.setItem('active-org-id', orgId);
            localStorage.setItem('orgId', orgId);
            localStorage.setItem('organization_Id', orgId);
          } else {
            console.warn('⚠️ No Organization ID found in login response', data);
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

          if (branchId && branchId !== 'null' && branchId !== 'undefined') {
            console.log('🏨 Saving Branch ID:', branchId);
            localStorage.setItem('active-branch-id', branchId);
            localStorage.setItem('hotelId', branchId);
            localStorage.setItem('restaurantId', branchId);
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
            id: data.user?.id || data.id || email,
            email: data.user?.email || data.email || email,
            name: data.user?.name || data.name || email,
            role: role as User['role'],
            hotelId: data.user?.hotelId || data.hotelId || data.hotel_id,
            organization_id: orgId,
            createdAt: data.user?.createdAt || data.createdAt || new Date().toISOString(),
            mobile:data.user?.mobile || data.mobile || data.phone || null,
            organizations:data.organization?.name || data.organization || [],
            organizationId: orgId, // Use the extracted orgId
            bussinessType:data.organization?.business_type || data.bussiness_type || null,
          };

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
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

        // Fire and forget logout request
        if (token) {
          fetch(`${API_BASE_URL}/api/accounts/logout/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Token ${token}`,
            },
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

        set({
          user: null,
          isAuthenticated: false,
        });
        
        window.location.href = '/login';
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
        if (user.organization_id) {
          localStorage.setItem(ACTIVE_ORG_KEY, user.organization_id);
        }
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