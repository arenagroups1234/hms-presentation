import {
  mockHotels,
  mockAmenities,
  mockRoomTypes,
  mockGuests,
  mockMenuItems,
  mockTables,
  mockReservations,
  mockRestaurantInventory,
  mockRestaurantOffers,
  mockSubscriptionHistory,
  mockSupportTickets,
  mockInventory,
  mockVendors,
  mockStaff,
  mockEvents,
  mockRoles,
} from '@/data/mockData';

const DB_STORAGE_KEY = 'hms-offline-mock-db-v1';

const relDate = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const relIso = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
};

export interface MockAdminRecord {
  id: string;
  name: string;
  email: string;
  mobile: string;
  password: string;
  role: string;
  hotel: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface MockHotelRecord {
  id: string;
  name: string;
  code: string;
  email: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  status: 'active' | 'inactive';
  joined_date: string;
  created_at: string;
  mid_feature: boolean;
  gst_number?: string;
  aadhar_number?: string;
  pan_number?: string;
  pan_card_url?: string;
  aadhar_front_url?: string;
  aadhar_back_url?: string;
  gst_cert_url?: string;
  police_verification_url?: string;
  dra_cert_url?: string;
  udyam_aadhar_url?: string;
}

export interface MockSubscriptionRecord {
  id: string;
  hotel: string;
  package_name: string;
  description: string;
  start_date: string;
  end_date: string;
  due_date: string;
  amount: string;
  no_of_repo_agents: number;
  no_of_office_staff: number;
  per_repo_agent_amount: string;
  status: 'Paid' | 'Unpaid' | 'Succeeded' | 'Failed' | 'Pending';
  is_active: boolean;
  created_by_name: string;
  created_at: string;
}

export interface MockRoomTypeRecord {
  id: string;
  name: string;
  code: string;
  description: string;
  base_price: number;
  max_occupancy: number;
  amenities: string[];
  hotel: string;
}

export interface MockRoomRecord {
  id: string;
  room_number: string;
  floor: number;
  room_type: string;
  price_per_night: number;
  status: string;
  is_smoking: boolean;
  is_active: boolean;
  remarks: string;
  amenities: string[];
  hotel: string;
}

export interface MockGuestRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  id_type: string;
  id_number: string;
  nationality: string;
  address: string;
  city: string;
  vip_status: boolean;
  vipTier: string;
  totalBookings: number;
  totalSpent: number;
  checkIn: string;
  checkOut: string;
  checkInTime: string;
  checkOutTime: string;
  id_proof_photo_url: string;
  created_at: string;
  hotel: string;
}

export interface MockBookingRecord {
  id: string;
  guest: string;
  room: string;
  check_in_date: string;
  check_out_date: string;
  check_in_time: string;
  check_out_time: string;
  status: 'Draft' | 'Confirmed' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';
  payment_status: 'Unpaid' | 'Paid' | 'PartiallyPaid';
  total_amount: string;
  paid_amount: string;
  adults: number;
  children: number;
  special_requests: string;
  hotel: string;
  created_at: string;
  updated_at: string;
}

export interface MockNotificationRecord {
  id: string;
  title: string;
  message: string;
  level: 'info' | 'success' | 'warning' | 'danger' | 'error';
  send_to: 'all' | 'specific';
  target_hotel: string | null;
  hotel_name?: string;
  is_read: boolean;
  created_at: string;
  created_by: string;
  created_by_name: string;
}

export interface MockSupportTicketRecord {
  id: string;
  subject: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'Pending' | 'Accepted' | 'Rejected' | 'In Progress' | 'Solved' | 'Closed';
  message: string;
  rejection_reason?: string;
  last_reply?: string;
  hotel: string;
  created_by_name: string;
  created_at: string;
}

export interface MockInquiryRecord {
  id: string;
  fullName: string;
  hotelName?: string;
  phone: string;
  email: string;
  businessType: string;
  message: string;
  createdAt: string;
}

export interface MockDbSchema {
  hotels: MockHotelRecord[];
  admins: MockAdminRecord[];
  subscriptions: MockSubscriptionRecord[];
  subscriptionHistory: Array<{
    id: string;
    hotel: string;
    plan_name: string;
    amount: number;
    date: string;
    created_at: string;
    status: string;
  }>;
  roomTypes: MockRoomTypeRecord[];
  rooms: MockRoomRecord[];
  amenities: any[];
  guests: MockGuestRecord[];
  bookings: MockBookingRecord[];
  menuItems: any[];
  orders: any[];
  tables: any[];
  reservations: any[];
  invoices: any[];
  restaurantInventory: any[];
  restaurantOffers: any[];
  notifications: MockNotificationRecord[];
  supportTickets: MockSupportTicketRecord[];
  inquiries: MockInquiryRecord[];
  loginLogs: Record<string, any[]>;
  inventoryItems: any[];
  inventoryCategories: any[];
  vendors: any[];
  purchaseOrders: any[];
  staff: any[];
  attendance: any[];
  leaves: any[];
  payroll: any[];
  housekeepingTasks: any[];
  events: any[];
  roles: any[];
}

