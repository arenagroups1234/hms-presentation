import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart3,
  TrendingUp,
  IndianRupee,
  Users,
  Download,
  Calendar,
  BedDouble,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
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
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { motion } from 'framer-motion';
import { revenueChartData, occupancyChartData, roomTypeDistribution } from '@/data/mockData';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

const monthlyData = [
  { month: 'Jan', revenue: 125000, bookings: 450, guests: 680 },
  { month: 'Feb', revenue: 142000, bookings: 520, guests: 780 },
  { month: 'Mar', revenue: 138000, bookings: 495, guests: 720 },
  { month: 'Apr', revenue: 165000, bookings: 580, guests: 890 },
  { month: 'May', revenue: 178000, bookings: 620, guests: 950 },
  { month: 'Jun', revenue: 195000, bookings: 680, guests: 1020 },
];

const sourceData = [
  { name: 'Direct', value: 45, fill: 'hsl(var(--chart-1))' },
  { name: 'OTA', value: 30, fill: 'hsl(var(--chart-2))' },
  { name: 'Corporate', value: 15, fill: 'hsl(var(--chart-3))' },
  { name: 'Walk-in', value: 10, fill: 'hsl(var(--chart-4))' },
];

const baseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export default function Reports() {
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === "super_admin";
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchReportsData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("auth-token");
      let url = isSuperAdmin 
        ? `${baseUrl}/api/superadmin/reports/` 
        : `${baseUrl}/api/reports/dashboard/owner/`;

      const res = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
      });
      const data = await res.json();
      setReportData(data);
    } catch (error) {
      console.log("Error fetching Reports", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, [isSuperAdmin]);

  const formatCurrency = (val: any) => 
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(Number(val) || 0);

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

  const handleExport = () => {
    if (!reportData) return;
    
    // Create a flat array for export
    const exportData = [
      { Category: 'Total Revenue', Value: isSuperAdmin ? reportData?.revenue?.all_time_subscription : reportData?.revenue?.total_revenue },
      { Category: 'Active Bookings/Current Month', Value: isSuperAdmin ? reportData?.revenue?.current_month_subscription : reportData?.activities?.active_bookings },
      { Category: 'Total Hotels/Orgs', Value: isSuperAdmin ? reportData?.growth?.total_organizations : reportData?.overview?.total_hotels },
      { Category: 'Total Staff/Users', Value: isSuperAdmin ? reportData?.growth?.total_users : reportData?.overview?.total_staff },
    ];

    const headers = Object.keys(exportData[0]).join(',');
    const rows = exportData.map(row => Object.values(row).join(',')).join('\n');
    const csv = `${headers}\n${rows}`;

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `report_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    toast({ title: 'Success', description: 'Report exported successfully' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Analytics and performance insights"
      >
        <Select defaultValue="this-month">
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="this-week">This Week</SelectItem>
            <SelectItem value="this-month">This Month</SelectItem>
            <SelectItem value="this-year">This Year</SelectItem>
          </SelectContent>
        </Select>
        <Button className="gap-2" onClick={handleExport}>
          <Download className="h-4 w-4" />
          Export
        </Button>
      </PageHeader>

      {/* KPI Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <motion.div variants={itemVariants} className="h-full">
          <StatCard
            title={isSuperAdmin ? "Total Subscription Rev." : "Total Revenue"}
            value={isSuperAdmin 
              ? formatCurrency(reportData?.revenue?.all_time_subscription) 
              : formatCurrency(reportData?.revenue?.total_revenue)}
            icon={<IndianRupee className="h-5 w-5 text-primary" />}
            trend={{ value: 12.5, isPositive: true }}
            variant="primary"
            className="h-full"
          />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <StatCard
            title={isSuperAdmin ? "Current Month Rev." : "Active Bookings"}
            value={isSuperAdmin 
              ? formatCurrency(reportData?.revenue?.current_month_subscription) 
              : (reportData?.activities?.active_bookings || 0)}
            icon={<Calendar className="h-5 w-5 text-success" />}
            trend={{ value: 8.2, isPositive: true }}
            className="h-full"
          />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <StatCard
            title={isSuperAdmin ? "Total Organizations" : "Total Hotels"}
            value={isSuperAdmin 
              ? (reportData?.growth?.total_organizations || 0) 
              : (reportData?.overview?.total_hotels || 0)}
            icon={<BedDouble className="h-5 w-5 text-info" />}
            trend={{ value: 5.1, isPositive: true }}
            className="h-full"
          />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <StatCard
            title={isSuperAdmin ? "Total Platform Users" : "Total Staff"}
            value={isSuperAdmin 
              ? (reportData?.growth?.total_users || 0) 
              : (reportData?.overview?.total_staff || 0)}
            icon={<Users className="h-5 w-5 text-warning" />}
            trend={{ value: 15.3, isPositive: true }}
            className="h-full"
          />
        </motion.div>
      </motion.div>

      <Tabs defaultValue="revenue" className="space-y-6">
        <TabsList className='bg-muted w-full sm:w-max justify-start gap-1 p-1 overflow-x-auto flex-nowrap scrollbar-hide'>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          <TabsTrigger value="occupancy">Occupancy</TabsTrigger>
          <TabsTrigger value="sources">Booking Sources</TabsTrigger>
          <TabsTrigger value="approvals">Approvals Needed</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Monthly Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData}>
                      <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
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
                        formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorRev)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Revenue Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <motion.div initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.3,
                    delay:0.15, // stagger effect
                  }} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <span>{isSuperAdmin ? "Total Hotels" : "Total Revenue"}</span>
                    <span className="font-semibold">
                      {isSuperAdmin 
                        ? (reportData?.infrastructure?.total_hotels || 0) 
                        : formatCurrency(reportData?.revenue?.total_revenue)}
                    </span>
                  </motion.div>
                  <motion.div initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.3,
                    delay:0.3, // stagger effect
                  }} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <span>{isSuperAdmin ? "Total Restaurants" : "Pending Revenue"}</span>
                    <span className="font-semibold">
                      {isSuperAdmin 
                        ? (reportData?.infrastructure?.total_restaurants || 0) 
                        : formatCurrency(reportData?.revenue?.pending_revenue)}
                    </span>
                  </motion.div>
                  <motion.div initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.3,
                    delay:0.45, // stagger effect
                  }} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <span>{isSuperAdmin ? "New Orgs (This Month)" : "Issued Invoices"}</span>
                    <span className="font-semibold">
                      {isSuperAdmin 
                        ? (reportData?.growth?.new_organizations_this_month || 0) 
                        : (reportData?.revenue?.issued_invoices_count || 0)}
                    </span>
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="approvals">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Approvals & Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <motion.div initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.3,
                    delay:0.15, // stagger effect
                  }} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <span>Pending Leaves</span>
                    <span className="font-semibold text-warning">
                      {reportData?.approvals_needed?.pending_leaves || 0}
                    </span>
                  </motion.div>
                  <motion.div initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.3,
                    delay:0.3, // stagger effect
                  }} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <span>Pending Tasks</span>
                    <span className="font-semibold text-info">
                      {reportData?.approvals_needed?.pending_tasks || 0}
                    </span>
                  </motion.div>
                  <motion.div initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.3,
                    delay:0.45, // stagger effect
                  }} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <span>Pending Restaurant Orders</span>
                    <span className="font-semibold text-primary">
                      {reportData?.activities?.pending_restaurant_orders || 0}
                    </span>
                  </motion.div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Overview Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <motion.div initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.3,
                    delay:0.17, // stagger effect
                  }} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <span>Total Admins</span>
                    <span className="font-semibold">
                      {reportData?.overview?.total_admins || 0}
                    </span>
                  </motion.div>
                  <motion.div initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.3,
                    delay:0.34, // stagger effect
                  }} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <span>Total Restaurants</span>
                    <span className="font-semibold">
                      {reportData?.overview?.total_restaurants || 0}
                    </span>
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="bookings">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Booking Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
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
                    <Bar dataKey="bookings" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="occupancy">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Weekly Occupancy Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={occupancyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [`${value}%`, 'Occupancy']}
                    />
                    <Line
                      type="monotone"
                      dataKey="occupancy"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sources">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Booking Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sourceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {sourceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => [`${value}%`, 'Share']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-4 mt-4">
                  {sourceData.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.fill }}
                      />
                      <span className="text-sm">{item.name} ({item.value}%)</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Room Type Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {roomTypeDistribution.map((type) => (
                    <div key={type.name} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{type.name}</span>
                        <span className="font-medium">{type.value}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div initial={{x:-type.value*4}} animate={{x:0}} transition={{duration:0.5,delay:0.15}}
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${type.value}%`,
                            backgroundColor: type.fill,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}