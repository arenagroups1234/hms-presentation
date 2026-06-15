// User & Auth Types
export type UserRole = 'super_admin' | 'hotel_admin' | 'manager' | 'receptionist' | 'staff' | 'vendor' | 'restaurant_admin' | 'hr';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  hotelId?: string;
  organization_id?: string;
  features?: string[];
  limits?: Record<string, number>;
  createdAt: string;
  mobile?: string | null;
  organizations?: any;
  organizationId?: string | null;
  bussinessType?: string | null;
}

// Hotel Types
export interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email: string;
  totalRooms: number;
  status: 'active' | 'inactive' | 'pending';
  rating: number;
  createdAt: string;
  adminId: string;
}

// Room Types
export type RoomStatus = 'available' | 'booked' | 'maintenance' | 'reserved' | 'cleaning';

export interface Amenity {
  id: string;
  name: string;
  icon: string;
  category: 'basic' | 'luxury' | 'business' | 'bathroom' | 'outdoor';
  description: string;
  status: 'active' | 'inactive';
  displayOrder: number;
  createdAt: string;
}

export interface RoomImage {
  id: string;
  image: string;
  is_primary: boolean;
  caption: string;
}

export interface RoomTypeDetail {
  id: string;
  name: string;
  code: string;
  description: string;
  capacity: number;
  base_price: string;
  extra_bed_allowed: boolean;
  extra_bed_price: string;
  room_size?: string;
  is_active: boolean;
  amenities: Amenity[];
  images: RoomImage[];
  hotel: string;
  total_rooms?: number;
  available_rooms?: number;
}

export interface Room {
  id: string;
  room_number: string;
  floor: number;
  status: RoomStatus;
  calculated_status: string;
  is_smoking: boolean;
  is_active: boolean;
  remarks: string;
  room_type: string;
  room_type_detail: RoomTypeDetail;
  hotel: string;
  price_per_night?: number;
  current_guest?: string;
  check_in?: string;
  check_out?: string;
  amenities?: string[];
  description?: string;
  capacity?: number;
  created_at: string;
  updated_at: string;
}

// Booking Types
export type BookingStatus = 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' | 'pending' | 'no_show';
export type PaymentStatus = 'paid' | 'pending' | 'partial' | 'refunded';

export interface Booking {
  id: string;
  guestId: string;
  guestName: string;
  roomId: string;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  paidAmount: number;
  adults: number;
  children: number;
  specialRequests?: string;
  hotelId: string;
  createdAt: string;
}

// Guest Types
export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  idType: string;
  idNumber: string;
  nationality: string;
  address: string;
  totalBookings: number;
  totalSpent: number;
  vipStatus: boolean;
  createdAt: string;
}

// Inventory Types
export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  minStock: number;
  unit: string;
  price: number;
  vendorId: string;
  vendorName: string;
  lastRestocked: string;
  hotelId: string;
}

// Vendor Types
export interface Vendor {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  category: string;
  status: 'active' | 'inactive';
  rating: number;
  totalOrders: number;
  createdAt: string;
}

// Purchase Order Types
export type POStatus = 'pending' | 'approved' | 'delivered' | 'cancelled';

export interface PurchaseOrder {
  id: string;
  vendorId: string;
  vendorName: string;
  items: { itemId: string; name: string; quantity: number; price: number }[];
  totalAmount: number;
  status: POStatus;
  orderDate: string;
  expectedDelivery: string;
  hotelId: string;
}

// Staff Types
export interface Staff {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  shift: string;
  salary: number;
  joinDate: string;
  status: 'active' | 'on_leave' | 'terminated';
  hotelId: string;
}

// Housekeeping Types
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface HousekeepingTask {
  id: string;
  roomId: string;
  roomNumber: string;
  taskType: string;
  description: string;
  assignedTo: string;
  assignedToName: string;
  status: TaskStatus;
  priority: TaskPriority;
  scheduledDate: string;
  completedAt?: string;
  hotelId: string;
}

