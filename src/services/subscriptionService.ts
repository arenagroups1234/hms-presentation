import apiClient from '@/api/client';

export interface PlanFeature {
  id?: string;
  feature_name: string;
  feature_code: string;
  is_enabled: boolean;
}

export interface PlanLimit {
  id?: string;
  limit_name: string;
  limit_code: string;
  limit_value: number;
}

export interface MembershipPlan {
  id?: string;
  name: string;
  code: string;
  plan_type: 'hotel' | 'restaurant' | 'both';
  price: string | number;
  duration_days: number;
  description?: string;
  is_active?: boolean;
  features: { feature_code: string; is_enabled: boolean }[];
  limits: { limit_code: string; limit_value: number }[];
}

export interface AvailableOptions {
  feature_codes: { code: string; name: string }[];
  limit_codes: { code: string; name: string }[];
}

// Step 1: Get Valid Feature & Limit Codes
export const getAvailableOptions = async (): Promise<AvailableOptions> => {
  const response = await apiClient.get('/superadmin/available-options/');
  return response.data;
};

// Plan Features
export const getPlanFeatures = async (): Promise<PlanFeature[]> => {
  const response = await apiClient.get('/superadmin/plan-features/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createPlanFeature = async (data: Partial<PlanFeature>): Promise<PlanFeature> => {
  const response = await apiClient.post('/superadmin/plan-features/', data);
  return response.data;
};

export const updatePlanFeature = async (id: string, data: Partial<PlanFeature>): Promise<PlanFeature> => {
  const response = await apiClient.put(`/superadmin/plan-features/${id}/`, data);
  return response.data;
};

export const deletePlanFeature = async (id: string): Promise<void> => {
  await apiClient.delete(`/superadmin/plan-features/${id}/`);
};

// Plan Limits
export const getPlanLimits = async (): Promise<PlanLimit[]> => {
  const response = await apiClient.get('/superadmin/plan-limits/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createPlanLimit = async (data: Partial<PlanLimit>): Promise<PlanLimit> => {
  const response = await apiClient.post('/superadmin/plan-limits/', data);
  return response.data;
};

export const updatePlanLimit = async (id: string, data: Partial<PlanLimit>): Promise<PlanLimit> => {
  const response = await apiClient.put(`/superadmin/plan-limits/${id}/`, data);
  return response.data;
};

export const deletePlanLimit = async (id: string): Promise<void> => {
  await apiClient.delete(`/superadmin/plan-limits/${id}/`);
};

// Membership Plans (SuperAdmin)
export const getMembershipPlans = async (): Promise<MembershipPlan[]> => {
  const response = await apiClient.get('/superadmin/subscription-plans/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createMembershipPlan = async (data: MembershipPlan): Promise<MembershipPlan> => {
  const response = await apiClient.post('/superadmin/subscription-plans/', data);
  return response.data;
};

export const updateMembershipPlan = async (id: string, data: Partial<MembershipPlan>): Promise<MembershipPlan> => {
  const response = await apiClient.patch(`/superadmin/subscription-plans/${id}/`, data);
  return response.data;
};

export const deleteMembershipPlan = async (id: string): Promise<void> => {
  await apiClient.delete(`/superadmin/subscription-plans/${id}/`);
};

// Organization Subscriptions (CRUD)
export interface OrganizationSubscription {
  id?: string;
  organization: string;
  organization_name?: string;
  plan: string;
  plan_name?: string;
  start_date?: string;
  end_date?: string;
  is_active?: boolean;
  status?: string;
}

export const getOrganizationSubscriptions = async (): Promise<OrganizationSubscription[]> => {
  const response = await apiClient.get('/superadmin/organization-subscriptions/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createOrganizationSubscription = async (data: Partial<OrganizationSubscription>): Promise<OrganizationSubscription> => {
  const response = await apiClient.post('/superadmin/organization-subscriptions/', data);
  return response.data;
};

export const updateOrganizationSubscription = async (id: string, data: Partial<OrganizationSubscription>): Promise<OrganizationSubscription> => {
  const response = await apiClient.put(`/superadmin/organization-subscriptions/${id}/`, data);
  return response.data;
};

export const partialUpdateOrganizationSubscription = async (id: string, data: Partial<OrganizationSubscription>): Promise<OrganizationSubscription> => {
  const response = await apiClient.patch(`/superadmin/organization-subscriptions/${id}/`, data);
  return response.data;
};

export const deleteOrganizationSubscription = async (id: string): Promise<void> => {
  await apiClient.delete(`/superadmin/organization-subscriptions/${id}/`);
};

export const assignSubscriptionToOrganization = async (data: { organization: string; plan: string; is_active?: boolean }) => {
  const response = await apiClient.post('/superadmin/organization-subscriptions/', data);
  return response.data;
};
