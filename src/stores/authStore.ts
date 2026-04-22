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
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000);

          console.log(`Calling API: ${API_BASE_URL}/api/accounts/login/`);
          const response = await fetch(`${API_BASE_URL}/api/accounts/login/`, {
            method: 'POST',
            headers: {
                  "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: email,
              password: password,
            }),
            signal: controller.signal,
          });

          clearTimeout(timeoutId);
          const data = await response.json();
          console.log('API Response received:', data);

          if (!response.ok) {
            console.error('API Error Response:', data);
            throw new Error(data.message || 'Login failed');
          }

          if (data.token) {
            localStorage.setItem(AUTH_TOKEN_KEY, data.token);
          }

          // Role normalization
          let role = (data.user?.role || data.role || 'hotel_admin').toLowerCase();
          
          // Map potential variations from API to UserRole type
          if (role === 'superadmin' || role === 'super_admin') role = 'super_admin';
          else if (role === 'hoteladmin' || role === 'hotel_admin') role = 'hotel_admin';
          else if (role === 'restaurantadmin' || role === 'restaurant_admin') role = 'restaurant_admin';
          else if (role === 'staff' || role === 'employee') role = 'staff';
          else if (role === 'manager') role = 'manager';
          else if (role === 'receptionist') role = 'receptionist';
          else if (role === 'vendor') role = 'vendor';
          else if (role === 'org_owner' || role === 'organizationadmin' || role === 'organization_admin')
          role = 'org_owner';     
          else role = 'hotel_admin'; // Default fallback

          // Prioritize data from API if available
          const user = {
            id: data.user?.id || data.id || email,
            email: data.user?.email || data.email || email,
            name: data.user?.name || data.name || email,
            role: role as UserRole,
            hotelId: data.user?.hotelId || data.hotelId || data.hotel_id,
            createdAt: data.user?.createdAt || data.createdAt || new Date().toISOString(),
            mobile:data.user?.mobile || data.mobile || data.phone || null,
            organizations:data.organization?.name || data.organization || [],
            organizationId:data.organization?.id || data.organizationId || data.organization_id || null,
            bussinessType:data.organization?.business_type || data.bussiness_type || null,
          };

          console.log('User logged in successfully via API:', user);
          set({ user, isAuthenticated: true, isLoading: false });
          return true;
        } catch (error) {
          console.warn('API connection failed or returned error. Checking demo mode:', error instanceof Error ? error.message : error);
          
          // Fallback to demo users ONLY if it's a network error or if the user exists in demo data
          const matchedUser = Object.values(demoUsers).find((u) => u.email === email);
          
          if (matchedUser) {
            console.log('Matched demo user found, logging in via demo mode:', matchedUser);
            await new Promise((resolve) => setTimeout(resolve, 500));
            set({ user: matchedUser, isAuthenticated: true, isLoading: false });
            return true;
          }
          
          console.error('Login failed: No API response and no matching demo user.');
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
          } catch (logoutError) {
            console.warn('Logout API failed:', logoutError);
          }
        }
        localStorage.removeItem(AUTH_TOKEN_KEY);
        set({ user: null, isAuthenticated: false });
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
      },

      switchRole: (role: UserRole) => {
        set({ user: demoUsers[role] });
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