// Restaurant Types
export interface MenuItem {
  id: string;
  name: string;
  category: 'starter' | 'main_course' | 'fast_food' | 'dessert' | 'beverage' | 'combo_meal';
  foodType: 'veg' | 'non_veg' | 'vegan' | 'jain';
  price: number;
  discountPrice?: number;
  description: string;
  available: boolean;
  preparationTime: number; // in minutes
  image?: string;
  spiceLevel: 'none' | 'mild' | 'medium' | 'hot' | 'extra_hot';
  isFeatured: boolean;
  popularity: number; // 1-5 or number of orders
  hotelId: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName?: string;
  tableNumber?: string;
  roomNumber?: string;
  kotNumber: string;
  items: { menuItemId: string; name: string; quantity: number; price: number; notes?: string }[];
  totalAmount: number;
  status: 'pending' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
  type: 'dine_in' | 'room_service' | 'takeaway' | 'online';
  source?: 'zomato' | 'swiggy' | 'direct';
  paymentMethod?: 'cash' | 'card' | 'upi' | 'room_charge';
  paymentStatus: PaymentStatus;
  estimatedTime?: number; // in minutes
  createdAt: string;
  hotelId: string;
}

export interface RestaurantTable {
  id: string;
  number: string;
  name?: string;
  capacity: number;
  type: 'indoor' | 'outdoor' | 'vip' | 'family' | 'private_dining';
  floorZone: string;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  image?: string;
  notes?: string;
  position?: { x: number; y: number }; // For visual layout
  hotelId: string;
}

export interface Reservation {
  id: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  tableId: string;
  tableNumber: string;
  dateTime: string;
  numberOfGuests: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes?: string;
  hotelId: string;
}

export interface RestaurantInventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minStock: number;
  price: number;
  vendorId: string;
  vendorName: string;
  lastRestocked: string;
  purchaseHistory: { date: string; quantity: number; price: number }[];
  hotelId: string;
}

export interface RestaurantCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  loyaltyPoints: number;
  totalOrders: number;
  totalSpent: number;
  lastVisit: string;
  preferences?: string[];
  feedback?: { date: string; rating: number; comment: string }[];
  hotelId: string;
}

export interface RestaurantOffer {
  id: string;
  title: string;
  description: string;
  code?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  startDate: string;
  endDate: string;
  type: 'coupon' | 'happy_hour' | 'combo';
  isActive: boolean;
  hotelId: string;
}

// Subscription Types
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  billingCycle: 'monthly' | 'yearly';
  features: string[];
  maxRooms: number;
  maxUsers: number;
  isActive: boolean;
}

// Attendance Types
export interface Attendance {
  id: string;
  staffId: string;
  staffName: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  status: 'present' | 'absent' | 'late' | 'on_leave';
  hotelId: string;
}

// Dashboard Stats
export interface DashboardStats {
  totalBookings: number;
  todayCheckIns: number;
  todayCheckOuts: number;
  occupancyRate: number;
  revenue: number;
  pendingPayments: number;
  availableRooms: number;
  occupiedRooms: number;
}

// Subscription & Billing History
export interface SubscriptionHistory {
  id: string;
  planName: string;
  amount: number;
  date: string;
  status: 'paid' | 'failed' | 'pending';
  invoiceUrl?: string;
}

// Support Ticket Types
export interface SupportTicket {
  id: string;
  subject: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
  lastReply?: string;
  message: string;
}

// Bulk Messaging Types
export interface BulkMessage {
  id: string;
  subject: string;
  message: string;
  sendTo: string[]; // e.g. ['Students', 'Teachers', 'Staff', 'Parents'] or ['Guests', 'Staff']
  status: 'sent' | 'pending' | 'failed';
  deliveryCount: number;
  createdAt: string;
  scheduledFor?: string;
}

// Event Management Types
export interface HotelEvent {
  id: string;
  title: string;
  banner?: string;
  description: string;
  audience: string[]; // e.g. ['All', 'Guests', 'Staff']
  dateTime: string;
  location: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  createdAt: string;
}
