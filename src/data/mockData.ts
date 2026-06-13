import { 
  Hotel, Room, Booking, Guest, InventoryItem, Vendor, 
  PurchaseOrder, Staff, HousekeepingTask, MenuItem, Order, 
  SubscriptionPlan, DashboardStats, User, RestaurantTable, Reservation, RestaurantInventoryItem,
  RestaurantCustomer, RestaurantOffer, Attendance
} from '@/types';

// Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  totalBookings: 1247,
  todayCheckIns: 23,
  todayCheckOuts: 18,
  occupancyRate: 78.5,
  revenue: 125680,
  pendingPayments: 15420,
  availableRooms: 42,
  occupiedRooms: 158,
};

// Hotels
export const mockHotels: Hotel[] = [
  {
    id: 'hotel-1',
    name: 'Grand Palace Hotel',
    address: '123 Luxury Avenue',
    city: 'New York',
    country: 'USA',
    phone: '+1 234 567 8900',
    email: 'info@grandpalace.com',
    totalRooms: 200,
    status: 'active',
    rating: 4.8,
    createdAt: '2023-01-15',
    adminId: '2',
  },
  {
    id: 'hotel-2',
    name: 'Ocean View Resort',
    address: '456 Beach Road',
    city: 'Miami',
    country: 'USA',
    phone: '+1 234 567 8901',
    email: 'info@oceanview.com',
    totalRooms: 150,
    status: 'active',
    rating: 4.6,
    createdAt: '2023-03-20',
    adminId: '3',
  },
  {
    id: 'hotel-3',
    name: 'Mountain Lodge',
    address: '789 Alpine Way',
    city: 'Denver',
    country: 'USA',
    phone: '+1 234 567 8902',
    email: 'info@mountainlodge.com',
    totalRooms: 80,
    status: 'active',
    rating: 4.7,
    createdAt: '2023-06-10',
    adminId: '4',
  },
  {
    id: 'hotel-4',
    name: 'City Center Inn',
    address: '321 Downtown Blvd',
    city: 'Chicago',
    country: 'USA',
    phone: '+1 234 567 8903',
    email: 'info@citycenter.com',
    totalRooms: 120,
    status: 'pending',
    rating: 4.3,
    createdAt: '2024-01-05',
    adminId: '5',
  },
];

