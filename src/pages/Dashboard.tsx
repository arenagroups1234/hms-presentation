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

export default function Dashboard() {
  const { user } = useAuthStore();
  const stats = mockDashboardStats;

  const recentBookings = mockBookings.slice(0, 5);
  const roomsNeedingAttention = mockRooms.filter(
    (r) => r.status === 'maintenance' || r.status === 'cleaning'
  );

  const renderDashboardByRole = () => {
    switch (user?.role) {
      case 'manager':
        return <ManagerDashboard />;
      case 'receptionist':
        return <ReceptionistDashboard />;
      case 'vendor':
        return <VendorDashboard />;
      case 'staff':
        return <StaffDashboard />;
      default:
        return (
          <>
            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Bookings"
                value={stats.totalBookings.toLocaleString()}
                icon={<Calendar className="h-5 w-5 text-primary" />}
                trend={{ value: 12.5, isPositive: true }}
              />
              <StatCard
                title="Today's Check-ins"
                value={stats.todayCheckIns}
                icon={<LogIn className="h-5 w-5 text-success" />}
                description="8 completed, 15 pending"
                variant="success"
              />
              <StatCard
                title="Occupancy Rate"
                value={`${stats.occupancyRate}%`}
                icon={<BedDouble className="h-5 w-5 text-info" />}
                trend={{ value: 5.2, isPositive: true }}
                variant="info"
              />
              <StatCard
                title="Revenue (MTD)"
                value={`₹${stats.revenue.toLocaleString()}`}
                icon={<IndianRupee className="h-5 w-5 text-primary" />}
                trend={{ value: 8.1, isPositive: true }}
                variant="primary"
              />
            </div>

            {/* Secondary Stats */}
            <div className="grid gap-4 md:grid-cols-4">
              <StatCard
                title="Today's Check-outs"
                value={stats.todayCheckOuts}
                icon={<LogOut className="h-5 w-5 text-warning" />}
              />
              <StatCard
                title="Available Rooms"
                value={stats.availableRooms}
                icon={<BedDouble className="h-5 w-5 text-success" />}
              />
              <StatCard
                title="Occupied Rooms"
                value={stats.occupiedRooms}
                icon={<Users className="h-5 w-5 text-primary" />}
              />
              <StatCard
                title="Pending Payments"
                value={`₹${stats.pendingPayments.toLocaleString()}`}
                icon={<AlertCircle className="h-5 w-5 text-warning" />}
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
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={revenueChartData}>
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
                          data={roomTypeDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {roomTypeDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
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
                      {roomTypeDistribution.map((item) => (
                        <div key={item.name} className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: item.fill }}
                          />
                          <span className="text-sm text-muted-foreground">{item.name}</span>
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
                    <BarChart data={occupancyChartData}>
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
                    {recentBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-sm font-medium text-primary">
                              {booking.guestName.split(' ').map((n) => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium">{booking.guestName}</p>
                            <p className="text-sm text-muted-foreground">
                              Room {booking.roomNumber} • {booking.checkIn}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={booking.status} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Rooms Needing Attention */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Rooms Needing Attention</CardTitle>
                </CardHeader>
                <CardContent>
                  {roomsNeedingAttention.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      All rooms are in good condition!
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {roomsNeedingAttention.map((room) => (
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
                          <StatusBadge status={room.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'User'}!`}
        description={`You're logged in as ${getRoleLabel(user?.role || 'hotel_admin')}. Here's what's happening today.`}
      />

      {renderDashboardByRole()}
    </div>
  );
}
