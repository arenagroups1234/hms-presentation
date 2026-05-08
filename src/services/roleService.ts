import apiClient from '@/api/client';
import { RoleDefinition, AppModel, PermissionType, BulkAssignPayload, BulkDelegatePayload } from '@/types/role';

// Discovery

// Roles
export const getRoles = async (organizationId?: string): Promise<RoleDefinition[]> => {
  const url = '/owner/roles/';
  const response = await apiClient.get(url, {
    params: organizationId ? { organization: organizationId } : {}
  });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const getSuperAdminRoles = async (): Promise<RoleDefinition[]> => {
  const response = await apiClient.get('/superadmin/roles/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const getSuperAdminRoleById = async (id: string): Promise<RoleDefinition> => {
  const response = await apiClient.get(`/superadmin/roles/${id}/`);
  return response.data;
};

// Extra: Creating a Custom Role
export const createRole = async (data: any): Promise<RoleDefinition> => {
  const response = await apiClient.post('/owner/roles/', data);
  return response.data;
};

export const createSuperAdminRole = async (data: any): Promise<RoleDefinition> => {
  const response = await apiClient.post('/superadmin/roles/', data);
  return response.data;
};

export const updateRole = async (id: string, data: any): Promise<RoleDefinition> => {
  const response = await apiClient.put(`/owner/roles/${id}/`, data);
  return response.data;
};

export const updateSuperAdminRole = async (id: string, data: any): Promise<RoleDefinition> => {
  const response = await apiClient.put(`/superadmin/roles/${id}/`, data);
  return response.data;
};

export const patchSuperAdminRole = async (id: string, data: any): Promise<RoleDefinition> => {
  const response = await apiClient.patch(`/superadmin/roles/${id}/`, data);
  return response.data;
};

export const deleteRole = async (id: string): Promise<void> => {
  await apiClient.delete(`/owner/roles/${id}/`);
};

export const deleteSuperAdminRole = async (id: string): Promise<void> => {
  await apiClient.delete(`/superadmin/roles/${id}/`);
};

// Step 2: Fetch Manageable Modules (App Models)
export const getAppModels = async (): Promise<AppModel[]> => {
  const response = await apiClient.get('/owner/app-models/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

// SuperAdmin App Models (Discovery for all modules)
export const getSuperAdminAppModels = async (): Promise<AppModel[]> => {
  const response = await apiClient.get('/superadmin/app-models/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

// Step 3: Fetch Permission Types (View, Add, Change, Delete)
export const getPermissionTypes = async (): Promise<PermissionType[]> => {
  const response = await apiClient.get('/owner/permission-types/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const getSuperAdminPermissionTypes = async (): Promise<PermissionType[]> => {
  const response = await apiClient.get('/superadmin/permission-types/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const getSuperAdminPermissionTypeById = async (id: string): Promise<PermissionType> => {
  const response = await apiClient.get(`/superadmin/permission-types/${id}/`);
  return response.data;
};

// The Action: Fetch Current Permissions for a Role
export const getRolePermissions = async (roleId: string) => {
  const response = await apiClient.get(`/owner/permissions/?role=${roleId}`);
  return response.data;
};

export const getSuperAdminPermissions = async (params?: any) => {
  const response = await apiClient.get('/superadmin/permissions/', { params });
  return response.data;
};

export const createSuperAdminPermission = async (data: any) => {
  const response = await apiClient.post('/superadmin/permissions/', data);
  return response.data;
};

export const getSuperAdminPermissionById = async (id: string) => {
  const response = await apiClient.get(`/superadmin/permissions/${id}/`);
  return response.data;
};

export const updateSuperAdminPermission = async (id: string, data: any) => {
  const response = await apiClient.put(`/superadmin/permissions/${id}/`, data);
  return response.data;
};

export const patchSuperAdminPermission = async (id: string, data: any) => {
  const response = await apiClient.patch(`/superadmin/permissions/${id}/`, data);
  return response.data;
};

export const deleteSuperAdminPermission = async (id: string) => {
  await apiClient.delete(`/superadmin/permissions/${id}/`);
};

export const getSuperAdminRolePermissions = async (roleId: string) => {
  const response = await apiClient.get(`/superadmin/permissions/?role=${roleId}`);
  return response.data;
};

// The Action: Bulk Assign Permissions
export const bulkAssignPermissions = async (payload: BulkAssignPayload) => {
  const response = await apiClient.post('/owner/permissions/bulk_assign/', payload);
  return response.data;
};

export const superAdminBulkAssignPermissions = async (payload: BulkAssignPayload) => {
  const response = await apiClient.post('/superadmin/permissions/bulk_assign/', payload);
  return response.data;
};

// SuperAdmin: Delegated Modules List
export const getSuperAdminDelegatedModules = async (orgId?: string): Promise<any[]> => {
  const url = orgId ? `/superadmin/organization-delegated-modules/?organization=${orgId}` : '/superadmin/organization-delegated-modules/';
  const response = await apiClient.get(url);
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createSuperAdminDelegatedModule = async (data: any) => {
  const response = await apiClient.post('/superadmin/organization-delegated-modules/', data);
  return response.data;
};

export const getSuperAdminDelegatedModuleById = async (id: string) => {
  const response = await apiClient.get(`/superadmin/organization-delegated-modules/${id}/`);
  return response.data;
};

export const updateSuperAdminDelegatedModule = async (id: string, data: any) => {
  const response = await apiClient.put(`/superadmin/organization-delegated-modules/${id}/`, data);
  return response.data;
};

export const patchSuperAdminDelegatedModule = async (id: string, data: any) => {
  const response = await apiClient.patch(`/superadmin/organization-delegated-modules/${id}/`, data);
  return response.data;
};

export const deleteSuperAdminDelegatedModule = async (id: string) => {
  await apiClient.delete(`/superadmin/organization-delegated-modules/${id}/`);
};

// SuperAdmin: Bulk Delegate Modules to Organization
export const superAdminBulkDelegateModules = async (payload: BulkDelegatePayload) => {
  const response = await apiClient.post('/superadmin/organization-delegated-modules/bulk_delegate/', payload);
  return response.data;
};

// Delegation Management (for higher-level owners)
export const bulkDelegateModules = async (payload: BulkDelegatePayload) => {
  const response = await apiClient.post('/owner/delegated-modules/bulk_delegate/', payload);
  return response.data;
};
