import apiClient from '@/api/client';

export interface PlanFeature {
  id?: string;
  feature_name?: string;
  feature_code: string;
  is_enabled: boolean;
}

export interface PlanLimit {
  id?: string;
  limit_name?: string;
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
  features: PlanFeature[];
  limits: PlanLimit[];
}

export interface AvailableOptions {
  feature_codes: { code: string; name: string }[];
  limit_codes: { code: string; name: string }[];
}

// Step 1: Get Valid Feature & Limit Codes
export const getAvailableOptions = async (): Promise<AvailableOptions> => {
  try {
    const response = await apiClient.get('/superadmin/available-options/');
    const data = response.data;
    
    // Ultra-robust normalization for any backend format
    const normalize = (items: any) => {
      if (!items) return [];
      
      // Handle Array Format
      if (Array.isArray(items)) {
        return items.map((item: any) => {
          // Case: ["CODE1", "CODE2"]
          if (typeof item === 'string') return { code: item, name: item };
          
          // Case: [ ["CODE", "Name"], ... ] (Django Choices)
          if (Array.isArray(item) && item.length >= 2) return { code: item[0], name: item[1] };
          
          // Case: [ {code: "...", name: "..."}, ... ]
          return {
            code: item.code || item.feature_code || item.limit_code || item.value || item.id || '',
            name: item.name || item.feature_name || item.limit_name || item.display_name || item.label || item.code || item.value || ''
          };
        }).filter(item => item.code); // Remove empty entries
      }
      
      // Handle Object/Dictionary Format: { "CODE": "Name" }
      if (typeof items === 'object') {
        return Object.entries(items).map(([key, value]) => ({
          code: key,
          name: typeof value === 'string' ? value : key
        }));
      }
      
      return [];
    };

    return {
      feature_codes: normalize(data.feature_codes || data.features || data.feature_choices || data.feature_list),
      limit_codes: normalize(data.limit_codes || data.limits || data.limit_choices || data.limit_list)
    };
  } catch (error) {
    console.error('Error fetching available options:', error);
    throw error;
  }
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
