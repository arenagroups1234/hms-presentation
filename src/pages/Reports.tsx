import { useState, useEffect } from 'react';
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
  DollarSign,
  Users,
  Download,
  Calendar,
  BedDouble,
  Loader2,
  PieChart as PieChartIcon,
  Activity,
  Filter,
  FileText,
  Printer,
  Mail,
  RefreshCw,
  Utensils,
  Package,
  Wallet,
  Settings2,
  CheckCircle2,
  AlertTriangle,
  ClipboardList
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
  Legend
} from 'recharts';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const revenueData = [
  { name: 'Mon', rooms: 4500, restaurant: 2400, other: 800 },
  { name: 'Tue', rooms: 5200, restaurant: 1398, other: 1200 },
  { name: 'Wed', rooms: 4800, restaurant: 9800, other: 1000 },
  { name: 'Thu', rooms: 6100, restaurant: 3908, other: 1500 },
  { name: 'Fri', rooms: 8900, restaurant: 4800, other: 2100 },
  { name: 'Sat', rooms: 9500, restaurant: 7800, other: 2500 },
  { name: 'Sun', rooms: 8200, restaurant: 6300, other: 1800 },
];

const occupancyData = [
  { name: 'Standard', value: 35, color: '#3b82f6' },
  { name: 'Deluxe', value: 45, color: '#10b981' },
  { name: 'Suite', value: 15, color: '#f59e0b' },
  { name: 'Presidential', value: 5, color: '#8b5cf6' },
];

const departmentalExpenses = [
  { dept: 'Front Office', cost: 12000 },
  { dept: 'Housekeeping', cost: 18500 },
  { dept: 'Restaurant', cost: 24000 },
  { dept: 'Maintenance', cost: 8900 },
  { dept: 'Marketing', cost: 5500 },
];

