import apiClient from '@/api/client';

// 🔥 API CALL
export const getSuperAdminDashboard = async () => {
  try {
    const response = await apiClient.get('/superadmin/dashboard/');
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    throw error;
  }
};
