import apiClient from '@/api/client';
import { RoleDefinition, AppModel, PermissionType, BulkAssignPayload, BulkDelegatePayload } from '@/types/role';

// Discovery
export const getAppModels = async (): Promise<AppModel[]> => {
  const response = await apiClient.get('/owner/app-models/');
    return Array.isArray(response.data) ? response.data : (response.data.results || []);

};

export const getPermissionTypes = async (): Promise<PermissionType[]> => {
  const response = await apiClient.get('/owner/permission-types/');
    return Array.isArray(response.data) ? response.data : (response.data.results || []);

};

// Roles
export const getRoles = async (organizationId?: string): Promise<RoleDefinition[]> => {
  const url = organizationId ? `/roles/?organization=${organizationId}` : '/owner/roles/';
  const response = await apiClient.get(url);
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

// Extra: Creating a Custom Role
export const createRole = async (data: any): Promise<RoleDefinition> => {
  const response = await apiClient.post('/owner/roles/', data);
  return response.data;
};

export const updateRole = async (id: string, data: any): Promise<RoleDefinition> => {
  const response = await apiClient.put(`/owner/roles/${id}/`, data);
  return response.data;
};

export const deleteRole = async (id: string): Promise<void> => {
  await apiClient.delete(`/owner/roles/${id}/`);
};

// Step 2: Fetch Manageable Modules (App Models)
export const getAppModels = async (): Promise<AppModel[]> => {
  const response = await apiClient.get('/owner/app-models/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

// Step 3: Fetch Permission Types (View, Add, Change, Delete)
export const getPermissionTypes = async (): Promise<PermissionType[]> => {
  const response = await apiClient.get('/owner/permission-types/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

// The Action: Fetch Current Permissions for a Role
export const getRolePermissions = async (roleId: string) => {
  const response = await apiClient.get(`/owner/permissions/?role=${roleId}`);
  return response.data;
};

// The Action: Bulk Assign Permissions
export const bulkAssignPermissions = async (payload: BulkAssignPayload) => {
  const response = await apiClient.post('/owner/permissions/bulk_assign/', payload);
  return response.data;
};

// Delegation Management (for higher-level owners)
export const bulkDelegateModules = async (payload: BulkDelegatePayload) => {
  const response = await apiClient.post('/owner/delegated-modules/bulk_delegate/', payload);
  return response.data;
};
