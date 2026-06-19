import { 
  Hotel, Room, Booking, Guest, InventoryItem, Vendor, 
  PurchaseOrder, Staff, HousekeepingTask, MenuItem, Order, 
  SubscriptionPlan, DashboardStats, User, RestaurantTable, Reservation, RestaurantInventoryItem,
  RestaurantCustomer, RestaurantOffer, Attendance, Amenity, SubscriptionHistory, SupportTicket, BulkMessage, HotelEvent
} from '@/types';

// Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  totalBookings: 2840,
  todayCheckIns: 45,
  todayCheckOuts: 32,
  occupancyRate: 82.4,
  revenue: 458200,
  pendingPayments: 28500,
  availableRooms: 156,
  occupiedRooms: 480,
};

// Hotels
export const mockHotels: Hotel[] = [
  { id: 'hotel-1', name: 'Grand Palace Hotel', address: '123 Luxury Avenue', city: 'New York', country: 'USA', phone: '+1 234 567 8900', email: 'info@grandpalace.com', totalRooms: 200, status: 'active', rating: 4.8, createdAt: '2023-01-15', adminId: 'admin-1' },
  { id: 'hotel-2', name: 'Ocean View Resort', address: '456 Beach Road', city: 'Miami', country: 'USA', phone: '+1 234 567 8901', email: 'info@oceanview.com', totalRooms: 150, status: 'active', rating: 4.6, createdAt: '2023-03-20', adminId: 'admin-2' },
  { id: 'hotel-3', name: 'Mountain Lodge', address: '789 Alpine Way', city: 'Denver', country: 'USA', phone: '+1 234 567 8902', email: 'info@mountainlodge.com', totalRooms: 80, status: 'active', rating: 4.7, createdAt: '2023-06-10', adminId: 'admin-3' },
  { id: 'hotel-4', name: 'City Center Inn', address: '321 Downtown Blvd', city: 'Chicago', country: 'USA', phone: '+1 234 567 8903', email: 'info@citycenter.com', totalRooms: 120, status: 'active', rating: 4.3, createdAt: '2024-01-05', adminId: 'admin-4' },
  { id: 'hotel-5', name: 'Royal Heritage', address: '1 Civil Lines', city: 'Jaipur', country: 'India', phone: '+91 141 2345678', email: 'stay@royalheritage.com', totalRooms: 60, status: 'active', rating: 4.9, createdAt: '2022-12-01', adminId: 'admin-5' },
  { id: 'hotel-6', name: 'Beach Bliss Resort', address: '10 Candolim Beach', city: 'Goa', country: 'India', phone: '+91 832 9876543', email: 'hello@beachbliss.com', totalRooms: 100, status: 'active', rating: 4.5, createdAt: '2023-02-14', adminId: 'admin-6' },
  { id: 'hotel-7', name: 'Pine Valley Resort', address: 'Mall Road', city: 'Shimla', country: 'India', phone: '+91 177 5550123', email: 'info@pinevalley.com', totalRooms: 45, status: 'active', rating: 4.4, createdAt: '2023-05-20', adminId: 'admin-7' },
  { id: 'hotel-8', name: 'Urban Stay Mumbai', address: 'Bandrakurla Complex', city: 'Mumbai', country: 'India', phone: '+91 22 44445555', email: 'mumbai@urbanstay.com', totalRooms: 180, status: 'active', rating: 4.2, createdAt: '2023-08-10', adminId: 'admin-8' },
  { id: 'hotel-9', name: 'Lake View Palace', address: 'Lake Pichola', city: 'Udaipur', country: 'India', phone: '+91 294 1112223', email: 'res@lakeview.com', totalRooms: 75, status: 'active', rating: 4.9, createdAt: '2021-11-25', adminId: 'admin-9' },
  { id: 'hotel-10', name: 'Desert Rose Camp', address: 'Sam Sand Dunes', city: 'Jaisalmer', country: 'India', phone: '+91 2992 333444', email: 'camp@desertrose.com', totalRooms: 30, status: 'active', rating: 4.7, createdAt: '2023-10-15', adminId: 'admin-10' },
  { id: 'hotel-11', name: 'Metro Plaza Delhi', address: 'Connaught Place', city: 'New Delhi', country: 'India', phone: '+91 11 23334444', email: 'delhi@metroplaza.com', totalRooms: 150, status: 'pending', rating: 4.0, createdAt: '2024-02-01', adminId: 'admin-11' },
  { id: 'hotel-12', name: 'Green Hills Munnar', address: 'Tea Garden Road', city: 'Munnar', country: 'India', phone: '+91 4865 234567', email: 'green@hills.com', totalRooms: 40, status: 'active', rating: 4.6, createdAt: '2023-04-12', adminId: 'admin-12' },
];

// Amenities
export const mockAmenities: Amenity[] = [
  { id: 'amen-1', name: 'High-Speed WiFi', icon: 'Wifi', category: 'basic', description: 'Ultra-fast fiber optic internet access', status: 'active', displayOrder: 1, createdAt: '2023-01-01' },
  { id: 'amen-2', name: '55" Smart TV', icon: 'Tv', category: 'basic', description: '4K Ultra HD Smart TV with streaming services', status: 'active', displayOrder: 2, createdAt: '2023-01-01' },
  { id: 'amen-3', name: 'Premium Mini Bar', icon: 'Coffee', category: 'luxury', description: 'Fully stocked bar with premium spirits and snacks', status: 'active', displayOrder: 3, createdAt: '2023-01-01' },
  { id: 'amen-4', name: 'Private Jacuzzi', icon: 'Bath', category: 'luxury', description: 'En-suite deep soak jacuzzi with city views', status: 'active', displayOrder: 4, createdAt: '2023-01-01' },
  { id: 'amen-5', name: 'Executive Workspace', icon: 'Monitor', category: 'business', description: 'Ergonomic desk, chair, and multi-port charging station', status: 'active', displayOrder: 5, createdAt: '2023-01-01' },
  { id: 'amen-6', name: 'Luxury Toiletries', icon: 'Sparkles', category: 'bathroom', description: 'Designer bath products and aromatherapy kit', status: 'active', displayOrder: 6, createdAt: '2023-01-01' },
  { id: 'amen-7', name: 'Silk Bathrobes', icon: 'Shirt', category: 'bathroom', description: 'Premium silk and Egyptian cotton bathrobes', status: 'active', displayOrder: 7, createdAt: '2023-01-01' },
  { id: 'amen-8', name: 'Private Terrace', icon: 'Compass', category: 'outdoor', description: 'Spacious outdoor terrace with lounge seating', status: 'active', displayOrder: 8, createdAt: '2023-01-01' },
  { id: 'amen-9', name: 'Panoramic View', icon: 'Building', category: 'outdoor', description: 'Floor-to-ceiling windows with panoramic city views', status: 'active', displayOrder: 9, createdAt: '2023-01-01' },
  { id: 'amen-10', name: 'Biometric Safe', icon: 'ShieldCheck', category: 'basic', description: 'High-security biometric in-room safe', status: 'active', displayOrder: 10, createdAt: '2023-01-01' },
  { id: 'amen-11', name: 'Nespresso Bar', icon: 'Coffee', category: 'luxury', description: 'Premium Nespresso machine with gourmet pods', status: 'active', displayOrder: 11, createdAt: '2023-01-01' },
  { id: 'amen-12', name: 'Conference Hub', icon: 'Users', category: 'business', description: 'In-suite small meeting table and presentation screen', status: 'active', displayOrder: 12, createdAt: '2023-01-01' },
  { id: 'amen-13', name: 'Rainfall Shower', icon: 'CloudRain', category: 'bathroom', description: 'Walk-in rainfall shower with multi-jet system', status: 'active', displayOrder: 13, createdAt: '2023-01-01' },
  { id: 'amen-14', name: 'Heated Infinity Pool', icon: 'Waves', category: 'outdoor', description: 'Private heated infinity pool access', status: 'active', displayOrder: 14, createdAt: '2023-01-01' },
  { id: 'amen-15', name: 'Personal Butler', icon: 'UserCheck', category: 'luxury', description: 'Dedicated 24/7 personal butler service', status: 'active', displayOrder: 15, createdAt: '2023-01-01' },
];

