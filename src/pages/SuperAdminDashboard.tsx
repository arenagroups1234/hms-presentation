'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  Building2, Users, IndianRupee, AlertCircle, Star, Plus, TrendingUp,
  Filter, Download, RefreshCw, CreditCard, Settings, Clock, UserCog, Utensils, UserCheck,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import PlanManagement, { Plan } from '@/components/plans/PlanManagement';
import HotelReviewModal from '@/components/hotels/HotelReviewModal';
import { getSuperAdminDashboard } from '../services/dashboardService';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import {motion} from 'framer-motion'





interface DashboardData {
  total_organizations: number;
  total_hotels: number;
  total_restaurants: number;
  total_owners: number;
  total_hotel_admins: number;
  total_restaurant_admins: number;
  total_subscription_plans: number;
  total_revenue: string;
  org_growth_rate: number;
  hotel_growth_rate: number;
  restaurant_growth_rate: number;
  revenue_growth_rate: number;
  hotel_admin_growth_rate: number;
  restaurant_admin_growth_rate: number;
  total_owners_growth_rate: number;
  owner_growth_rate: number;
  plan_growth_rate: number;
}

// --- Types ---
interface Hotel {
  id: string;
  name: string;
  revenue: number;
  occupancyRate: number;
  totalRooms: number;
  location: string;
  status: 'active' | 'inactive' | 'pending';
  joinedDate: string;
  plan?: string;
  email?: string;
  phone?: string;
}

interface Alert {
  id: string;
  type: 'subscription' | 'payment' | 'system';
  message: string;
  severity: 'high' | 'medium' | 'low';
  timestamp: string;
  hotelName?: string;
}

// --- Mock Data ---
const STATS = {
  totalOrganizations: 42,
  totalOrgOwners: 45,
  totalHotels: 156,
  totalHotelAdmins: 168,
  totalRestaurants: 84,
  totalRestaurantAdmins: 92,
  totalPlans: 3,
  activeHotels: 142,
  inactiveHotels: 14,
  occupancyRate: 78.5,
  revenueMTD: 2847500,
  revenueAllTime: 45280000,
  paymentAlerts: 12,
  mrr: 685567,
  arr: 8226804,
  expiringSoon: 12
};

const REVENUE_DATA = [
  { month: 'Jan', revenue: 3200000, bookings: 1200 },
  { month: 'Feb', revenue: 3500000, bookings: 1350 },
  { month: 'Mar', revenue: 3800000, bookings: 1500 },
  { month: 'Apr', revenue: 3600000, bookings: 1400 },
  { month: 'May', revenue: 4200000, bookings: 1650 },
  { month: 'Jun', revenue: 4500000, bookings: 1800 },
  { month: 'Jul', revenue: 4800000, bookings: 1950 },
  { month: 'Aug', revenue: 4600000, bookings: 1850 },
  { month: 'Sep', revenue: 4400000, bookings: 1750 },
  { month: 'Oct', revenue: 4700000, bookings: 1900 },
  { month: 'Nov', revenue: 4900000, bookings: 2000 },
  { month: 'Dec', revenue: 5200000, bookings: 2200 },
];

const INITIAL_PLANS: Plan[] = [
  { id: '1', name: 'Starter', price: 1999, yearlyPrice: 19990, hotels: 45, features: ['Up to 10 rooms', 'Basic booking', 'Email support', '1 staff user'] },
  { id: '2', name: 'Growth', price: 4999, yearlyPrice: 49990, hotels: 78, features: ['Up to 50 rooms', 'POS included', 'WhatsApp integration', '5 staff users', 'Priority support'], popular: true },
  { id: '3', name: 'Pro', price: 9999, yearlyPrice: 99990, hotels: 33, features: ['Unlimited rooms', 'Channel manager', 'API access', 'Unlimited staff', 'Dedicated manager'] }
];

const ALERTS: Alert[] = [
  { id: '1', type: 'subscription', message: 'Subscription expires in 3 days', severity: 'high', timestamp: '2024-01-15T10:30:00Z', hotelName: 'Grand Plaza Hotel' },
  { id: '2', type: 'payment', message: 'Payment pending for 5 days', severity: 'high', timestamp: '2024-01-14T16:45:00Z', hotelName: 'Seaside Resort' },
  { id: '3', type: 'subscription', message: 'Subscription expires in 7 days', severity: 'medium', timestamp: '2024-01-13T09:20:00Z', hotelName: 'Mountain View Lodge' },
  { id: '4', type: 'system', message: 'System maintenance scheduled', severity: 'low', timestamp: '2024-01-12T14:00:00Z' },
];

