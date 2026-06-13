import { useEffect, useState, useCallback } from 'react';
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
  Loader2,
  PieChart as PieChartIcon,
  Activity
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
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';

const monthlyData = [
  { month: 'Jan', revenue: 1250000, bookings: 4500, guests: 6800 },
  { month: 'Feb', revenue: 1420000, bookings: 5200, guests: 7800 },
  { month: 'Mar', revenue: 1380000, bookings: 4950, guests: 7200 },
  { month: 'Apr', revenue: 1650000, bookings: 5800, guests: 8900 },
  { month: 'May', revenue: 1780000, bookings: 6200, guests: 9500 },
  { month: 'Jun', revenue: 1950000, bookings: 6800, guests: 10200 },
];

const sourceData = [
  { name: 'Direct', value: 45, fill: '#8b5cf6' },
  { name: 'OTA', value: 30, fill: '#3b82f6' },
  { name: 'Corporate', value: 15, fill: '#10b981' },
  { name: 'Walk-in', value: 10, fill: '#f59e0b' },
];

const staffDeptData = [
  { name: 'Front Office', value: 24, fill: '#8b5cf6' },
  { name: 'Housekeeping', value: 38, fill: '#3b82f6' },
  { name: 'F&B Service', value: 42, fill: '#10b981' },
  { name: 'Kitchen', value: 35, fill: '#f59e0b' },
  { name: 'Maintenance', value: 15, fill: '#ef4444' },
];

