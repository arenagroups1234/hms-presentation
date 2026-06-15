import { mockDashboardStats, revenueChartData, occupancyChartData, roomTypeDistribution } from '@/data/mockData';

export const getSuperAdminDashboard = async () => {
  return {
    stats: mockDashboardStats,
    revenueChart: revenueChartData,
    occupancyChart: occupancyChartData,
    roomDistribution: roomTypeDistribution,
    recentBookings: [],
    recentActivities: []
  };
};

export const getHotelAdminDashboard = async () => {
  return {
    stats: mockDashboardStats,
    revenueChart: revenueChartData,
    occupancyChart: occupancyChartData,
    roomDistribution: roomTypeDistribution,
    recentBookings: [],
    recentActivities: []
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
