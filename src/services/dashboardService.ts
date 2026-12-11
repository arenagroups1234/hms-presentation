import apiClient from '@/api/client';
import { getMockDb, getActiveHotelId } from '@/data/mockDb';
import { revenueChartData } from '@/data/mockData';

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
  const db = getMockDb();
  const hotelId = getActiveHotelId();
  const orders = db.orders.filter((o) => !hotelId || o.hotel === hotelId);
  const tables = db.tables;
  const reservations = db.reservations;
  const inventory = db.restaurantInventory;

  const activeTables = tables.filter((t) => t.status === 'occupied' || t.status === 'reserved').length;
  const availableTables = tables.filter((t) => t.status === 'available').length;
  const pendingOrders = orders.filter((o) => ['pending', 'preparing'].includes((o.status || '').toLowerCase())).length;
  const todayRevenue = orders.reduce((sum, o) => sum + (parseFloat(o.total_amount) || 0), 0);

  const topItemsMap: Record<string, { name: string; sales: number; revenue: number }> = {};
  orders.forEach((o) => {
    (o.items || []).forEach((item: any) => {
      const itemName = item.menu_item_name || item.name || 'Chef Special';
      if (!topItemsMap[itemName]) {
        topItemsMap[itemName] = { name: itemName, sales: 0, revenue: 0 };
      }
      topItemsMap[itemName].sales += Number(item.quantity || 1);
      topItemsMap[itemName].revenue += Number(item.unit_price || 0) * Number(item.quantity || 1);
    });
  });

  const topItems = Object.values(topItemsMap).sort((a, b) => b.sales - a.sales).slice(0, 5);
  const lowStockItems = inventory.filter((i: any) => (i.current_stock_level ?? i.quantity ?? 0) <= (i.min_stock_level ?? i.minThreshold ?? 10));

  return {
    stats: {
      today_orders: orders.length,
      today_revenue: todayRevenue || 24500,
      active_tables: activeTables,
      total_tables: tables.length,
      pending_orders: pendingOrders,
      available_tables: availableTables,
    },
    revenue_overview: revenueChartData.map((r) => ({ name: r.month, revenue: Math.round(r.revenue * 0.28) })),
    top_items: topItems.length > 0 ? topItems : [
      { name: 'Paneer Tikka Masala', sales: 42, revenue: 13440 },
      { name: 'Hyderabadi Veg Biryani', sales: 35, revenue: 13300 },
      { name: 'Butter Naan', sales: 96, revenue: 5760 },
    ],
    recent_orders: orders.slice(0, 5).map((o) => ({
      id: o.id,
      type: o.order_type || 'dine_in',
      table_number: o.table_number ? `Table ${o.table_number}` : o.room_number ? `Room ${o.room_number}` : 'Takeaway',
      customer_name: o.customer_name,
      total_amount: parseFloat(o.total_amount) || 0,
      status: o.status,
    })),
    upcoming_reservations: reservations.slice(0, 5),
    low_stock_items: lowStockItems,
    revenueChart: revenueChartData,
  };
};