const RECENT_ACTIVITIES = [
  { id: 1, user: 'John Doe', action: 'Created new hotel', entity: 'Oceanic Hotels', time: '2 hours ago', icon: Building2, color: 'text-blue-500' },
  { id: 2, user: 'Sarah Smith', action: 'Approved subscription', entity: 'Starter Plan', time: '4 hours ago', icon: CreditCard, color: 'text-emerald-500' },
  { id: 3, user: 'System', action: 'Backup completed', entity: 'Database', time: '6 hours ago', icon: RefreshCw, color: 'text-purple-500' },
  { id: 4, user: 'Mike Ross', action: 'Rejected hotel request', entity: 'Budget Inn', time: 'yesterday', icon: AlertCircle, color: 'text-red-500' },
];

const TOP_HOTELS: Hotel[] = [
  { id: '1', name: 'Grand Plaza Hotel', revenue: 850000, occupancyRate: 92, totalRooms: 120, location: 'New York', status: 'active', joinedDate: '2023-01-15', plan: 'Pro' },
  { id: '2', name: 'Seaside Resort', revenue: 720000, occupancyRate: 88, totalRooms: 80, location: 'Miami', status: 'active', joinedDate: '2023-03-20', plan: 'Growth' },
  { id: '3', name: 'Mountain View Lodge', revenue: 680000, occupancyRate: 85, totalRooms: 60, location: 'Denver', status: 'active', joinedDate: '2023-02-10', plan: 'Growth' },
  { id: '4', name: 'City Center Inn', revenue: 590000, occupancyRate: 82, totalRooms: 100, location: 'Chicago', status: 'active', joinedDate: '2023-04-05', plan: 'Starter' },
  { id: '5', name: 'Luxury Suites', revenue: 540000, occupancyRate: 79, totalRooms: 45, location: 'Los Angeles', status: 'active', joinedDate: '2023-05-12', plan: 'Starter' },
];

const NEW_HOTELS: Hotel[] = [
  { id: '6', name: 'The Royal Palace', revenue: 0, occupancyRate: 0, totalRooms: 200, location: 'Las Vegas', status: 'pending', joinedDate: '2024-01-10', email: 'manager@royalpalace.com', phone: '+1 555-0123' },
  { id: '7', name: 'Ocean Breeze Hotel', revenue: 0, occupancyRate: 0, totalRooms: 150, location: 'San Diego', status: 'pending', joinedDate: '2024-01-08', email: 'info@oceanbreeze.com' },
  { id: '8', name: 'Downtown Business Hotel', revenue: 0, occupancyRate: 0, totalRooms: 180, location: 'Houston', status: 'pending', joinedDate: '2024-01-05' },
];

// --- Utilities ---
const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
}).format(amount);

// --- Simple Components ---
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border shadow-sm ${className}`}>{children}</div>
);

const Badge = ({ type, text }: { type: 'success' | 'warning' | 'danger' | 'neutral'; text: string }) => {
  const styles = {
    success: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
    warning: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
    danger: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    neutral: 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300'
  };
  return <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${styles[type]}`}>{text}</span>;
};

interface StatCardProps {
  title: string;
  value: string | number | undefined;
  sub?: string;
  icon: React.ReactNode;
  growth?: number;
  trend?: string;
  trendUp?: boolean;
  accent?: boolean;
}

