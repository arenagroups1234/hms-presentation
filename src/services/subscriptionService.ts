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

export const getActiveSubscription = async () => {
  try {
    const response = await apiClient.get('/subscriptions/active/');
    const d = response.data;
    return {
      plan: { name: d.package_name ?? 'N/A', price: d.amount ?? 0 },
      startDate: d.start_date ?? '',
      expiryDate: d.end_date ?? '',
      daysRemaining: d.days_remaining ?? 0,
      status: d.is_active ? 'active' : 'inactive',
      raw: d,
    };
  } catch {
    return { plan: { name: 'N/A', price: 0 }, startDate: '', expiryDate: '', daysRemaining: 0, status: 'inactive', raw: null };
  }
};

// ─── Subscription History ────────────────────────────────────────────────────

export const getSubscriptionHistory = async (): Promise<SubscriptionHistory[]> => {
  try {
    const subs = await getSubscriptions();
    return subs.map(s => {
      const st = s.status.toLowerCase();
      const status: 'paid' | 'failed' | 'pending' =
        ['paid', 'succeeded'].includes(st) ? 'paid' :
        ['failed', 'expired'].includes(st) ? 'failed' : 'pending';
      return { id: s.id, planName: s.package_name, amount: parseFloat(s.amount) || 0, date: s.start_date, status, invoiceUrl: '#' };
    });
  } catch {
    return [];
  }
};

// ─── MembershipPlan aliases (used by SubscriptionPlans, PlanManagement, PlanFeatures, PlanLimits) ─

export const getMembershipPlans = async (): Promise<MembershipPlan[]> => {
  try {
    const subs = await getSubscriptions();
    return subs.map(s => ({
      id: s.id,
      name: s.hotel_details?.name ?? s.package_name,
      packageName: s.package_name,
      price: parseFloat(s.amount) || 0,
      start_date: s.start_date,
      end_date: s.end_date,
      due_date: s.due_date,
      status: s.status,
      is_active: s.is_active,
      features: [],
      limits: [],
    }));
  } catch {
    return [];
  }
};

export const getSubscriptionPlans = getMembershipPlans;

export const createMembershipPlan = async (data: Partial<MembershipPlan>): Promise<MembershipPlan> => {
  const payload: SubscriptionPayload = {
    hotel: (data as any).hotel ?? '',
    package_name: data.packageName ?? data.name ?? 'Monthly',
    description: data.description ?? '',
    start_date: data.start_date ?? new Date().toISOString().split('T')[0],
    end_date: data.end_date ?? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    due_date: data.due_date ?? new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    amount: Number(data.price) || 0,
    no_of_repo_agents: (data as any).no_of_repo_agents ?? 0,
    no_of_office_staff: (data as any).no_of_office_staff ?? 0,
    per_repo_agent_amount: (data as any).per_repo_agent_amount ?? 0,
    status: data.status ?? 'Paid',
    is_active: data.is_active ?? true,
  };
  const response = await apiClient.post('/subscriptions/', payload);
  return { id: response.data.id, name: response.data.package_name, price: response.data.amount, ...response.data };
};

export const updateMembershipPlan = async (id: string, data: Partial<MembershipPlan>): Promise<MembershipPlan> => {
  const payload: SubscriptionPayload = {
    hotel: (data as any).hotel ?? '',
    package_name: data.packageName ?? data.name ?? 'Monthly',
    description: data.description ?? '',
    start_date: data.start_date ?? '',
    end_date: data.end_date ?? '',
    due_date: data.due_date ?? '',
    amount: Number(data.price) || 0,
    no_of_repo_agents: (data as any).no_of_repo_agents ?? 0,
    no_of_office_staff: (data as any).no_of_office_staff ?? 0,
    per_repo_agent_amount: (data as any).per_repo_agent_amount ?? 0,
    status: data.status ?? 'Paid',
    is_active: data.is_active ?? true,
  };
  const response = await apiClient.put(`/subscriptions/${id}/`, payload);
  return { id: response.data.id, name: response.data.package_name, price: response.data.amount, ...response.data };
};

export const deleteMembershipPlan = async (id: string): Promise<void> => {
  await apiClient.delete(`/subscriptions/${id}/`);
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
    ],
    limit_codes: [
      { code: 'MAX_ROOMS', name: 'Max Rooms' },
      { code: 'MAX_STAFF', name: 'Max Staff' },
      { code: 'MAX_HOTELS', name: 'Max Hotels' },
      { code: 'MAX_RESTAURANTS', name: 'Max Restaurants' },
    ],
  };
};
