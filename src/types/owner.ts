export interface Owner {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  organizationId: string;
  dateOfBirth?: string;
  idNumber?: string;
  idType?: 'passport' | 'driving_license' | 'national_id' | 'other';
  status: 'active' | 'inactive' | 'suspended';
  profileImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOwnerDTO {
  name: string;
  email: string;
  mobile: string;
  password: string;
  role: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  dateOfBirth?: string;
  idNumber?: string;
  idType?: 'passport' | 'driving_license' | 'national_id' | 'other';
}

export interface UpdateOwnerDTO extends Partial<CreateOwnerDTO> {
  id: string;
  status?: 'active' | 'inactive' | 'suspended';
  organizationId?: string;
}
