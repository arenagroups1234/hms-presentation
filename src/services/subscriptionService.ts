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
  days_remaining?: number;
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

// ─── Active Subscription (API-first) ─────────────────────────────────────────

/**
 * Normalise a backend Subscription record into the shape MyPlans.tsx expects.
 */
const normaliseActiveSub = (d: Subscription & { days_remaining?: number }) => ({
  plan: {
    name: d.package_name ?? 'N/A',
    price: d.amount ?? 0,
    features: [],
    billingCycle: 'Monthly',
  },
  startDate: d.start_date ?? '',
  expiryDate: d.end_date ?? '',
  daysRemaining: d.days_remaining ?? 0,
  status: d.is_active && ['Paid', 'Succeeded'].includes(d.status) ? 'active' : 'inactive',
  raw: d,
});

export const getActiveSubscription = async () => {
  try {
    const response = await apiClient.get('/subscriptions/active/');
    return normaliseActiveSub(response.data);
  } catch (err: any) {
    // 404 = no active subscription — not an error worth logging loudly
    if (err?.response?.status !== 404) {
      console.warn('getActiveSubscription:', err?.message);
    }
    return null; // null means "no plan purchased"
  }
};

// ─── Subscription History (API-first) ────────────────────────────────────────

const normaliseHistoryItem = (d: Subscription): SubscriptionHistory => ({
  id: d.id,
  planName: d.package_name,
  amount: parseFloat(d.amount) || 0,
  date: d.start_date,
  status: ['Paid', 'Succeeded'].includes(d.status) ? 'paid' : d.status === 'Failed' ? 'failed' : 'pending',
  invoiceUrl: '#',
});

export const getSubscriptionHistory = async (): Promise<SubscriptionHistory[]> => {
  try {
    const response = await apiClient.get('/subscriptions/');
    const allList: Subscription[] = response.data?.results ?? response.data ?? [];
    const activeHotelId = localStorage.getItem('active-branch-id') || localStorage.getItem('hotelId');
    const authRaw = localStorage.getItem('hotel-auth-storage');
    const role = authRaw ? JSON.parse(authRaw)?.state?.user?.role : undefined;
    const filtered =
      role && role !== 'super_admin' && activeHotelId
        ? allList.filter((s) => s.hotel === activeHotelId)
        : allList;
    return filtered.map(normaliseHistoryItem);
  } catch (err: any) {
    console.warn('getSubscriptionHistory:', err?.message);
    return [];
  }
};

// ─── Hotel & Subscription CRUD ───────────────────────────────────────────────

export const getHotels = async (): Promise<Hotel[]> => {
  const response = await apiClient.get('/core/hotels/');
  return response.data?.results ?? response.data ?? [];
};

export const getSubscriptions = async (): Promise<Subscription[]> => {
  const response = await apiClient.get('/subscriptions/');
  return response.data?.results ?? response.data ?? [];
};

export function checkIfPlanHasMidFeature(planNameOrObj: any): boolean {
  if (!planNameOrObj) return false;
  
  if (typeof planNameOrObj === 'string') {
    const lower = planNameOrObj.toLowerCase();
    return lower.includes('pro') || lower.includes('enterprise') || lower.includes('restaurant') || lower.includes('quantum') || lower.includes('both');
  }

  const p = planNameOrObj;

  // 1. Direct field set by SuperAdmin on MembershipPlan (is_active / mid_feature)
  if (typeof p.is_active === 'boolean') {
    return p.is_active;
  }
  if (typeof p.mid_feature === 'boolean') {
    return p.mid_feature;
  }

  const nameLower = (p.name || p.package_name || '').toLowerCase();
  if (nameLower.includes('pro') || nameLower.includes('enterprise') || nameLower.includes('restaurant') || nameLower.includes('quantum') || nameLower.includes('both')) {
    return true;
  }

  if (p.plan_type === 'both' || (p.duration_days && p.duration_days >= 180)) {
    return true;
  }

  if (Array.isArray(p.features)) {
    return p.features.some((f: any) => {
      const code = (typeof f === 'string' ? f : f?.code || f?.name || '').toUpperCase();
      return ['RESTAURANT', 'TABLE_RES', 'MENU_MGMT', 'POS'].includes(code);
    });
  }

  return false;
}

export const activateHotelMidFeatureIfPlanIncludesIt = async (hotelId: string, planNameOrObj: any) => {
  if (!hotelId) return;
  const hasMid = checkIfPlanHasMidFeature(planNameOrObj);

  if (hasMid) {
    try {
      const raw = localStorage.getItem('hms-mid-active-hotels');
      let activeIds: string[] = raw ? JSON.parse(raw) : [];
      if (!activeIds.includes(hotelId)) {
        activeIds.push(hotelId);
      }
      localStorage.setItem('hms-mid-active-hotels', JSON.stringify(activeIds));
    } catch (e) {
      console.warn("Could not update local mid feature active hotels", e);
    }

    try {
      await apiClient.patch(`/core/hotels/${hotelId}/`, { mid_feature: true });
    } catch (err) {
      console.warn("Could not patch backend core hotel mid_feature status", err);
    }
  }
};

export const createSubscription = async (payload: SubscriptionPayload): Promise<Subscription> => {
  const response = await apiClient.post('/subscriptions/', payload);
  if (['Paid', 'Succeeded'].includes(payload.status || 'Paid')) {
    await activateHotelMidFeatureIfPlanIncludesIt(payload.hotel, payload.package_name);
  }
  return response.data;
};

