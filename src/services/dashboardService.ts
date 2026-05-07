import apiClient from '@/api/client';

// 🔥 API CALL
export const getSuperAdminDashboard = async () => {
  try {
    const response = await apiClient.get('/superadmin/dashboard/');
    return response.data;
  } catch (error) {
    console.error('Error fetching superadmin dashboard data:', error);
    throw error;
  }
};

export const getHotelAdminDashboard = async () => {
  try {
    const response = await apiClient.get('/hotel-admin/dashboard/');
    return response.data;
  } catch (error) {
    console.error('Error fetching hotel admin dashboard data:', error);
    throw error;
  }
};

export const getRestaurantAdminDashboard = async () => {
  try {
    const response = await apiClient.get('/restaurant-admin/dashboard/');
    return response.data;
  } catch (error) {
    console.error('Error fetching restaurant admin dashboard data:', error);
    throw error;
  }
};