export default function Reports() {
  const [isLoading, setIsLoading] = useState(true);
  const [reportType, setReportType] = useState('revenue');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const { toast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleExport = (format: 'pdf' | 'excel') => {
    toast({
      title: 'Report Generated',
      description: `Your ${format.toUpperCase()} report is ready for download.`,
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const QuickReportCard = ({ title, icon: Icon, color }: { title: string, icon: any, color: string }) => (
    <Card className="hover:shadow-lg transition-all cursor-pointer border-none shadow-sm group">
      <CardContent className="p-4 flex items-center gap-4">
        <div className={`p-3 rounded-xl ${color} bg-opacity-10 text-opacity-100`}>
          <Icon className={`h-5 w-5 ${color.replace('bg-', 'text-')}`} />
        </div>
        <div>
          <p className="text-sm font-bold group-hover:text-primary transition-colors">{title}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Generate Now</p>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-8 pb-10">
      <PageHeader
        title="Reports & Analytics"
        description="Comprehensive operational intelligence and financial insights"
      >
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9" onClick={() => handleExport('pdf')}>
            <Download className="h-4 w-4 mr-2" /> PDF
          </Button>
          <Button variant="outline" size="sm" className="h-9" onClick={() => handleExport('excel')}>
            <FileText className="h-4 w-4 mr-2" /> Excel
          </Button>
          <Button variant="outline" size="sm" className="h-9">
            <Printer className="h-4 w-4 mr-2" /> Print
          </Button>
        </div>
      </PageHeader>

      {/* Analytics Overview Cards */}
      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-6">
        <StatCard title="Total Revenue" value="$128,450" icon={<DollarSign className="text-emerald-500" />} trend={{ value: 12, isPositive: true }} className="border-none shadow-md" />
        <StatCard title="Occupancy" value="84.2%" icon={<BedDouble className="text-blue-500" />} trend={{ value: 5, isPositive: true }} className="border-none shadow-md" />
        <StatCard title="Total Bookings" value="458" icon={<ClipboardList className="text-purple-500" />} trend={{ value: 8, isPositive: true }} className="border-none shadow-md" />
        <StatCard title="Avg. Daily Rate" value="$215" icon={<TrendingUp className="text-amber-500" />} trend={{ value: 2, isPositive: false }} className="border-none shadow-md" />
        <StatCard title="Food Sales" value="$42,180" icon={<Utensils className="text-rose-500" />} trend={{ value: 15, isPositive: true }} className="border-none shadow-md" />
        <StatCard title="Inv. Value" value="$18,500" icon={<Package className="text-slate-500" />} className="border-none shadow-md" />
      </div>

      {/* Advanced Filters */}
      <Card className="border-none shadow-sm bg-card/50 backdrop-blur-md">
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-5">
            <div className="col-span-1">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Report Module</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="h-10 bg-background/50 border-muted-foreground/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">Financial Revenue</SelectItem>
                  <SelectItem value="occupancy">Room Occupancy</SelectItem>
                  <SelectItem value="inventory">Inventory & Stock</SelectItem>
                  <SelectItem value="staff">HRMS & Payroll</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 flex gap-4">
              <div className="flex-1">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">From Date</Label>
                <Input type="date" className="h-10 bg-background/50 border-muted-foreground/20" />
              </div>
              <div className="flex-1">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">To Date</Label>
                <Input type="date" className="h-10 bg-background/50 border-muted-foreground/20" />
              </div>
            </div>
            <div>
              <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Department</Label>
              <Select defaultValue="all">
                <SelectTrigger className="h-10 bg-background/50 border-muted-foreground/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  <SelectItem value="front-office">Front Office</SelectItem>
                  <SelectItem value="restaurant">Restaurant</SelectItem>
                  <SelectItem value="housekeeping">Housekeeping</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button className="h-10 w-full bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-widest text-[10px]">
                <Filter className="h-3 w-3 mr-2" /> Apply Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Chart Area */}
        <Card className="lg:col-span-2 border-none shadow-xl glassmorphism">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-black uppercase tracking-tight">Weekly Revenue Trends</CardTitle>
              <p className="text-xs text-muted-foreground">Comparative analysis across revenue streams</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 mr-4">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                <span className="text-[10px] font-bold uppercase">Rooms</span>
              </div>
              <div className="flex items-center gap-1.5 mr-4">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-bold uppercase">Food</span>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8"><RefreshCw className="h-4 w-4" /></Button>
            </div>
          </CardHeader>
          <CardContent className="h-[400px] pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRooms" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRest" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="rooms" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRooms)" />
                <Area type="monotone" dataKey="restaurant" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRest)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Side Charts / Metrics */}
        <div className="space-y-8">
          <Card className="border-none shadow-xl glassmorphism">
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase tracking-widest">Occupancy by Category</CardTitle>
            </CardHeader>
            <CardContent className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={occupancyData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {occupancyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl glassmorphism">
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase tracking-widest">Departmental Expenses</CardTitle>
            </CardHeader>
            <CardContent className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentalExpenses} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="dept" type="category" stroke="#94a3b8" fontSize={10} fontWeight="bold" width={100} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="cost" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Report Access */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black uppercase tracking-tighter">Quick Report Access</h3>
          <Button variant="link" className="text-primary font-bold text-xs uppercase tracking-widest">View All Modules</Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <QuickReportCard title="Daily Revenue Report" icon={DollarSign} color="bg-emerald-500" />
          <QuickReportCard title="Room Occupancy Summary" icon={BedDouble} color="bg-blue-500" />
          <QuickReportCard title="Staff Performance Log" icon={Users} color="bg-purple-500" />
          <QuickReportCard title="Inventory Audit" icon={Package} color="bg-amber-500" />
          <QuickReportCard title="Guest Satisfaction Index" icon={Activity} color="bg-rose-500" />
          <QuickReportCard title="Kitchen Consumption" icon={Utensils} color="bg-indigo-500" />
          <QuickReportCard title="Maintenance History" icon={Hammer} color="bg-slate-500" />
          <QuickReportCard title="Audit & Security Log" icon={Settings2} color="bg-teal-500" />
        </div>
      </div>
    </div>
  );
}

const Hammer = ({ className }: { className?: string }) => <Activity className={className} />;
