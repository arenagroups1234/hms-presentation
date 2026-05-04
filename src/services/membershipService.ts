import apiClient from '@/api/client';

export interface Membership {
  id?: string;
  organization: string;
  user: string;
  role: string;
  is_active: boolean;
  is_deleted: boolean;
  created_at?: string;
  // Extra fields for UI display (usually returned by GET list)
  organization_name?: string;
  user_email?: string;
  role_name?: string;
}

export const getMemberships = async (): Promise<Membership[]> => {
  const response = await apiClient.get('/superadmin/memberships/');
  const data = response.data;
  return Array.isArray(data) ? data : (data.results || []);
};

export const getMembershipById = async (id: string): Promise<Membership> => {
  const response = await apiClient.get(`/superadmin/memberships/${id}/`);
  return response.data;
};

export const createMembership = async (data: Membership): Promise<Membership> => {
  const response = await apiClient.post('/superadmin/memberships/', data);
  return response.data;
};

export const updateMembership = async (id: string, data: Partial<Membership>): Promise<Membership> => {
  const response = await apiClient.patch(`/superadmin/memberships/${id}/`, data);
  return response.data;
};

export const deleteMembership = async (id: string): Promise<void> => {
  await apiClient.delete(`/superadmin/memberships/${id}/`);
};
