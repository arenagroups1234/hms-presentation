import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  Package,
  FileText,
  Settings,
  BedDouble,
  Layers,
  Calendar,
  UserCheck,
  UtensilsCrossed,
  Boxes,
  Truck,
  UserCog,
  Sparkles,
  BarChart3,
  LogIn,
  LogOut,
  IndianRupee,
  ClipboardList,
  Clock,
  Upload,
  User,
  Bell,
  MenuSquare,
  MessageSquare,
  CalendarCheck,
  Utensils,
  Shield,
  LayoutGrid,
  Gauge,
  Tag,
  Key
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { UserRole } from '../types';

export interface NavItem {
  title: string;
  href?: string;
  icon?: LucideIcon;
  badge?: string;
  children?: Array<{
    title: string;
    href: string;
    icon?: LucideIcon;
  }>;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

// ✅ UPDATED ROLES NAVIGATION
export const navigationConfig: Record<UserRole, NavGroup[]> = {
  
  super_admin: [
    {
      title: ' ',
      items: [
        { title: 'Dashboard', href: '/superadmin', icon: LayoutDashboard },
      ],
    },
    {
      title: 'User Management',
      items: [
        { 
          title: 'User And Hotels', 
          icon: Building2,
          children: [
            { title: 'Hotels List', href: '/hotels', icon: Building2 },
            { title: 'User List', href: '/hotel-admins', icon: Users },
            { title: 'Payment Details', href: '/subscriptions/active', icon: CreditCard },
          ]
        },
      ],
    },
    {
      title: 'Management',
      items: [
        { title: 'Subscriptions', href: '/subscriptions', icon: Package },
        { title: 'Subscription Plans', href: '/subscription-plans', icon: Layers },
        { title: 'Overview', href: '/reports', icon: BarChart3 },
      ],
    },
    {
      title: 'Communication',
      items: [
        { title: 'Send Message', href: '/notifications', icon: Bell },
        { title: 'Support Request', href: '/support', icon: MessageSquare },
      ],
    },
    {
      title: 'Legal',
      items: [
        { title: 'Terms And Condition', href: '/terms', icon: FileText },
      ],
    },
  ],

  hotel_admin: [
    {
      title: ' ',
      items: [
        { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Room Management',
      items: [
        { 
          title: 'Hotel Rooms', 
          icon:  BedDouble ,
          children: [
            { title: 'Standard Room', href: '/standard-rooms', icon: Building2 },
            { title: 'Deluxe Room', href: '/deluxe-rooms', icon: Building2 },
            { title: 'Suite Room', href: '/suites', icon: Building2 },
          ]
        },
      ],
    },
    {
      title: 'Property Management',
      items: [
        // { title: 'Rooms', href: '/rooms', icon: BedDouble },
        // { title: 'Room Types', href: '/room-types', icon: Layers },
        // { title: 'Amenities', href: '/amenities', icon: Sparkles },
        { title: 'Bookings', href: '/bookings', icon: Calendar },
        { title: 'Guests', href: '/guests', icon: UserCheck },
      ],
    },
    // {
    //   title: 'Inventory & Supply',
    //   items: [
    //     { title: 'Inventory', href: '/inventory', icon: Boxes },
    //     { title: 'Inventory Categories', href: '/inventory-categories', icon: Tag },         
    //   ],
    // },
    {
      title: 'RESTAURANT MANAGEMENT',
      items: [
        { title: 'Restaurant Orders', href: '/restaurant-orders', icon: UtensilsCrossed },
        { title: 'Menu Management', href: '/menu-management', icon: MenuSquare },
        { title: 'Table Reservations', href: '/table-reservations', icon: CalendarCheck },
      ],
    },
    {
      title: 'Operations',
      items: [
        // { title: 'Staff / HRMS', href: '/staff', icon: Users },
        // { title: 'Attendance', href: '/attendance', icon: Clock },
        // { title: 'Leaves', href: '/leaves', icon: Calendar },
        // { title: 'Payroll', href: '/payroll', icon: IndianRupee },
        // { title: 'Housekeeping', href: '/housekeeping', icon: Sparkles },
        { title: 'My Plans', href: '/my-plans', icon: CreditCard },
        { title: 'Support Center', href: '/support-center', icon: MessageSquare },
        { title: 'Send Message', href: '/send-message', icon: Bell },
        // { title: 'Events', href: '/events', icon: CalendarCheck },
        { title: 'Reports', href: '/reports', icon: BarChart3 },
        { title: 'Settings', href: '/settings', icon: Settings },
      ],
    },
  ],

  manager: [
    {
      title: ' ',
      items: [
        { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Room Management',
      items: [
        { title: 'Rooms', href: '/rooms', icon: BedDouble },
        { title: 'Room Status', href: '/room-status', icon: Sparkles },
      ],
    },
    {
      title: 'Booking Management',
      items: [
        { title: 'All Bookings', href: '/bookings', icon: Calendar },
        { title: 'Booking Reports', href: '/reports', icon: FileText },
      ],
    },
    {
      title: 'Customer Management',
      items: [
        { title: 'Customer List', href: '/guests', icon: UserCheck },
      ],
    },
    {
      title: 'Staff Management',
      items: [
        { title: 'Staff List', href: '/staff', icon: Users },
        { title: 'Attendance', href: '/attendance', icon: UserCheck },
      ],
    },
    {
      title: 'Vendor Management',
      items: [
        { title: 'Vendor List', href: '/vendors', icon: Truck },
        { title: 'Vendor Bills', href: '/inventory', icon: FileText },
      ],
    },
    {
      title: 'Reports',
      items: [
        { title: 'Daily Report', href: '/reports', icon: BarChart3 },
        { title: 'Monthly Report', href: '/monthlyreports', icon: BarChart3 },
      ],
    },
    {
      title: 'Settings',
      items: [
        { title: 'Profile', href: '/profile', icon: User },
        { title: 'Settings', href: '/settings', icon: Settings },
      ],
    },
  ],

  receptionist: [
    {
      title: ' ',
      items: [
        { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Front Desk',
      items: [
        { title: 'New Booking', href: '/bookings/new', icon: Calendar },
        { title: 'Check-in', href: '/check-in', icon: LogIn },
        { title: 'Check-out', href: '/check-out', icon: LogOut },
      ],
    },
    {
      title: 'Guest Management',
      items: [
        { title: 'Customer List', href: '/guests', icon: UserCheck },
      ],
    },
    {
      title: 'Finance',
      items: [
        { title: 'Payments', href: '/payments', icon: IndianRupee },
      ],
    },
    {
      title: 'Settings',
      items: [
        { title: 'Profile', href: '/profile', icon: User },
      ],
    },
  ],

  staff: [
    {
      title: ' ',
      items: [
        { title: 'My Tasks', href: '/my-tasks', icon: ClipboardList },
        { title: 'Room Status', href: '/room-status', icon: BedDouble },
        { title: 'Attendance', href: '/attendance', icon: Clock },
      ],
    },
  ],

  vendor: [
    {
      title: ' ',
      items: [
        { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Order Control',
      items: [
        { title: 'My Orders', href: '/my-orders', icon: Package },
        { title: 'Order History', href: '/order-history', icon: FileText },
        { title: 'Upload Invoice', href: '/upload-invoice', icon: Upload },
        { title: 'Payment Status', href: '/payment-status', icon: IndianRupee },
      ],
    },
    {
      title: ' ',
      items: [
        { title: 'Profile', href: '/profile', icon: User },
      ],
    },
  ],

  restaurant_admin: [
    {
      title: ' ',
      items: [
        { title: 'Dashboard', href: '/restaurant/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Service Management',
      items: [
        { title: 'Order Management', href: '/restaurant/orders', icon: ClipboardList },
        { title: 'Menu Management', href: '/restaurant/menu', icon: UtensilsCrossed },
        { title: 'Tables & Reservations', href: '/restaurant/tables', icon: Calendar },
        { title: 'Offers & Promotions', href: '/restaurant/offers', icon: Sparkles },
      ],
    },
    {
      title: 'Operations',
      items: [
        { title: 'Inventory / Stock', href: '/restaurant/inventory', icon: Boxes },
        { title: 'Staff Management', href: '/restaurant/staff', icon: Users },
        { title: 'Attendance', href: '/restaurant/attendance', icon: Clock },
        { title: 'Leaves', href: '/restaurant/leaves', icon: Calendar },
        { title: 'Payroll', href: '/restaurant/payroll', icon: IndianRupee },
        { title: 'Billing & Payments', href: '/restaurant/billing', icon: IndianRupee },
      ],
    },
    {
      title: 'Insights & CRM',
      items: [
        { title: 'Reports & Analytics', href: '/restaurant/reports', icon: BarChart3 },
        { title: 'Customer CRM', href: '/restaurant/customers', icon: UserCheck },
        { title: 'Notifications', href: '/restaurant/notifications', icon: Bell },
      ],
    },
    {
      title: 'Configuration',
      items: [
        { title: 'Settings', href: '/restaurant/settings', icon: Settings },
      ],
    },
  ],
  hr: [
    {
      title: ' ',
      items: [
        { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Human Resources',
      items: [
        { title: 'Staff List', href: '/staff', icon: Users },
        { title: 'Attendance', href: '/attendance', icon: UserCheck },
        { title: 'Reports', href: '/reports', icon: BarChart3 },
      ],
    },
    {
      title: 'Settings',
      items: [
        { title: 'Profile', href: '/profile', icon: User },
        { title: 'Settings', href: '/settings', icon: Settings },
      ],
    },
  ],
};

// ✅ ROLE LABEL UPDATE
export const getRoleLabel = (role: UserRole): string => {
  const labels: Record<UserRole, string> = {
    super_admin: 'Super Admin',
    hotel_admin: 'Hotel Admin',
    restaurant_admin: 'Restaurant Admin',
    manager: 'Manager',
    receptionist: 'Receptionist',
    staff: 'Staff',
    vendor: 'Vendor',
    hr: 'HR Manager',
  };
  return labels[role];
};
