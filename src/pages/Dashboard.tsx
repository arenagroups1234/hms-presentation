import { useAuthStore } from '@/stores/authStore';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  Calendar,
  BedDouble,
  Users,
  IndianRupee,
  TrendingUp,
  LogIn,
  LogOut,
  AlertCircle,
} from 'lucide-react';
import {
  mockDashboardStats,
  mockBookings,
  mockRooms,
  revenueChartData,
  occupancyChartData,
  roomTypeDistribution,
} from '@/data/mockData';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { getRoleLabel } from '@/config/navigation';
import ManagerDashboard from '@/components/dashboard/ManagerDashboard';
import ReceptionistDashboard from '@/components/dashboard/ReceptionistDashboard';
import VendorDashboard from '@/components/dashboard/VendorDashboard';
import StaffDashboard from '@/components/dashboard/StaffDashboard';
import HotelAdminDashboard from '@/components/dashboard/HotelAdminDashboard';
import RestaurantDashboard from '@/pages/Restaurant/Dashboard';

export default function Dashboard() {
  const { user } = useAuthStore();

  const renderDashboardByRole = () => {
    switch (user?.role) {
      case 'hotel_admin':
        return <HotelAdminDashboard />;
      case 'restaurant_admin':
        return <RestaurantDashboard />;
      case 'manager':
        return <ManagerDashboard />;
      case 'receptionist':
        return <ReceptionistDashboard />;
      case 'vendor':
        return <VendorDashboard />;
      case 'staff':
        return <StaffDashboard />;
      default:
        // Default view if no specific role dashboard is found
        return <HotelAdminDashboard />;
    }
  };

  return (
    <div className="space-y-6 p-2 sm:p-4 text-slate-800 dark:text-slate-100 animate-fade-in    dark:bg-slate-950/50 bg-blue-100">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'User'}!`}
        description={`You're logged in as ${getRoleLabel(user?.role || 'hotel_admin')}. Here's what's happening today.`}
      />

      {renderDashboardByRole()}
    </div>
  );
}