const StatCard = ({ title, value, sub, icon, trend, trendUp, accent }: StatCardProps) => (
  <Card className="p-6 hover:shadow-md hover:-translate-y-[1px] transition-all duration-200 ease-in-out h-full">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-slate-400">{title}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        {sub && <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">{sub}</p>}
        {trend && (
          <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
            <TrendingUp className={`w-4 h-4 ${!trendUp && 'rotate-180'}`} />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <div className={`p-2.5 rounded-xl ${accent ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400' : 'bg-orange-500/90 text-orange-50'}`}>
        {icon}
      </div>
    </div>
  </Card>
);




// --- Main Dashboard ---
export default function SuperAdminDashboard() {
  const [dateRange, setDateRange] = useState('last30days');
  const [refreshing, setRefreshing] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // 🔥 API CALL
  const fetchData = async () => {
    try {
      const res = await getSuperAdminDashboard();
      setData(res);
      console.log(res)
    } catch (err) {
      console.error('Dashboard Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleHotelApprove = (hotelId: string, planId: string, notes: string) => {
    console.log('Approved:', { hotelId, planId, notes });
    // API call here
  };

  const handleHotelReject = (hotelId: string, reason: string) => {
    console.log('Rejected:', { hotelId, reason });
    // API call here
  };

  const handlePlanSave = (updatedPlans: Plan[]) => {
    setPlans(updatedPlans);
  };

  const handleExport = () => {
    if (!data && !STATS) return;
    
    const summaryData = [
      { Category: 'Total Organizations', Value: data?.total_organizations || 0 },
      { Category: 'Total Hotels', Value: data?.total_hotels || 0 },
      { Category: 'Total Restaurants', Value: data?.total_restaurants || 0 },
      { Category: 'Subscription Plans', Value: data?.total_subscription_plans || 0 },
      { Category: 'Total Revenue', Value: data?.total_revenue || 0 },
      { Category: 'Active Hotels', Value: STATS.activeHotels },
      { Category: 'MRR', Value: STATS.mrr },
    ];

    const csvContent = 
      "SUMMARY STATISTICS\n" +
      Object.keys(summaryData[0]).join(',') + "\n" +
      summaryData.map(row => Object.values(row).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Dashboard_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background p-2 sm:p-6 text-foreground">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Super Admin Dashboard</h1>
          <p className="text-gray-600 dark:text-slate-400 mt-1">System-wide overview and management</p>
        </div>
        <div className="flex items-center gap-3">
          <Select 
            value={dateRange}
            onValueChange={setDateRange}
          >
            <SelectTrigger className='dark:bg-slate-800 dark:border-slate-700'>
              <SelectValue placeholder="Select a duration" /> </SelectTrigger>
            <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
              <SelectItem value="last30days" className="dark:focus:bg-slate-800">Last 30 Days</SelectItem>
              <SelectItem value="today" className="dark:focus:bg-slate-800">Today</SelectItem>
              <SelectItem value="last7days" className="dark:focus:bg-slate-800">Last 7 Days</SelectItem>
              <SelectItem value="thisMonth" className="dark:focus:bg-slate-800">This Month</SelectItem>
            </SelectContent>
          </Select>
          <Button variant='secondary' onClick={handleRefresh} className={`py-2 px-3 border border-gray-300 dark:border-slate-700 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-800 `}>
            <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-slate-400 ${refreshing ? 'animate-spin' : ''}`} />
          </Button>
          <Button className="" onClick={handleExport}>
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>
      </div>

      {/* Primary Stats - Navigation Based */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8"
      >
        <motion.div variants={itemVariants} className="h-full">
          <StatCard title="Organizations" value={data?.total_organizations}  sub="Total registered" icon={<Building2 className="w-5 h-5" strokeWidth={1.5} />}  growth={data?.org_growth_rate || 0} />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <StatCard title="Hotels" value={data?.total_hotels} sub="Total properties" icon={<Building2 className="w-5 h-5" strokeWidth={1.5} />} growth={data?.hotel_growth_rate || 0} />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <StatCard title="Restaurants" value={data?.total_restaurants} sub="Active outlets" icon={<Utensils className="w-5 h-5" strokeWidth={1.5} />} growth={data?.restaurant_growth_rate || 0} />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <StatCard title="Hotel Admins" value={data?.total_hotel_admins} sub="Active accounts" icon={<UserCheck className="w-5 h-5" strokeWidth={1.5} />} growth={data?.hotel_admin_growth_rate || 0} />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <StatCard title="Subscription Plans" value={data?.total_subscription_plans} sub="Active plan types" icon={<CreditCard className="w-5 h-5" strokeWidth={1.5} />} />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <StatCard title="Total Revenue" value={`₹ ${data?.total_revenue}`} sub={`All time: ${formatCurrency(STATS.revenueAllTime)}`} icon={<IndianRupee className="w-5 h-5" strokeWidth={1.5} />} growth={data?.revenue_growth_rate || 0}/>
        </motion.div>
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="p-2">
          <div className="flex items-center justify-between mb-6 p-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Revenue Trend</h3>
            <span className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 bg-orange-50/50 dark:bg-orange-900/10 transition-all duration-300 p-2 rounded-sm"><Filter className="w-4 h-4" /> Monthly</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={REVENUE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" className="dark:opacity-10" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/1000000}M`} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', backgroundColor: 'var(--card)' }} labelStyle={{ color: 'var(--foreground)' }} formatter={(v: number) => formatCurrency(v)} />
              <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="">
          <div className="flex items-center justify-between mb-6 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Booking Trend</h3>
            <span className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 bg-orange-50/50 dark:bg-orange-900/10 transition-all duration-300 p-2 rounded-sm"><Filter className="w-4 h-4" /> Monthly</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={REVENUE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" className="dark:opacity-10" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', backgroundColor: 'var(--card)' }} labelStyle={{ color: 'var(--foreground)' }} />
              <Bar dataKey="bookings" fill="#f97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Alerts & Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">System Alerts</h3>
            <Button variant='link' className="dark:text-orange-400">View All</Button>
          </div>
          <div className="space-y-3">
            {ALERTS.map((alert) => (
              <div key={alert.id} className="flex items-start gap-4 p-4 rounded-lg border border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-all duration-200 ease-in-out hover:shadow-sm">
                <div className={`p-2 rounded-lg ${alert.type === 'subscription' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' : alert.type === 'payment' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'}`}>
                  {alert.type === 'subscription' ? <Clock className="w-5 h-5" /> : alert.type === 'payment' ? <AlertCircle className="w-5 h-5" /> : <Settings className="w-5 h-5" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{alert.message}</p>
                      {alert.hotelName && <p className="text-sm text-gray-500 dark:text-slate-400">{alert.hotelName}</p>}
                    </div>
                    <Badge type={alert.severity === 'high' ? 'danger' : alert.severity === 'medium' ? 'warning' : 'neutral'} text={alert.severity} />
                  </div>
                  <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">{new Date(alert.timestamp).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activities</h3>
            <Button variant='link' className="dark:text-orange-400">Activity Log</Button>
          </div>
          <div className="space-y-6">
            {RECENT_ACTIVITIES.map((activity) => (
              <div key={activity.id} className="flex gap-4 relative">
                <div className={cn("mt-1 p-2 rounded-full bg-muted/50", activity.color)}>
                  <activity.icon className="w-4 h-4" />
                </div>
                <div className="flex-1 border-b border-border/50 pb-4 last:border-0">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-sm font-medium text-foreground">
                      {activity.user} <span className="text-muted-foreground font-normal">{activity.action}</span> {activity.entity}
                    </p>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">{activity.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[10px] text-muted-foreground">Successful</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Subscription Plans - External Component */}
      <div className="mb-8">
        {/* MRR Stats */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
        >
          <motion.div variants={itemVariants} className="h-full">
            <Card className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-5 text-white hover:shadow-md hover:-translate-y-[1px] transition-all duration-200 ease-in-out h-full">
              <p className="text-purple-100 text-sm font-medium">Monthly Recurring Revenue</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(STATS.mrr)}</p>
              <p className="text-purple-100 text-xs mt-2">+12% from last month</p>
            </Card>
          </motion.div>
          <motion.div variants={itemVariants} className="h-full">
            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-5 text-white hover:shadow-md hover:-translate-y-[1px] transition-all duration-200 ease-in-out h-full">
              <p className="text-blue-100 text-sm font-medium">Annual Recurring Revenue</p>
              <p className="text-2xl font-bold mt-1">₹{(STATS.arr/1000000).toFixed(2)}M</p>
              <p className="text-blue-100 text-xs mt-2">Projected for year</p>
            </Card>
          </motion.div>
          <motion.div variants={itemVariants} className="h-full">
            <Card className="p-5 flex flex-col justify-center hover:shadow-md hover:-translate-y-[1px] transition-all duration-200 ease-in-out h-full">
              <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Active Subscriptions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">156</p>
              <p className="text-emerald-600 dark:text-emerald-400 text-xs mt-2 font-medium">142 paid, 14 trial</p>
            </Card>
          </motion.div>
          <motion.div variants={itemVariants} className="h-full">
            <Card className="p-5 flex flex-col justify-center hover:shadow-md hover:-translate-y-[1px] transition-all duration-200 ease-in-out h-full">
              <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Expiring This Month</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{STATS.expiringSoon}</p>
              <p className="text-orange-600 dark:text-orange-400 text-xs mt-2 font-medium">Needs attention</p>
            </Card>
          </motion.div>
        </motion.div>

        {/* Plan Management Component */}
        <PlanManagement plans={plans} onSave={handlePlanSave} />
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-xs text-gray-400 dark:text-slate-500">
        HotelHub Super Admin Dashboard • v2.0 • Last synced: {new Date().toLocaleTimeString()}
      </div>

      {/* Modals */}
      {selectedHotel && (
        <HotelReviewModal 
          hotel={selectedHotel}
          plans={plans}
          onClose={() => setSelectedHotel(null)}
          onApprove={handleHotelApprove}
          onReject={handleHotelReject}
        />
      )}
    </div>
  );
}