export const updateSubscription = async (id: string, payload: SubscriptionPayload): Promise<Subscription> => {
  const response = await apiClient.put(`/subscriptions/${id}/`, payload);
  if (['Paid', 'Succeeded'].includes(payload.status || 'Paid')) {
    await activateHotelMidFeatureIfPlanIncludesIt(payload.hotel, payload.package_name);
  }
  return response.data;
};

export const deleteSubscription = async (id: string): Promise<void> => {
  await apiClient.delete(`/subscriptions/${id}/`);
};

// ─── Purchase / Upgrade (creates via backend, falls back to local if offline) ─

export const purchaseSubscription = async (plan: MembershipPlan) => {
  const activeHotelId = localStorage.getItem('active-branch-id') || localStorage.getItem('hotelId');
  if (!activeHotelId) throw new Error('No hotel associated with this account');

  const todayStr = new Date().toISOString().split('T')[0];
  const expiryDate = new Date(Date.now() + (plan.duration_days || 30) * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  const payload: SubscriptionPayload = {
    hotel: activeHotelId,
    package_name: plan.name,
    description: plan.description || '',
    start_date: todayStr,
    end_date: expiryDate,
    due_date: expiryDate,
    amount: Number(plan.price) || 0,
    no_of_repo_agents: 0,
    no_of_office_staff: 0,
    per_repo_agent_amount: 0,
    status: 'Paid',
    is_active: true,
  };

  try {
    const response = await apiClient.post('/subscriptions/', payload);
    await activateHotelMidFeatureIfPlanIncludesIt(activeHotelId, plan);
    return normaliseActiveSub({ ...response.data, days_remaining: plan.duration_days || 30 });
  } catch (err: any) {
    console.error('purchaseSubscription API error:', err?.message);
    throw err;
  }
};

// ─── MembershipPlan management (superadmin plans stored in localStorage) ──────

const PLANS_LOCAL_STORAGE_KEY = 'hms-subscription-plans';

const DEFAULT_PLANS: MembershipPlan[] = [
  {
    id: 'plan-starter',
    name: 'Starter Grid',
    code: 'STARTER',
    plan_type: 'hotel',
    price: 4999,
    duration_days: 30,
    description: 'Essential hotel management package for boutique properties with room booking & billing features.',
    is_active: true,
    features: [
      { code: 'ROOM_MGMT', name: 'Room Management', is_enabled: true },
      { code: 'BILLING', name: 'Billing & Invoicing', is_enabled: true },
      { code: 'REPORTS', name: 'Reports & Analytics', is_enabled: false },
    ],
    limits: [
      { code: 'MAX_ROOMS', name: 'Max Rooms', limit_value: 20 },
      { code: 'MAX_STAFF', name: 'Max Staff', limit_value: 5 },
    ]
  },
  {
    id: 'plan-pro',
    name: 'Professional Pro',
    code: 'PRO-PRO',
    plan_type: 'both',
    price: 14999,
    duration_days: 180,
    description: 'Comprehensive suite for mid-size hotels & restaurants with POS, Inventory, and Analytics.',
    is_active: true,
    features: [
      { code: 'ROOM_MGMT', name: 'Room Management', is_enabled: true },
      { code: 'RESTAURANT', name: 'Restaurant POS', is_enabled: true },
      { code: 'INVENTORY', name: 'Inventory Control', is_enabled: true },
      { code: 'REPORTS', name: 'Reports & Analytics', is_enabled: true },
      { code: 'TABLE_RES', name: 'Table Reservations', is_enabled: true },
    ],
    limits: [
      { code: 'MAX_ROOMS', name: 'Max Rooms', limit_value: 60 },
      { code: 'MAX_STAFF', name: 'Max Staff', limit_value: 25 },
    ]
  },
  {
    id: 'plan-enterprise',
    name: 'Enterprise Quantum',
    code: 'EQ-001',
    plan_type: 'both',
    price: 29999,
    duration_days: 365,
    description: 'Full multi-property enterprise suite with unlimited staff, advanced HRMS & 24/7 priority support.',
    is_active: true,
    features: [
      { code: 'ROOM_MGMT', name: 'Room Management', is_enabled: true },
      { code: 'RESTAURANT', name: 'Restaurant POS', is_enabled: true },
      { code: 'INVENTORY', name: 'Inventory Control', is_enabled: true },
      { code: 'HRMS', name: 'Staff & HRMS', is_enabled: true },
      { code: 'REPORTS', name: 'Reports & Analytics', is_enabled: true },
      { code: 'BILLING', name: 'Billing & Invoicing', is_enabled: true },
      { code: 'TABLE_RES', name: 'Table Reservations', is_enabled: true },
      { code: 'MENU_MGMT', name: 'Menu Management', is_enabled: true },
    ],
    limits: [
      { code: 'MAX_ROOMS', name: 'Max Rooms', limit_value: 200 },
      { code: 'MAX_STAFF', name: 'Max Staff', limit_value: 100 },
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
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(PLANS_LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_PLANS));
      return DEFAULT_PLANS;
    }
    return parsed;
  } catch (e) {
    localStorage.setItem(PLANS_LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_PLANS));
    return DEFAULT_PLANS;
  }
};

const saveStoredPlans = (plans: MembershipPlan[]) => {
  localStorage.setItem(PLANS_LOCAL_STORAGE_KEY, JSON.stringify(plans));
};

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
    limits: data.limits || [],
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
  throw new Error('Plan not found');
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
