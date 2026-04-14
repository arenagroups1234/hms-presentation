'use client';

import React, { useState, useCallback,useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  Building2, Users, IndianRupee, AlertCircle, Star, Plus, TrendingUp,
  Filter, Download, RefreshCw, CreditCard, Settings, Clock, UserCog, Utensils, UserCheck
} from 'lucide-react';
import PlanManagement, { Plan } from '@/components/plans/PlanManagement';
import HotelReviewModal from '@/components/hotels/HotelReviewModal';
import { getSuperAdminDashboard } from '../services/dashboardService';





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
  <div className={`bg-white rounded-xl border border-gray-200 shadow-sm ${className}`}>{children}</div>
);

const Badge = ({ type, text }: { type: 'success' | 'warning' | 'danger' | 'neutral'; text: string }) => {
  const styles = {
    success: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-red-100 text-red-700',
    neutral: 'bg-gray-100 text-gray-700'
  };
  return <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${styles[type]}`}>{text}</span>;
};

interface StatCardProps {
  title: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
  accent?: boolean;
  growth?: number;
}

const StatCard = ({ title, value, sub, icon, trend, trendUp, accent }: StatCardProps) => (
  <Card className="p-6 hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        {sub && <p className="text-sm text-gray-400 mt-1">{sub}</p>}
        {trend && (
          <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${trendUp ? 'text-emerald-600' : 'text-red-600'}`}>
            <TrendingUp className={`w-4 h-4 ${!trendUp && 'rotate-180'}`} />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <div className={`p-2.5 rounded-xl ${accent ? 'bg-orange-50 text-orange-600' : 'bg-gray-50 text-gray-500'}`}>
        {icon}
      </div>
    </div>
  </Card>
);