function buildInitialDb(): MockDbSchema {
  const indianStates: Record<string, string> = {
    'New York': 'NY',
    'Miami': 'FL',
    'Denver': 'CO',
    'Chicago': 'IL',
    'Jaipur': 'Rajasthan',
    'Goa': 'Goa',
    'Shimla': 'Himachal Pradesh',
    'Mumbai': 'Maharashtra',
    'Udaipur': 'Rajasthan',
    'Jaisalmer': 'Rajasthan',
    'New Delhi': 'Delhi',
    'Munnar': 'Kerala',
  };

  const hotels: MockHotelRecord[] = mockHotels.map((h, i) => ({
    id: h.id,
    name: h.name,
    code: `NP${1001 + i}HM`,
    email: h.email,
    mobile: (h.phone || '').replace(/\D/g, '').slice(-10) || `987650010${i}`,
    address: h.address,
    city: h.city,
    state: indianStates[h.city] || 'Delhi',
    country: h.country || 'India',
    pincode: String(110001 + i * 11),
    status: h.status === 'active' ? 'active' : 'inactive',
    joined_date: h.createdAt || '2024-01-15',
    created_at: `${h.createdAt || '2024-01-15'}T10:00:00.000Z`,
    mid_feature: i < 8,
    gst_number: `07AAAAA000${i}A1Z5`,
    aadhar_number: `45891234000${i}`,
    pan_number: `ABCDE123${i}F`,
  }));

  const admins: MockAdminRecord[] = [
    {
      id: 'super-1',
      name: 'Super Admin',
      email: 'superadmin@hms.com',
      mobile: '9119169822',
      password: 'password',
      role: 'super_admin',
      hotel: '',
      status: 'active',
      created_at: '2023-01-01T09:00:00.000Z',
    },
    {
      id: 'admin-1',
      name: 'Rajeshwar Mehta',
      email: 'hoteladmin@hms.com',
      mobile: '9876543210',
      password: 'password',
      role: 'hotel_admin',
      hotel: 'hotel-1',
      status: 'active',
      created_at: '2023-01-15T10:00:00.000Z',
    },
    {
      id: 'rest-admin-1',
      name: 'Chef Vikram Kapoor',
      email: 'restaurantadmin@hms.com',
      mobile: '9876543211',
      password: 'password',
      role: 'restaurant_admin',
      hotel: 'hotel-1',
      status: 'active',
      created_at: '2023-02-01T10:00:00.000Z',
    },
    {
      id: 'mgr-1',
      name: 'Ananya Verma',
      email: 'manager@hms.com',
      mobile: '9876543212',
      password: 'password',
      role: 'manager',
      hotel: 'hotel-1',
      status: 'active',
      created_at: '2023-03-01T10:00:00.000Z',
    },
    {
      id: 'rec-1',
      name: 'Neha Nair',
      email: 'receptionist@hms.com',
      mobile: '9876543213',
      password: 'password',
      role: 'receptionist',
      hotel: 'hotel-1',
      status: 'active',
      created_at: '2023-04-01T10:00:00.000Z',
    },
    {
      id: 'hr-1',
      name: 'Karan Malhotra',
      email: 'hr@hms.com',
      mobile: '9876543214',
      password: 'password',
      role: 'hr',
      hotel: 'hotel-1',
      status: 'active',
      created_at: '2023-05-01T10:00:00.000Z',
    },
    {
      id: 'staff-user-1',
      name: 'Ramesh Kumar',
      email: 'staff@hms.com',
      mobile: '9876543215',
      password: 'password',
      role: 'staff',
      hotel: 'hotel-1',
      status: 'active',
      created_at: '2023-06-01T10:00:00.000Z',
    },
    {
      id: 'vendor-user-1',
      name: 'Suresh Supplies',
      email: 'vendor@hms.com',
      mobile: '9876543216',
      password: 'password',
      role: 'vendor',
      hotel: 'hotel-1',
      status: 'active',
      created_at: '2023-07-01T10:00:00.000Z',
    },
    ...hotels.slice(1, 8).map((h, idx) => ({
      id: `admin-${idx + 2}`,
      name: `${h.city} Manager`,
      email: `admin${idx + 2}@hms.com`,
      mobile: `989898980${idx}`,
      password: 'password',
      role: 'hotel_admin',
      hotel: h.id,
      status: h.status,
      created_at: h.created_at,
    })),
  ];

  const subscriptions: MockSubscriptionRecord[] = hotels.map((h, i) => ({
    id: `sub-${i + 1}`,
    hotel: h.id,
    package_name: i % 3 === 0 ? 'Enterprise' : i % 2 === 0 ? 'Professional' : 'Monthly',
    description: i % 3 === 0 ? 'Enterprise Chain Package' : 'Professional Cloud HMS Plan',
    start_date: relDate(-30),
    end_date: relDate(60 + i * 5),
    due_date: relDate(55 + i * 5),
    amount: i % 3 === 0 ? '29999' : i % 2 === 0 ? '14999' : '6000',
    no_of_repo_agents: 80,
    no_of_office_staff: 25,
    per_repo_agent_amount: '120',
    status: i === 10 ? 'Unpaid' : 'Paid',
    is_active: i !== 10,
    created_by_name: 'Super Admin',
    created_at: relIso(-(15 - i)),
  }));

  const roomTypes: any[] = mockRoomTypes.map((rt: any) => ({
    ...rt,
    id: rt.id,
    name: rt.name,
    code: rt.code,
    description: rt.description,
    base_price: String(rt.base_price ?? rt.basePrice ?? '4500'),
    capacity: Number(rt.capacity ?? rt.maxOccupancy ?? 2),
    max_occupancy: Number(rt.capacity ?? rt.maxOccupancy ?? 2),
    extra_bed_allowed: Boolean(rt.extra_bed_allowed),
    extra_bed_price: String(rt.extra_bed_price ?? '0'),
    room_size: rt.room_size || '28m²',
    total_rooms: Number(rt.total_rooms ?? 10),
    available_rooms: Number(rt.available_rooms ?? 5),
    is_active: rt.is_active ?? true,
    amenities: rt.amenities || [],
    images: rt.images || [],
    hotel: 'hotel-1',
  }));

  const typePrices: Record<string, number> = {
    'rt-std': 4500,
    'rt-dlx': 7500,
    'rt-exe': 15000,
    'rt-pre': 45000,
  };

  const rooms: MockRoomRecord[] = [
    { id: 'room-101', room_number: '101', floor: 1, room_type: 'rt-std', price_per_night: typePrices['rt-std'], status: 'Available', is_smoking: false, is_active: true, remarks: 'Garden view', amenities: ['amen-1', 'amen-2', 'amen-10'], hotel: 'hotel-1' },
    { id: 'room-102', room_number: '102', floor: 1, room_type: 'rt-std', price_per_night: typePrices['rt-std'], status: 'Occupied', is_smoking: false, is_active: true, remarks: 'Corner quiet room', amenities: ['amen-1', 'amen-2'], hotel: 'hotel-1' },
    { id: 'room-103', room_number: '103', floor: 1, room_type: 'rt-std', price_per_night: typePrices['rt-std'], status: 'Available', is_smoking: true, is_active: true, remarks: 'Near elevator', amenities: ['amen-1', 'amen-2'], hotel: 'hotel-1' },
    { id: 'room-104', room_number: '104', floor: 1, room_type: 'rt-std', price_per_night: typePrices['rt-std'], status: 'Cleaning', is_smoking: false, is_active: true, remarks: 'Turnover scheduled', amenities: ['amen-1', 'amen-2'], hotel: 'hotel-1' },
    { id: 'room-201', room_number: '201', floor: 2, room_type: 'rt-dlx', price_per_night: typePrices['rt-dlx'], status: 'Occupied', is_smoking: false, is_active: true, remarks: 'City skyline view', amenities: ['amen-1', 'amen-2', 'amen-3', 'amen-5'], hotel: 'hotel-1' },
    { id: 'room-202', room_number: '202', floor: 2, room_type: 'rt-dlx', price_per_night: typePrices['rt-dlx'], status: 'Available', is_smoking: false, is_active: true, remarks: 'King size bed', amenities: ['amen-1', 'amen-2', 'amen-3', 'amen-5'], hotel: 'hotel-1' },
    { id: 'room-203', room_number: '203', floor: 2, room_type: 'rt-dlx', price_per_night: typePrices['rt-dlx'], status: 'Available', is_smoking: false, is_active: true, remarks: 'Balcony facing pool', amenities: ['amen-1', 'amen-2', 'amen-5'], hotel: 'hotel-1' },
    { id: 'room-204', room_number: '204', floor: 2, room_type: 'rt-dlx', price_per_night: typePrices['rt-dlx'], status: 'Maintenance', is_smoking: false, is_active: true, remarks: 'AC servicing', amenities: ['amen-1', 'amen-2'], hotel: 'hotel-1' },
    { id: 'room-301', room_number: '301', floor: 3, room_type: 'rt-exe', price_per_night: typePrices['rt-exe'], status: 'Available', is_smoking: false, is_active: true, remarks: 'Separate lounge & minibar', amenities: ['amen-1', 'amen-2', 'amen-3', 'amen-5', 'amen-8'], hotel: 'hotel-1' },
    { id: 'room-302', room_number: '302', floor: 3, room_type: 'rt-exe', price_per_night: typePrices['rt-exe'], status: 'Occupied', is_smoking: false, is_active: true, remarks: 'VIP Corporate Suite', amenities: ['amen-1', 'amen-2', 'amen-3', 'amen-11'], hotel: 'hotel-1' },
    { id: 'room-401', room_number: '401', floor: 4, room_type: 'rt-pre', price_per_night: typePrices['rt-pre'], status: 'Available', is_smoking: false, is_active: true, remarks: 'Penthouse private jacuzzi', amenities: ['amen-1', 'amen-4', 'amen-8', 'amen-14', 'amen-15'], hotel: 'hotel-1' },
    { id: 'room-402', room_number: '402', floor: 4, room_type: 'rt-pre', price_per_night: typePrices['rt-pre'], status: 'Dirty', is_smoking: false, is_active: true, remarks: 'Deep clean pending', amenities: ['amen-1', 'amen-4', 'amen-15'], hotel: 'hotel-1' },
  ];

  const guests: MockGuestRecord[] = mockGuests.map((g, idx) => ({
    id: g.id,
    name: g.name,
    email: g.email,
    phone: g.phone.replace(/\D/g, '').slice(-10) || `98765432${10 + idx}`,
    id_type: g.idType || 'Passport',
    id_number: g.idNumber || `ID9988${idx}`,
    nationality: g.nationality || 'Indian',
    address: g.address || 'MG Road, Sector 14',
    city: idx % 2 === 0 ? 'Mumbai' : 'Delhi',
    vip_status: !!g.vipStatus,
    vipTier: g.vipStatus ? 'Premium VIP' : 'Regular Member',
    totalBookings: g.totalBookings ?? 2,
    totalSpent: g.totalSpent ?? 18500,
    checkIn: relDate(idx === 0 ? 0 : -1),
    checkOut: relDate(idx === 0 ? 2 : 1),
    checkInTime: '14:00',
    checkOutTime: '11:00',
    id_proof_photo_url: '',
    created_at: relIso(-30 + idx),
    hotel: 'hotel-1',
  }));

  const bookings: MockBookingRecord[] = [
    {
      id: 'bk-1001',
      guest: guests[0].id,
      room: 'room-102',
      check_in_date: relDate(-1),
      check_out_date: relDate(2),
      check_in_time: '13:00',
      check_out_time: '11:00',
      status: 'CheckedIn',
      payment_status: 'Paid',
      total_amount: '13500',
      paid_amount: '13500',
      adults: 2,
      children: 0,
      special_requests: 'Late checkout requested',
      hotel: 'hotel-1',
      created_at: relIso(-2),
      updated_at: relIso(-1),
    },
    {
      id: 'bk-1002',
      guest: guests[1].id,
      room: 'room-201',
      check_in_date: relDate(-2),
      check_out_date: relDate(0),
      check_in_time: '14:00',
      check_out_time: '12:00',
      status: 'CheckedIn',
      payment_status: 'PartiallyPaid',
      total_amount: '15000',
      paid_amount: '7500',
      adults: 2,
      children: 1,
      special_requests: 'Airport transfer pickup',
      hotel: 'hotel-1',
      created_at: relIso(-3),
      updated_at: relIso(-2),
    },
    {
      id: 'bk-1003',
      guest: guests[2].id,
      room: 'room-302',
      check_in_date: relDate(0),
      check_out_date: relDate(3),
      check_in_time: '14:00',
      check_out_time: '11:00',
      status: 'CheckedIn',
      payment_status: 'Paid',
      total_amount: '42000',
      paid_amount: '42000',
      adults: 2,
      children: 0,
      special_requests: 'High floor preference',
      hotel: 'hotel-1',
      created_at: relIso(-4),
      updated_at: relIso(0),
    },
    {
      id: 'bk-1004',
      guest: guests[3].id,
      room: 'room-202',
      check_in_date: relDate(0),
      check_out_date: relDate(2),
      check_in_time: '15:00',
      check_out_time: '11:00',
      status: 'Confirmed',
      payment_status: 'Unpaid',
      total_amount: '15000',
      paid_amount: '0',
      adults: 1,
      children: 0,
      special_requests: 'Extra pillows',
      hotel: 'hotel-1',
      created_at: relIso(-1),
      updated_at: relIso(-1),
    },
    {
      id: 'bk-1005',
      guest: guests[4].id,
      room: 'room-401',
      check_in_date: relDate(2),
      check_out_date: relDate(5),
      check_in_time: '14:00',
      check_out_time: '12:00',
      status: 'Confirmed',
      payment_status: 'Paid',
      total_amount: '84000',
      paid_amount: '84000',
      adults: 2,
      children: 2,
      special_requests: 'Anniversary decoration',
      hotel: 'hotel-1',
      created_at: relIso(-1),
      updated_at: relIso(-1),
    },
    {
      id: 'bk-1006',
      guest: guests[5].id,
      room: 'room-101',
      check_in_date: relDate(-5),
      check_out_date: relDate(-3),
      check_in_time: '12:00',
      check_out_time: '11:00',
      status: 'CheckedOut',
      payment_status: 'Paid',
      total_amount: '9000',
      paid_amount: '9000',
      adults: 1,
      children: 0,
      special_requests: 'Breakfast included',
      hotel: 'hotel-1',
      created_at: relIso(-7),
      updated_at: relIso(-3),
    },
  ];

  const orders = [
    {
      id: 'ord-101',
      kot_number: 'KOT-1001',
      customer_name: 'Aarav Sharma',
      order_type: 'dine_in',
      table_number: '1',
      room_number: '',
      items: [
        { menu_item: mockMenuItems[0]?.id || 'menu-1', menu_item_name: mockMenuItems[0]?.name || 'Paneer Tikka', quantity: 2, unit_price: mockMenuItems[0]?.price || 320, notes: 'Less spicy' },
        { menu_item: mockMenuItems[2]?.id || 'menu-3', menu_item_name: mockMenuItems[2]?.name || 'Butter Naan', quantity: 4, unit_price: mockMenuItems[2]?.price || 60, notes: '' },
      ],
      total_amount: '880',
      status: 'preparing',
      payment_status: 'pending',
      payment_method: 'card',
      estimated_time: 18,
      source: 'direct',
      hotel: 'hotel-1',
      created_at: relIso(0),
    },
    {
      id: 'ord-102',
      kot_number: 'KOT-1002',
      customer_name: 'Guest Room 201',
      order_type: 'room_service',
      table_number: '',
      room_number: '201',
      items: [
        { menu_item: mockMenuItems[1]?.id || 'menu-2', menu_item_name: mockMenuItems[1]?.name || 'Veg Biryani', quantity: 1, unit_price: mockMenuItems[1]?.price || 380, notes: 'With raita' },
      ],
      total_amount: '380',
      status: 'pending',
      payment_status: 'pending',
      payment_method: 'cash',
      estimated_time: 22,
      source: 'qr_room',
      hotel: 'hotel-1',
      created_at: relIso(0),
    },
    {
      id: 'ord-103',
      kot_number: 'KOT-1003',
      customer_name: 'Meera Kapoor',
      order_type: 'dine_in',
      table_number: '4',
      room_number: '',
      items: [
        { menu_item: mockMenuItems[0]?.id || 'menu-1', menu_item_name: mockMenuItems[0]?.name || 'Masala Chai', quantity: 3, unit_price: mockMenuItems[0]?.price || 120, notes: '' },
      ],
      total_amount: '360',
      status: 'served',
      payment_status: 'paid',
      payment_method: 'upi',
      estimated_time: 12,
      source: 'direct',
      hotel: 'hotel-1',
      created_at: relIso(0),
    },
    {
      id: 'ord-104',
      kot_number: 'KOT-1004',
      customer_name: 'Rohan Malhotra',
      order_type: 'takeaway',
      table_number: '',
      room_number: '',
      items: [
        { menu_item: mockMenuItems[1]?.id || 'menu-2', menu_item_name: mockMenuItems[1]?.name || 'Grilled Sandwich', quantity: 2, unit_price: mockMenuItems[1]?.price || 240, notes: 'Extra cheese' },
      ],
      total_amount: '480',
      status: 'ready',
      payment_status: 'paid',
      payment_method: 'upi',
      estimated_time: 15,
      source: 'direct',
      hotel: 'hotel-1',
      created_at: relIso(-1),
    },
  ];

  const invoices = orders.map((o, idx) => {
    const subtotal = parseFloat(o.total_amount) || 500;
    const tax = Math.round(subtotal * 0.05);
    return {
      id: `inv-${o.id}`,
      order: o.id,
      total_amount: subtotal,
      tax_amount: tax,
      net_amount: subtotal + tax,
      payment_status: o.payment_status === 'paid' ? 'PAID' : 'UNPAID',
      payment_method: (o.payment_method || 'CARD').toUpperCase(),
      created_at: o.created_at,
      hotel: o.hotel || 'hotel-1',
      idx,
    };
  });

  const notifications: MockNotificationRecord[] = [
    {
      id: 'notif-1',
      title: 'Welcome to HMS Cloud (Demo Mode)',
      message: 'All modules are preloaded with offline dummy data and persistent local changes.',
      level: 'success',
      send_to: 'all',
      target_hotel: null,
      hotel_name: 'All Hotels',
      is_read: false,
      created_at: relIso(0),
      created_by: 'super-1',
      created_by_name: 'Super Admin',
    },
    {
      id: 'notif-2',
      title: 'Today Check-in Reminder',
      message: 'Room 202 has an upcoming confirmed arrival today at 03:00 PM.',
      level: 'info',
      send_to: 'specific',
      target_hotel: 'hotel-1',
      hotel_name: 'Grand Palace Hotel',
      is_read: false,
      created_at: relIso(-1),
      created_by: 'admin-1',
      created_by_name: 'Rajeshwar Mehta',
    },
    {
      id: 'notif-3',
      title: 'Subscription Active',
      message: 'Grand Palace Hotel Enterprise subscription renewal verified.',
      level: 'success',
      send_to: 'specific',
      target_hotel: 'hotel-1',
      hotel_name: 'Grand Palace Hotel',
      is_read: true,
      created_at: relIso(-2),
      created_by: 'super-1',
      created_by_name: 'Super Admin',
    },
    {
      id: 'notif-4',
      title: 'Room 204 AC Servicing Alert',
      message: 'Housekeeping flagged Room 204 for routine HVAC filter maintenance.',
      level: 'warning',
      send_to: 'specific',
      target_hotel: 'hotel-1',
      hotel_name: 'Grand Palace Hotel',
      is_read: false,
      created_at: relIso(-3),
      created_by: 'mgr-1',
      created_by_name: 'Ananya Verma',
    },
  ];

  const supportTickets: MockSupportTicketRecord[] = mockSupportTickets.map((t, i) => ({
    id: t.id,
    subject: t.subject,
    priority: t.priority,
    status:
      t.status === 'resolved'
        ? 'Solved'
        : t.status === 'in_progress'
        ? 'In Progress'
        : 'Pending',
    message: t.message,
    last_reply: t.lastReply,
    hotel: hotels[i % hotels.length]?.id || 'hotel-1',
    created_by_name: admins[(i % 3) + 1]?.name || 'Hotel Admin',
    created_at: `${t.createdAt}T10:00:00.000Z`,
  }));

  const inquiries: MockInquiryRecord[] = [
    {
      id: 'INQ-901',
      fullName: 'Vikramaditya Joshi',
      hotelName: 'Sapphire Heritage Suites',
      phone: '9820112233',
      email: 'vikram@sapphireheritage.in',
      businessType: 'hotel',
      message: 'Looking for a 75-room PMS + Restaurant POS cloud rollout.',
      createdAt: relIso(-2),
    },
    {
      id: 'INQ-902',
      fullName: 'Ritika Deshmukh',
      hotelName: 'Bistro Verde',
      phone: '9811223344',
      email: 'ritika@bistroverde.in',
      businessType: 'restaurant',
      message: 'Need QR ordering and KOT kitchen display demo.',
      createdAt: relIso(-1),
    },
  ];

  const loginLogs: Record<string, any[]> = {};
  hotels.forEach((h, idx) => {
    loginLogs[h.id] = [
      {
        id: `log-${h.id}-1`,
        hotel: h.id,
        user_name: admins[idx + 1]?.name || `${h.name} Admin`,
        user_email: h.email,
        device_type: 'Desktop',
        os: 'Windows 11',
        browser: 'Chrome',
        ip_address: `192.168.1.${10 + idx}`,
        login_time: relIso(0),
        logout_time: null,
        status: 'Active',
      },
      {
        id: `log-${h.id}-2`,
        hotel: h.id,
        user_name: 'Front Desk Terminal',
        user_email: 'receptionist@hms.com',
        device_type: 'Desktop',
        os: 'Windows 10',
        browser: 'Edge',
        ip_address: `192.168.1.${40 + idx}`,
        login_time: relIso(-1),
        logout_time: relIso(-1),
        status: 'Logged Out',
      },
    ];
  });

  const attendance = [
    {
      id: 'att-1',
      staffId: 'EMP-001',
      staffName: 'John Doe',
      date: relDate(0),
      checkIn: '09:00 AM',
      checkOut: '05:00 PM',
      workingHours: 8,
      overtime: 0,
      status: 'present',
      department: 'Front Office',
      shift: 'Morning',
      hotelId: 'hotel-1',
    },
    {
      id: 'att-2',
      staffId: 'EMP-002',
      staffName: 'Sarah Smith',
      date: relDate(0),
      checkIn: '10:15 AM',
      checkOut: '06:15 PM',
      workingHours: 8,
      overtime: 0,
      status: 'late',
      department: 'Housekeeping',
      shift: 'Evening',
      hotelId: 'hotel-1',
    },
    {
      id: 'att-3',
      staffId: 'EMP-003',
      staffName: 'Mike Johnson',
      date: relDate(0),
      status: 'absent',
      department: 'Kitchen',
      shift: 'Night',
      hotelId: 'hotel-1',
    },
    {
      id: 'att-4',
      staffId: 'EMP-004',
      staffName: 'Emily Davis',
      date: relDate(0),
      checkIn: '08:45 AM',
      checkOut: '01:45 PM',
      workingHours: 5,
      overtime: 0,
      status: 'half_day',
      department: 'Management',
      shift: 'General',
      hotelId: 'hotel-1',
    },
  ];

  const leaves = [
    {
      id: 'leave-1',
      staffId: 'EMP-001',
      staffName: 'John Doe',
      leaveType: 'sick',
      startDate: relDate(1),
      endDate: relDate(3),
      days: 3,
      reason: 'Viral fever and rest advised',
      status: 'pending',
      appliedDate: relDate(0),
      department: 'Front Office',
      hotelId: 'hotel-1',
    },
    {
      id: 'leave-2',
      staffId: 'EMP-002',
      staffName: 'Sarah Smith',
      leaveType: 'casual',
      startDate: relDate(-2),
      endDate: relDate(-2),
      days: 1,
      reason: 'Family function',
      status: 'approved',
      appliedDate: relDate(-5),
      department: 'Housekeeping',
      hotelId: 'hotel-1',
      approvedBy: 'Admin',
    },
    {
      id: 'leave-3',
      staffId: 'EMP-003',
      staffName: 'Mike Johnson',
      leaveType: 'annual',
      startDate: relDate(10),
      endDate: relDate(15),
      days: 6,
      reason: 'Annual family trip',
      status: 'pending',
      appliedDate: relDate(-1),
      department: 'Kitchen',
      hotelId: 'hotel-1',
    },
  ];

  const payroll = [
    {
      id: 'pay-1',
      staffId: 'EMP-001',
      staffName: 'John Doe',
      month: 'June',
      year: 2025,
      basicSalary: 25000,
      allowances: 3000,
      bonus: 2000,
      overtimePay: 1500,
      deductions: 1000,
      tax: 2500,
      netSalary: 28000,
      status: 'paid',
      paymentDate: relDate(-5),
      paymentMethod: 'Bank Transfer',
      department: 'Front Office',
      hotelId: 'hotel-1',
    },
    {
      id: 'pay-2',
      staffId: 'EMP-002',
      staffName: 'Sarah Smith',
      month: 'June',
      year: 2025,
      basicSalary: 20000,
      allowances: 2000,
      bonus: 0,
      overtimePay: 0,
      deductions: 500,
      tax: 1500,
      netSalary: 20000,
      status: 'pending',
      department: 'Housekeeping',
      hotelId: 'hotel-1',
    },
    {
      id: 'pay-3',
      staffId: 'EMP-003',
      staffName: 'Mike Johnson',
      month: 'June',
      year: 2025,
      basicSalary: 45000,
      allowances: 5000,
      bonus: 5000,
      overtimePay: 3000,
      deductions: 2000,
      tax: 6000,
      netSalary: 50000,
      status: 'processing',
      department: 'Kitchen',
      hotelId: 'hotel-1',
    },
  ];

  const housekeepingTasks = [
    {
      id: 'hk-1',
      roomId: 'room-101',
      roomNumber: '101',
      floor: '1st Floor',
      staffId: 'EMP-002',
      staffName: 'Sarah Smith',
      taskType: 'routine',
      description: 'Daily routine cleaning & linen refresh',
      status: 'completed',
      priority: 'medium',
      scheduledTime: '10:00 AM',
      completedAt: `${relDate(0)} 10:45 AM`,
      lastCleaned: relDate(-1),
      nextSchedule: relDate(1),
      hotelId: 'hotel-1',
    },
    {
      id: 'hk-2',
      roomId: 'room-104',
      roomNumber: '104',
      floor: '1st Floor',
      staffId: 'EMP-002',
      staffName: 'Sarah Smith',
      taskType: 'deep',
      description: 'Post-checkout deep clean & sanitization',
      status: 'in_progress',
      priority: 'high',
      scheduledTime: '11:00 AM',
      startTime: `${relDate(0)} 11:15 AM`,
      lastCleaned: relDate(-3),
      hotelId: 'hotel-1',
    },
    {
      id: 'hk-3',
      roomId: 'room-204',
      roomNumber: '204',
      floor: '2nd Floor',
      staffId: 'EMP-005',
      staffName: 'Vikram Patel',
      taskType: 'maintenance',
      description: 'AC filter replacement and cooling check',
      status: 'pending',
      priority: 'urgent',
      scheduledTime: '02:00 PM',
      lastCleaned: relDate(-2),
      hotelId: 'hotel-1',
    },
  ];

  // Sync MID feature hotels into localStorage if unset
  try {
    if (!localStorage.getItem('hms-mid-active-hotels')) {
      localStorage.setItem(
        'hms-mid-active-hotels',
        JSON.stringify(hotels.filter((h) => h.mid_feature).map((h) => h.id))
      );
    }
  } catch {
    // ignore storage errors
  }

  return {
    hotels,
    admins,
    subscriptions,
    subscriptionHistory: mockSubscriptionHistory.map((h) => ({
      id: h.id,
      hotel: 'hotel-1',
      plan_name: h.planName,
      amount: h.amount,
      date: h.date,
      created_at: `${h.date}T10:00:00.000Z`,
      status: h.status,
    })),
    roomTypes,
    rooms,
    amenities: [...mockAmenities],
    guests,
    bookings,
    menuItems: mockMenuItems.map((m) => ({
      ...m,
      hotel: m.hotelId || 'hotel-1',
    })),
    orders,
    tables: mockTables.map((t) => ({
      ...t,
      table_number: t.number,
    })),
    reservations: mockReservations.map((r) => ({
      ...r,
      customer_name: r.customerName,
      customer_phone: r.customerPhone,
      table: r.tableNumber,
      reservation_time: r.dateTime,
      number_of_guests: r.numberOfGuests,
    })),
    invoices,
    restaurantInventory: mockRestaurantInventory.map((i) => ({
      ...i,
      current_stock_level: i.quantity,
      min_stock_level: i.minStock,
    })),
    restaurantOffers: mockRestaurantOffers.map((o) => ({
      ...o,
      discount_type: o.discountType === 'fixed' ? 'FIXED' : 'PERCENTAGE',
      discount_value: o.discountValue,
      start_date: o.startDate,
      end_date: o.endDate,
      is_active: o.isActive,
    })),
    notifications,
    supportTickets,
    inquiries,
    loginLogs,
    inventoryItems: mockInventory.map((i) => ({ ...i })),
    inventoryCategories: [
      { id: 'cat-1', name: 'Housekeeping', description: 'Cleaning supplies, linens, and toiletries', icon: 'Home', status: 'active', displayOrder: 1, totalItems: 45, hotelId: 'hotel-1' },
      { id: 'cat-2', name: 'Kitchen', description: 'Food items, spices, and kitchen equipment', icon: 'Utensils', status: 'active', displayOrder: 2, totalItems: 120, hotelId: 'hotel-1' },
      { id: 'cat-3', name: 'Office Stationery', description: 'Paper, pens, and office supplies', icon: 'PenTool', status: 'active', displayOrder: 3, totalItems: 28, hotelId: 'hotel-1' },
      { id: 'cat-4', name: 'Maintenance', description: 'Electrical and plumbing supplies', icon: 'Settings', status: 'inactive', displayOrder: 4, totalItems: 12, hotelId: 'hotel-1' },
    ],
    vendors: mockVendors.map((v) => ({ ...v })),
    purchaseOrders: [],
    staff: mockStaff.map((s) => ({ ...s })),
    attendance,
    leaves,
    payroll,
    housekeepingTasks,
    events: mockEvents.map((e) => ({ ...e })),
    roles: mockRoles.map((r) => ({ ...r })),
  };
}

