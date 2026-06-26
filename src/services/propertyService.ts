import { createHotel } from './hotelService';
import { createUser } from './userService';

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
  // 1. Create the hotel branch (property)
  const hotelCode = propertyData.name.replace(/[^a-zA-Z]/g, '').substring(0, 4).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900);
  
  const hotel = await createHotel({
    name: propertyData.name,
    address: propertyData.address,
    city: propertyData.city,
    state: propertyData.state,
    country: propertyData.country,
    pincode: propertyData.pincode,
    code: hotelCode,
    is_active: true,
    organization: 'org-1',
    email: adminData.email,
    phone_number: adminData.mobile
  });

  // 2. Create the associated Admin User for this hotel
  const user = await createUser({
    name: adminData.name,
    email: adminData.email,
    mobile: adminData.mobile,
    password: adminData.password || 'admin123',
    hotel: hotel.id,
    status: 'active'
  });

  // 3. Return aligned structures
  return {
    property: hotel,
    user: user,
    staff: {
      id: `mock-staff-${hotel.id}`,
      user: user.id,
      role: type === 'hotel' ? 'hotel_admin' : 'restaurant_admin',
      joining_date: new Date().toISOString().split('T')[0],
      staff_code: 'STF-ADMIN'
    }
  };
};
