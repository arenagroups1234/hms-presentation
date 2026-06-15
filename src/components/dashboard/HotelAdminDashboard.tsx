import { useEffect, useState } from 'react';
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
  Loader2,
  Building2,
  Sparkles,
} from 'lucide-react';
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
import { getHotelAdminDashboard } from '@/services/dashboardService';

export default function HotelAdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const dashboardData = await getHotelAdminDashboard();
        setData(dashboardData);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        Failed to load dashboard data.
      </div>
    );
  }

  // Map API response fields
  const metrics = data.metrics || {
    total_bookings_mtd: 0,
    today_check_ins: 0,
    today_check_outs: 0,
    occupancy_rate: 0,
    revenue_mtd: 0,
    today_revenue: 0,
    pending_payments: 0,
    available_rooms: 0,
    occupied_rooms: 0,
    active_maintenance: 0,
    total_rooms: 0
  };

  const statusBreakdown = data.status_breakdown || {
    available: 0,
    occupied: 0,
    maintenance: 0
  };

  const revenueData = data.revenue_overview || [];
  
  // Map status breakdown to room distribution pie chart
  const roomDistribution = [
    { name: 'Available', value: statusBreakdown.available, fill: 'hsl(var(--success))' },
    { name: 'Occupied', value: statusBreakdown.occupied, fill: 'hsl(var(--primary))' },
    { name: 'Maintenance', value: statusBreakdown.maintenance, fill: 'hsl(var(--warning))' },
  ].filter(item => item.value > 0);

  // If filtered is empty, show all with 0 for legend
  const roomDistributionDisplay = roomDistribution.length > 0 ? roomDistribution : [
    { name: 'Available', value: 0, fill: 'hsl(var(--success))' },
    { name: 'Occupied', value: 0, fill: 'hsl(var(--primary))' },
    { name: 'Maintenance', value: 0, fill: 'hsl(var(--warning))' },
  ];

  const weeklyOccupancy = data.weekly_occupancy || [];
  const recentBookings = data.recent_bookings || [];
  const urgentRooms = data.urgent_rooms || [];

  return (
    <div className="space-y-6">
      {/* Primary Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Bookings (MTD)"
          value={metrics.total_bookings_mtd }
          icon={<Calendar className="h-5 w-5 text-primary" />}
        />
        <StatCard className=" text-primary"
          title="Today's Check-ins"
          value={metrics.today_check_ins }
          icon={<LogIn className="h-5 w-5 text-success" />}
          variant="success"
        />
        <StatCard
          className=" text-primary"
          title="Occupancy Rate"
          value={`${metrics.occupancy_rate}%`}
          icon={<BedDouble className="h-5 w-5 text-info" />}
          variant="info"
        />
        <StatCard
          className=" text-primary"
          title="Revenue (MTD)"
          value={`₹${metrics.revenue_mtd?.toLocaleString()}`}
          icon={<IndianRupee className="h-5 w-5 text-primary" />}
          variant="primary"
        />
      </div>

      {/* Detailed Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Today's Revenue"
          value={`₹${metrics.today_revenue?.toLocaleString()}`}
          icon={<IndianRupee className="h-5 w-5 text-success" />}
        />
        <StatCard
          title="Today's Check-outs"
          value={metrics.today_check_outs}
          icon={<LogOut className="h-5 w-5 text-warning" />}
        />
        <StatCard
          title="Pending Payments"
          value={`₹${metrics.pending_payments?.toLocaleString()}`}
          icon={<AlertCircle className="h-5 w-5 text-destructive" />}
        />
        <StatCard
          className=" text-primary"
          title="Active Maintenance"
          value={metrics.active_maintenance}
          icon={<Sparkles className="h-5 w-5 text-warning" />}
        />
      </div>

      {/* Room Inventory Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Available Rooms"
          value={metrics.available_rooms}
          icon={<BedDouble className="h-5 w-5 text-success" />}
          color="emerald"
        />
        <StatCard
          title="Occupied Rooms"
          value={metrics.occupied_rooms}
          icon={<Users className="h-5 w-5 text-primary" />}
          color="indigo"
        />
        <StatCard
          title="Total Rooms"
          value={metrics.total_rooms}
          icon={<Building2 className="h-5 w-5 text-info" />}
          color="blue"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2 shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Revenue Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            {revenueData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                No revenue data available
              </div>
            ) : (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorRevenue)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Room Distribution */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Room Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roomDistributionDisplay}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {roomDistributionDisplay.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.fill || `hsl(var(--primary))`} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {roomDistributionDisplay.map((item: any) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.fill || `hsl(var(--primary))` }}
                    />
                    <span className="text-sm text-muted-foreground">{item.name} ({item.value})</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Occupancy Chart */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Weekly Occupancy</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyOccupancy}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="occupancy" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Bookings */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentBookings.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No recent bookings.
                </div>
              ) : (
                recentBookings.map((booking: any) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">
                          {booking.guest_name?.split(' ').map((n: string) => n[0]).join('') || 'G'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{booking.guest_name}</p>
                        <p className="text-sm text-muted-foreground">
                          Room {booking.room_number} • {booking.check_in}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={booking.status?.toLowerCase()} />
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Rooms Needing Attention */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Rooms Needing Attention</CardTitle>
          </CardHeader>
          <CardContent>
            {urgentRooms.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                All rooms are in good condition!
              </div>
            ) : (
              <div className="space-y-4">
                {urgentRooms.map((room: any) => (
                  <div
                    key={room.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                        <BedDouble className="h-5 w-5 text-warning" />
                      </div>
                      <div>
                        <p className="font-medium">Room {room.number}</p>
                        <p className="text-sm text-muted-foreground capitalize">
                          {room.type} • Floor {room.floor}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={room.status?.toLowerCase()} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