// --- Main Dashboard ---
export default function SuperAdminDashboard() {
  const [dateRange, setDateRange] = useState('last30days');
  const [refreshing, setRefreshing] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(INITIAL_PLANS);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [data, setData] = useState<DashboardData | null>(null); // 🔥 NEW
  const [loading, setLoading] = useState(true); // 🔥 NEW

  // 🔥 API CALL
  const fetchDashboard = async () => {
    try {
      const res = await getSuperAdminDashboard();
      setData(res);
    } catch (err) {
      console.error('Dashboard Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handlePlanSave = useCallback((newPlans: Plan[]) => {
    setPlans(newPlans);
    console.log('Plans updated:', newPlans);
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleHotelApprove = (hotelId: string, planId: string, notes: string) => {
    console.log('Approved:', { hotelId, planId, notes });
    // API call here
  };

  const handleHotelReject = (hotelId: string, reason: string) => {
    console.log('Rejected:', { hotelId, reason });
    // API call here
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Super Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">System-wide overview and management</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 bg-white"
          >
            <option value="last30days">Last 30 Days</option>
            <option value="today">Today</option>
            <option value="last7days">Last 7 Days</option>
            <option value="thisMonth">This Month</option>
          </select>
          <button onClick={handleRefresh} className={`p-2 border border-gray-300 rounded-lg hover:bg-gray-50 ${refreshing ? 'animate-spin' : ''}`}>
            <RefreshCw className="w-5 h-5 text-gray-600" />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Primary Stats - Navigation Based */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Organizations" value={data?.total_organizations}  sub="Total registered" icon={<Building2 className="w-5 h-5" strokeWidth={1.5} />}  growth={data?.org_growth_rate || 0} />
        <StatCard title="Owners" value={data?.total_owners} sub="Active accounts" icon={<UserCog className="w-5 h-5" strokeWidth={1.5} />} growth={data?.total_owners_growth_rate || 0} />
        <StatCard title="Hotels" value={data?.total_hotels} sub={`${STATS.activeHotels} Active · ${STATS.inactiveHotels} Inactive`} icon={<Building2 className="w-5 h-5" strokeWidth={1.5} />} growth={data?.hotel_growth_rate || 0}/>
        <StatCard title="Hotel Admins" value={data?.total_hotel_admins} sub="System managers" icon={<UserCog className="w-5 h-5" strokeWidth={1.5} />} growth={data?.hotel_admin_growth_rate || 0} />
        <StatCard title="Restaurants" value={data?.total_restaurants} sub="Dining outlets" icon={<Utensils className="w-5 h-5" strokeWidth={1.5} />} growth={data?.restaurant_growth_rate || 0} />
        <StatCard title="Restaurant Admins" value={data?.total_restaurant_admins} sub="Staff managers" icon={<UserCheck className="w-5 h-5" strokeWidth={1.5} />} growth={data?.restaurant_admin_growth_rate || 0} />
        <StatCard title="Subscription Plans" value={data?.total_subscription_plans} sub="Active plan types" icon={<CreditCard className="w-5 h-5" strokeWidth={1.5} />} />
        <StatCard title="Total Revenue" value={`₹ ${data?.total_revenue}`} sub={`All time: ${formatCurrency(STATS.revenueAllTime)}`} icon={<IndianRupee className="w-5 h-5" strokeWidth={1.5} />} growth={data?.revenue_growth_rate || 0}/>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Revenue Trend</h3>
            <span className="flex items-center gap-2 text-sm text-gray-500"><Filter className="w-4 h-4" /> Monthly</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={REVENUE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/1000000}M`} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }} formatter={(v: number) => formatCurrency(v)} />
              <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Booking Trend</h3>
            <span className="flex items-center gap-2 text-sm text-gray-500"><Filter className="w-4 h-4" /> Monthly</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={REVENUE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }} />
              <Bar dataKey="bookings" fill="#f97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Alerts */}
      <Card className="p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">System Alerts</h3>
          <button className="text-sm text-orange-600 hover:text-orange-700 font-medium underline">View All</button>
        </div>
        <div className="space-y-3">
          {ALERTS.map((alert) => (
            <div key={alert.id} className="flex items-start gap-4 p-4 rounded-lg border border-gray-100 hover:bg-gray-50">
              <div className={`p-2 rounded-lg ${alert.type === 'subscription' ? 'bg-purple-100 text-purple-600' : alert.type === 'payment' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                {alert.type === 'subscription' ? <Clock className="w-5 h-5" /> : alert.type === 'payment' ? <AlertCircle className="w-5 h-5" /> : <Settings className="w-5 h-5" />}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{alert.message}</p>
                    {alert.hotelName && <p className="text-sm text-gray-500">{alert.hotelName}</p>}
                  </div>
                  <Badge type={alert.severity === 'high' ? 'danger' : alert.severity === 'medium' ? 'warning' : 'neutral'} text={alert.severity} />
                </div>
                <p className="text-xs text-gray-400 mt-2">{new Date(alert.timestamp).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Subscription Plans - External Component */}
      <div className="mb-8">
        {/* MRR Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-5 text-white">
            <p className="text-purple-100 text-sm font-medium">Monthly Recurring Revenue</p>
            <p className="text-2xl font-bold mt-1">{formatCurrency(STATS.mrr)}</p>
            <p className="text-purple-100 text-xs mt-2">+12% from last month</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-5 text-white">
            <p className="text-blue-100 text-sm font-medium">Annual Recurring Revenue</p>
            <p className="text-2xl font-bold mt-1">₹{(STATS.arr/1000000).toFixed(2)}M</p>
            <p className="text-blue-100 text-xs mt-2">Projected for year</p>
          </div>
          <Card className="p-5 flex flex-col justify-center">
            <p className="text-gray-500 text-sm font-medium">Active Subscriptions</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">156</p>
            <p className="text-emerald-600 text-xs mt-2 font-medium">142 paid, 14 trial</p>
          </Card>
          <Card className="p-5 flex flex-col justify-center">
            <p className="text-gray-500 text-sm font-medium">Expiring This Month</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{STATS.expiringSoon}</p>
            <p className="text-orange-600 text-xs mt-2 font-medium">Needs attention</p>
          </Card>
        </div>

        {/* Plan Management Component */}
        <PlanManagement plans={plans} onSave={handlePlanSave} />
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Hotels */}
        <Card className="overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              <h3 className="text-lg font-semibold text-gray-900">Top Performing Hotels</h3>
            </div>
            <button className="text-sm text-orange-600 hover:text-orange-700 font-medium underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hotel</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Revenue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {TOP_HOTELS.map((h) => (
                  <tr key={h.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{h.name}</p>
                      <p className="text-sm text-gray-500">{h.location}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{formatCurrency(h.revenue)}</td>
                    <td className="px-6 py-4"><Badge type="success" text={h.plan || 'Starter'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* New Hotels */}
        <Card className="overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-500" />
              <h3 className="text-lg font-semibold text-gray-900">New Hotels Added</h3>
            </div>
            <button className="text-sm text-orange-600 hover:text-orange-700 font-medium underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hotel</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {NEW_HOTELS.map((h) => (
                  <tr key={h.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{h.name}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{h.location}</td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => setSelectedHotel(h)}
                        className="text-sm text-orange-600 hover:text-orange-700 font-medium underline"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-xs text-gray-400">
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