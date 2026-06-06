import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Building2, Users, Utensils, UserCog, TrendingUp, Download, RefreshCw, 
  Hotel, ArrowUpRight, ArrowDownRight, LayoutDashboard, BarChart3, Clock,
  LayoutGrid, Gauge, Plus, Loader2, IndianRupee, ShieldCheck
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import apiClient from '@/api/client';
import { Button } from '@/components/ui/button';

// --- Types ---
interface DashboardData {
  overview: {
    total_hotels: number;
    total_restaurants: number;
    total_staff: number;
    total_admins: number;
  };
  activities: {
    active_bookings: number;
    pending_restaurant_orders: number;
  };
  revenue: {
    total_revenue: number;
    pending_revenue: number;
    issued_invoices_count: number;
  };
  approvals_needed: {
    pending_leaves: number;
    pending_tasks: number;
  };
}

// --- Components ---
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-xl border border-gray-200 shadow-sm ${className}`}>{children}</div>
);

const StatCard = ({ title, value, sub, icon, trend, trendUp, colorClass }: any) => (
  <Card className="p-6 h-full dark:bg-slate-800">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-slate-100">{title}</p>
        <div className="flex items-baseline gap-2 mt-1">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          {trend && (
            <span className={`flex items-center text-xs font-medium ${trendUp ? 'text-emerald-600' : 'text-red-600'}`}>
              {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {trend}
            </span>
          )}
        </div>
        {sub && <p className="text-xs text-gray-400 mt-1 dark:text-slate-200">{sub}</p>}
      </div>
      <div className={`p-3 rounded-xl ${colorClass}`}>
        {icon}
      </div>
    </div>
  </Card>
);

const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
}).format(amount);

export default function OrganizationDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const fetchDashboardData = async () => {
    try {
      setRefreshing(true);
      const response = await apiClient.get('/owner/dashboard/');
      setData(response.data);
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      const detail = error.response?.data?.detail || '';
      
      if (detail.includes('Plan Access Denied')) {
        toast({ 
          title: 'Reports Locked', 
          description: 'Your current plan does not include the reports service. Please upgrade to view analytics.', 
          variant: 'default' 
        });
      } else {
        toast({ title: 'Error', description: 'Failed to load dashboard data', variant: 'destructive' });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  const overview = data?.overview || { total_hotels: 0, total_restaurants: 0, total_staff: 0, total_admins: 0 };
  const revenue = data?.revenue || { total_revenue: 0, pending_revenue: 0, issued_invoices_count: 0 };
  const activities = data?.activities || { active_bookings: 0, pending_restaurant_orders: 0 };

  const DISTRIBUTION_DATA = [
    { name: 'Hotels', value: overview.total_hotels, color: '#8b5cf6' },
    { name: 'Restaurants', value: overview.total_restaurants, color: '#ec4899' },
  ];

  return (
    <motion.div 
      className="sm:p-6 space-y-8 max-w-[1600px] mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight dark:text-slate-100">Organization Dashboard</h1>
          <p className="text-gray-500 dark:text-slate-300 mt-1">Real-time overview of your multi-property business</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={fetchDashboardData}
            disabled={refreshing}
            className={`px-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors ${refreshing ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <RefreshCw className={`w-5 h-5 text-gray-600 ${refreshing ? 'animate-spin' : ''}`} />
          </Button>
          <Button className="">
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div variants={itemVariants} className="h-full">
        <StatCard 
          title="Total Hotels" 
          value={overview.total_hotels} 
          sub={`Managing ${overview.total_hotels} properties`} 
          icon={<Hotel className="w-6 h-6" />} 
          colorClass="bg-blue-50 text-blue-600"
        />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">

        <StatCard 
          title="Total Restaurants" 
          value={overview.total_restaurants} 
          sub={`Active dining outlets`} 
          icon={<Utensils className="w-6 h-6" />} 
          colorClass="bg-pink-50 text-pink-600"
        />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">

        <StatCard 
          title="Eco Staff" 
          value={overview.total_staff} 
          sub="Total ecosystem employees" 
          icon={<Users className="w-6 h-6" />} 
          colorClass="bg-purple-50 text-purple-600"
        />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
        <StatCard 
          title="Total Revenue" 
          value={formatCurrency(revenue.total_revenue)} 
          sub={`From ${revenue.issued_invoices_count} invoices`} 
          icon={<TrendingUp className="w-6 h-6" />} 
          colorClass="bg-emerald-50 text-emerald-600"
        />
        </motion.div>
      </div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Analytics Highlights */}
        <Card className="lg:col-span-2 p-4 sm:p-8 dark:bg-slate-700">
           <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Ecosystem Activity</h3>
              <Badge variant="outline" className="rounded-full bg-slate-50 border-slate-200 dark:text-slate-700">Live Updates</Badge>
           </div>
           
           <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <motion.div variants={itemVariants} className="p-6 rounded-3xl bg-blue-50 border border-blue-100 flex flex-col gap-4">
                 <div className="p-3 bg-white rounded-2xl w-fit shadow-sm"><Calendar className="w-6 h-6 text-blue-600" /></div>
                 <div>
                    <p className="text-2xl font-black text-blue-900">{activities.active_bookings}</p>
                    <p className="text-sm font-bold text-blue-700/70 uppercase tracking-wider">Active Bookings</p>
                 </div>
              </motion.div>
              
              <motion.div variants={itemVariants} className="p-6 rounded-3xl bg-pink-50 border border-pink-100 flex flex-col gap-4">
                 <div className="p-3 bg-white rounded-2xl w-fit shadow-sm"><UtensilsCrossed className="w-6 h-6 text-pink-600" /></div>
                 <div>
                    <p className="text-2xl font-black text-pink-900">{activities.pending_restaurant_orders}</p>
                    <p className="text-sm font-bold text-pink-700/70 uppercase tracking-wider">Pending Orders</p>
                 </div>
              </motion.div>

              <motion.div variants={itemVariants} className="p-6 rounded-3xl bg-emerald-50 border border-emerald-100 flex flex-col gap-4">
                 <div className="p-3 bg-white rounded-2xl w-fit shadow-sm"><IndianRupee className="w-6 h-6 text-emerald-600" /></div>
                 <div>
                    <p className="text-2xl font-black text-emerald-900">{formatCurrency(revenue.pending_revenue)}</p>
                    <p className="text-sm font-bold text-emerald-700/70 uppercase tracking-wider">Pending Dues</p>
                 </div>
              </motion.div>

              <motion.div variants={itemVariants} className="p-6 rounded-3xl bg-purple-50 border border-purple-100 flex flex-col gap-4">
                 <div className="p-3 bg-white rounded-2xl w-fit shadow-sm"><Clock className="w-6 h-6 text-purple-600" /></div>
                 <div>
                    <p className="text-2xl font-black text-purple-900">{data?.approvals_needed?.pending_leaves || 0}</p>
                    <p className="text-sm font-bold text-purple-700/70 uppercase tracking-wider">Pending Approvals</p>
                 </div>
              </motion.div>
           </motion.div>
        </Card>

        {/* Distribution Chart */}
        <Card className="p-4 sm:p-6 dark:bg-slate-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100 mb-2">Property Distribution</h3>
          <p className="text-sm text-gray-500 mb-8 dark:text-slate-300">Asset breakdown by category</p>
          <div className="h-[250px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DISTRIBUTION_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {DISTRIBUTION_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-gray-900 dark:text-slate-100">{overview.total_hotels + overview.total_restaurants}</span>
              <span className="text-xs text-gray-500 dark:text-slate-200">Total Units</span>
            </div>
          </div>
          <div className="space-y-4 mt-6">
            {DISTRIBUTION_DATA.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-gray-600  dark:text-slate-200">{item.name}</span>
                </div>
                <span className="text-sm font-bold text-gray-900 dark:text-slate-100">{item.value} Units</span>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Quick Links / Actions */}
      <motion.div >
        <Card className="p-4 sm:p-8 dark:bg-slate-800">
          <h3 className="text-lg font-bold text-gray-900 mb-6 dark:text-slate-100">Quick Management</h3>
          <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div variants={itemVariants} className="h-full">
            <QuickActionCard 
              title="Add New Hotel" 
              desc="Expand your ecosystem with a new property" 
              icon={<Plus className="w-5 h-5" />} 
              onClick={() => navigate('/hotels')}
              colorClass="bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-100"
            />
            </motion.div>
            <motion.div variants={itemVariants} className="h-full">
            <QuickActionCard 
              title="New Restaurant" 
              desc="Register a new dining outlet in your network" 
              icon={<Plus className="w-5 h-5" />} 
              onClick={() => navigate('/restaurants')}
              colorClass="bg-pink-50 text-pink-700 hover:bg-pink-100 border-pink-100"
            />
            </motion.div>
            <motion.div variants={itemVariants} className="h-full">
            <QuickActionCard 
              title="Manage Roles" 
              desc="Define permissions for your ecosystem staff" 
              icon={<UserCog className="w-5 h-5" />} 
              onClick={() => navigate('/role-management')}
              colorClass="bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-100"
            />
            </motion.div>
          </motion.div>
        </Card>
      </motion.div>
    </motion.div>
  );
}


function QuickActionCard({ title, desc, icon, onClick, colorClass }: any) {
  return (
    <button 
      onClick={onClick}
      className={`p-6 rounded-3xl border text-left transition-all group h-full ${colorClass}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-white/50 rounded-2xl group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <ArrowUpRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <p className="font-black text-base mb-1">{title}</p>
      <p className="text-xs opacity-70 leading-relaxed font-medium">{desc}</p>
    </button>
  );
}

function Badge({ children, variant, className }: any) {
  return (
    <span className={`px-2 py-1 text-[10px] font-bold uppercase rounded-md ${className}`}>
      {children}
    </span>
  );
}

function Calendar(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  );
}

function UtensilsCrossed(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8" />
      <path d="M2 22 11 12" />
      <path d="M15 15 2 22" />
      <path d="M9 18H2v-3" />
      <path d="M21 2v5h-7" />
    </svg>
  );
}