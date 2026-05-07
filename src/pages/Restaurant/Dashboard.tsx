import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  UtensilsCrossed,
  ShoppingCart,
  IndianRupee,
  Clock,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  Loader2,
  Calendar,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useEffect, useState } from 'react';

export default function RestaurantDashboard() {
  const { user } = useAuthStore();

  // console.log(user);
    const [resReportData, setResReportData] = useState([]);
  
    const fetchResReportData = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/reports/dashboard/restaurant/5a224434-9269-4135-bbb6-7ebbedaa0b33/`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Token ${localStorage.getItem("auth-token")}`,
            },
          },
        );
        const data = await response.json();
        if (!response.ok) {
          console.log("Error Fetching Restaurant Report Data: ", data);
        }
        setResReportData(data);
        console.log(data);
      } catch (error) {
        console.error("Error fetching restaurant report data: ", error);
      }
    };
    useEffect(() => {
      fetchResReportData();
    }, []);
  
  const todayOrders = mockOrders.length;
  const pendingOrders = mockOrders.filter(o => o.status === 'pending').length;
  const todayRevenue = mockOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const activeTables = mockTables.filter(t => t.status === 'occupied').length;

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

  const stats = data.stats || {
    today_orders: 0,
    today_revenue: 0,
    active_tables: 0,
    total_tables: 0,
    pending_orders: 0,
    available_tables: 0
  };

  const revenueData = data.revenue_overview || [];
  const topItems = data.top_items || [];
  const recentOrders = data.recent_orders || [];
  const upcomingReservations = data.upcoming_reservations || [];
  const lowStockItems = data.low_stock_items || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Restaurant Overview`}
        description={`Welcome back, ${user?.name?.split(' ')[0] || 'Admin'}! Here's your restaurant's performance today.`}
      />

      {/* Alerts Section */}
      {(lowStockItems.length > 0 || stats.pending_orders > 5) && (
        <div className="grid gap-4 md:grid-cols-2">
          {lowStockItems.length > 0 && (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Low Stock Alert</AlertTitle>
              <AlertDescription>
                {lowStockItems.length} items are running low on stock.
              </AlertDescription>
            </Alert>
          )}
          {stats.pending_orders > 3 && (
            <Alert className="bg-warning/10 border-warning/20 text-warning-foreground">
              <Clock className="h-4 w-4" />
              <AlertTitle>High Order Volume</AlertTitle>
              <AlertDescription>
                There are {stats.pending_orders} pending orders. Kitchen may need assistance.
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Orders (Today)"
          value={stats.today_orders}
          icon={<ShoppingCart className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Today's Revenue"
          value={`₹${stats.today_revenue?.toLocaleString()}`}
          icon={<IndianRupee className="h-5 w-5 text-success" />}
          variant="success"
        />
        <StatCard
          title="Active Tables"
          value={`${stats.active_tables}/${stats.total_tables}`}
          icon={<UtensilsCrossed className="h-5 w-5 text-info" />}
          description={`${stats.available_tables} tables available`}
          variant="info"
        />
        <StatCard
          title="Pending Orders"
          value={stats.pending_orders}
          icon={<Clock className="h-5 w-5 text-warning" />}
          description="Awaiting preparation"
          variant="warning"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Revenue Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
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

        {/* Top Selling Items */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Top Selling Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topItems.length === 0 ? (
                 <div className="text-center py-8 text-muted-foreground">No data available</div>
              ) : (
                topItems.map((item: any, index: number) => (
                  <div key={item.name} className="flex items-center justify-between group cursor-pointer hover:bg-muted/50 p-2 rounded-md transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-muted-foreground w-4">{index + 1}</span>
                      <div>
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.sales} orders</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">₹{item.revenue}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Live Order Feed */}
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">Recent Orders</CardTitle>
            <Badge variant="outline" className="animate-pulse bg-success/10 text-success border-success/20">
              Live
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No recent orders</div>
              ) : (
                recentOrders.map((order: any) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center bg-primary/10 text-primary">
                        <ShoppingCart className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">Order #{order.id?.substring(0, 8)}</p>
                        <p className="text-xs text-muted-foreground uppercase">
                          {order.type?.replace('_', ' ')} • {order.table_number || order.customer_name}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end gap-1">
                      <span className="font-bold text-sm">₹{order.total_amount}</span>
                      <StatusBadge status={order.status?.toLowerCase()} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Reservations */}
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">Upcoming Reservations</CardTitle>
            <Button variant="ghost" size="sm" className="text-xs text-primary">
              View All <ArrowUpRight className="ml-1 h-3 w-3" />
            </Button>
          </CardHeader>
          <CardContent>
            {upcomingReservations.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No upcoming reservations
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingReservations.map((res: any) => (
                  <div
                    key={res.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/30"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center text-info">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{res.customer_name}</p>
                        <p className="text-xs text-muted-foreground">
                          Table {res.table_number} • {res.reservation_time}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs font-medium">{res.number_of_guests} Guests</span>
                      <StatusBadge status={res.status?.toLowerCase()} />
                    </div>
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
