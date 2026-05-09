import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  switchRole: (role: UserRole) => void;
  resetLoading: () => void;
  
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const AUTH_TOKEN_KEY = 'auth-token';
const ACTIVE_ORG_KEY = 'organization_id';

// Demo users
const demoUsers: Record<UserRole, User> = {
  super_admin: {
    id: '1',
    email: 'superadmin@hotel.com',
    name: 'John Super Admin',
    role: 'super_admin',
    createdAt: '2024-01-01',
  },
  hotel_admin: {
    id: '2',
    email: 'admin@grandhotel.com',
    name: 'Sarah Hotel Admin',
    role: 'hotel_admin',
    hotelId: 'hotel-1',
    createdAt: '2024-01-15',
  },
  manager: {
    id: '3',
    email: 'manager@grandhotel.com',
    name: 'Mike Manager',
    role: 'manager',
    hotelId: 'hotel-1',
    createdAt: '2024-02-01',
  },
  receptionist: {
    id: '4',
    email: 'reception@grandhotel.com',
    name: 'Emily Receptionist',
    role: 'receptionist',
    hotelId: 'hotel-1',
    createdAt: '2024-02-15',
  },
  staff: {
    id: '5',
    email: 'staff@grandhotel.com',
    name: 'Tom Staff',
    role: 'staff',
    hotelId: 'hotel-1',
    createdAt: '2024-03-01',
  },
  vendor: {
    id: '6',
    email: 'vendor@supplies.com',
    name: 'Lisa Vendor',
    role: 'vendor',
    createdAt: '2024-03-15',
  },
  restaurant_admin: {
    id: '7',
    email: 'restaurant@hotel.com',
    name: 'Raj Restaurant Admin',
    role: 'restaurant_admin',
    hotelId: 'hotel-1',
    createdAt: '2024-04-01',
  },
  org_owner: {
    id: '8',
    email: 'orgadmin@company.com',
    name: 'Organization Admin',
    role: 'org_owner',
    createdAt: '2024-04-10',
  },  hr: {
    id: '9',
    email: 'hr@hotel.com',
    name: 'Helen HR',
    role: 'hr',
    hotelId: 'hotel-1',
    createdAt: '2024-05-01',
  },};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      // 🔥 LOGIN FUNCTION
      login: async (email: string, password: string) => {
        set({ isLoading: true });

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
          let role = (data.user?.role || data.role || 'hotel_admin').toLowerCase();
          if (role.includes('super')) role = 'super_admin';
          else if (role.includes('hotel')) role = 'hotel_admin';
          else if (role.includes('restaurant')) role = 'restaurant_admin';
          else if (role.includes('org')) role = 'org_owner';
          else if (role.includes('staff')) role = 'staff';

          const user: User = {
            id: data.user?.id || data.id || email,
            email: data.user?.email || data.email || email,
            name: data.user?.name || data.name || email,
            role: role as UserRole,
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
        } catch (error) {
          console.warn('⚠️ API login failed, check server connection', error);
          
          // Fallback to demo users for UI testing
          const matchedUser = Object.values(demoUsers).find((u) => u.email === email);
          if (matchedUser) {
            set({ user: matchedUser, isAuthenticated: true, isLoading: false });
            return true;
          }

          set({ isLoading: false });
          return false;
        }
      },

      // 🔥 LOGOUT FUNCTION
      logout: async () => {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);

        if (token) {
          try {
            await fetch(`${API_BASE_URL}/api/accounts/logout/`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Token ${token}`,
              },
            });
          } catch (e) {
            console.warn('Logout API failed');
          }
        }

        // 🧹 Clean up ALL keys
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

      switchRole: (role: UserRole) => {
        const user = demoUsers[role];
        set({ user });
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