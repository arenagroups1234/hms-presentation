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
    metrics: {
      total_rooms: 650,
      available_rooms: 156,
      occupied_rooms: 480,
      today_check_ins: 45,
      today_check_outs: 32,
      total_bookings_mtd: 1284,
      total_guests: 3450,
      total_staff: 85,
      restaurant_orders: 124,
      today_revenue: 15600,
      revenue_mtd: 458200,
      inventory_alerts: 5,
      housekeeping_tasks: 28,
      occupancy_rate: 82.4,
      growth_revenue: 12.5,
      growth_bookings: 8.2,
    },
    status_breakdown: {
      available: 156,
      occupied: 480,
      maintenance: 12,
      cleaning: 2
    },
    revenue_overview: revenueChartData,
    occupancy_overview: occupancyChartData,
    room_distribution: roomTypeDistribution,
    room_grid: [
      { id: '101', number: '101', type: 'Standard', status: 'available', floor: '1' },
      { id: '102', number: '102', type: 'Standard', status: 'occupied', floor: '1' },
      { id: '103', number: '103', type: 'Deluxe', status: 'cleaning', floor: '1' },
      { id: '104', number: '104', type: 'Standard', status: 'maintenance', floor: '1' },
      { id: '201', number: '201', type: 'Suite', status: 'occupied', floor: '2' },
      { id: '202', number: '202', type: 'Standard', status: 'reserved', floor: '2' },
      { id: '203', number: '203', type: 'Standard', status: 'available', floor: '2' },
      { id: '204', number: '204', type: 'Deluxe', status: 'occupied', floor: '2' },
    ],
    recent_bookings: [
      { id: '1', guest_name: 'John Smith', room_number: '102', check_in: '2024-02-01', status: 'checked_in', amount: 4500, type: 'Deluxe' },
      { id: '2', guest_name: 'Emma Johnson', room_number: '305', check_in: '2024-02-02', status: 'confirmed', amount: 7500, type: 'Suite' },
      { id: '3', guest_name: 'Michael Brown', room_number: '201', check_in: '2024-02-02', status: 'pending', amount: 3200, type: 'Standard' },
      { id: '4', guest_name: 'Sarah Davis', room_number: '404', check_in: '2024-02-01', status: 'checked_out', amount: 12000, type: 'Presidential' },
      { id: '5', guest_name: 'James Wilson', room_number: '108', check_in: '2024-02-02', status: 'confirmed', amount: 5500, type: 'Standard' },
    ],
    restaurant: {
      live_orders: [
        { id: '1', table: 'T-05', items: '2x Truffle Burger', status: 'preparing', type: 'Dine-in', time: '12 min' },
        { id: '2', table: 'Room 305', items: '1x Club Sandwich', status: 'ready', type: 'Room Service', time: '5 min' },
        { id: '3', table: 'T-12', items: '3x Pasta Alfredo', status: 'pending', type: 'Takeaway', time: '20 min' },
      ],
      tables: { available: 12, reserved: 4, occupied: 8 }
    },
    inventory: [
      { id: '1', name: 'Bed Sheets', category: 'Linens', stock: 45, status: 'low' },
      { id: '2', name: 'Hand Soap', category: 'Toiletries', stock: 12, status: 'out_of_stock' },
      { id: '3', name: 'Coffee Pods', category: 'F&B', stock: 500, status: 'in_stock' },
    ],
    hrms: {
      attendance: 78,
      leaves: 4,
      payroll_pending: 12
    },
    housekeeping: [
      { id: '1', room: '103', task: 'Deep Clean', priority: 'high', status: 'in_progress', staff: 'Anna W.' },
      { id: '2', room: '205', task: 'Towel Refill', priority: 'medium', status: 'pending', staff: 'Unassigned' },
      { id: '3', room: '401', task: 'Inspection', priority: 'urgent', status: 'pending', staff: 'Carlos M.' },
    ]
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
