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
  switchRole: (role: UserRole) => void; // For demo purposes
  resetLoading: () => void;
  
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const AUTH_TOKEN_KEY = 'auth-token';
const ACTIVE_ORG_KEY = 'organization_id'; // ✅ Updated to match user request

// Demo users for different roles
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
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        console.log(`Attempting login for ${email}...`);

        try {
          const response = await fetch(`${API_BASE_URL}/api/accounts/login/`, {
            method: 'POST',
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          });

          const data = await response.json();
          console.log('API Response received:', data);

          if (!response.ok) {
            throw new Error(data.message || 'Login failed');
          }

          if (data.token) {
            localStorage.setItem(AUTH_TOKEN_KEY, data.token);
          }

          // Handle multi-tenancy: Store Organization ID if returned
          const orgId = data.user?.organization_id || data.organization_id || data.user?.organization?.id;
          if (orgId) {
            localStorage.setItem(ACTIVE_ORG_KEY, orgId);
          }

          // Role normalization
          let role = (data.user?.role || data.role || 'hotel_admin').toLowerCase();
          if (role === 'superadmin' || role === 'super_admin') role = 'super_admin';
          else if (role === 'hoteladmin' || role === 'hotel_admin') role = 'hotel_admin';
          else if (role === 'restaurantadmin' || role === 'restaurant_admin') role = 'restaurant_admin';
          else if (role === 'staff' || role === 'employee') role = 'staff';
          else if (role === 'org_owner' || role === 'organizationadmin' || role === 'organization_admin') role = 'org_owner';     
          else role = 'hotel_admin';

          const user = {
            id: data.user?.id || data.id || email,
            email: data.user?.email || data.email || email,
            name: data.user?.name || data.name || email,
            role: role as UserRole,
            hotelId: data.user?.hotelId || data.hotelId || data.hotel_id,
            organization_id: orgId,
            createdAt: data.user?.createdAt || data.createdAt || new Date().toISOString(),
          };

          set({ user, isAuthenticated: true, isLoading: false });
          return true;
        } catch (error) {
          console.warn('API connection failed, falling back to demo mode:', error);
          const matchedUser = Object.values(demoUsers).find((u) => u.email === email);
          if (matchedUser) {
            set({ user: matchedUser, isAuthenticated: true, isLoading: false });
            return true;
          }
          set({ isLoading: false });
          return false;
        }
      },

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
          } catch (e) {}
        }
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(ACTIVE_ORG_KEY); // ✅ Correctly removed
        set({ user: null, isAuthenticated: false });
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