// Room Types
export const mockRoomTypes: RoomTypeDetail[] = [
  { 
    id: 'rt-std', 
    name: 'Standard Room', 
    code: 'STD', 
    description: 'Modern comfort in the heart of the city. Perfect for business travelers.', 
    capacity: 2, 
    base_price: '4500', 
    extra_bed_allowed: false, 
    extra_bed_price: '0', 
    room_size: '28m²',
    total_rooms: 20,
    available_rooms: 12,
    is_active: true, 
    amenities: mockAmenities.filter(a => ['basic', 'bathroom'].includes(a.category)).slice(0, 4), 
    images: [], 
    hotel: 'hotel-1' 
  },
  { 
    id: 'rt-dlx', 
    name: 'Deluxe Room', 
    code: 'DLX', 
    description: 'Spacious and elegantly designed with premium city views.', 
    capacity: 3, 
    base_price: '7500', 
    extra_bed_allowed: true, 
    extra_bed_price: '1500', 
    room_size: '42m²',
    total_rooms: 15,
    available_rooms: 8,
    is_active: true, 
    amenities: mockAmenities.filter(a => ['basic', 'luxury', 'bathroom'].includes(a.category)).slice(0, 8), 
    images: [], 
    hotel: 'hotel-1' 
  },
  { 
    id: 'rt-exe', 
    name: 'Executive Suite', 
    code: 'EXE', 
    description: 'Separate living and sleeping areas with high-end business amenities.', 
    capacity: 4, 
    base_price: '15000', 
    extra_bed_allowed: true, 
    extra_bed_price: '3000', 
    room_size: '75m²',
    total_rooms: 8,
    available_rooms: 4,
    is_active: true, 
    amenities: mockAmenities.filter(a => ['basic', 'luxury', 'business', 'bathroom'].includes(a.category)).slice(0, 12), 
    images: [], 
    hotel: 'hotel-1' 
  },
  { 
    id: 'rt-pre', 
    name: 'Presidential Suite', 
    code: 'PRE', 
    description: 'The ultimate luxury experience. Panoramic views, private terrace, and butler service.', 
    capacity: 6, 
    base_price: '45000', 
    extra_bed_allowed: true, 
    extra_bed_price: '5000', 
    room_size: '220m²',
    total_rooms: 2,
    available_rooms: 1,
    is_active: true, 
    amenities: mockAmenities, 
    images: [], 
    hotel: 'hotel-1' 
  },
];

const standardRoomType = mockRoomTypes[0];
const deluxeRoomType = mockRoomTypes[1];
const executiveRoomType = mockRoomTypes[2];
const presidentialRoomType = mockRoomTypes[3];

// Rooms (40+ Rooms)
export const mockRooms: Room[] = [
  // Floor 1 (Standard)
  { id: 'room-101', room_number: '101', floor: 1, status: 'available', calculated_status: 'Available', is_smoking: false, is_active: true, remarks: '', room_type: 'rt-std', room_type_detail: standardRoomType, hotel: 'hotel-1', price_per_night: 4500, amenities: ['WiFi', 'TV', 'Safe'], created_at: '2023-01-15', updated_at: '2024-02-02' },
  { id: 'room-102', room_number: '102', floor: 1, status: 'booked', calculated_status: 'Occupied', is_smoking: false, is_active: true, remarks: '', room_type: 'rt-std', room_type_detail: standardRoomType, hotel: 'hotel-1', price_per_night: 4500, current_guest: 'John Smith', check_in: '2024-02-01', check_out: '2024-02-05', amenities: ['WiFi', 'TV', 'Safe'], created_at: '2023-01-15', updated_at: '2024-02-02' },
  { id: 'room-103', room_number: '103', floor: 1, status: 'cleaning', calculated_status: 'Cleaning', is_smoking: true, is_active: true, remarks: '', room_type: 'rt-std', room_type_detail: standardRoomType, hotel: 'hotel-1', price_per_night: 4500, amenities: ['WiFi', 'TV', 'Safe'], created_at: '2023-01-15', updated_at: '2024-02-02' },
  { id: 'room-104', room_number: '104', floor: 1, status: 'available', calculated_status: 'Available', is_smoking: false, is_active: true, remarks: '', room_type: 'rt-std', room_type_detail: standardRoomType, hotel: 'hotel-1', price_per_night: 4500, amenities: ['WiFi', 'TV', 'Safe'], created_at: '2023-01-15', updated_at: '2024-02-02' },
  { id: 'room-105', room_number: '105', floor: 1, status: 'booked', calculated_status: 'Occupied', is_smoking: false, is_active: true, remarks: '', room_type: 'rt-std', room_type_detail: standardRoomType, hotel: 'hotel-1', price_per_night: 4500, current_guest: 'Sarah Davis', check_in: '2024-01-28', check_out: '2024-01-30', amenities: ['WiFi', 'TV', 'Safe'], created_at: '2023-01-15', updated_at: '2024-02-02' },
  { id: 'room-106', room_number: '106', floor: 1, status: 'available', calculated_status: 'Available', is_smoking: false, is_active: true, remarks: '', room_type: 'rt-std', room_type_detail: standardRoomType, hotel: 'hotel-1', price_per_night: 4500, amenities: ['WiFi', 'TV', 'Safe'], created_at: '2023-01-15', updated_at: '2024-02-02' },
  { id: 'room-107', room_number: '107', floor: 1, status: 'maintenance', calculated_status: 'Maintenance', is_smoking: false, is_active: true, remarks: 'Leaky faucet', room_type: 'rt-std', room_type_detail: standardRoomType, hotel: 'hotel-1', price_per_night: 4500, amenities: ['WiFi', 'TV', 'Safe'], created_at: '2023-01-15', updated_at: '2024-02-02' },
  { id: 'room-108', room_number: '108', floor: 1, status: 'available', calculated_status: 'Available', is_smoking: false, is_active: true, remarks: '', room_type: 'rt-std', room_type_detail: standardRoomType, hotel: 'hotel-1', price_per_night: 4500, amenities: ['WiFi', 'TV', 'Safe'], created_at: '2023-01-15', updated_at: '2024-02-02' },
  { id: 'room-109', room_number: '109', floor: 1, status: 'available', calculated_status: 'Available', is_smoking: false, is_active: true, remarks: '', room_type: 'rt-std', room_type_detail: standardRoomType, hotel: 'hotel-1', price_per_night: 4500, amenities: ['WiFi', 'TV', 'Safe'], created_at: '2023-01-15', updated_at: '2024-02-02' },
  { id: 'room-110', room_number: '110', floor: 1, status: 'available', calculated_status: 'Available', is_smoking: false, is_active: true, remarks: '', room_type: 'rt-std', room_type_detail: standardRoomType, hotel: 'hotel-1', price_per_night: 4500, amenities: ['WiFi', 'TV', 'Safe'], created_at: '2023-01-15', updated_at: '2024-02-02' },

  // Floor 2 (Standard)
  ...Array.from({ length: 10 }).map((_, i) => ({
    id: `room-20${i + 1}`,
    room_number: `20${i + 1}`,
    floor: 2,
    status: i % 4 === 0 ? 'booked' : 'available',
    calculated_status: i % 4 === 0 ? 'Occupied' : 'Available',
    is_smoking: false,
    is_active: true,
    remarks: '',
    room_type: 'rt-std',
    room_type_detail: standardRoomType,
    hotel: 'hotel-1',
    price_per_night: 4500,
    current_guest: i % 4 === 0 ? 'James Wilson' : undefined,
    check_in: i % 4 === 0 ? '2024-02-01' : undefined,
    check_out: i % 4 === 0 ? '2024-02-08' : undefined,
    amenities: ['WiFi', 'TV', 'Safe'],
    created_at: '2023-01-15',
    updated_at: '2024-02-02'
  })),

  // Floor 3 (Deluxe)
  ...Array.from({ length: 10 }).map((_, i) => ({
    id: `room-30${i + 1}`,
    room_number: `30${i + 1}`,
    floor: 3,
    status: i % 3 === 0 ? 'booked' : (i % 8 === 0 ? 'reserved' : 'available'),
    calculated_status: i % 3 === 0 ? 'Occupied' : (i % 8 === 0 ? 'Reserved' : 'Available'),
    is_smoking: i % 5 === 0,
    is_active: true,
    remarks: '',
    room_type: 'rt-dlx',
    room_type_detail: deluxeRoomType,
    hotel: 'hotel-1',
    price_per_night: 7500,
    current_guest: i % 3 === 0 ? 'Emma Johnson' : undefined,
    check_in: i % 3 === 0 ? '2024-02-03' : undefined,
    check_out: i % 3 === 0 ? '2024-02-07' : undefined,
    amenities: ['WiFi', '4K TV', 'Mini Bar', 'City View'],
    created_at: '2023-01-15',
    updated_at: '2024-02-02'
  })),

  // Floor 4 (Executive)
  ...Array.from({ length: 10 }).map((_, i) => ({
    id: `room-40${i + 1}`,
    room_number: `40${i + 1}`,
    floor: 4,
    status: i % 2 === 0 ? 'booked' : 'available',
    calculated_status: i % 2 === 0 ? 'Occupied' : 'Available',
    is_smoking: false,
    is_active: true,
    remarks: '',
    room_type: 'rt-exe',
    room_type_detail: executiveRoomType,
    hotel: 'hotel-1',
    price_per_night: 15000,
    current_guest: i % 2 === 0 ? 'Michael Brown' : undefined,
    check_in: i % 2 === 0 ? '2024-02-10' : undefined,
    check_out: i % 2 === 0 ? '2024-02-12' : undefined,
    amenities: ['WiFi', '4K TV', 'Mini Bar', 'Workspace', 'Nespresso', 'Jacuzzi'],
    created_at: '2023-01-15',
    updated_at: '2024-02-02'
  })),

  // Floor 5 (Presidential)
  { id: 'room-501', room_number: '501', floor: 5, status: 'booked', calculated_status: 'Occupied', is_smoking: false, is_active: true, remarks: 'VVIP Guest', room_type: 'rt-pre', room_type_detail: presidentialRoomType, hotel: 'hotel-1', price_per_night: 45000, current_guest: 'Priya Patel', check_in: '2024-02-01', check_out: '2024-02-10', amenities: mockAmenities.map(a => a.name), created_at: '2023-01-15', updated_at: '2024-02-02' },
  { id: 'room-502', room_number: '502', floor: 5, status: 'available', calculated_status: 'Available', is_smoking: false, is_active: true, remarks: '', room_type: 'rt-pre', room_type_detail: presidentialRoomType, hotel: 'hotel-1', price_per_night: 45000, amenities: mockAmenities.map(a => a.name), created_at: '2023-01-15', updated_at: '2024-02-02' },
];

