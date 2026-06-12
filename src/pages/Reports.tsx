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

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setLoading(false);
  }, []);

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
    toast({ title: 'Report Prepared', description: 'Your intelligence report is being generated.' });
  };

  if (loading) {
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
          <h1 className="text-4xl font-black tracking-tight text-foreground">Global Overview</h1>
          <p className="text-muted-foreground font-medium text-lg">System-wide performance and growth analytics.</p>
        </div>
        <div className="flex items-center gap-4">
          <Select defaultValue="this-month">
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
          <Button onClick={handleExport} className="h-12 px-6 rounded-xl font-black uppercase tracking-widest text-xs">
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Platform Revenue" value={formatCurrency(4528000)} icon={<IndianRupee />} trend={{ value: 12.5, isPositive: true }} />
        <StatCard title="Active Subscriptions" value="156" icon={<Activity />} trend={{ value: 8.2, isPositive: true }} />
        <StatCard title="Total Organizations" value="42" icon={<Building2 />} trend={{ value: 5.1, isPositive: true }} />
        <StatCard title="Total Staff Members" value="1,284" icon={<Users />} trend={{ value: 15.3, isPositive: true }} />
      </div>

      <Tabs defaultValue="revenue" className="space-y-8">
        <TabsList className="bg-muted/50 p-1 rounded-2xl h-auto border border-white/5 inline-flex">
          <TabsTrigger value="revenue" className="rounded-xl px-8 py-2.5 font-black text-xs uppercase tracking-widest">Revenue Growth</TabsTrigger>
          <TabsTrigger value="bookings" className="rounded-xl px-8 py-2.5 font-black text-xs uppercase tracking-widest">Booking Volume</TabsTrigger>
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
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} fontWeight="black" tickLine={false} axisLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={10} fontWeight="black" tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/100000}L`} />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(15,23,42,0.9)', backdropFilter: 'blur(10px)' }} />
                    <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="bookings">
           <Card className="border-white/5 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black uppercase tracking-tighter">Global Booking Volume</h3>
                <div className="flex gap-2">
                   {[1,2,3].map(i => <div key={i} className="w-2 h-2 rounded-full bg-primary/20" />)}
                </div>
              </div>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} fontWeight="black" tickLine={false} axisLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={10} fontWeight="black" tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(15,23,42,0.9)', backdropFilter: 'blur(10px)' }} />
                    <Bar dataKey="bookings" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
           </Card>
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
                    <Tooltip contentStyle={{ borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(15,23,42,0.9)', backdropFilter: 'blur(10px)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-8">
                {sourceData.map((item) => (
                  <div key={item.name} className="flex items-center gap-3 p-3 rounded-2xl bg-muted/30">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                    <span className="text-xs font-black uppercase tracking-widest">{item.name} ({item.value}%)</span>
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
                        <p className="text-sm font-black text-foreground">{metric.label}</p>
                        <p className="text-[10px] font-medium text-muted-foreground">{metric.sub}</p>
                      </div>
                      <span className="text-xl font-black">{metric.value}%</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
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
