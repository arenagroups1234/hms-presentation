import apiClient from '@/api/client';
import { RoleDefinition, AppModel, PermissionType, BulkAssignPayload, BulkDelegatePayload } from '@/types/role';

// Discovery
export const getAppModels = async (): Promise<AppModel[]> => {
  const response = await apiClient.get('/permissions/app-models/');
  return response.data;
};

export const getPermissionTypes = async (): Promise<PermissionType[]> => {
  const response = await apiClient.get('/permissions/permission-types/');
  return response.data;
};

// Roles
export const getRoles = async (organizationId?: string): Promise<RoleDefinition[]> => {
  const url = organizationId ? `/roles/?organization=${organizationId}` : '/roles/';
  const response = await apiClient.get(url);
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createRole = async (data: any): Promise<RoleDefinition> => {
  const response = await apiClient.post('/roles/', data);
  return response.data;
};

export const updateRole = async (id: string, data: any): Promise<RoleDefinition> => {
  const response = await apiClient.put(`/roles/${id}/`, data);
  return response.data;
};

export const deleteRole = async (id: string): Promise<void> => {
  await apiClient.delete(`/roles/${id}/`);
};

// Permissions
export const getRolePermissions = async (roleId: string) => {
  const response = await apiClient.get(`/permissions/role-permissions/?role=${roleId}`);
  return response.data;
};

export const bulkAssignPermissions = async (payload: BulkAssignPayload) => {
  const response = await apiClient.post('/permissions/role-permissions/bulk_assign/', payload);
  return response.data;
};

// Delegation
export const bulkDelegateModules = async (payload: BulkDelegatePayload) => {
  const response = await apiClient.post('/permissions/delegated-modules/bulk_delegate/', payload);
  return response.data;
};
