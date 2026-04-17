export interface Organization {
  id: string;
  name: string;
  email: string;
  phone_number: string; // Changed from mobile/phone
  street_address: string; // Changed from address
  city: string;
  state: string;
  country: string;
  postal_code: string;
  registration_number: string;
  tax_id: string;
  business_type: 'hotel' | 'restaurant' | 'both';
  owner_id: string; // Changed back to owner_id based on your request
  is_active: boolean; // Changed from status to is_active
  created_at: string;
  updated_at: string;
  payroll_payment_day?: number;
}

export interface CreateOrganizationDTO {
  name: string;
  email: string;
  phone_number: string;
  street_address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  registration_number: string;
  tax_id: string;
  business_type: string;
  owner_id: string;
  is_active: boolean;
  payroll_payment_day?: number;
}

export interface UpdateOrganizationDTO extends Partial<CreateOrganizationDTO> {
  id: string;
}
