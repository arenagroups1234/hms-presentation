import apiClient from '@/api/client';

// ─── Core Types ──────────────────────────────────────────────────────────────

export interface Hotel {
  id: string;
  name: string;
  code: string;
  status: string;
}

export interface Subscription {
  id: string;
  hotel: string;
  hotel_details: Hotel;
  package_name: string;
  description: string;
  start_date: string;
  end_date: string;
  due_date: string;
  amount: string;
  no_of_repo_agents: number;
  no_of_office_staff: number;
  per_repo_agent_amount: string;
  status: string;
  is_active: boolean;
  created_by: string | null;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionPayload {
  hotel: string;
  package_name: string;
  description?: string;
  start_date: string;
  end_date: string;
  due_date: string;
  amount: number;
  no_of_repo_agents: number;
  no_of_office_staff: number;
  per_repo_agent_amount: number;
  status: string;
  is_active: boolean;
}

// ─── Legacy types expected by PlanFeatures, PlanLimits, SubscriptionPlans, PlanManagement ──

export interface PlanFeature {
  code: string;
  name: string;
  is_enabled?: boolean;
}

export interface PlanLimit {
  code: string;
  name: string;
  value?: number;
}

export interface MembershipPlan {
  id: string;
  name: string;
  code?: string;
  plan_type?: string;
  price: string | number;
  duration_days?: number;
  description?: string;
  features?: PlanFeature[];
  limits?: PlanLimit[];
  is_active?: boolean;
  packageName?: string;
  start_date?: string;
  end_date?: string;
  due_date?: string;
  status?: string;
}

export interface AvailableOptions {
  feature_codes: PlanFeature[];
  limit_codes: PlanLimit[];
}

export interface SubscriptionHistory {
  id: string;
  planName: string;
  amount: number;
  date: string;
  status: 'paid' | 'failed' | 'pending';
  invoiceUrl: string;
}

// ─── Hotel & Subscription CRUD ───────────────────────────────────────────────

export const getHotels = async (): Promise<Hotel[]> => {
  const response = await apiClient.get('/core/hotels/');
  return response.data?.results ?? response.data ?? [];
};

export const getSubscriptions = async (): Promise<Subscription[]> => {
  const response = await apiClient.get('/subscriptions/');
  return response.data?.results ?? response.data ?? [];
};

export const createSubscription = async (payload: SubscriptionPayload): Promise<Subscription> => {
  const response = await apiClient.post('/subscriptions/', payload);
  return response.data;
};

export const updateSubscription = async (id: string, payload: SubscriptionPayload): Promise<Subscription> => {
  const response = await apiClient.put(`/subscriptions/${id}/`, payload);
  return response.data;
};

export const deleteSubscription = async (id: string): Promise<void> => {
  await apiClient.delete(`/subscriptions/${id}/`);
};

// ─── Active Subscription ─────────────────────────────────────────────────────

const PLANS_LOCAL_STORAGE_KEY = 'hms-subscription-plans';

const DEFAULT_PLANS: MembershipPlan[] = [
  {
    id: 'plan-monthly',
    name: 'Monthly Plan',
    code: 'MONTHLY',
    price: 8000,
    duration_days: 30,
    description: 'Enterprise Grade Hospitality Suite for small and medium hotels.',
    is_active: true,
    features: [
      { feature_code: 'ROOM_MGMT', name: 'Room Management', is_enabled: true },
      { feature_code: 'REPORTS', name: 'Reports & Analytics', is_enabled: true },
      { feature_code: 'BILLING', name: 'Billing & Invoicing', is_enabled: true }
    ],
    limits: [
      { limit_code: 'MAX_ROOMS', name: 'Max Rooms', value: 50 },
      { limit_code: 'MAX_STAFF', name: 'Max Staff', value: 10 }
    ]
  },
  {
    id: 'plan-premium',
    name: 'Premium Plan',
    code: 'PREMIUM',
    price: 15000,
    duration_days: 30,
    description: 'Complete Hospitality Ecosystem including Restaurant POS and Inventory.',
    is_active: true,
    features: [
      { feature_code: 'ROOM_MGMT', name: 'Room Management', is_enabled: true },
      { feature_code: 'RESTAURANT', name: 'Restaurant POS', is_enabled: true },
      { feature_code: 'INVENTORY', name: 'Inventory Control', is_enabled: true },
      { feature_code: 'HRMS', name: 'Staff & HRMS', is_enabled: true },
      { feature_code: 'REPORTS', name: 'Reports & Analytics', is_enabled: true },
      { feature_code: 'BILLING', name: 'Billing & Invoicing', is_enabled: true },
      { feature_code: 'TABLE_RES', name: 'Table Reservations', is_enabled: true },
      { feature_code: 'MENU_MGMT', name: 'Menu Management', is_enabled: true }
    ],
    limits: [
      { limit_code: 'MAX_ROOMS', name: 'Max Rooms', value: 150 },
      { limit_code: 'MAX_STAFF', name: 'Max Staff', value: 30 }
    ]
  }
];

const getStoredPlans = (): MembershipPlan[] => {
  const data = localStorage.getItem(PLANS_LOCAL_STORAGE_KEY);
  if (!data) {
    localStorage.setItem(PLANS_LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_PLANS));
    return DEFAULT_PLANS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return DEFAULT_PLANS;
  }
};

const saveStoredPlans = (plans: MembershipPlan[]) => {
  localStorage.setItem(PLANS_LOCAL_STORAGE_KEY, JSON.stringify(plans));
};