let memoryCache: MockDbSchema | null = null;

export function getMockDb(): MockDbSchema {
  if (memoryCache) return memoryCache;
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.hotels) && Array.isArray(parsed.admins)) {
        memoryCache = parsed;
        return memoryCache!;
      }
    }
  } catch {
    // fallback to fresh seed
  }
  memoryCache = buildInitialDb();
  saveMockDb(memoryCache);
  return memoryCache;
}

export function saveMockDb(db?: MockDbSchema): void {
  const target = db || memoryCache;
  if (!target) return;
  memoryCache = target;
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(target));
  } catch {
    // ignore quota errors
  }
}

export function resetMockDb(): MockDbSchema {
  memoryCache = buildInitialDb();
  saveMockDb(memoryCache);
  return memoryCache;
}

export function getActiveHotelId(headerHotelId?: string | null): string {
  if (headerHotelId && headerHotelId.trim()) return headerHotelId.trim();
  try {
    return (
      localStorage.getItem('active-branch-id') ||
      localStorage.getItem('hotelId') ||
      localStorage.getItem('restaurantId') ||
      'hotel-1'
    );
  } catch {
    return 'hotel-1';
  }
}

export function getCurrentAuthUserFromStorage(): { id?: string; name?: string; email?: string; role?: string; hotelId?: string } | null {
  try {
    const raw = localStorage.getItem('hotel-auth-storage');
    if (!raw) return null;
    return JSON.parse(raw)?.state?.user || null;
  } catch {
    return null;
  }
}

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export function parsePayload(data: any): Record<string, any> {
  if (!data) return {};
  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    const obj: Record<string, any> = {};
    data.forEach((value, key) => {
      if (typeof File !== 'undefined' && value instanceof File) {
        obj[`${key}_url`] = URL.createObjectURL(value);
        obj[key] = value.name;
      } else if (value === 'true') {
        obj[key] = true;
      } else if (value === 'false') {
        obj[key] = false;
      } else {
        obj[key] = value;
      }
    });
    return obj;
  }
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return { ...data };
}