const propertyPerformance = [
  { name: 'Grand Plaza', occupancy: 92, revenue: 850000 },
  { name: 'Seaside', occupancy: 88, revenue: 720000 },
  { name: 'Mountain Lodge', occupancy: 85, revenue: 680000 },
  { name: 'City Center', occupancy: 82, revenue: 590000 },
  { name: 'Luxury Suites', occupancy: 79, revenue: 540000 },
];

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('this-month');
  const [data, setData] = useState(monthlyData);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    let newData: any[] = [];
    
    switch(period) {
      case 'today':
        newData = [
          { month: '8 AM', revenue: 15000, bookings: 12, guests: 20 },
          { month: '10 AM', revenue: 25000, bookings: 18, guests: 35 },
          { month: '12 PM', revenue: 45000, bookings: 30, guests: 60 },
          { month: '2 PM', revenue: 30000, bookings: 22, guests: 45 },
          { month: '4 PM', revenue: 50000, bookings: 35, guests: 70 },
          { month: '6 PM', revenue: 85000, bookings: 45, guests: 110 }
        ];
        break;
      case 'this-week':
        newData = [
          { month: 'Mon', revenue: 250000, bookings: 120, guests: 210 },
          { month: 'Tue', revenue: 280000, bookings: 135, guests: 240 },
          { month: 'Wed', revenue: 260000, bookings: 125, guests: 220 },
          { month: 'Thu', revenue: 310000, bookings: 150, guests: 280 },
          { month: 'Fri', revenue: 450000, bookings: 210, guests: 390 },
          { month: 'Sat', revenue: 520000, bookings: 240, guests: 450 },
          { month: 'Sun', revenue: 480000, bookings: 225, guests: 410 }
        ];
        break;
      case 'this-month':
        newData = [
          { month: 'Week 1', revenue: 1250000, bookings: 540, guests: 980 },
          { month: 'Week 2', revenue: 1320000, bookings: 580, guests: 1050 },
          { month: 'Week 3', revenue: 1450000, bookings: 620, guests: 1120 },
          { month: 'Week 4', revenue: 1680000, bookings: 710, guests: 1250 }
        ];
        break;
      case 'this-year':
      default:
        newData = monthlyData;
        break;
    }
    
    setData(newData);
    setLoading(false);
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);

  const handleExport = () => {
    try {
      const headers = ['Month', 'Revenue', 'Bookings', 'Guests'];
      const csvRows = [
        headers.join(','),
        ...monthlyData.map(row => [row.month, row.revenue, row.bookings, row.guests].join(','))
      ];
      
      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `HMS_Global_Report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({ title: 'Export Success', description: 'Global intelligence data downloaded.' });
    } catch (error) {
      toast({ title: 'Export Failed', variant: 'destructive' });
    }
  };

  if (loading && !data.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-foreground uppercase">Global Overview</h1>
          <p className="text-muted-foreground font-medium text-lg">System-wide performance and growth analytics.</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="h-12 w-44 rounded-xl bg-muted/50 border-white/5 font-bold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="this-year">This Year</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleExport} className="h-12 px-6 rounded-xl font-black uppercase tracking-widest text-[10px] bg-slate-900 hover:bg-slate-800 text-white shadow-xl shadow-slate-200">
            <Download className="mr-2 h-4 w-4" />
            Export Intelligence
          </Button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Platform Revenue" value={formatCurrency(4528000)} icon={<IndianRupee />} trend={{ value: 12.5, isPositive: true }} />
        <StatCard title="Active Subscriptions" value="156" icon={<Activity />} trend={{ value: 8.2, isPositive: true }} />
        <StatCard title="Total Hotels" value={propertyPerformance.length} icon={<Building2 />} trend={{ value: 5.1, isPositive: true }} />
        <StatCard title="Total Staff Members" value={staffDeptData.reduce((acc, d) => acc + d.value, 0)} icon={<Users />} trend={{ value: 15.3, isPositive: true }} />
      </div>

      <Tabs defaultValue="revenue" className="space-y-8">
        <TabsList className="bg-muted/50 p-1 rounded-2xl h-auto border border-white/5 inline-flex">
          <TabsTrigger value="revenue" className="rounded-xl px-8 py-2.5 font-black text-xs uppercase tracking-widest">Revenue Growth</TabsTrigger>
          <TabsTrigger value="operations" className="rounded-xl px-8 py-2.5 font-black text-xs uppercase tracking-widest">Operations</TabsTrigger>
          <TabsTrigger value="sources" className="rounded-xl px-8 py-2.5 font-black text-xs uppercase tracking-widest">Market Share</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="space-y-6">
           <Card className="border-white/5 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black uppercase tracking-tighter">Revenue Intelligence</h3>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground bg-muted px-4 py-1.5 rounded-full">
                  <TrendingUp size={12} className="text-emerald-500" /> +15.8% Growth Rate
                </div>
              </div>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} fontWeight="black" tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} fontWeight="black" tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/100000}L`} />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', backgroundColor: '#0f172a', color: '#fff' }} />
                    <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="operations" className="space-y-8">
           <div className="grid gap-8 lg:grid-cols-2">
             <Card className="border-white/5 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card p-8">
                <CardTitle className="text-xl font-black uppercase tracking-tighter mb-8">Staff Distribution</CardTitle>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={staffDeptData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={8} dataKey="value">
                        {staffDeptData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.fill} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-8">
                  {staffDeptData.map((item) => (
                    <div key={item.name} className="flex items-center gap-3 p-3 rounded-2xl bg-muted">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{item.name} ({item.value})</span>
                    </div>
                  ))}
                </div>
             </Card>

             <Card className="border-white/5 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card p-8">
                <CardTitle className="text-xl font-black uppercase tracking-tighter mb-8">Property Performance</CardTitle>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={propertyPerformance} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} fontWeight="black" width={100} tickLine={false} axisLine={false} />
                      <Tooltip />
                      <Bar dataKey="occupancy" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
             </Card>
           </div>
        </TabsContent>

        <TabsContent value="sources">
          <div className="grid gap-8 lg:grid-cols-2">
            <Card className="border-white/5 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card p-8">
              <CardTitle className="text-xl font-black uppercase tracking-tighter mb-8">Booking Channels</CardTitle>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={sourceData} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                      {sourceData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.fill} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', backgroundColor: '#0f172a', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-8">
                {sourceData.map((item) => (
                  <div key={item.name} className="flex items-center gap-3 p-3 rounded-2xl bg-muted">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{item.name} ({item.value}%)</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="border-white/5 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card p-8">
              <CardTitle className="text-xl font-black uppercase tracking-tighter mb-8">System Health Metrics</CardTitle>
              <div className="space-y-8">
                {[
                  { label: 'API Response Time', value: 98, color: '#8b5cf6', sub: 'Target: < 200ms' },
                  { label: 'Database Efficiency', value: 94, color: '#10b981', sub: 'No bottlenecks detected' },
                  { label: 'Cloud Availability', value: 99.99, color: '#3b82f6', sub: '99.99% SLI maintained' },
                ].map((metric) => (
                  <div key={metric.label} className="space-y-3">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-sm font-black text-foreground uppercase tracking-tight">{metric.label}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{metric.sub}</p>
                      </div>
                      <span className="text-xl font-black text-foreground">{metric.value}%</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${metric.value}%` }} transition={{ duration: 1.5 }} className="h-full rounded-full" style={{ backgroundColor: metric.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

const Building2 = ({ className }: { className?: string }) => <BedDouble className={className} />;
