export interface Owner {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  role_name?: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  created_at: string;
  organization_id?: string;
  // Legacy fields (if needed for compatibility)
  phone?: string;
  status?: 'active' | 'inactive' | 'suspended';
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateOwnerDTO {
  name: string;
  email: string;
  mobile: string;
  password: string;
  role: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
}

export interface UpdateOwnerDTO extends Partial<CreateOwnerDTO> {
  id: string;
}