export const getActiveSubscription = async () => {
  const activeHotelId = localStorage.getItem('active-branch-id') || localStorage.getItem('hotelId') || 'hotel-default';
  const localKey = `hms-active-sub-${activeHotelId}`;
  const localData = localStorage.getItem(localKey);
  
  if (localData) {
    try {
      const parsed = JSON.parse(localData);
      return parsed;
    } catch (e) {}
  }

  // Fallback to backend API if available
  try {
    const response = await apiClient.get('/subscriptions/active/');
    const d = response.data;
    const sub = {
      plan: { name: d.package_name ?? 'N/A', price: d.amount ?? 0, features: [] },
      startDate: d.start_date ?? '',
      expiryDate: d.end_date ?? '',
      daysRemaining: d.days_remaining ?? 0,
      status: d.is_active ? 'active' : 'inactive',
      raw: d,
    };
    localStorage.setItem(localKey, JSON.stringify(sub));
    return sub;
  } catch {
    return { plan: { name: 'N/A', price: 0, features: [] }, startDate: '', expiryDate: '', daysRemaining: 0, status: 'inactive', raw: null };
  }
};

export const purchaseSubscription = async (plan: MembershipPlan) => {
  const activeHotelId = localStorage.getItem('active-branch-id') || localStorage.getItem('hotelId') || 'hotel-default';
  const localKey = `hms-active-sub-${activeHotelId}`;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const expiryDate = new Date(Date.now() + (plan.duration_days || 30) * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  const featuresList = plan.features?.filter(f => f.is_enabled).map(f => f.name || f.feature_code) || [];

  const sub = {
    plan: { 
      name: plan.name, 
      price: plan.price, 
      features: featuresList, 
      code: plan.code,
      id: plan.id 
    },
    startDate: todayStr,
    expiryDate: expiryDate,
    daysRemaining: plan.duration_days || 30,
    status: 'active',
    raw: {
      package_name: plan.name,
      amount: plan.price,
      start_date: todayStr,
      end_date: expiryDate,
      is_active: true
    }
  };
  
  localStorage.setItem(localKey, JSON.stringify(sub));
  
  // Also save to history!
  const historyKey = `hms-sub-history-${activeHotelId}`;
  const historyData = localStorage.getItem(historyKey);
  const history = historyData ? JSON.parse(historyData) : [];
  history.unshift({
    id: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
    planName: plan.name,
    amount: Number(plan.price) || 0,
    date: todayStr,
    status: 'paid',
    invoiceUrl: '#'
  });
  localStorage.setItem(historyKey, JSON.stringify(history));

  return sub;
};

// ─── Subscription History ────────────────────────────────────────────────────

export const getSubscriptionHistory = async (): Promise<SubscriptionHistory[]> => {
  const activeHotelId = localStorage.getItem('active-branch-id') || localStorage.getItem('hotelId') || 'hotel-default';
  const historyKey = `hms-sub-history-${activeHotelId}`;
  const historyData = localStorage.getItem(historyKey);
  
  if (historyData) {
    try {
      return JSON.parse(historyData);
    } catch (e) {}
  }
  
  return [];
};

// ─── MembershipPlan aliases (used by SubscriptionPlans, PlanManagement, PlanFeatures, PlanLimits) ─

export const getMembershipPlans = async (): Promise<MembershipPlan[]> => {
  return getStoredPlans();
};

export const getSubscriptionPlans = getMembershipPlans;

export const createMembershipPlan = async (data: Partial<MembershipPlan>): Promise<MembershipPlan> => {
  const plans = getStoredPlans();
  const newPlan: MembershipPlan = {
    id: `plan-${Math.random().toString(36).substr(2, 9)}`,
    name: data.name ?? 'New Plan',
    code: data.code ?? 'CUSTOM',
    price: Number(data.price) || 0,
    duration_days: Number(data.duration_days) || 30,
    description: data.description ?? '',
    is_active: data.is_active ?? true,
    features: data.features || [],
    limits: data.limits || []
  };
  plans.push(newPlan);
  saveStoredPlans(plans);
  return newPlan;
};

export const updateMembershipPlan = async (id: string, data: Partial<MembershipPlan>): Promise<MembershipPlan> => {
  const plans = getStoredPlans();
  const idx = plans.findIndex(p => p.id === id);
  if (idx !== -1) {
    plans[idx] = {
      ...plans[idx],
      ...data,
      price: data.price !== undefined ? Number(data.price) : plans[idx].price,
      duration_days: data.duration_days !== undefined ? Number(data.duration_days) : plans[idx].duration_days,
    };
    saveStoredPlans(plans);
    return plans[idx];
  }
  throw new Error("Plan not found");
};

export const deleteMembershipPlan = async (id: string): Promise<void> => {
  const plans = getStoredPlans();
  const filtered = plans.filter(p => p.id !== id);
  saveStoredPlans(filtered);
};

// ─── Available Options (features & limits catalog) ───────────────────────────

export const getAvailableOptions = async (): Promise<AvailableOptions> => {
  return {
    feature_codes: [
      { code: 'ROOM_MGMT', name: 'Room Management' },
      { code: 'RESTAURANT', name: 'Restaurant POS' },
      { code: 'INVENTORY', name: 'Inventory Control' },
      { code: 'HRMS', name: 'Staff & HRMS' },
      { code: 'REPORTS', name: 'Reports & Analytics' },
      { code: 'BILLING', name: 'Billing & Invoicing' },
      { code: 'TABLE_RES', name: 'Table Reservations' },
      { code: 'MENU_MGMT', name: 'Menu Management' },
    ],
    limit_codes: [
      { code: 'MAX_ROOMS', name: 'Max Rooms' },
      { code: 'MAX_STAFF', name: 'Max Staff' },
      { code: 'MAX_HOTELS', name: 'Max Hotels' },
      { code: 'MAX_RESTAURANTS', name: 'Max Restaurants' },
    ],
  };
};