// Rooms
export const mockRooms: Room[] = [
  { id: 'room-101', number: '101', type: 'single', floor: 1, price: 99, status: 'available', amenities: ['WiFi', 'TV', 'AC'], hotelId: 'hotel-1', capacity: 1, description: 'Cozy single room' },
  { id: 'room-102', number: '102', type: 'double', floor: 1, price: 149, status: 'occupied', amenities: ['WiFi', 'TV', 'AC', 'Mini Bar'], hotelId: 'hotel-1', capacity: 2, description: 'Comfortable double room' },
  { id: 'room-201', number: '201', type: 'suite', floor: 2, price: 299, status: 'available', amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Jacuzzi'], hotelId: 'hotel-1', capacity: 4, description: 'Luxurious suite' },
  { id: 'room-202', number: '202', type: 'deluxe', floor: 2, price: 249, status: 'maintenance', amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Balcony'], hotelId: 'hotel-1', capacity: 3, description: 'Deluxe room with view' },
  { id: 'room-301', number: '301', type: 'presidential', floor: 3, price: 599, status: 'reserved', amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Jacuzzi', 'Kitchen', 'Living Room'], hotelId: 'hotel-1', capacity: 6, description: 'Presidential suite' },
  { id: 'room-103', number: '103', type: 'single', floor: 1, price: 99, status: 'cleaning', amenities: ['WiFi', 'TV', 'AC'], hotelId: 'hotel-1', capacity: 1, description: 'Standard single room' },
  { id: 'room-104', number: '104', type: 'double', floor: 1, price: 149, status: 'available', amenities: ['WiFi', 'TV', 'AC', 'Mini Bar'], hotelId: 'hotel-1', capacity: 2, description: 'Standard double room' },
  { id: 'room-203', number: '203', type: 'suite', floor: 2, price: 329, status: 'occupied', amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Jacuzzi', 'Balcony'], hotelId: 'hotel-1', capacity: 4, description: 'Premium suite' },
];

// Bookings
export const mockBookings: Booking[] = [
  { id: 'book-1', guestId: 'guest-1', guestName: 'John Smith', roomId: 'room-102', roomNumber: '102', checkIn: '2024-02-01', checkOut: '2024-02-05', status: 'checked_in', paymentStatus: 'paid', totalAmount: 596, paidAmount: 596, adults: 2, children: 0, hotelId: 'hotel-1', createdAt: '2024-01-25' },
  { id: 'book-2', guestId: 'guest-2', guestName: 'Emma Johnson', roomId: 'room-301', roomNumber: '301', checkIn: '2024-02-03', checkOut: '2024-02-07', status: 'confirmed', paymentStatus: 'partial', totalAmount: 2396, paidAmount: 1000, adults: 4, children: 2, hotelId: 'hotel-1', createdAt: '2024-01-28' },
  { id: 'book-3', guestId: 'guest-3', guestName: 'Michael Brown', roomId: 'room-201', roomNumber: '201', checkIn: '2024-02-10', checkOut: '2024-02-12', status: 'pending', paymentStatus: 'pending', totalAmount: 598, paidAmount: 0, adults: 2, children: 1, hotelId: 'hotel-1', createdAt: '2024-02-01' },
  { id: 'book-4', guestId: 'guest-4', guestName: 'Sarah Davis', roomId: 'room-104', roomNumber: '104', checkIn: '2024-01-28', checkOut: '2024-01-30', status: 'checked_out', paymentStatus: 'paid', totalAmount: 298, paidAmount: 298, adults: 1, children: 0, hotelId: 'hotel-1', createdAt: '2024-01-20' },
  { id: 'book-5', guestId: 'guest-5', guestName: 'James Wilson', roomId: 'room-203', roomNumber: '203', checkIn: '2024-02-01', checkOut: '2024-02-08', status: 'checked_in', paymentStatus: 'paid', totalAmount: 2303, paidAmount: 2303, adults: 3, children: 1, hotelId: 'hotel-1', createdAt: '2024-01-22' },
  { id: 'book-6', guestId: 'guest-6', guestName: 'Lisa Anderson', roomId: 'room-101', roomNumber: '101', checkIn: '2024-02-15', checkOut: '2024-02-18', status: 'confirmed', paymentStatus: 'pending', totalAmount: 297, paidAmount: 0, adults: 1, children: 0, hotelId: 'hotel-1', createdAt: '2024-02-02' },
];

// Guests
export const mockGuests: Guest[] = [
  { id: 'guest-1', name: 'John Smith', email: 'john.smith@email.com', phone: '+1 555 0101', idType: 'Passport', idNumber: 'AB123456', nationality: 'USA', address: '123 Main St, NY', totalBookings: 5, totalSpent: 3500, vipStatus: true, createdAt: '2023-01-15' },
  { id: 'guest-2', name: 'Emma Johnson', email: 'emma.j@email.com', phone: '+1 555 0102', idType: 'Driver License', idNumber: 'DL789012', nationality: 'USA', address: '456 Oak Ave, CA', totalBookings: 3, totalSpent: 4200, vipStatus: true, createdAt: '2023-03-20' },
  { id: 'guest-3', name: 'Michael Brown', email: 'michael.b@email.com', phone: '+1 555 0103', idType: 'Passport', idNumber: 'CD345678', nationality: 'UK', address: '789 High St, London', totalBookings: 1, totalSpent: 598, vipStatus: false, createdAt: '2024-02-01' },
  { id: 'guest-4', name: 'Sarah Davis', email: 'sarah.d@email.com', phone: '+1 555 0104', idType: 'Passport', idNumber: 'EF901234', nationality: 'Canada', address: '321 Maple Rd, Toronto', totalBookings: 2, totalSpent: 1150, vipStatus: false, createdAt: '2023-08-10' },
  { id: 'guest-5', name: 'James Wilson', email: 'james.w@email.com', phone: '+1 555 0105', idType: 'Driver License', idNumber: 'GH567890', nationality: 'USA', address: '654 Pine Blvd, TX', totalBookings: 8, totalSpent: 12500, vipStatus: true, createdAt: '2022-11-25' },
];

// Inventory
export const mockInventory: InventoryItem[] = [
  { id: 'inv-1', name: 'Bed Sheets (King)', category: 'Linens', quantity: 150, minStock: 50, unit: 'pcs', price: 45, vendorId: 'vendor-1', vendorName: 'Textile Supplies Co', lastRestocked: '2024-01-20', hotelId: 'hotel-1' },
  { id: 'inv-2', name: 'Bath Towels', category: 'Linens', quantity: 200, minStock: 100, unit: 'pcs', price: 15, vendorId: 'vendor-1', vendorName: 'Textile Supplies Co', lastRestocked: '2024-01-25', hotelId: 'hotel-1' },
  { id: 'inv-3', name: 'Shampoo Bottles', category: 'Toiletries', quantity: 500, minStock: 200, unit: 'pcs', price: 3, vendorId: 'vendor-2', vendorName: 'CleanPro Distributors', lastRestocked: '2024-01-28', hotelId: 'hotel-1' },
  { id: 'inv-4', name: 'Hand Soap', category: 'Toiletries', quantity: 80, minStock: 150, unit: 'pcs', price: 2.5, vendorId: 'vendor-2', vendorName: 'CleanPro Distributors', lastRestocked: '2024-01-15', hotelId: 'hotel-1' },
  { id: 'inv-5', name: 'Coffee Pods', category: 'F&B', quantity: 1000, minStock: 300, unit: 'pcs', price: 0.8, vendorId: 'vendor-3', vendorName: 'Gourmet Foods Inc', lastRestocked: '2024-02-01', hotelId: 'hotel-1' },
  { id: 'inv-6', name: 'Light Bulbs', category: 'Maintenance', quantity: 45, minStock: 50, unit: 'pcs', price: 8, vendorId: 'vendor-4', vendorName: 'Hardware World', lastRestocked: '2024-01-10', hotelId: 'hotel-1' },
];

// Vendors
export const mockVendors: Vendor[] = [
  { id: 'vendor-1', name: 'Textile Supplies Co', contactPerson: 'Robert Chen', email: 'robert@textilesupplies.com', phone: '+1 555 0201', address: '100 Industrial Park, NJ', category: 'Linens', status: 'active', rating: 4.8, totalOrders: 45, createdAt: '2022-06-15' },
  { id: 'vendor-2', name: 'CleanPro Distributors', contactPerson: 'Maria Garcia', email: 'maria@cleanpro.com', phone: '+1 555 0202', address: '200 Commerce Blvd, PA', category: 'Toiletries', status: 'active', rating: 4.5, totalOrders: 62, createdAt: '2022-04-20' },
  { id: 'vendor-3', name: 'Gourmet Foods Inc', contactPerson: 'David Lee', email: 'david@gourmetfoods.com', phone: '+1 555 0203', address: '300 Food District, NY', category: 'F&B', status: 'active', rating: 4.7, totalOrders: 120, createdAt: '2021-11-10' },
  { id: 'vendor-4', name: 'Hardware World', contactPerson: 'Susan Miller', email: 'susan@hardwareworld.com', phone: '+1 555 0204', address: '400 Builder Lane, OH', category: 'Maintenance', status: 'inactive', rating: 4.2, totalOrders: 28, createdAt: '2023-01-05' },
];

// Purchase Orders
export const mockPurchaseOrders: PurchaseOrder[] = [
  { id: 'po-1', vendorId: 'vendor-1', vendorName: 'Textile Supplies Co', items: [{ itemId: 'inv-1', name: 'Bed Sheets (King)', quantity: 50, price: 45 }], totalAmount: 2250, status: 'approved', orderDate: '2024-01-20', expectedDelivery: '2024-01-27', hotelId: 'hotel-1' },
  { id: 'po-2', vendorId: 'vendor-2', vendorName: 'CleanPro Distributors', items: [{ itemId: 'inv-3', name: 'Shampoo Bottles', quantity: 200, price: 3 }, { itemId: 'inv-4', name: 'Hand Soap', quantity: 100, price: 2.5 }], totalAmount: 850, status: 'pending', orderDate: '2024-02-01', expectedDelivery: '2024-02-08', hotelId: 'hotel-1' },
  { id: 'po-3', vendorId: 'vendor-3', vendorName: 'Gourmet Foods Inc', items: [{ itemId: 'inv-5', name: 'Coffee Pods', quantity: 500, price: 0.8 }], totalAmount: 400, status: 'delivered', orderDate: '2024-01-15', expectedDelivery: '2024-01-22', hotelId: 'hotel-1' },
];

// Staff
export const mockStaff: Staff[] = [
  { id: 'staff-1', name: 'Anna Williams', email: 'anna.w@hotel.com', phone: '+1 555 0301', role: 'Housekeeper', department: 'Housekeeping', shift: 'Morning', salary: 2800, joinDate: '2022-05-15', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-2', name: 'Carlos Martinez', email: 'carlos.m@hotel.com', phone: '+1 555 0302', role: 'Front Desk Agent', department: 'Front Office', shift: 'Evening', salary: 3200, joinDate: '2023-01-10', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-3', name: 'Diana Rose', email: 'diana.r@hotel.com', phone: '+1 555 0303', role: 'Chef', department: 'F&B', shift: 'Morning', salary: 4500, joinDate: '2021-08-20', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-4', name: 'Eric Thompson', email: 'eric.t@hotel.com', phone: '+1 555 0304', role: 'Maintenance', department: 'Engineering', shift: 'Day', salary: 3000, joinDate: '2022-11-05', status: 'on_leave', hotelId: 'hotel-1' },
  { id: 'staff-5', name: 'Fiona Black', email: 'fiona.b@hotel.com', phone: '+1 555 0305', role: 'Concierge', department: 'Guest Services', shift: 'Night', salary: 3500, joinDate: '2023-06-01', status: 'active', hotelId: 'hotel-1' },
];

// Housekeeping Tasks
export const mockHousekeepingTasks: HousekeepingTask[] = [
  { id: 'task-1', roomId: 'room-103', roomNumber: '103', taskType: 'Cleaning', description: 'Full room cleaning after checkout', assignedTo: 'staff-1', assignedToName: 'Anna Williams', status: 'in_progress', priority: 'high', scheduledDate: '2024-02-02', hotelId: 'hotel-1' },
  { id: 'task-2', roomId: 'room-202', roomNumber: '202', taskType: 'Maintenance', description: 'Fix AC unit', assignedTo: 'staff-4', assignedToName: 'Eric Thompson', status: 'pending', priority: 'urgent', scheduledDate: '2024-02-02', hotelId: 'hotel-1' },
  { id: 'task-3', roomId: 'room-101', roomNumber: '101', taskType: 'Turndown', description: 'Evening turndown service', assignedTo: 'staff-1', assignedToName: 'Anna Williams', status: 'pending', priority: 'medium', scheduledDate: '2024-02-02', hotelId: 'hotel-1' },
  { id: 'task-4', roomId: 'room-201', roomNumber: '201', taskType: 'Deep Cleaning', description: 'Quarterly deep cleaning', assignedTo: 'staff-1', assignedToName: 'Anna Williams', status: 'completed', priority: 'low', scheduledDate: '2024-02-01', completedAt: '2024-02-01T14:30:00', hotelId: 'hotel-1' },
];

// Menu Items
export const mockMenuItems: MenuItem[] = [
  { id: 'menu-1', name: 'Classic Burger', category: 'Main Course', price: 18.99, description: 'Angus beef patty with fresh vegetables', available: true, preparationTime: 15, hotelId: 'hotel-1' },
  { id: 'menu-2', name: 'Caesar Salad', category: 'Appetizers', price: 12.99, description: 'Fresh romaine with parmesan and croutons', available: true, preparationTime: 10, hotelId: 'hotel-1' },
  { id: 'menu-3', name: 'Grilled Salmon', category: 'Main Course', price: 28.99, description: 'Atlantic salmon with seasonal vegetables', available: true, preparationTime: 20, hotelId: 'hotel-1' },
  { id: 'menu-4', name: 'Chocolate Mousse', category: 'Desserts', price: 9.99, description: 'Rich Belgian chocolate mousse', available: false, preparationTime: 5, hotelId: 'hotel-1' },
  { id: 'menu-5', name: 'Fresh Orange Juice', category: 'Beverages', price: 6.99, description: 'Freshly squeezed orange juice', available: true, preparationTime: 3, hotelId: 'hotel-1' },
];

// Orders
export const mockOrders: Order[] = [
  { id: 'order-1', roomNumber: '102', customerName: 'John Smith', items: [{ menuItemId: 'menu-1', name: 'Classic Burger', quantity: 2, price: 18.99 }], totalAmount: 37.98, status: 'completed', type: 'room_service', paymentStatus: 'paid', paymentMethod: 'room_charge', createdAt: '2024-02-02T12:30:00', hotelId: 'hotel-1' },
  { id: 'order-2', tableNumber: 'T5', customerName: 'Rahul Sharma', items: [{ menuItemId: 'menu-2', name: 'Caesar Salad', quantity: 1, price: 12.99 }, { menuItemId: 'menu-3', name: 'Grilled Salmon', quantity: 2, price: 28.99 }], totalAmount: 70.97, status: 'preparing', type: 'dine_in', paymentStatus: 'pending', createdAt: '2024-02-02T13:15:00', hotelId: 'hotel-1' },
  { id: 'order-3', roomNumber: '301', items: [{ menuItemId: 'menu-5', name: 'Fresh Orange Juice', quantity: 4, price: 6.99 }], totalAmount: 27.96, status: 'pending', type: 'room_service', paymentStatus: 'pending', createdAt: '2024-02-02T08:00:00', hotelId: 'hotel-1' },
  { id: 'order-4', tableNumber: 'T2', items: [{ menuItemId: 'menu-1', name: 'Classic Burger', quantity: 1, price: 18.99 }], totalAmount: 18.99, status: 'served', type: 'dine_in', paymentStatus: 'paid', paymentMethod: 'cash', createdAt: '2024-02-02T14:00:00', hotelId: 'hotel-1' },
  { id: 'order-5', customerName: 'Online Guest', items: [{ menuItemId: 'menu-1', name: 'Classic Burger', quantity: 1, price: 18.99 }], totalAmount: 18.99, status: 'ready', type: 'online', source: 'zomato', paymentStatus: 'paid', paymentMethod: 'card', createdAt: '2024-02-02T14:30:00', hotelId: 'hotel-1' },
];

// Restaurant Customers
export const mockRestaurantCustomers: RestaurantCustomer[] = [
  {
    id: 'rc-1',
    name: 'Rahul Sharma',
    email: 'rahul@example.com',
    phone: '9876543210',
    loyaltyPoints: 450,
    totalOrders: 12,
    totalSpent: 8500,
    lastVisit: '2024-02-01',
    preferences: ['Spicy food', 'Window seat'],
    feedback: [{ date: '2024-01-15', rating: 5, comment: 'Great service!' }],
    hotelId: 'hotel-1'
  },
  {
    id: 'rc-2',
    name: 'Priya Singh',
    email: 'priya@example.com',
    phone: '9876543211',
    loyaltyPoints: 120,
    totalOrders: 3,
    totalSpent: 2100,
    lastVisit: '2024-01-28',
    hotelId: 'hotel-1'
  }
];

// Restaurant Offers
export const mockRestaurantOffers: RestaurantOffer[] = [
  {
    id: 'off-1',
    title: 'Weekend Special',
    description: 'Get 20% off on all main courses',
    code: 'WEEKEND20',
    discountType: 'percentage',
    discountValue: 20,
    startDate: '2024-02-01',
    endDate: '2024-02-28',
    type: 'coupon',
    isActive: true,
    hotelId: 'hotel-1'
  },
  {
    id: 'off-2',
    title: 'Happy Hours',
    description: 'Buy 1 Get 1 on Beverages',
    discountType: 'percentage',
    discountValue: 50,
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    type: 'happy_hour',
    isActive: true,
    hotelId: 'hotel-1'
  }
];

// Restaurant Tables
export const mockTables: RestaurantTable[] = [
  { id: 'table-1', number: 'T1', capacity: 2, status: 'occupied', hotelId: 'hotel-1' },
  { id: 'table-2', number: 'T2', capacity: 2, status: 'occupied', hotelId: 'hotel-1' },
  { id: 'table-3', number: 'T3', capacity: 4, status: 'available', hotelId: 'hotel-1' },
  { id: 'table-4', number: 'T4', capacity: 4, status: 'available', hotelId: 'hotel-1' },
  { id: 'table-5', number: 'T5', capacity: 6, status: 'occupied', hotelId: 'hotel-1' },
  { id: 'table-6', number: 'T6', capacity: 8, status: 'reserved', hotelId: 'hotel-1' },
];

// Reservations
export const mockReservations: Reservation[] = [
  { id: 'res-1', customerName: 'Alice Johnson', customerPhone: '555-0101', tableId: 'table-6', tableNumber: 'T6', dateTime: '2024-02-02T19:00:00', numberOfGuests: 6, status: 'confirmed', hotelId: 'hotel-1' },
  { id: 'res-2', customerName: 'Bob Smith', customerPhone: '555-0102', tableId: 'table-3', tableNumber: 'T3', dateTime: '2024-02-03T20:00:00', numberOfGuests: 4, status: 'pending', hotelId: 'hotel-1' },
];

// Restaurant Inventory
export const mockRestaurantInventory: RestaurantInventoryItem[] = [
  { 
    id: 'r-inv-1', 
    name: 'Chicken Breast', 
    category: 'Meat', 
    quantity: 20, 
    unit: 'kg', 
    minStock: 10, 
    price: 12, 
    vendorId: 'vendor-3', 
    vendorName: 'Gourmet Foods Inc',
    lastRestocked: '2024-01-30', 
    hotelId: 'hotel-1',
    purchaseHistory: [
      { date: '2024-01-30', quantity: 15, price: 12 },
      { date: '2024-01-15', quantity: 10, price: 11.5 }
    ]
  },
  { 
    id: 'r-inv-2', 
    name: 'Basmati Rice', 
    category: 'Grains', 
    quantity: 50, 
    unit: 'kg', 
    minStock: 20, 
    price: 5, 
    vendorId: 'vendor-3', 
    vendorName: 'Gourmet Foods Inc',
    lastRestocked: '2024-01-25', 
    hotelId: 'hotel-1',
    purchaseHistory: [{ date: '2024-01-25', quantity: 50, price: 5 }]
  },
  { 
    id: 'r-inv-3', 
    name: 'Tomato', 
    category: 'Vegetables', 
    quantity: 5, 
    unit: 'kg', 
    minStock: 15, 
    price: 2, 
    vendorId: 'vendor-3', 
    vendorName: 'Gourmet Foods Inc',
    lastRestocked: '2024-02-01', 
    hotelId: 'hotel-1',
    purchaseHistory: [{ date: '2024-02-01', quantity: 10, price: 2 }]
  },
  { 
    id: 'r-inv-4', 
    name: 'Cooking Oil', 
    category: 'Groceries', 
    quantity: 30, 
    unit: 'L', 
    minStock: 10, 
    price: 8, 
    vendorId: 'vendor-3', 
    vendorName: 'Gourmet Foods Inc',
    lastRestocked: '2024-01-20', 
    hotelId: 'hotel-1',
    purchaseHistory: [{ date: '2024-01-20', quantity: 20, price: 8 }]
  },
];

// Subscription Plans
export const mockSubscriptionPlans: SubscriptionPlan[] = [
  { id: 'plan-1', name: 'Starter', price: 4999, billingCycle: 'monthly', features: ['Up to 20 rooms', '2 users', 'Basic reports', 'Email support'], maxRooms: 20, maxUsers: 2, isActive: true },
  { id: 'plan-2', name: 'Professional', price: 14999, billingCycle: 'monthly', features: ['Up to 100 rooms', '10 users', 'Advanced reports', 'Priority support', 'POS integration'], maxRooms: 100, maxUsers: 10, isActive: true },
  { id: 'plan-3', name: 'Enterprise', price: 39999, billingCycle: 'monthly', features: ['Unlimited rooms', 'Unlimited users', 'Custom reports', '24/7 support', 'API access', 'White label'], maxRooms: -1, maxUsers: -1, isActive: true },
];

// Chart Data
export const revenueChartData = [
  { month: 'Jan', revenue: 45000, bookings: 180 },
  { month: 'Feb', revenue: 52000, bookings: 210 },
  { month: 'Mar', revenue: 48000, bookings: 195 },
  { month: 'Apr', revenue: 61000, bookings: 245 },
  { month: 'May', revenue: 55000, bookings: 220 },
  { month: 'Jun', revenue: 67000, bookings: 268 },
  { month: 'Jul', revenue: 72000, bookings: 290 },
];

export const occupancyChartData = [
  { day: 'Mon', occupancy: 75 },
  { day: 'Tue', occupancy: 82 },
  { day: 'Wed', occupancy: 78 },
  { day: 'Thu', occupancy: 85 },
  { day: 'Fri', occupancy: 92 },
  { day: 'Sat', occupancy: 95 },
  { day: 'Sun', occupancy: 88 },
];

export const roomTypeDistribution = [
  { name: 'Single', value: 40, fill: 'hsl(var(--chart-1))' },
  { name: 'Double', value: 35, fill: 'hsl(var(--chart-2))' },
  { name: 'Suite', value: 15, fill: 'hsl(var(--chart-3))' },
  { name: 'Deluxe', value: 7, fill: 'hsl(var(--chart-4))' },
  { name: 'Presidential', value: 3, fill: 'hsl(var(--chart-5))' },
];  
// Hotel Admins  
export const mockHotelAdmins: User[] = [  
  { id: 'admin-1', email: 'admin@grandhotel.com', name: 'John Doe', role: 'hotel_admin', hotelId: 'hotel-1', createdAt: '2023-01-15' },  
  { id: 'admin-2', email: 'admin@oceanview.com', name: 'Jane Smith', role: 'hotel_admin', hotelId: 'hotel-2', createdAt: '2023-03-20' },  
  { id: 'admin-3', email: 'admin@mountainlodge.com', name: 'Mike Johnson', role: 'hotel_admin', hotelId: 'hotel-3', createdAt: '2023-06-10' },  
]; 

// Attendance
export const mockAttendance: Attendance[] = [
  { id: 'att-1', staffId: 'staff-1', staffName: 'Anna Williams', date: '2024-02-02', checkIn: '08:00', checkOut: '16:00', status: 'present', hotelId: 'hotel-1' },
  { id: 'att-2', staffId: 'staff-2', staffName: 'Carlos Martinez', date: '2024-02-02', checkIn: '16:00', checkOut: '00:00', status: 'present', hotelId: 'hotel-1' },
  { id: 'att-3', staffId: 'staff-3', staffName: 'Diana Rose', date: '2024-02-02', checkIn: '08:15', checkOut: '16:15', status: 'late', hotelId: 'hotel-1' },
  { id: 'att-4', staffId: 'staff-4', staffName: 'Eric Thompson', date: '2024-02-02', checkIn: '', checkOut: '', status: 'on_leave', hotelId: 'hotel-1' },
  { id: 'att-5', staffId: 'staff-5', staffName: 'Fiona Black', date: '2024-02-02', checkIn: '23:50', status: 'present', hotelId: 'hotel-1' },
];