export function enrichRoom(r: MockRoomRecord, db: MockDbSchema) {
  const rt =
    db.roomTypes.find((t) => t.id === r.room_type || t.name === r.room_type) ||
    db.roomTypes[0];
  const detail = rt
    ? {
        id: rt.id,
        name: rt.name,
        code: rt.code,
        category: rt.name.toLowerCase().includes('suite')
          ? 'suite'
          : rt.name.toLowerCase().includes('deluxe')
          ? 'deluxe'
          : 'standard',
        base_price: r.price_per_night || rt.base_price,
        max_occupancy: rt.max_occupancy,
      }
    : undefined;

  return {
    ...r,
    number: r.room_number,
    type: rt?.name || 'Standard Room',
    price: r.price_per_night,
    room_type_detail: detail,
    room_type_details: detail,
  };
}

export function enrichBooking(b: MockBookingRecord, db: MockDbSchema) {
  const guest = db.guests.find((g) => g.id === b.guest);
  const room = db.rooms.find((r) => r.id === b.room || r.room_number === b.room);
  return {
    ...b,
    guest_details: guest
      ? { id: guest.id, name: guest.name, email: guest.email, phone: guest.phone }
      : { id: b.guest, name: 'Walk-in Guest', email: '', phone: '' },
    room_details: room
      ? { id: room.id, room_number: room.room_number, floor: room.floor }
      : { id: b.room, room_number: b.room, floor: 1 },
  };
}

