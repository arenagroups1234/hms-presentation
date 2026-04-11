export interface Organization {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  registrationNumber: string;
  taxId: string;
  businessType: string;
  ownerId?: string;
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
  postalCode: string;
  registrationNumber: string;
  taxId: string;
  businessType: string;
  ownerId?: string;
  website?: string;
  industry?: string;
  description?: string;
}

export interface UpdateOrganizationDTO extends Partial<CreateOrganizationDTO> {
  id: string;
  status?: 'active' | 'inactive' | 'suspended';
}
