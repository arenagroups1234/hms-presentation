import apiClient from '@/api/client';

export interface PlanFeature {
  id: string;
  feature_name: string;
  feature_code: string;
  is_enabled: boolean;
}

export interface PlanLimit {
  id: string;
  limit_name: string;
  limit_code: string;
  value: number;
}

export interface MembershipPlan {
  id: string;
  name: string;
  code: string;
  price: number;
  description: string;
  features: PlanFeature[];
  limits: PlanLimit[];
  is_active: boolean;
}

// Plan Features
export const getPlanFeatures = async (): Promise<PlanFeature[]> => {
  const response = await apiClient.get('/superadmin/plan-features/');
  return response.data;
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
  return response.data;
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
  const response = await apiClient.get('/superadmin/memberships/');
  return response.data;
};

export const createMembershipPlan = async (data: any): Promise<MembershipPlan> => {
  const response = await apiClient.post('/superadmin/memberships/', data);
  return response.data;
};

export const updateMembershipPlan = async (id: string, data: any): Promise<MembershipPlan> => {
  const response = await apiClient.put(`/superadmin/memberships/${id}/`, data);
  return response.data;
};

export const deleteMembershipPlan = async (id: string): Promise<void> => {
  await apiClient.delete(`/superadmin/memberships/${id}/`);
};

// Organization Subscriptions (Step 3)
export const assignSubscriptionToOrganization = async (data: { organization: string; plan: string }) => {
  const response = await apiClient.post('/superadmin/organization-subscriptions/', data);
  return response.data;
};
