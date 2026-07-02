import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  Calendar,
  BedDouble,
  Users,
  IndianRupee,
  TrendingUp,
  Loader2,
  Building2,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { getActiveSubscription } from '@/services/subscriptionService';

export default function HotelAdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isDueWarningOpen, setIsDueWarningOpen] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [dashboardData, subData] = await Promise.all([
          getHotelAdminDashboard(),
          getActiveSubscription()
        ]);
        setData(dashboardData);
        setSubscription(subData);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (subscription && subscription.daysRemaining <= 15) {
      const hasShown = sessionStorage.getItem('payment-due-warning-shown');
      if (!hasShown) {
        setIsDueWarningOpen(true);
        sessionStorage.setItem('payment-due-warning-shown', 'true');
      }
    }
  }, [subscription]);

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
    total_guests: 0,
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
     <div className="p-30 sm:p-4 text-slate-800 dark:text-slate-100 animate-fade-in space-y-2 space-x-2  bg-blue-100 dark:bg-slate-950/50">
      {/* Primary Stats Grid - CUSTOMER, BOOKINGS, REVENUE, PLAN */}
      <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Customers"
          value={metrics.total_guests?.toLocaleString()}
          icon={<Users className="h-5 w-5 text-primary" />}
          description="Total guests registered"
        />
        <StatCard
          title="Total Bookings (MTD)"
          value={metrics.total_bookings_mtd?.toLocaleString()}
          icon={<Calendar className="h-5 w-5 text-indigo-600" />}
          description="Current month bookings"
        />
        
        <StatCard
           title="Revenue (MTD)"
           value={`₹${metrics.revenue_mtd?.toLocaleString()}`}
           icon={<IndianRupee className="h-5 w-5 text-emerald-600" />}
           description="Monthly revenue till date"
           variant="warning"
        />
        <StatCard
          title="Active Plan Validity"
          value={`${subscription?.daysRemaining || 0} Days`}
          icon={<ShieldCheck className="h-5 w-5 text-amber-600" />}
          description={subscription?.plan?.name || "Professional Plan"}
          variant="warning"
        />
      </div>

      {/* Room Inventory Stats - TOTAL, AVAILABLE, OCCUPIED */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Total Rooms"
          value={metrics.total_rooms}
          icon={<Building2 className="h-5 w-5 text-slate-600" />}
          description="Total inventory size"
        />
        <StatCard  className="text-slate-600"
          title="Available Rooms"
          value={metrics.available_rooms}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          description="Ready for check-in"
          variant="success"
        />
        <StatCard className="text-slate-600"
          title="Occupied Rooms"
          value={metrics.occupied_rooms}
          icon={<BedDouble className="h-5 w-5 text-blue-600" />}
          description="Currently booked"
          variant="info"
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

      {/* Subscription Payment Due Dialog popup */}
      <Dialog open={isDueWarningOpen} onOpenChange={setIsDueWarningOpen}>
        <DialogContent 
          onPointerDownOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
          style={{ top: '42%', left: '50%', transform: 'translate(-50%, -50%)' }}
          className="fixed z-50 sm:max-w-[480px] rounded-3xl border-none shadow-2xl bg-white dark:bg-slate-900 p-6 overflow-hidden relative"
        >
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500" />
          
          <div className="flex flex-col items-center text-center mt-4">
            <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center mb-4 border border-amber-200 dark:border-amber-900 animate-bounce">
              <AlertTriangle className="h-8 w-8 text-amber-600 dark:text-amber-400" />
            </div>
            
            <DialogHeader className="space-y-2">
              <DialogTitle className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                Subscription Payment Due Soon
              </DialogTitle>
              <DialogDescription className="text-sm text-slate-500 dark:text-slate-400">
                Action required to prevent service interruptions.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 w-full space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 font-medium">Active Package</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{subscription?.plan?.name} Plan</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 font-medium">Due Date</span>
                <span className="font-bold text-red-600 dark:text-red-400">{subscription?.expiryDate}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 font-medium">Days Remaining</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">{subscription?.daysRemaining} Days Left</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                <span className="text-slate-500 font-medium">Amount Due</span>
                <span className="font-extrabold text-slate-900 dark:text-slate-50 text-base">₹{subscription?.plan?.price?.toLocaleString() || '0'}</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-4 leading-relaxed">
              Your active subscription package billing cycle is ending. Please renew or view your plan history under 'My Plans' section to process the payment.
            </p>
          </div>

          <DialogFooter className="grid grid-cols-2 gap-3 mt-6 sm:justify-start w-full">
            <Button
              variant="outline"
              onClick={() => setIsDueWarningOpen(false)}
              className="w-full h-11 rounded-xl border-slate-250 font-bold uppercase tracking-wider text-xs text-slate-600 hover:bg-slate-50 transition-all dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Remind Later
            </Button>
            <Button
              onClick={() => {
                setIsDueWarningOpen(false);
                navigate('/my-plans');
              }}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-850 font-bold uppercase tracking-wider text-xs text-white shadow-lg shadow-blue-200 dark:shadow-none transition-all active:scale-[0.98]"
            >
              Pay / View Plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
