export interface Organization {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  registration_number: string;
  tax_id: string;
  business_type: string;
  owner_id?: string;
  status: 'active' | 'inactive' | 'suspended';
  website?: string;
  industry?: string;
  description?: string;
  logo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrganizationDTO {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  registration_number: string;
  tax_id: string;
  business_type: string;
  owner_id?: string;
  website?: string;
  industry?: string;
  description?: string;
}

export interface UpdateOrganizationDTO extends Partial<CreateOrganizationDTO> {
  id: string;
  status?: 'active' | 'inactive' | 'suspended';
}
