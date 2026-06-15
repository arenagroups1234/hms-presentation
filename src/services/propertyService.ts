import { mockRoles, mockHotels } from '@/data/mockData';

export interface PropertyAdminData {
  name: string;
  email: string;
  password?: string;
  mobile: string;
}

export interface PropertyData {
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

export const registerPropertyWithAdmin = async (
  type: 'hotel' | 'restaurant',
  propertyData: PropertyData,
  adminData: PropertyAdminData
) => {
  // Simulate property creation
  const propertyId = `prop-${Math.random().toString(36).substr(2, 9)}`;
  const property = {
    id: propertyId,
    ...propertyData,
    code: propertyData.name.substring(0, 3).toUpperCase() + '-MOCK',
    organization: 'org-1'
  };

  // Simulate user creation
  const userId = `user-${Math.random().toString(36).substr(2, 9)}`;
  const user = {
    id: userId,
    email: adminData.email,
    name: adminData.name,
    mobile: adminData.mobile,
    role: type === 'hotel' ? 'role-1' : 'role-2' // Mock role IDs
  };

  // Simulate staff creation
  const staffId = `staff-${Math.random().toString(36).substr(2, 9)}`;
  const staff = {
    id: staffId,
    user: userId,
    role: user.role,
    joining_date: new Date().toISOString().split('T')[0],
    staff_code: 'STF-MOCK',
    organization: 'org-1'
  };

  return {
    property,
    user,
    staff
  };
};
