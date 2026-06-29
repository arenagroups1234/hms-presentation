import apiClient from '@/api/client';

export const getSuperAdminDashboard = async (range?: string) => {
  try {
    const response = await apiClient.get('/reports/dashboard/super/', { params: { range } });
    return response.data;
  } catch (error) {
    console.warn("Could not fetch super admin dashboard:", error);
    return {
      superadmin_metrics: {
        total_hotels: 0,
        total_hotel_admins: 0,
        total_inactive_users: 0,
        total_subscription_plans: 0,
        total_revenue: 0
      },
      revenue_overview: [],
      recentBookings: [],
      recentActivities: []
    };
  }
};

export const getHotelAdminDashboard = async () => {
  const response = await apiClient.get('/reports/dashboard/hotel/');
  const data = response.data;

  // Filter urgent rooms from room_grid where status is cleaning, dirty, or maintenance
  const urgentRooms = data.room_grid?.filter((r: any) =>
    ['cleaning', 'dirty', 'maintenance', 'housekeeping'].includes(r.status?.toLowerCase())
  ) || [];

  return {
    metrics: data.metrics,
    status_breakdown: data.status_breakdown,
    revenue_overview: data.revenue_overview,
    weekly_occupancy: data.occupancy_overview, // Map from occupancy_overview
    recent_bookings: data.recent_bookings,
    urgent_rooms: urgentRooms,
    room_grid: data.room_grid
  };
};

export const getRestaurantAdminDashboard = async () => {
  return {
    stats: mockDashboardStats,
    revenueChart: revenueChartData,
    recentOrders: [],
    topSellingItems: []
  };
};
