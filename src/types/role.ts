import { LucideIcon } from 'lucide-react';

export interface PermissionOption {
  id: string;
  label: string;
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
  description: string;
  createdAt: string;
  active: boolean;
  system: boolean;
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
