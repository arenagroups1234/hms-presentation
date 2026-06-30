import apiClient from '@/api/client';

export interface RevenueDataPoint {
  name: string;
  rooms: number;
  restaurant: number;
  other: number;
}

export interface OccupancyDataPoint {
  name: string;
  standard: number;
  deluxe: number;
  suite: number;
  presidential: number;
}

export interface RoomDistributionItem {
  name: string;
  value: number;
  color: string;
}

export interface PerformanceReport {
  totalRevenue: number;
  totalBookings: number;
  avgOccupancy: number;
  topRoomType: string;
  foodSales?: number;
}

export interface SuperAdminStats {
  totalRevenue: number;
  totalBookings: number;
  occupancyRate: number;
  totalHotels: number;
  totalHotelAdmins: number;
  revenueOverview: { month: string; revenue: number; bookings: number }[];
}

// ── Revenue report: last 7 days per-day breakdown ──────────────────────────
export const getRevenueReport = async (): Promise<RevenueDataPoint[]> => {
  try {
    const response = await apiClient.get('/reports/revenue/');
    return response.data ?? [];
  } catch {
    return [];
  }
};

// ── Occupancy report: last 7 days per room-type ────────────────────────────
export const getOccupancyReport = async (): Promise<OccupancyDataPoint[]> => {
  try {
    const response = await apiClient.get('/reports/occupancy/');
    return response.data ?? [];
  } catch {
    return [];
  }
};

// ── Pie chart: room distribution by type ──────────────────────────────────
export const getRoomDistributionReport = async (): Promise<RoomDistributionItem[]> => {
  try {
    const response = await apiClient.get('/reports/room-distribution/');
    return (response.data ?? []).map((d: any) => ({
      name: d.name,
      value: d.value,
      color: d.color ?? d.fill ?? '#3b82f6',
    }));
  } catch {
    return [];
  }
};

// ── Performance stats for hotel-admin (uses hotel context) ────────────────
export const getPerformanceReport = async (): Promise<PerformanceReport> => {
  try {
    const response = await apiClient.get('/reports/performance/');
    return response.data;
  } catch {
    return { totalRevenue: 0, totalBookings: 0, avgOccupancy: 0, topRoomType: 'N/A', foodSales: 0 };
  }
};

// ── SuperAdmin dashboard stats (no hotel context needed) ──────────────────
export const getSuperAdminStats = async (): Promise<SuperAdminStats> => {
  try {
    const response = await apiClient.get('/reports/dashboard/super/');
    const d = response.data;
    return {
      totalRevenue: d.stats?.revenue ?? d.superadmin_metrics?.total_revenue ?? 0,
      totalBookings: d.stats?.totalBookings ?? 0,
      occupancyRate: d.stats?.occupancyRate ?? 0,
      totalHotels: d.superadmin_metrics?.total_hotels ?? 0,
      totalHotelAdmins: d.superadmin_metrics?.total_hotel_admins ?? 0,
      revenueOverview: d.revenue_overview ?? [],
    };
  } catch {
    return { totalRevenue: 0, totalBookings: 0, occupancyRate: 0, totalHotels: 0, totalHotelAdmins: 0, revenueOverview: [] };
  }
};

// ── Hotel-admin full dashboard (has hotel context) ────────────────────────
export const getHotelAdminDashboardStats = async (): Promise<PerformanceReport> => {
  try {
    const response = await apiClient.get('/reports/dashboard/hotel/');
    const m = response.data?.metrics ?? {};
    return {
      totalRevenue: m.revenue_mtd ?? 0,
      totalBookings: m.total_bookings_mtd ?? 0,
      avgOccupancy: m.occupancy_rate ?? 0,
      topRoomType: 'N/A',
      foodSales: m.mtd_restaurant_rev ?? 0,
    };
  } catch {
    return { totalRevenue: 0, totalBookings: 0, avgOccupancy: 0, topRoomType: 'N/A', foodSales: 0 };
  }
};
