import apiClient from '@/api/client';

export interface OwnerDashboardData {
  overview: {
    total_hotels: number;
    total_restaurants: number;
    total_staff: number;
    total_admins: number;
  };
  activities: {
    active_bookings: number;
    pending_restaurant_orders: number;
  };
  revenue: {
    total_revenue: number;
    pending_revenue: number;
    issued_invoices_count: number;
  };
  approvals_needed: {
    pending_leaves: number;
    pending_tasks: number;
  };
}

export const getOwnerDashboard = async (): Promise<OwnerDashboardData> => {
  const response = await apiClient.get('/reports/dashboard/owner/');
  return response.data;
};

export const getAvailableOptions = async () => {
  const response = await apiClient.get('/superadmin/available-options/');
  return response.data;
};
