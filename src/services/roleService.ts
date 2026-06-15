import { mockRoles } from '@/data/mockData';
import { RoleDefinition, AppModel, PermissionType, BulkAssignPayload, BulkDelegatePayload } from '@/types/role';

// Roles
export const getRoles = async (organizationId?: string): Promise<RoleDefinition[]> => {
  return Promise.resolve(mockRoles as any[]);
};

export const getSuperAdminRoles = async (): Promise<RoleDefinition[]> => {
  return Promise.resolve(mockRoles as any[]);
};

export const getSuperAdminRoleById = async (id: string): Promise<RoleDefinition> => {
  const role = mockRoles.find(r => r.id === id) || mockRoles[0];
  return Promise.resolve(role as any);
};

export const createRole = async (data: any): Promise<RoleDefinition> => {
  return Promise.resolve({ ...mockRoles[0], ...data, id: `role-${Date.now()}` } as any);
};

export const createSuperAdminRole = async (data: any): Promise<RoleDefinition> => {
  return Promise.resolve({ ...mockRoles[0], ...data, id: `role-${Date.now()}` } as any);
};

export const updateRole = async (id: string, data: any): Promise<RoleDefinition> => {
  const role = mockRoles.find(r => r.id === id) || mockRoles[0];
  return Promise.resolve({ ...role, ...data } as any);
};

export const updateSuperAdminRole = async (id: string, data: any): Promise<RoleDefinition> => {
  const role = mockRoles.find(r => r.id === id) || mockRoles[0];
  return Promise.resolve({ ...role, ...data } as any);
};

export const patchSuperAdminRole = async (id: string, data: any): Promise<RoleDefinition> => {
  const role = mockRoles.find(r => r.id === id) || mockRoles[0];
  return Promise.resolve({ ...role, ...data } as any);
};

export const deleteRole = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const deleteSuperAdminRole = async (id: string): Promise<void> => {
  return Promise.resolve();
};

// Step 2: Fetch Manageable Modules (App Models)
export const getAppModels = async (): Promise<AppModel[]> => {
  return Promise.resolve([
    { id: 'mod-1', name: 'Hotels', app_label: 'hotels', model_name: 'Hotel' },
    { id: 'mod-2', name: 'Bookings', app_label: 'bookings', model_name: 'Booking' },
  ] as any[]);
};

export const getSuperAdminAppModels = async (): Promise<AppModel[]> => {
  return Promise.resolve([
    { id: 'mod-1', name: 'Hotels', app_label: 'hotels', model_name: 'Hotel' },
    { id: 'mod-2', name: 'Bookings', app_label: 'bookings', model_name: 'Booking' },
  ] as any[]);
};

// Step 3: Fetch Permission Types
export const getPermissionTypes = async (): Promise<PermissionType[]> => {
  return Promise.resolve([
    { id: 'perm-1', name: 'View', code: 'view' },
    { id: 'perm-2', name: 'Add', code: 'add' },
  ] as any[]);
};

export const getSuperAdminPermissionTypes = async (): Promise<PermissionType[]> => {
  return Promise.resolve([
    { id: 'perm-1', name: 'View', code: 'view' },
    { id: 'perm-2', name: 'Add', code: 'add' },
  ] as any[]);
};

export const getSuperAdminPermissionTypeById = async (id: string): Promise<PermissionType> => {
  return Promise.resolve({ id: 'perm-1', name: 'View', code: 'view' } as any);
};

// Role Permissions
export const getRolePermissions = async (roleId: string) => {
  return Promise.resolve([]);
};

export const getSuperAdminPermissions = async (params?: any) => {
  return Promise.resolve([]);
};

export const createSuperAdminPermission = async (data: any) => {
  return Promise.resolve(data);
};

export const getSuperAdminPermissionById = async (id: string) => {
  return Promise.resolve({});
};

export const updateSuperAdminPermission = async (id: string, data: any) => {
  return Promise.resolve(data);
};

export const patchSuperAdminPermission = async (id: string, data: any) => {
  return Promise.resolve(data);
};

export const deleteSuperAdminPermission = async (id: string) => {
  return Promise.resolve();
};

export const getSuperAdminRolePermissions = async (roleId: string) => {
  return Promise.resolve([]);
};

// Bulk Actions
export const bulkAssignPermissions = async (payload: BulkAssignPayload) => {
  return Promise.resolve({ status: 'success' });
};

export const superAdminBulkAssignPermissions = async (payload: BulkAssignPayload) => {
  return Promise.resolve({ status: 'success' });
};

// Delegated Modules
export const getSuperAdminDelegatedModules = async (orgId?: string): Promise<any[]> => {
  return Promise.resolve([]);
};

export const createSuperAdminDelegatedModule = async (data: any) => {
  return Promise.resolve(data);
};

export const getSuperAdminDelegatedModuleById = async (id: string) => {
  return Promise.resolve({});
};

export const updateSuperAdminDelegatedModule = async (id: string, data: any) => {
  return Promise.resolve(data);
};

export const patchSuperAdminDelegatedModule = async (id: string, data: any) => {
  return Promise.resolve(data);
};

export const deleteSuperAdminDelegatedModule = async (id: string) => {
  return Promise.resolve();
};

export const superAdminBulkDelegateModules = async (payload: BulkDelegatePayload) => {
  return Promise.resolve({ status: 'success' });
};

export const bulkDelegateModules = async (payload: BulkDelegatePayload) => {
  return Promise.resolve({ status: 'success' });
};
