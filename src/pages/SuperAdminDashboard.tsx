'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  Building2, Users, IndianRupee, AlertCircle, Star, Plus, TrendingUp,
  Filter, Download, RefreshCw, CreditCard, Settings, Clock, UserCog, Utensils, UserCheck,
  Loader2, BedDouble
} from 'lucide-react';
import { cn } from '@/lib/utils';
import PlanManagement, { Plan } from '@/components/plans/PlanManagement';
import HotelReviewModal from '@/components/hotels/HotelReviewModal';
import { useToast } from '@/hooks/use-toast';
import { getSuperAdminDashboard } from '@/services/dashboardService';
import apiClient from '@/api/client';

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
  total_hotels: number;
  total_hotel_admins: number;
  total_inactive_users: number;
  total_subscription_plans: number;
  total_revenue: string;
  hotel_growth_rate: number;
  revenue_growth_rate: number;
  hotel_admin_growth_rate: number;
  plan_growth_rate: number;
  inactive_user_growth_rate: number;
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

// --- Utilities ---
const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
}).format(amount);

// --- Simple Components ---
const Card = ({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) => (
  <div onClick={onClick} className={`bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-border shadow-sm hover:shadow-md transition-all duration-200 ${className}`}>{children}</div>
);

const Badge = ({ type, text }: { type: 'success' | 'warning' | 'danger' | 'neutral'; text: string }) => {
  const styles = {
    success: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100',
    warning: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-100',
    danger: 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 border border-rose-100',
    neutral: 'bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-300 border border-slate-100'
  };
  return <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${styles[type]}`}>{text}</span>;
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
  onClick?: () => void;
}

const StatCard = ({ title, value, sub, icon, trend, trendUp, accent, onClick }: StatCardProps) => (
  <Card 
    className={cn(
      "p-4 hover:shadow-md hover:-translate-y-[1px] transition-all duration-200 ease-in-out h-full flex flex-col justify-between bg-card",
      onClick ? "cursor-pointer hover:bg-muted/50" : ""
    )}
    onClick={onClick}
  >
    <div>
      {/* Top row: Title and Icon */}
      <div className="flex justify-between items-center gap-2 mb-2">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground truncate">{title}</p>
        <div className={`p-2 rounded-xl flex-shrink-0 ${accent ? 'bg-card border border-border text-orange-600' : 'bg-orange-600 text-white shadow-lg shadow-orange-100 dark:shadow-none'}`}>
          {icon}
        </div>
      </div>

      {/* Value (full width) */}
      <p className="text-xl sm:text-2xl xl:text-3xl font-black text-foreground">{value}</p>
      {sub && <p className="text-[10px] font-bold text-muted-foreground mt-1 truncate">{sub}</p>}
    </div>

    {trend && (
      <div className={`flex items-center gap-1 mt-2.5 text-sm font-medium ${trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
        <TrendingUp className={`w-4 h-4 ${!trendUp && 'rotate-180'}`} />
        <span>{trend}</span>
      </div>
    )}
  </Card>
);

