import React, { useState, useEffect } from 'react';
import {
  Building2, Users, Utensils, UserCog, TrendingUp, Download, RefreshCw, 
  Hotel, ArrowUpRight, ArrowDownRight, LayoutDashboard, BarChart3, Clock,
  
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import Settings from '../Settings';

// --- Types ---
interface DashboardStats {
  totalHotels: number;
  totalRestaurants: number;
  totalHotelAdmins: number;
  totalRestaurantAdmins: number;
  totalRevenue: number;
  activeHotels: number;
  activeRestaurants: number;
  monthlyGrowth: number;
}

// --- Mock Data ---
const MOCK_STATS: DashboardStats = {
  totalHotels: 12,
  totalRestaurants: 8,
  totalHotelAdmins: 15,
  totalRestaurantAdmins: 10,
  totalRevenue: 4580000,
  activeHotels: 10,
  activeRestaurants: 7,
  monthlyGrowth: 12.5
};

const REVENUE_DATA = [
  { month: 'Jan', hotels: 400000, restaurants: 240000 },
  { month: 'Feb', hotels: 300000, restaurants: 139800 },
  { month: 'Mar', hotels: 200000, restaurants: 980000 },
  { month: 'Apr', hotels: 278000, restaurants: 390800 },
  { month: 'May', hotels: 189000, restaurants: 480000 },
  { month: 'Jun', hotels: 239000, restaurants: 380000 },
  { month: 'Jul', hotels: 349000, restaurants: 430000 },
];

const DISTRIBUTION_DATA = [
  { name: 'Hotels', value: 12, color: '#8b5cf6' },
  { name: 'Restaurants', value: 8, color: '#ec4899' },
];

const RECENT_ACTIVITIES = [
  { id: 1, type: 'hotel', action: 'New hotel added', target: 'Grand Royal Hotel', time: '2 hours ago', status: 'success' },
  { id: 2, type: 'admin', action: 'New admin assigned', target: 'John Doe (Seaside Resort)', time: '5 hours ago', status: 'neutral' },
  { id: 3, type: 'restaurant', action: 'Restaurant updated', target: 'Ocean Grill', time: '1 day ago', status: 'success' },
  { id: 4, type: 'alert', action: 'Subscription nearing expiry', target: 'Valley Inn', time: '2 days ago', status: 'warning' },
];

// --- Components ---
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-xl border border-gray-200 shadow-sm ${className}`}>{children}</div>
);

const StatCard = ({ title, value, sub, icon, trend, trendUp, colorClass }: any) => (
  <Card className="p-6">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className="flex items-baseline gap-2 mt-1">
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && (
            <span className={`flex items-center text-xs font-medium ${trendUp ? 'text-emerald-600' : 'text-red-600'}`}>
              {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {trend}
            </span>
          )}
        </div>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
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
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Organization Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of your business ecosystem</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleRefresh}
            className={`p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors ${refreshing ? 'animate-spin' : ''}`}
          >
            <RefreshCw className="w-5 h-5 text-gray-600" />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium">
            <Download className="w-4 h-4" />
            Export Data
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Hotels" 
          value={MOCK_STATS.totalHotels} 
          sub={`${MOCK_STATS.activeHotels} currently active`} 
          icon={<Hotel className="w-6 h-6" />} 
          trend="8% up" 
          trendUp={true}
          colorClass="bg-blue-50 text-blue-600"
        />
        <StatCard 
          title="Total Restaurants" 
          value={MOCK_STATS.totalRestaurants} 
          sub={`${MOCK_STATS.activeRestaurants} currently active`} 
          icon={<Utensils className="w-6 h-6" />} 
          trend="5% up" 
          trendUp={true}
          colorClass="bg-pink-50 text-pink-600"
        />
        <StatCard 
          title="Eco Admins" 
          value={MOCK_STATS.totalHotelAdmins + MOCK_STATS.totalRestaurantAdmins} 
          sub="Managing your properties" 
          icon={<Users className="w-6 h-6" />} 
          trend="2 new" 
          trendUp={true}
          colorClass="bg-purple-50 text-purple-600"
        />
        <StatCard 
          title="Total Ecosystem Revenue" 
          value={formatCurrency(MOCK_STATS.totalRevenue)} 
          sub="Combined revenue stream" 
          icon={<TrendingUp className="w-6 h-6" />} 
          trend="12.5% up" 
          trendUp={true}
          colorClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Revenue Performance</h3>
              <p className="text-sm text-gray-500">Comparison between Hotels and Restaurants</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500" />
                <span className="text-xs font-medium text-gray-600">Hotels</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-pink-500" />
                <span className="text-xs font-medium text-gray-600">Restaurants</span>
              </div>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(value) => `₹${value/1000}k`}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="hotels" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={30} />
                <Bar dataKey="restaurants" fill="#ec4899" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Distribution Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Property Distribution</h3>
          <p className="text-sm text-gray-500 mb-8">Asset breakdown by category</p>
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
              <span className="text-2xl font-bold text-gray-900">{MOCK_STATS.totalHotels + MOCK_STATS.totalRestaurants}</span>
              <span className="text-xs text-gray-500">Total Units</span>
            </div>
          </div>
          <div className="space-y-4 mt-6">
            {DISTRIBUTION_DATA.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
                <span className="text-sm font-bold text-gray-900">{item.value} Units</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <Card className="lg:col-span-1">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-900">Recent Activity</h3>
            <button className="text-xs text-purple-600 font-bold hover:underline">View All</button>
          </div>
          <div className="p-4 space-y-4">
            {RECENT_ACTIVITIES.map((activity) => (
              <div key={activity.id} className="flex gap-4 items-start p-2 rounded-lg hover:bg-gray-50 transition-colors">
                <div className={`p-2 rounded-lg mt-1 ${
                  activity.type === 'hotel' ? 'bg-blue-100 text-blue-600' :
                  activity.type === 'restaurant' ? 'bg-pink-100 text-pink-600' :
                  activity.type === 'admin' ? 'bg-purple-100 text-purple-600' :
                  'bg-orange-100 text-orange-600'
                }`}>
                  {activity.type === 'hotel' ? <Hotel className="w-4 h-4" /> :
                   activity.type === 'restaurant' ? <Utensils className="w-4 h-4" /> :
                   activity.type === 'admin' ? <UserCog className="w-4 h-4" /> :
                   <Clock className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">{activity.action}</p>
                  <p className="text-xs text-gray-500">{activity.target}</p>
                  <p className="text-[10px] text-gray-400 mt-1 uppercase font-semibold">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick Links / Actions */}
        <Card className="lg:col-span-2 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <QuickActionCard 
              title="Add New Hotel" 
              desc="Expand your ecosystem with a new hotel property" 
              icon={<Plus className="w-5 h-5" />} 
              onClick={() => navigate('/hotels')}
              colorClass="bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-100"
            />
            <QuickActionCard 
              title="New Restaurant" 
              desc="Register a new dining outlet in your network" 
              icon={<Plus className="w-5 h-5" />} 
              onClick={() => navigate('/restaurants')}
              colorClass="bg-pink-50 text-pink-700 hover:bg-pink-100 border-pink-100"
            />
            <QuickActionCard 
              title="Manage Roles" 
              desc="Define permissions for your ecosystem staff" 
              icon={<UserCog className="w-5 h-5" />} 
              onClick={() => navigate('/role-management')}
              colorClass="bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-100"
            />
            <QuickActionCard 
              title="System Settings" 
              desc="Configure your organization's global parameters" 
              // icon={<Settings className="w-5 h-5" />} 
              onClick={() => navigate('/settings')}
              colorClass="bg-gray-50 text-gray-700 hover:bg-gray-100 border-gray-100"
            />
          </div>
        </Card>
      </div>
    </div>
  );
}

function QuickActionCard({ title, desc, icon, onClick, colorClass }: any) {
  return (
    <button 
      onClick={onClick}
      className={`p-4 rounded-xl border text-left transition-all group ${colorClass}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="p-2 bg-white/50 rounded-lg group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <p className="font-bold text-sm mb-1">{title}</p>
      <p className="text-xs opacity-70 leading-relaxed">{desc}</p>
    </button>
  );
}

function Loader2(props: any) {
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
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

function Plus(props: any) {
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
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}