export function enrichSubscription(s: MockSubscriptionRecord, db: MockDbSchema) {
  const hotel = db.hotels.find((h) => h.id === s.hotel);
  return {
    ...s,
    hotel_details: hotel
      ? { id: hotel.id, name: hotel.name, mobile: hotel.mobile }
      : { id: s.hotel, name: 'Hotel Property', mobile: '' },
  };
}

export function enrichAdmin(a: MockAdminRecord, db: MockDbSchema) {
  const hotel = db.hotels.find((h) => h.id === a.hotel);
  return {
    ...a,
    hotel_details: hotel
      ? {
          id: hotel.id,
          name: hotel.name,
          city: hotel.city,
          state: hotel.state,
          address: hotel.address,
          pincode: hotel.pincode,
          code: hotel.code,
          gst_number: hotel.gst_number,
          aadhar_number: hotel.aadhar_number,
          pan_number: hotel.pan_number,
          pan_card_url: hotel.pan_card_url,
          aadhar_front_url: hotel.aadhar_front_url,
          aadhar_back_url: hotel.aadhar_back_url,
          gst_cert_url: hotel.gst_cert_url,
          police_verification_url: hotel.police_verification_url,
          dra_cert_url: hotel.dra_cert_url,
          udyam_aadhar_url: hotel.udyam_aadhar_url,
          mid_feature: hotel.mid_feature,
        }
      : null,
  };
}

export function syncMidHotelsStorage(db: MockDbSchema) {
  try {
    const activeIds = db.hotels.filter((h) => !!h.mid_feature).map((h) => h.id);
    localStorage.setItem('hms-mid-active-hotels', JSON.stringify(activeIds));
  } catch {
    // ignore
  }
}