// --- Main Dashboard ---
export default function SuperAdminDashboard() {
  const [dateRange, setDateRange] = useState('lifetime');
  const [refreshing, setRefreshing] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  const getChartData = () => {
    return chartData || [];
  };

  // 🔥 DATA FETCH FROM BACKEND API
  const fetchData = useCallback(async (range = dateRange, isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const responseData = await getSuperAdminDashboard(range);
      
      const metrics = responseData?.superadmin_metrics || {
        total_hotels: 0,
        total_hotel_admins: 0,
        total_inactive_users: 0,
        total_subscription_plans: 0,
        total_revenue: 0
      };

      const dashboardData: DashboardData = {
        total_hotels: metrics.total_hotels,
        total_hotel_admins: metrics.total_hotel_admins,
        total_inactive_users: metrics.total_inactive_users,
        total_subscription_plans: metrics.total_subscription_plans,
        total_revenue: metrics.total_revenue.toLocaleString('en-IN'),
        hotel_growth_rate: 0,
        revenue_growth_rate: 0,
        hotel_admin_growth_rate: 0,
        plan_growth_rate: 0,
        inactive_user_growth_rate: 0
      };

      setActivities([]);
      setChartData([]); // Default empty
      
      if (responseData?.revenue_overview && responseData.revenue_overview.length > 0) {
        setChartData(responseData.revenue_overview);
      }
      
      try {
        const notifsResponse = await apiClient.get('/communication/notifications/');
        if (notifsResponse.data && Array.isArray(notifsResponse.data)) {
          const authData = localStorage.getItem('hotel-auth-storage');
          let currentUser = null;
          if (authData) {
            try {
              currentUser = JSON.parse(authData)?.state?.user;
            } catch (err) {
              console.error('Error parsing auth data', err);
            }
          }
          const filteredData = currentUser
            ? notifsResponse.data.filter((n: any) => String(n.created_by) !== String(currentUser.id) && n.created_by_name !== currentUser.name)
            : notifsResponse.data;

          const mappedAlerts = filteredData.map((n: any) => ({
            id: String(n.id),
            type: 'subscription' as const,
            message: n.title + ': ' + n.message,
            severity: (n.level === 'warning' ? 'medium' : n.level === 'danger' ? 'high' : 'low') as any,
            timestamp: n.created_at || new Date().toISOString(),
            hotelName: n.hotel_name || undefined
          }));
          setAlerts(mappedAlerts);
        } else {
          setAlerts([]);
        }
      } catch (e) {
        console.warn("Could not fetch database alerts:", e);
        setAlerts([]);
      }
      
      setData(dashboardData);
      setPlans(INITIAL_PLANS);
    } catch (err) {
      console.error('Dashboard Error:', err);
    } finally {
      if (!isSilent) setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    fetchData(dateRange, false);
  }, [dateRange, fetchData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchData(dateRange, true);
      toast({
        title: "Data Refreshed",
        description: "Super Admin dashboard statistics updated in real-time.",
      });
    } catch (e) {
      console.error("Refresh failed:", e);
    } finally {
      setRefreshing(false);
    }
  };

  const handleHotelApprove = (hotelId: string, planId: string, notes: string) => {
    console.log('Approved:', { hotelId, planId, notes });
  };

  const handleHotelReject = (hotelId: string, reason: string) => {
    console.log('Rejected:', { hotelId, reason });
  };

  const handlePlanSave = (updatedPlans: Plan[]) => {
    setPlans(updatedPlans);
  };

  const handleExport = () => {
    if (!data) return;
    
    const summaryData = [
      { Category: 'Total Hotels', Value: data.total_hotels },
      { Category: 'Total Hotel Admins', Value: data.total_hotel_admins },
      { Category: 'Subscription Plans', Value: data.total_subscription_plans },
      { Category: 'Total Revenue', Value: data.total_revenue },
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

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs animate-pulse">Initializing HMS Intelligence...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 text-slate-800 dark:text-slate-100 animate-fade-in  bg-blue-100 dark:bg-slate-950/50">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 p-3 bg-white dark:bg-card rounded-2xl shadow-sm border border-slate-100 dark:border-border/40">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-gray-900 dark:text-white">SUPER ADMIN DASHBOARD</h1>
          <p className="text-xs text-gray-600 dark:text-slate-400 mt-0.5">System-wide overview and management</p>
        </div>
        <div className="flex items-center gap-3">
          <Select 
            value={dateRange}
            onValueChange={setDateRange}
          >
            <SelectTrigger className='dark:bg-slate-800 dark:border-slate-700 w-[180px]'>
              <SelectValue placeholder="Select a duration" /> </SelectTrigger>
            <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
              <SelectItem value="lifetime">Lifetime</SelectItem>
              <SelectItem value="thisMonth">This Month</SelectItem>
            </SelectContent>
          </Select>
          <Button variant='secondary' onClick={handleRefresh} className={`p-2 border border-gray-300 dark:border-slate-700 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-800 `}>
            <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-slate-400 ${refreshing ? 'animate-spin' : ''}`} />
          </Button>
          <Button className="font-bold" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Export Report</span>
          </Button>
        </div>
      </div>

      {/* Primary Stats */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4"
      >
        <motion.div variants={itemVariants} className="h-full">
          <StatCard 
            title="Total Hotels" 
            value={data?.total_hotels} 
            sub="Registered Properties" 
            icon={<Building2 className="w-5 h-5" />} 
            trend={data?.hotel_growth_rate ? `${data.hotel_growth_rate >= 0 ? '+' : ''}${data.hotel_growth_rate}%` : undefined} 
            trendUp={true} 
            onClick={() => navigate('/hotels')} 
          />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <StatCard 
            title="Active User" 
            value={data?.total_hotel_admins} 
            sub="Administrative Access" 
            icon={<UserCheck className="w-5 h-5" />} 
            trend={data?.hotel_admin_growth_rate ? `${data.hotel_admin_growth_rate >= 0 ? '+' : ''}${data.hotel_admin_growth_rate}%` : undefined} 
            trendUp={true} 
            onClick={() => navigate('/hotel-admins?status=Active')} 
          />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <StatCard 
            title="Inactive User" 
            value={data?.total_inactive_users} 
            sub="Pending Activation" 
            icon={<Users className="w-5 h-5" />} 
            trend={data?.inactive_user_growth_rate ? `${data.inactive_user_growth_rate >= 0 ? '+' : ''}${data.inactive_user_growth_rate}%` : undefined} 
            trendUp={data?.inactive_user_growth_rate ? data.inactive_user_growth_rate > 0 : false} 
            onClick={() => navigate('/hotel-admins?status=Inactive')} 
          />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <StatCard 
            title="Total Revenue" 
            value={`₹ ${data?.total_revenue}`} 
            sub="Platform Earnings" 
            icon={<IndianRupee className="w-5 h-5" />} 
            trend={data?.revenue_growth_rate ? `${data.revenue_growth_rate >= 0 ? '+' : ''}${data.revenue_growth_rate}%` : undefined} 
            trendUp={true} 
            onClick={() => navigate('/reports')} 
          />
        </motion.div>
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Revenue Intelligence</h3>
            <span className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground bg-muted/50 px-3 py-1 rounded-full border border-border"><Filter className="w-3 h-3" /> Monthly Analysis</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={getChartData()}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
              <YAxis stroke="#9ca3af" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/100000}L`} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(15,23,42,0.9)', backdropFilter: 'blur(10px)' }} 
                itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                labelStyle={{ color: '#94a3b8', fontSize: '10px', marginBottom: '4px' }}
                formatter={(v: number) => formatCurrency(v)} 
              />
              <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={4} dot={false} animationDuration={2000} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Booking Volume</h3>
            <span className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground bg-muted/50 px-3 py-1 rounded-full border border-border"><Filter className="w-3 h-3" /> Global Activity</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={getChartData()}>
              <defs>
                <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={1}/>
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
              <YAxis stroke="#9ca3af" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
              <Tooltip 
                 contentStyle={{ borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(15,23,42,0.9)', backdropFilter: 'blur(10px)' }} 
                 itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                 labelStyle={{ color: '#94a3b8', fontSize: '10px', marginBottom: '4px' }}
              />
              <Bar dataKey="bookings" fill="url(#colorBar)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Alerts & Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Critical Alerts</h3>
            <Button variant='ghost' className="text-primary font-black text-xs uppercase tracking-widest h-8">Resolve All</Button>
          </div>
          <div className="space-y-2">
            {alerts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-xs font-bold uppercase tracking-wider">
                No active alerts in system
              </div>
            ) : (
              alerts.map((alert) => (
                <div key={alert.id} className="flex items-start gap-3 p-2.5 rounded-xl bg-white dark:bg-card border border-slate-100 dark:border-border hover:bg-muted/50 transition-all cursor-pointer shadow-sm">
                  <div className={`p-2 rounded-xl ${alert.type === 'subscription' ? 'bg-purple-500/10 text-purple-500' : alert.type === 'payment' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                    {alert.type === 'subscription' ? <Clock className="w-5 h-5" /> : alert.type === 'payment' ? <AlertCircle className="w-5 h-5" /> : <Settings className="w-5 h-5" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div>
                        <p className="text-sm font-bold text-foreground">{alert.message}</p>
                        {alert.hotelName && <p className="text-xs font-medium text-muted-foreground">{alert.hotelName}</p>}
                      </div>
                      <Badge type={alert.severity === 'high' ? 'danger' : alert.severity === 'medium' ? 'warning' : 'neutral'} text={alert.severity} />
                    </div>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-2">{new Date(alert.timestamp).toLocaleDateString()} • {new Date(alert.timestamp).toLocaleTimeString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Live Activity</h3>
            <Button variant='ghost' className="text-primary font-black text-xs uppercase tracking-widest h-8">Full Log</Button>
          </div>
          <div className="space-y-2">
            {activities.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-xs font-bold uppercase tracking-wider">
                No recent activity logged
              </div>
            ) : (
              activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-2.5 rounded-xl bg-white dark:bg-card border border-slate-100 dark:border-border hover:bg-muted/50 transition-all cursor-pointer shadow-sm">
                  <div className={cn("p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800", activity.color)}>
                    <activity.icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-0.5">
                      <p className="text-sm font-bold text-foreground">
                        {activity.user} <span className="text-muted-foreground font-medium">{activity.action}</span> <span className="text-primary font-bold">{activity.entity}</span>
                      </p>
                      <span className="text-[10px] font-black uppercase text-muted-foreground whitespace-nowrap ml-4">{activity.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500/80">Verified</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Hotel Subscriptions Section */}
      <div className="mb-4">
        <PlanManagement plans={plans} onSave={handlePlanSave} />
      </div>

      {/* Footer */}
      <div className="mt-4 text-center text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground pb-4">
        HMS Cloud Intelligence Engine • v3.4.0 • Distributed via HotelMind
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
