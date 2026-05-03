import { LucideIcon } from 'lucide-react';
export interface PermissionOption {
  id: string;
  label: string;
  code?: string;
}

export interface AppModel {
  id: string;
  model_name: string;
}

export interface PermissionType {
  id: string;
  code: string;
  label?: string;
}

export interface ModelPermission {
  app_model: string;
  permissions: string[]; // array of permission type IDs
}

export interface BulkAssignPayload {
  role: string; // role ID
  model_permissions: ModelPermission[];
}

export interface DelegatedModule {
  app_model: string;
  can_manage_roles: boolean;
}

export interface BulkDelegatePayload {
  organization: string;
  delegated_modules: DelegatedModule[];
}

export interface PermissionCategory {
  id: string;
  name: string;
  icon: LucideIcon;
  permissions: PermissionOption[];
}

export interface RoleDefinition {
  id: string;
  name: string;
  code: string;
  description: string;
  createdAt: string;
  active: boolean;
  system: boolean;
  scope: 'global' | 'organization' | 'property';
  organization?: string | null;
}

export interface RolePermissionMap {
  [roleId: string]: string[];
}

export interface UserRoleMap {
  [roleId: string]: string[];
}

export interface RoleUser {
  id: string;
  name: string;
  email: string;
  position: string;
}


























