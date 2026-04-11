import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BedDouble, 
  Calendar, 
  LogIn, 
  LogOut, 
  IndianRupee, 
  AlertCircle, 
  Users,
  CheckCircle2,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { 
  mockDashboardStats, 
  mockStaff, 
  revenueChartData, 
  occupancyChartData 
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
} from 'recharts';

export default function ManagerDashboard() {
  const stats = mockDashboardStats;
  const staffCount = mockStaff.length;

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Rooms"
          value={stats.occupiedRooms + stats.availableRooms}
          icon={<BedDouble className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Available Rooms"
          value={stats.availableRooms}
          icon={<CheckCircle2 className="h-5 w-5 text-success" />}
          variant="success"
        />
        <StatCard
          title="Booked Rooms"
          value={stats.occupiedRooms}
          icon={<Calendar className="h-5 w-5 text-info" />}
          variant="info"
        />
        <StatCard
          title="Staff Count"
          value={staffCount}
          icon={<Users className="h-5 w-5 text-primary" />}
        />
      </div>

      {/* Financial & Daily Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Today Check-ins"
          value={stats.todayCheckIns}
          icon={<LogIn className="h-5 w-5 text-success" />}
        />
        <StatCard
          title="Today Revenue"
          value={`₹${(stats.revenue / 30).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          icon={<IndianRupee className="h-5 w-5 text-primary" />}
          variant="primary"
        />
        <StatCard
          title="Monthly Revenue"
          value={`₹${stats.revenue.toLocaleString()}`}
          icon={<TrendingUp className="h-5 w-5 text-success" />}
          variant="success"
        />
        <StatCard
          title="Pending Payments"
          value={`₹${stats.pendingPayments.toLocaleString()}`}
          icon={<AlertCircle className="h-5 w-5 text-warning" />}
          variant="warning"
        />
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue Chart */}
        <Card className="shadow-card">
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

        {/* Occupancy Chart */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Occupancy Percentage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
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
      </div>
    </div>
  );
}
