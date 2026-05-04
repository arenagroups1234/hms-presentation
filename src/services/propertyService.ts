import apiClient from '@/api/client';
import { getRoles } from './roleService';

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
  const orgId = localStorage.getItem('organization_id');
  if (!orgId) throw new Error("Organization context missing. Please re-login.");

  // --- Step 1: Create the Property ---
  const propertyEndpoint = type === 'hotel' ? '/hotels/hotels/' : '/restaurant/restaurants/';
  
  const propertyCode = (propertyData.name.substring(0, 3).toUpperCase() + '-' + Math.random().toString(36).substring(2, 7).toUpperCase());

  const propertyPayload = {
    name: propertyData.name,
    address: propertyData.address,
    city: propertyData.city,
    state: propertyData.state,
    country: propertyData.country,
    pincode: propertyData.pincode,
    code: propertyCode,
    organization: orgId
  };

  const propertyRes = await apiClient.post(propertyEndpoint, propertyPayload);
  const propertyId = propertyRes.data.id;

  // --- Step 2: Create the Admin User ---
  const rolesRes = await getRoles();
  const roles = Array.isArray(rolesRes) ? rolesRes : ((rolesRes as any).results || []);
  const roleCode = type === 'hotel' ? 'HOTEL_ADMIN' : 'RESTAURANT_ADMIN';
  const targetRole = roles.find((r: any) => r.code?.toUpperCase() === roleCode || r.name?.toUpperCase() === roleCode);
  
  if (!targetRole) {
    throw new Error(`${roleCode} role not found.`);
  }

  const userPayload = {
    email: adminData.email,
    name: adminData.name,
    password: adminData.password || 'Password@123',
    mobile: adminData.mobile,
    role: targetRole.id
  };
  const userRes = await apiClient.post('/accounts/users/', userPayload);
  const userId = userRes.data.id;

  // --- Step 3: Create Staff Profile ---
  const generatedStaffCode = 'STF-' + Math.random().toString(36).substring(2, 9).toUpperCase();

  const staffPayload = {
    user: userId,
    role: targetRole.id,
    joining_date: new Date().toISOString().split('T')[0],
    staff_code: generatedStaffCode, // Required by backend
    organization: orgId // Required by backend
  };
  const staffRes = await apiClient.post('/staff/staff/', staffPayload);
  const staffId = staffRes.data.id;

  // --- Step 4: Assign Admin to Property ---
  const assignmentPayload = {
    staff: staffId,
    [type]: propertyId,
    is_primary: true
  };
  await apiClient.post('/staff/staff-assignments/', assignmentPayload);

  return {
    property: propertyRes.data,
    user: userRes.data,
    staff: staffRes.data
  };
};