// Guests (30+ Guests)
export const mockGuests: Guest[] = [
  { id: 'guest-1', name: 'John Smith', email: 'john.smith@email.com', phone: '+1 555 0101', idType: 'Passport', idNumber: 'AB123456', nationality: 'USA', address: '123 Main St, NY', totalBookings: 5, totalSpent: 35000, vipStatus: true, createdAt: '2023-01-15', checkIn: '2026-06-15', checkOut: '2026-06-20', checkInTime: '12:30 PM', checkOutTime: '11:00 AM' },
  { id: 'guest-2', name: 'Emma Johnson', email: 'emma.j@email.com', phone: '+1 555 0102', idType: 'Driver License', idNumber: 'DL789012', nationality: 'USA', address: '456 Oak Ave, CA', totalBookings: 3, totalSpent: 42000, vipStatus: true, createdAt: '2023-03-20', checkIn: '2026-06-16', checkOut: '2026-06-21', checkInTime: '02:15 PM', checkOutTime: '10:30 AM' },
  { id: 'guest-3', name: 'Michael Brown', email: 'michael.b@email.com', phone: '+1 555 0103', idType: 'Passport', idNumber: 'CD345678', nationality: 'UK', address: '789 High St, London', totalBookings: 1, totalSpent: 8500, vipStatus: false, createdAt: '2024-02-01', checkIn: '2026-06-18', checkOut: '2026-06-22', checkInTime: '01:00 PM', checkOutTime: '11:30 AM' },
  { id: 'guest-4', name: 'Sarah Davis', email: 'sarah.d@email.com', phone: '+1 555 0104', idType: 'Passport', idNumber: 'EF901234', nationality: 'Canada', address: '321 Maple Rd, Toronto', totalBookings: 2, totalSpent: 12000, vipStatus: false, createdAt: '2023-08-10', checkIn: '2026-06-10', checkOut: '2026-06-14', checkInTime: '11:45 AM', checkOutTime: '10:00 AM' },
  { id: 'guest-5', name: 'James Wilson', email: 'james.w@email.com', phone: '+1 555 0105', idType: 'Driver License', idNumber: 'GH567890', nationality: 'USA', address: '654 Pine Blvd, TX', totalBookings: 8, totalSpent: 125000, vipStatus: true, createdAt: '2022-11-25', checkIn: '2026-06-14', checkOut: '2026-06-22', checkInTime: '03:00 PM', checkOutTime: '12:00 PM' },
  { id: 'guest-6', name: 'Rahul Sharma', email: 'rahul.s@example.in', phone: '+91 9876543210', idType: 'Aadhaar', idNumber: '1234 5678 9012', nationality: 'India', address: 'Sector 15, Gurgaon', totalBookings: 4, totalSpent: 28000, vipStatus: false, createdAt: '2023-05-12', checkIn: '2026-06-17', checkOut: '2026-06-19', checkInTime: '12:30 PM', checkOutTime: '11:00 AM' },
  { id: 'guest-7', name: 'Priya Patel', email: 'priya.p@example.in', phone: '+91 9876543211', idType: 'Aadhaar', idNumber: '2345 6789 0123', nationality: 'India', address: 'Andheri West, Mumbai', totalBookings: 12, totalSpent: 156000, vipStatus: true, createdAt: '2022-09-05', checkIn: '2026-06-18', checkOut: '2026-06-25', checkInTime: '02:00 PM', checkOutTime: '11:30 AM' },
  { id: 'guest-8', name: 'David Miller', email: 'david.m@example.com', phone: '+44 7700 900123', idType: 'Passport', idNumber: 'P1234567', nationality: 'UK', address: 'Manchester, UK', totalBookings: 2, totalSpent: 18000, vipStatus: false, createdAt: '2023-11-20', checkIn: '2026-06-12', checkOut: '2026-06-16', checkInTime: '01:15 PM', checkOutTime: '10:45 AM' },
  { id: 'guest-9', name: 'Yuki Tanaka', email: 'yuki.t@example.jp', phone: '+81 90 1234 5678', idType: 'Passport', idNumber: 'T9876543', nationality: 'Japan', address: 'Shibuya, Tokyo', totalBookings: 1, totalSpent: 45000, vipStatus: false, createdAt: '2024-01-10', checkIn: '2026-06-19', checkOut: '2026-06-21', checkInTime: '12:00 PM', checkOutTime: '11:00 AM' },
  { id: 'guest-10', name: 'Sophia Mueller', email: 'sophia.m@example.de', phone: '+49 151 23456789', idType: 'Passport', idNumber: 'M5544332', nationality: 'Germany', address: 'Berlin, Germany', totalBookings: 3, totalSpent: 32000, vipStatus: true, createdAt: '2023-04-15', checkIn: '2026-06-20', checkOut: '2026-06-24', checkInTime: '02:30 PM', checkOutTime: '10:15 AM' },
  ...Array.from({ length: 20 }).map((_, i) => {
    const checkInDay = (i % 20) + 1;
    const checkOutDay = checkInDay + 4;
    const checkInStr = `2026-06-${checkInDay.toString().padStart(2, '0')}`;
    const checkOutStr = `2026-06-${checkOutDay.toString().padStart(2, '0')}`;
    return {
      id: `guest-${11 + i}`,
      name: ['Robert', 'Linda', 'William', 'Elizabeth', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah'][i % 10] + ' ' + ['Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez'][i % 10],
      email: `guest${11 + i}@example.com`,
      phone: `+1 555 ${1000 + i}`,
      idType: i % 2 === 0 ? 'Passport' : 'Driver License',
      idNumber: `ID${5000 + i}`,
      nationality: i % 3 === 0 ? 'USA' : (i % 3 === 1 ? 'UK' : 'Canada'),
      address: `${100 + i} Street, City`,
      totalBookings: i % 5 + 1,
      totalSpent: (i % 5 + 1) * 5000,
      vipStatus: i % 7 === 0,
      createdAt: '2023-10-01',
      checkIn: checkInStr,
      checkOut: checkOutStr,
      checkInTime: '12:00 PM',
      checkOutTime: '11:00 AM'
    };
  }),
];

// Bookings (40+ Bookings)
export const mockBookings: Booking[] = [
  { id: 'book-1', guestId: 'guest-1', guestName: 'John Smith', roomId: 'room-102', roomNumber: '102', checkIn: '2024-02-01', checkOut: '2024-02-05', status: 'checked_in', paymentStatus: 'paid', totalAmount: 10000, paidAmount: 10000, adults: 2, children: 0, hotelId: 'hotel-1', createdAt: '2024-01-25', checkInTime: '12:30 PM', checkOutTime: '11:00 AM' },
  { id: 'book-2', guestId: 'guest-2', guestName: 'Emma Johnson', roomId: 'room-301', roomNumber: '301', checkIn: '2024-02-03', checkOut: '2024-02-07', status: 'confirmed', paymentStatus: 'partial', totalAmount: 34000, paidAmount: 15000, adults: 4, children: 2, hotelId: 'hotel-1', createdAt: '2024-01-28', checkInTime: '02:15 PM', checkOutTime: '10:30 AM' },
  { id: 'book-3', guestId: 'guest-3', guestName: 'Michael Brown', roomId: 'room-201', roomNumber: '201', checkIn: '2024-02-10', checkOut: '2024-02-12', status: 'pending', paymentStatus: 'pending', totalAmount: 9000, paidAmount: 0, adults: 2, children: 1, hotelId: 'hotel-1', createdAt: '2024-02-01', checkInTime: '01:00 PM', checkOutTime: '11:30 AM' },
  { id: 'book-4', guestId: 'guest-4', guestName: 'Sarah Davis', roomId: 'room-104', roomNumber: '104', checkIn: '2024-01-28', checkOut: '2024-01-30', status: 'checked_out', paymentStatus: 'paid', totalAmount: 5000, paidAmount: 5000, adults: 1, children: 0, hotelId: 'hotel-1', createdAt: '2024-01-20', checkInTime: '11:45 AM', checkOutTime: '10:00 AM' },
  { id: 'book-5', guestId: 'guest-5', guestName: 'James Wilson', roomId: 'room-203', roomNumber: '203', checkIn: '2024-02-01', checkOut: '2024-02-08', status: 'checked_in', paymentStatus: 'paid', totalAmount: 31500, paidAmount: 31500, adults: 3, children: 1, hotelId: 'hotel-1', createdAt: '2024-01-22', checkInTime: '03:00 PM', checkOutTime: '12:00 PM' },
  ...Array.from({ length: 35 }).map((_, i) => ({
    id: `book-${6 + i}`,
    guestId: `guest-${(i % 30) + 1}`,
    guestName: mockGuests[(i % 30)].name,
    roomId: mockRooms[(i % 40)].id,
    roomNumber: mockRooms[(i % 40)].room_number,
    checkIn: `2024-02-${(i % 20) + 1}`,
    checkOut: `2024-02-${(i % 20) + 5}`,
    status: i % 5 === 0 ? 'checked_out' : (i % 3 === 0 ? 'checked_in' : 'confirmed'),
    paymentStatus: i % 4 === 0 ? 'paid' : (i % 10 === 0 ? 'pending' : 'partial'),
    totalAmount: (i % 10 + 1) * 2500,
    paidAmount: i % 4 === 0 ? (i % 10 + 1) * 2500 : 1000,
    adults: (i % 3) + 1,
    children: (i % 2),
    hotelId: i % 12 === 0 ? 'hotel-1' : `hotel-${(i % 12) + 1}`,
    createdAt: '2024-01-15',
    checkInTime: '12:00 PM',
    checkOutTime: '11:00 AM'
  })),
];

// Inventory (20+ Items)
export const mockInventory: InventoryItem[] = [
  { id: 'inv-1', name: 'Bed Sheets (King)', category: 'Linens', quantity: 150, minStock: 50, unit: 'pcs', price: 450, vendorId: 'vendor-1', vendorName: 'Textile Supplies Co', lastRestocked: '2024-01-20', hotelId: 'hotel-1' },
  { id: 'inv-2', name: 'Bath Towels', category: 'Linens', quantity: 200, minStock: 100, unit: 'pcs', price: 150, vendorId: 'vendor-1', vendorName: 'Textile Supplies Co', lastRestocked: '2024-01-25', hotelId: 'hotel-1' },
  { id: 'inv-3', name: 'Shampoo Bottles', category: 'Toiletries', quantity: 500, minStock: 200, unit: 'pcs', price: 30, vendorId: 'vendor-2', vendorName: 'CleanPro Distributors', lastRestocked: '2024-01-28', hotelId: 'hotel-1' },
  { id: 'inv-4', name: 'Hand Soap', category: 'Toiletries', quantity: 80, minStock: 150, unit: 'pcs', price: 25, vendorId: 'vendor-2', vendorName: 'CleanPro Distributors', lastRestocked: '2024-01-15', hotelId: 'hotel-1' },
  { id: 'inv-5', name: 'Coffee Pods', category: 'F&B', quantity: 1000, minStock: 300, unit: 'pcs', price: 15, vendorId: 'vendor-3', vendorName: 'Gourmet Foods Inc', lastRestocked: '2024-02-01', hotelId: 'hotel-1' },
  { id: 'inv-6', name: 'Light Bulbs', category: 'Maintenance', quantity: 45, minStock: 50, unit: 'pcs', price: 80, vendorId: 'vendor-4', vendorName: 'Hardware World', lastRestocked: '2024-01-10', hotelId: 'hotel-1' },
  { id: 'inv-7', name: 'Pillow Cases', category: 'Linens', quantity: 300, minStock: 100, unit: 'pcs', price: 80, vendorId: 'vendor-1', vendorName: 'Textile Supplies Co', lastRestocked: '2024-01-20', hotelId: 'hotel-1' },
  { id: 'inv-8', name: 'Toilet Paper Rolls', category: 'Toiletries', quantity: 600, minStock: 200, unit: 'pcs', price: 20, vendorId: 'vendor-2', vendorName: 'CleanPro Distributors', lastRestocked: '2024-01-30', hotelId: 'hotel-1' },
  { id: 'inv-9', name: 'Detergent 5L', category: 'Housekeeping', quantity: 40, minStock: 10, unit: 'cans', price: 1200, vendorId: 'vendor-2', vendorName: 'CleanPro Distributors', lastRestocked: '2024-01-25', hotelId: 'hotel-1' },
  { id: 'inv-10', name: 'Bottled Water 500ml', category: 'F&B', quantity: 2000, minStock: 500, unit: 'pcs', price: 10, vendorId: 'vendor-3', vendorName: 'Gourmet Foods Inc', lastRestocked: '2024-02-01', hotelId: 'hotel-1' },
  { id: 'inv-11', name: 'Wine Glasses', category: 'F&B', quantity: 120, minStock: 50, unit: 'pcs', price: 350, vendorId: 'vendor-5', vendorName: 'Crystal Glassware', lastRestocked: '2024-01-15', hotelId: 'hotel-1' },
  { id: 'inv-12', name: 'Ceramic Plates', category: 'F&B', quantity: 240, minStock: 100, unit: 'pcs', price: 250, vendorId: 'vendor-5', vendorName: 'Crystal Glassware', lastRestocked: '2024-01-15', hotelId: 'hotel-1' },
  { id: 'inv-13', name: 'Air Freshener', category: 'Housekeeping', quantity: 100, minStock: 30, unit: 'pcs', price: 180, vendorId: 'vendor-2', vendorName: 'CleanPro Distributors', lastRestocked: '2024-02-01', hotelId: 'hotel-1' },
  { id: 'inv-14', name: 'Napkins (Cloth)', category: 'Linens', quantity: 500, minStock: 200, unit: 'pcs', price: 40, vendorId: 'vendor-1', vendorName: 'Textile Supplies Co', lastRestocked: '2024-01-20', hotelId: 'hotel-1' },
  { id: 'inv-15', name: 'Cleaning Mops', category: 'Housekeeping', quantity: 25, minStock: 10, unit: 'pcs', price: 450, vendorId: 'vendor-4', vendorName: 'Hardware World', lastRestocked: '2024-01-05', hotelId: 'hotel-1' },
  { id: 'inv-16', name: 'Door Handles', category: 'Maintenance', quantity: 15, minStock: 5, unit: 'pcs', price: 1200, vendorId: 'vendor-4', vendorName: 'Hardware World', lastRestocked: '2023-12-15', hotelId: 'hotel-1' },
  { id: 'inv-17', name: 'Curtains (Blackout)', category: 'Linens', quantity: 40, minStock: 10, unit: 'pcs', price: 2500, vendorId: 'vendor-1', vendorName: 'Textile Supplies Co', lastRestocked: '2023-11-20', hotelId: 'hotel-1' },
  { id: 'inv-18', name: 'Bathrobes', category: 'Linens', quantity: 60, minStock: 20, unit: 'pcs', price: 1800, vendorId: 'vendor-1', vendorName: 'Textile Supplies Co', lastRestocked: '2024-01-20', hotelId: 'hotel-1' },
  { id: 'inv-19', name: 'Room Slippers', category: 'Toiletries', quantity: 400, minStock: 100, unit: 'pairs', price: 60, vendorId: 'vendor-1', vendorName: 'Textile Supplies Co', lastRestocked: '2024-01-20', hotelId: 'hotel-1' },
  { id: 'inv-20', name: 'Tea Bags (Box of 100)', category: 'F&B', quantity: 150, minStock: 50, unit: 'boxes', price: 450, vendorId: 'vendor-3', vendorName: 'Gourmet Foods Inc', lastRestocked: '2024-02-01', hotelId: 'hotel-1' },
  { id: 'inv-21', name: 'Sugar Sachets', category: 'F&B', quantity: 5000, minStock: 1000, unit: 'pcs', price: 1, vendorId: 'vendor-3', vendorName: 'Gourmet Foods Inc', lastRestocked: '2024-02-01', hotelId: 'hotel-1' },
];

// Vendors (10+ Vendors)
export const mockVendors: Vendor[] = [
  { id: 'vendor-1', name: 'Textile Supplies Co', contactPerson: 'Robert Chen', email: 'robert@textilesupplies.com', phone: '+1 555 0201', address: '100 Industrial Park, NJ', category: 'Linens', status: 'active', rating: 4.8, totalOrders: 45, createdAt: '2022-06-15' },
  { id: 'vendor-2', name: 'CleanPro Distributors', contactPerson: 'Maria Garcia', email: 'maria@cleanpro.com', phone: '+1 555 0202', address: '200 Commerce Blvd, PA', category: 'Toiletries', status: 'active', rating: 4.5, totalOrders: 62, createdAt: '2022-04-20' },
  { id: 'vendor-3', name: 'Gourmet Foods Inc', contactPerson: 'David Lee', email: 'david@gourmetfoods.com', phone: '+1 555 0203', address: '300 Food District, NY', category: 'F&B', status: 'active', rating: 4.7, totalOrders: 120, createdAt: '2021-11-10' },
  { id: 'vendor-4', name: 'Hardware World', contactPerson: 'Susan Miller', email: 'susan@hardwareworld.com', phone: '+1 555 0204', address: '400 Builder Lane, OH', category: 'Maintenance', status: 'active', rating: 4.2, totalOrders: 28, createdAt: '2023-01-05' },
  { id: 'vendor-5', name: 'Crystal Glassware', contactPerson: 'James Bond', email: 'james@crystal.com', phone: '+1 555 0205', address: '500 Glass Ave, NY', category: 'F&B', status: 'active', rating: 4.9, totalOrders: 15, createdAt: '2023-05-12' },
  { id: 'vendor-6', name: 'Fresh Produce Farms', contactPerson: 'Anita Rao', email: 'anita@freshproduce.com', phone: '+91 9888877777', address: 'Nashik, MH', category: 'F&B', status: 'active', rating: 4.6, totalOrders: 85, createdAt: '2022-08-20' },
  { id: 'vendor-7', name: 'Office Depot Solutions', contactPerson: 'Kevin Hart', email: 'kevin@officedepot.com', phone: '+1 555 0207', address: '600 Office Way, WA', category: 'Stationery', status: 'active', rating: 4.1, totalOrders: 42, createdAt: '2023-02-15' },
  { id: 'vendor-8', name: 'Uniform Hub', contactPerson: 'Meera Singh', email: 'meera@uniformhub.com', phone: '+91 22 33334444', address: 'Dharavi, Mumbai', category: 'Apparel', status: 'active', rating: 4.4, totalOrders: 22, createdAt: '2023-06-01' },
  { id: 'vendor-9', name: 'IT Systems Ltd', contactPerson: 'Steve Jobs', email: 'steve@itsystems.com', phone: '+1 555 0209', address: 'Silicon Valley, CA', category: 'Technology', status: 'active', rating: 4.7, totalOrders: 10, createdAt: '2024-01-10' },
  { id: 'vendor-10', name: 'Security Solutions Pro', contactPerson: 'Bruce Wayne', email: 'bruce@securitypro.com', phone: '+1 555 0210', address: 'Gotham City', category: 'Security', status: 'active', rating: 4.8, totalOrders: 18, createdAt: '2023-09-25' },
];

// Purchase Orders
export const mockPurchaseOrders: PurchaseOrder[] = [
  { id: 'po-1', vendorId: 'vendor-1', vendorName: 'Textile Supplies Co', items: [{ itemId: 'inv-1', name: 'Bed Sheets (King)', quantity: 50, price: 450 }], totalAmount: 22500, status: 'approved', orderDate: '2024-01-20', expectedDelivery: '2024-01-27', hotelId: 'hotel-1' },
  { id: 'po-2', vendorId: 'vendor-2', vendorName: 'CleanPro Distributors', items: [{ itemId: 'inv-3', name: 'Shampoo Bottles', quantity: 200, price: 30 }, { itemId: 'inv-4', name: 'Hand Soap', quantity: 100, price: 25 }], totalAmount: 8500, status: 'pending', orderDate: '2024-02-01', expectedDelivery: '2024-02-08', hotelId: 'hotel-1' },
  { id: 'po-3', vendorId: 'vendor-3', vendorName: 'Gourmet Foods Inc', items: [{ itemId: 'inv-5', name: 'Coffee Pods', quantity: 500, price: 15 }], totalAmount: 7500, status: 'delivered', orderDate: '2024-01-15', expectedDelivery: '2024-01-22', hotelId: 'hotel-1' },
];

// Staff (15+ Staff)
export const mockStaff: Staff[] = [
  { id: 'staff-1', name: 'Anna Williams', email: 'anna.w@hotel.com', phone: '+1 555 0301', role: 'Housekeeper', department: 'Housekeeping', shift: 'Morning', salary: 28000, joinDate: '2022-05-15', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-2', name: 'Carlos Martinez', email: 'carlos.m@hotel.com', phone: '+1 555 0302', role: 'Front Desk Agent', department: 'Front Office', shift: 'Evening', salary: 32000, joinDate: '2023-01-10', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-3', name: 'Diana Rose', email: 'diana.r@hotel.com', phone: '+1 555 0303', role: 'Chef', department: 'F&B', shift: 'Morning', salary: 45000, joinDate: '2021-08-20', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-4', name: 'Eric Thompson', email: 'eric.t@hotel.com', phone: '+1 555 0304', role: 'Maintenance Specialist', department: 'Engineering', shift: 'Day', salary: 30000, joinDate: '2022-11-05', status: 'on_leave', hotelId: 'hotel-1' },
  { id: 'staff-5', name: 'Fiona Black', email: 'fiona.b@hotel.com', phone: '+1 555 0305', role: 'Concierge', department: 'Guest Services', shift: 'Night', salary: 35000, joinDate: '2023-06-01', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-6', name: 'George Miller', email: 'george.m@hotel.com', phone: '+1 555 0306', role: 'Manager', department: 'Management', shift: 'Day', salary: 75000, joinDate: '2021-01-15', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-7', name: 'Helen Mirren', email: 'helen.m@hotel.com', phone: '+1 555 0307', role: 'Receptionist', department: 'Front Office', shift: 'Morning', salary: 30000, joinDate: '2023-08-20', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-8', name: 'Ivan Drago', email: 'ivan.d@hotel.com', phone: '+1 555 0308', role: 'Security Officer', department: 'Security', shift: 'Night', salary: 32000, joinDate: '2023-10-01', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-9', name: 'Julia Roberts', email: 'julia.r@hotel.com', phone: '+1 555 0309', role: 'Housekeeper', department: 'Housekeeping', shift: 'Evening', salary: 28000, joinDate: '2023-11-15', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-10', name: 'Kevin Spacey', email: 'kevin.s@hotel.com', phone: '+1 555 0310', role: 'Waiter', department: 'F&B', shift: 'Evening', salary: 25000, joinDate: '2024-01-05', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-11', name: 'Laura Palmer', email: 'laura.p@hotel.com', phone: '+1 555 0311', role: 'Housekeeper', department: 'Housekeeping', shift: 'Morning', salary: 28000, joinDate: '2023-07-22', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-12', name: 'Mike Wazowski', email: 'mike.w@hotel.com', phone: '+1 555 0312', role: 'Technician', department: 'Engineering', shift: 'Day', salary: 35000, joinDate: '2022-03-14', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-13', name: 'Nina Simone', email: 'nina.s@hotel.com', phone: '+1 555 0313', role: 'Barista', department: 'F&B', shift: 'Morning', salary: 28000, joinDate: '2023-09-01', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-14', name: 'Oscar Wilde', email: 'oscar.w@hotel.com', phone: '+1 555 0314', role: 'Gardener', department: 'Landscaping', shift: 'Day', salary: 26000, joinDate: '2021-05-10', status: 'active', hotelId: 'hotel-1' },
  { id: 'staff-15', name: 'Peter Pan', email: 'peter.p@hotel.com', phone: '+1 555 0315', role: 'Bellboy', department: 'Guest Services', shift: 'Evening', salary: 24000, joinDate: '2024-01-20', status: 'active', hotelId: 'hotel-1' },
];

// Housekeeping Tasks (20+ Tasks)
export const mockHousekeepingTasks: HousekeepingTask[] = [
  { id: 'task-1', roomId: 'room-103', roomNumber: '103', taskType: 'Cleaning', description: 'Full room cleaning after checkout', assignedTo: 'staff-1', assignedToName: 'Anna Williams', status: 'in_progress', priority: 'high', scheduledDate: '2024-02-02', hotelId: 'hotel-1' },
  { id: 'task-2', roomId: 'room-202', roomNumber: '202', taskType: 'Maintenance', description: 'Fix AC unit', assignedTo: 'staff-4', assignedToName: 'Eric Thompson', status: 'pending', priority: 'urgent', scheduledDate: '2024-02-02', hotelId: 'hotel-1' },
  { id: 'task-3', roomId: 'room-101', roomNumber: '101', taskType: 'Turndown', description: 'Evening turndown service', assignedTo: 'staff-9', assignedToName: 'Julia Roberts', status: 'pending', priority: 'medium', scheduledDate: '2024-02-02', hotelId: 'hotel-1' },
  { id: 'task-4', roomId: 'room-201', roomNumber: '201', taskType: 'Deep Cleaning', description: 'Quarterly deep cleaning', assignedTo: 'staff-11', assignedToName: 'Laura Palmer', status: 'completed', priority: 'low', scheduledDate: '2024-02-01', completedAt: '2024-02-01T14:30:00', hotelId: 'hotel-1' },
  ...Array.from({ length: 16 }).map((_, i) => ({
    id: `task-${5 + i}`,
    roomId: mockRooms[(i % 10)].id,
    roomNumber: mockRooms[(i % 10)].room_number,
    taskType: i % 4 === 0 ? 'Inspection' : (i % 3 === 0 ? 'Laundry' : 'Cleaning'),
    description: i % 2 === 0 ? 'Regular cleaning' : 'Request for extra towels',
    assignedTo: mockStaff[(i % 5)].id,
    assignedToName: mockStaff[(i % 5)].name,
    status: i % 3 === 0 ? 'completed' : (i % 2 === 0 ? 'in_progress' : 'pending'),
    priority: i % 5 === 0 ? 'urgent' : (i % 2 === 0 ? 'high' : 'medium'),
    scheduledDate: '2024-02-02',
    hotelId: 'hotel-1'
  })),
];

// Menu Items (20+ Menu Items)
export const mockMenuItems: MenuItem[] = [
  { id: 'menu-1', name: 'Signature Truffle Burger', category: 'main_course', foodType: 'non_veg', price: 1250, discountPrice: 1100, description: 'Premium Angus beef, black truffle aioli, aged cheddar.', available: true, preparationTime: 18, spiceLevel: 'none', isFeatured: true, popularity: 4.8, hotelId: 'hotel-1', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80' },
  { id: 'menu-2', name: 'Avocado Toast Deluxe', category: 'starter', foodType: 'vegan', price: 650, description: 'Sourdough, smashed avocado, heirloom tomatoes, seeds.', available: true, preparationTime: 10, spiceLevel: 'mild', isFeatured: false, popularity: 4.5, hotelId: 'hotel-1', image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=500&q=80' },
  { id: 'menu-3', name: 'Spicy Dragon Roll', category: 'starter', foodType: 'non_veg', price: 950, description: 'Tempura shrimp, avocado, topped with spicy tuna.', available: true, preparationTime: 15, spiceLevel: 'hot', isFeatured: true, popularity: 4.9, hotelId: 'hotel-1', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&q=80' },
  { id: 'menu-4', name: 'Garden Fresh Pizza', category: 'fast_food', foodType: 'veg', price: 800, discountPrice: 700, description: 'Bell peppers, mushrooms, onions, olives, fresh basil.', available: true, preparationTime: 12, spiceLevel: 'none', isFeatured: false, popularity: 4.2, hotelId: 'hotel-1', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&q=80' },
  { id: 'menu-5', name: 'Classic Paneer Tikka', category: 'starter', foodType: 'veg', price: 550, description: 'Marinated cottage cheese cubes grilled in tandoor.', available: true, preparationTime: 20, spiceLevel: 'medium', isFeatured: false, popularity: 4.6, hotelId: 'hotel-1', image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=500&q=80' },
  { id: 'menu-6', name: 'Triple Berry Cheesecake', category: 'dessert', foodType: 'veg', price: 450, description: 'New York style cheesecake with fresh berry compote.', available: true, preparationTime: 5, spiceLevel: 'none', isFeatured: true, popularity: 4.7, hotelId: 'hotel-1', image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=500&q=80' },
  { id: 'menu-7', name: 'Tropical Mango Smoothie', category: 'beverage', foodType: 'vegan', price: 350, description: 'Fresh mango, coconut milk, and a hint of honey.', available: true, preparationTime: 5, spiceLevel: 'none', isFeatured: false, popularity: 4.4, hotelId: 'hotel-1', image: 'https://images.unsplash.com/photo-1544145945-f904253d0c7b?w=500&q=80' },
  { id: 'menu-8', name: 'Extreme Peri-Peri Wings', category: 'fast_food', foodType: 'non_veg', price: 750, description: 'Juicy wings tossed in our signature extra hot sauce.', available: true, preparationTime: 15, spiceLevel: 'extra_hot', isFeatured: false, popularity: 4.1, hotelId: 'hotel-1', image: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=500&q=80' },
  { id: 'menu-9', name: 'Royal Thali Combo', category: 'combo_meal', foodType: 'veg', price: 1500, discountPrice: 1350, description: 'A complete meal with dal, two curries, rice, naan, and dessert.', available: true, preparationTime: 25, spiceLevel: 'medium', isFeatured: true, popularity: 5.0, hotelId: 'hotel-1', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&q=80' },
  { id: 'menu-10', name: 'Jain Special Dal Khichdi', category: 'main_course', foodType: 'jain', price: 450, description: 'Light and healthy yellow lentil khichdi, made without onion/garlic.', available: true, preparationTime: 15, spiceLevel: 'mild', isFeatured: false, popularity: 4.3, hotelId: 'hotel-1', image: 'https://images.unsplash.com/photo-1601050690597-df056fb1ce24?w=500&q=80' },
];

// Orders (25+ Orders)
export const mockOrders: Order[] = Array.from({ length: 25 }).map((_, i) => ({
  id: `order-${i + 1}`,
  kotNumber: `KOT-${1000 + i}`,
  roomNumber: i % 3 === 0 ? `10${(i % 5) + 1}` : undefined,
  tableNumber: i % 3 !== 0 ? `T${(i % 10) + 1}` : undefined,
  customerName: mockGuests[(i % 10)].name,
  items: [
    { menuItemId: mockMenuItems[(i % 10)].id, name: mockMenuItems[(i % 10)].name, quantity: (i % 2) + 1, price: mockMenuItems[(i % 10)].price, notes: i % 5 === 0 ? 'No onions' : '' }
  ],
  totalAmount: mockMenuItems[(i % 10)].price * ((i % 2) + 1),
  status: i % 6 === 0 ? 'completed' : (i % 5 === 0 ? 'ready' : (i % 4 === 0 ? 'preparing' : 'pending')),
  type: i % 4 === 0 ? 'room_service' : (i % 3 === 0 ? 'takeaway' : 'dine_in'),
  paymentStatus: i % 2 === 0 ? 'paid' : 'pending',
  paymentMethod: i % 2 === 0 ? (i % 4 === 0 ? 'card' : 'cash') : undefined,
  estimatedTime: 15 + (i % 10),
  createdAt: `2024-02-02T${10 + (i % 12)}:${(i * 13) % 60}:00`,
  hotelId: 'hotel-1'
}));

// Restaurant Customers (15+ Customers)
export const mockRestaurantCustomers: RestaurantCustomer[] = Array.from({ length: 18 }).map((_, i) => ({
  id: `rc-${i + 1}`,
  name: mockGuests[i % mockGuests.length].name,
  email: mockGuests[i % mockGuests.length].email,
  phone: mockGuests[i % mockGuests.length].phone,
  loyaltyPoints: (i % 10) * 100,
  totalOrders: (i % 15) + 1,
  totalSpent: ((i % 15) + 1) * 800,
  lastVisit: `2024-01-${(i % 25) + 1}`,
  preferences: i % 3 === 0 ? ['Window seat', 'Vegetarian'] : [],
  hotelId: 'hotel-1'
}));

// Restaurant Offers
export const mockRestaurantOffers: RestaurantOffer[] = [
  { id: 'off-1', title: 'Weekend Special', description: 'Get 20% off on all main courses', code: 'WEEKEND20', discountType: 'percentage', discountValue: 20, startDate: '2024-02-01', endDate: '2024-02-28', type: 'coupon', isActive: true, hotelId: 'hotel-1' },
  { id: 'off-2', title: 'Happy Hours', description: 'Buy 1 Get 1 on Beverages', discountType: 'percentage', discountValue: 50, startDate: '2024-01-01', endDate: '2024-12-31', type: 'happy_hour', isActive: true, hotelId: 'hotel-1' },
];

// Restaurant Tables (15+ Tables)
export const mockTables: RestaurantTable[] = Array.from({ length: 15 }).map((_, i) => ({
  id: `table-${i + 1}`,
  number: `${101 + i}`,
  name: `Table ${i + 1}`,
  capacity: (i % 4 === 0) ? 8 : ((i % 2 === 0) ? 4 : 2),
  type: i % 5 === 0 ? 'vip' : (i % 4 === 0 ? 'private_dining' : (i % 3 === 0 ? 'outdoor' : 'indoor')),
  floorZone: i < 8 ? 'Ground Floor - Main Hall' : 'Rooftop - Garden',
  status: i % 3 === 0 ? 'occupied' : (i % 5 === 0 ? 'reserved' : 'available'),
  notes: i % 7 === 0 ? 'Near window' : '',
  position: { x: (i % 5) * 120 + 50, y: Math.floor(i / 5) * 120 + 50 },
  hotelId: 'hotel-1'
}));

// Reservations (10+ Reservations)
export const mockReservations: Reservation[] = Array.from({ length: 12 }).map((_, i) => ({
  id: `res-${i + 1}`,
  customerName: mockGuests[(i + 5) % mockGuests.length].name,
  customerPhone: mockGuests[(i + 5) % mockGuests.length].phone,
  tableId: `table-${(i % 10) + 1}`,
  tableNumber: `T${(i % 10) + 1}`,
  dateTime: `2024-02-02T${18 + (i % 4)}:00:00`,
  numberOfGuests: (i % 4) + 2,
  status: i % 4 === 0 ? 'confirmed' : 'pending',
  hotelId: 'hotel-1'
}));

// Restaurant Inventory
export const mockRestaurantInventory: RestaurantInventoryItem[] = [
  { id: 'r-inv-1', name: 'Chicken Breast', category: 'Meat', quantity: 20, unit: 'kg', minStock: 10, price: 350, vendorId: 'vendor-6', vendorName: 'Fresh Produce Farms', lastRestocked: '2024-01-30', hotelId: 'hotel-1', purchaseHistory: [{ date: '2024-01-30', quantity: 15, price: 350 }] },
  { id: 'r-inv-2', name: 'Basmati Rice', category: 'Grains', quantity: 50, unit: 'kg', minStock: 20, price: 120, vendorId: 'vendor-3', vendorName: 'Gourmet Foods Inc', lastRestocked: '2024-01-25', hotelId: 'hotel-1', purchaseHistory: [{ date: '2024-01-25', quantity: 50, price: 120 }] },
  { id: 'r-inv-3', name: 'Tomato', category: 'Vegetables', quantity: 5, unit: 'kg', minStock: 15, price: 40, vendorId: 'vendor-6', vendorName: 'Fresh Produce Farms', lastRestocked: '2024-02-01', hotelId: 'hotel-1', purchaseHistory: [{ date: '2024-02-01', quantity: 10, price: 40 }] },
  { id: 'r-inv-4', name: 'Cooking Oil', category: 'Groceries', quantity: 30, unit: 'L', minStock: 10, price: 180, vendorId: 'vendor-3', vendorName: 'Gourmet Foods Inc', lastRestocked: '2024-01-20', hotelId: 'hotel-1', purchaseHistory: [{ date: '2024-01-20', quantity: 20, price: 180 }] },
];

// Subscription Plans
export const mockSubscriptionPlans: SubscriptionPlan[] = [
  { id: 'plan-1', name: 'Starter', price: 4999, billingCycle: 'monthly', features: ['Up to 20 rooms', '2 users', 'Basic reports', 'Email support'], maxRooms: 20, maxUsers: 2, isActive: true },
  { id: 'plan-2', name: 'Professional', price: 14999, billingCycle: 'monthly', features: ['Up to 100 rooms', '10 users', 'Advanced reports', 'Priority support', 'POS integration'], maxRooms: 100, maxUsers: 10, isActive: true },
  { id: 'plan-3', name: 'Enterprise', price: 39999, billingCycle: 'monthly', features: ['Unlimited rooms', 'Unlimited users', 'Custom reports', '24/7 support', 'API access', 'White label'], maxRooms: -1, maxUsers: -1, isActive: true },
];

// Attendance (20+ Records)
export const mockAttendance: Attendance[] = Array.from({ length: 25 }).map((_, i) => ({
  id: `att-${i + 1}`,
  staffId: mockStaff[i % mockStaff.length].id,
  staffName: mockStaff[i % mockStaff.length].name,
  date: '2024-02-02',
  checkIn: i % 10 === 0 ? '08:30' : '08:00',
  checkOut: i % 15 === 0 ? '16:00' : '17:00',
  status: i % 10 === 0 ? 'late' : (i % 20 === 0 ? 'on_leave' : 'present'),
  hotelId: 'hotel-1'
}));

// Leaves
export const mockLeaves = [
  { id: 'leave-1', staff: 'staff-1', leave_type: 'Sick Leave', start_date: '2024-02-10', end_date: '2024-02-12', reason: 'Fever', status: 'APPROVED' },
  { id: 'leave-2', staff: 'staff-4', leave_type: 'Casual Leave', start_date: '2024-02-15', end_date: '2024-02-16', reason: 'Personal work', status: 'PENDING' },
];

// Organizations
export const mockOrganizations = [
  { id: 'org-1', name: 'Grand Hospitality Group', email: 'corp@grandhospitality.com', phone_number: '+1 800 123 4567', street_address: '100 Corporate Plaza', city: 'New York', state: 'NY', country: 'USA', postal_code: '10001', registration_number: 'REG123456', tax_id: 'TAX789012', business_type: 'hotel', owner_id: 'admin-1', is_active: true, created_at: '2023-01-01', updated_at: '2023-01-01' },
];

// Salary Structures
export const mockSalaryStructures = [
  { id: 'sal-1', staff: 'staff-1', basic_salary: 20000, house_rent_allowance: 5000, conveyance_allowance: 2000, medical_allowance: 1000, other_allowances: 0, provident_fund: 2400, professional_tax: 200, other_deductions: 0, net_salary: 25400 },
];

// Payroll
export const mockPayroll = [
  { id: 'pay-1', staff: 'staff-1', month: 1, year: 2024, basic_salary: 20000, total_allowances: 8000, total_deductions: 2600, net_salary: 25400, status: 'PAID', payment_date: '2024-02-01' },
];

// Roles
export const mockRoles = [
  { id: 'role-1', name: 'Hotel Administrator', code: 'HOTEL_ADMIN', description: 'Full access to hotel management', createdAt: '2023-01-01', active: true, system: true, scope: 'organization' },
  { id: 'role-2', name: 'Receptionist', code: 'RECEPTIONIST', description: 'Front desk operations', createdAt: '2023-01-01', active: true, system: true, scope: 'property' },
  { id: 'role-3', name: 'Manager', code: 'MANAGER', description: 'General property management', createdAt: '2023-01-01', active: true, system: true, scope: 'property' },
];

// Chart Data
export const revenueChartData = [
  { month: 'Jan', revenue: 450000, bookings: 180 },
  { month: 'Feb', revenue: 520000, bookings: 210 },
  { month: 'Mar', revenue: 480000, bookings: 195 },
  { month: 'Apr', revenue: 610000, bookings: 245 },
  { month: 'May', revenue: 550000, bookings: 220 },
  { month: 'Jun', revenue: 670000, bookings: 268 },
  { month: 'Jul', revenue: 720000, bookings: 290 },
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
  { name: 'Standard', value: 40, fill: 'hsl(var(--chart-1))' },
  { name: 'Deluxe', value: 35, fill: 'hsl(var(--chart-2))' },
  { name: 'Executive', value: 20, fill: 'hsl(var(--chart-3))' },
  { name: 'Presidential', value: 5, fill: 'hsl(var(--chart-4))' },
];

// Super Admin Contact Info
export const superAdminContact = {
  phone: '+1 800 555 0199',
  email: 'support@hms-pro.com',
  address: 'SaaS Tower, Floor 42, Tech City, 10101',
  whatsapp: '+1 800 555 0199',
  telegram: '@HMS_Support_Bot'
};

// Subscription History
export const mockSubscriptionHistory: SubscriptionHistory[] = [
  { id: 'INV-001', planName: 'Professional', amount: 14999, date: '2024-01-01', status: 'paid', invoiceUrl: '#' },
  { id: 'INV-002', planName: 'Professional', amount: 14999, date: '2023-12-01', status: 'paid', invoiceUrl: '#' },
  { id: 'INV-003', planName: 'Starter', amount: 4999, date: '2023-11-01', status: 'paid', invoiceUrl: '#' },
  { id: 'INV-004', planName: 'Starter', amount: 4999, date: '2023-10-01', status: 'paid', invoiceUrl: '#' },
  { id: 'INV-005', planName: 'Starter', amount: 4999, date: '2023-09-01', status: 'failed', invoiceUrl: '#' },
];

// Support Tickets
export const mockSupportTickets: SupportTicket[] = [
  { id: 'TKT-1024', subject: 'Integration issue with POS', priority: 'high', status: 'open', createdAt: '2024-02-01', message: 'I am unable to sync my restaurant orders with the main dashboard.' },
  { id: 'TKT-1021', subject: 'Billing inquiry', priority: 'low', status: 'resolved', createdAt: '2024-01-25', lastReply: 'The issue with your double charge has been fixed.', message: 'Why was I charged twice last month?' },
  { id: 'TKT-1018', subject: 'New feature request', priority: 'medium', status: 'in_progress', createdAt: '2024-01-15', lastReply: 'We have added this to our roadmap.', message: 'Can we have a darker dark mode?' },
  { id: 'TKT-1015', subject: 'System downtime', priority: 'urgent', status: 'resolved', createdAt: '2024-01-10', lastReply: 'Servers are back up.', message: 'The app is very slow today.' },
];

// Bulk Message History
export const mockMessageHistory: BulkMessage[] = [
  { id: 'MSG-001', subject: 'Happy Holidays!', message: 'Wishing all our guests and staff a very Happy Holiday season!', sendTo: ['Guests', 'Staff'], status: 'sent', deliveryCount: 450, createdAt: '2023-12-24T10:00:00' },
  { id: 'MSG-002', subject: 'Maintenance Update', message: 'The swimming pool will be closed for maintenance tomorrow.', sendTo: ['Guests'], status: 'sent', deliveryCount: 120, createdAt: '2024-01-15T15:30:00' },
  { id: 'MSG-003', subject: 'Staff Meeting', message: 'Reminder: All-hands meeting at 9 AM in the conference room.', sendTo: ['Staff'], status: 'sent', deliveryCount: 45, createdAt: '2024-02-01T18:00:00' },
  { id: 'MSG-004', subject: 'Weekend Special Offer', message: 'Enjoy 20% off on dinner this weekend!', sendTo: ['Guests'], status: 'pending', deliveryCount: 0, createdAt: '2024-02-03T09:00:00', scheduledFor: '2024-02-03T18:00:00' },
];

// Hotel Events
export const mockEvents: HotelEvent[] = [
  { id: 'EVT-001', title: 'Grand Reopening Gala', banner: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&auto=format&fit=crop&q=60', description: 'Join us for a night of luxury and celebration as we unveil our newly renovated grand ballroom.', audience: ['All', 'Guests'], dateTime: '2024-03-15T19:00:00', location: 'Grand Ballroom', status: 'upcoming', createdAt: '2024-01-20' },
  { id: 'EVT-002', title: 'Staff Training Workshop', banner: 'https://images.unsplash.com/photo-1524178232363-1fb28f74b528?w=800&auto=format&fit=crop&q=60', description: 'Mandatory customer service excellence training for all front-of-house staff.', audience: ['Staff'], dateTime: '2024-02-10T10:00:00', location: 'Meeting Room A', status: 'upcoming', createdAt: '2024-01-25' },
  { id: 'EVT-003', title: 'New Year Eve Bash', banner: 'https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=800&auto=format&fit=crop&q=60', description: 'Counting down to 2024 with live music and fireworks.', audience: ['All'], dateTime: '2023-12-31T20:00:00', location: 'Rooftop Bar', status: 'completed', createdAt: '2023-11-15' },
  { id: 'EVT-004', title: 'Wine Tasting Evening', banner: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&auto=format&fit=crop&q=60', description: 'Explore a curated selection of fine wines with our expert sommelier.', audience: ['Guests'], dateTime: '2024-02-02T18:30:00', location: 'Lobby Lounge', status: 'ongoing', createdAt: '2024-01-15' },
];

// Hotel Admins
export const mockHotelAdmins: User[] = mockHotels.map((hotel, i) => ({
  id: `admin-${i + 1}`,
  email: `admin${i + 1}@${hotel.name.toLowerCase().replace(/\s/g, '')}.com`,
  name: `Admin User ${i + 1}`,
  role: 'hotel_admin',
  hotelId: hotel.id,
  createdAt: '2023-01-15'
}));
