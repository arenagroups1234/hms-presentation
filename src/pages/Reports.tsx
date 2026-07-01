import { useState, useEffect, useCallback } from 'react';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  TrendingUp, Users, Download, Printer, FileText,
  Package, Utensils, DollarSign, BedDouble,
  Loader2, ClipboardList, Filter, Building2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { exportToCSV } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/stores/authStore';
import {
  getRevenueReport, getOccupancyReport,
  getRoomDistributionReport, getPerformanceReport,
  getSuperAdminStats, getHotelAdminDashboardStats,
  type RevenueDataPoint, type OccupancyDataPoint,
  type RoomDistributionItem, type PerformanceReport,
} from '@/services/reportService';

// ── Static fallbacks for modules without a backend API ────────────────────
const STATIC_INVENTORY_DATA = [
  { name: 'Mon', stockValue: 18500, orderCosts: 2000, waste: 300 },
  { name: 'Tue', stockValue: 17800, orderCosts: 500,  waste: 250 },
  { name: 'Wed', stockValue: 19500, orderCosts: 4200, waste: 400 },
  { name: 'Thu', stockValue: 18900, orderCosts: 800,  waste: 350 },
  { name: 'Fri', stockValue: 22000, orderCosts: 6500, waste: 600 },
  { name: 'Sat', stockValue: 20500, orderCosts: 1200, waste: 800 },
  { name: 'Sun', stockValue: 19000, orderCosts: 400,  waste: 500 },
];
const STATIC_STAFF_DATA = [
  { name: 'Mon', payrollCost: 4200, activeStaff: 480, overtime: 12 },
  { name: 'Tue', payrollCost: 4200, activeStaff: 500, overtime: 15 },
  { name: 'Wed', payrollCost: 4300, activeStaff: 520, overtime: 22 },
  { name: 'Thu', payrollCost: 4250, activeStaff: 510, overtime: 18 },
  { name: 'Fri', payrollCost: 4800, activeStaff: 580, overtime: 35 },
  { name: 'Sat', payrollCost: 5200, activeStaff: 600, overtime: 48 },
  { name: 'Sun', payrollCost: 4600, activeStaff: 540, overtime: 28 },
];
const STATIC_OCC_PIE  = [
  { name: 'Online OTA',    value: 45, color: '#3b82f6' },
  { name: 'Direct Walk-in',value: 25, color: '#10b981' },
  { name: 'Corporate',     value: 20, color: '#f59e0b' },
  { name: 'Travel Agent',  value: 10, color: '#8b5cf6' },
];
const STATIC_INV_PIE = [
  { name: 'F&B Supplies',  value: 40, color: '#3b82f6' },
  { name: 'Room Amenities',value: 25, color: '#10b981' },
  { name: 'Housekeeping',  value: 20, color: '#f59e0b' },
  { name: 'Maintenance',   value: 15, color: '#8b5cf6' },
];
const STATIC_STAFF_PIE = [
  { name: 'F&B Service',  value: 35, color: '#3b82f6' },
  { name: 'Housekeeping', value: 30, color: '#10b981' },
  { name: 'Front Office', value: 20, color: '#f59e0b' },
  { name: 'Admin',        value: 15, color: '#8b5cf6' },
];

type ModuleKey = 'revenue' | 'occupancy' | 'inventory' | 'staff';

const MODULE_META: Record<ModuleKey, { title: string; subtitle: string; yFmt: (v: number) => string; pieTitle: string; metrics: { key: string; label: string; stroke: string; fillId: string; color: string }[] }> = {
  revenue: {
    title: 'Weekly Revenue Trends', subtitle: 'Comparative analysis across revenue streams',
    yFmt: (v) => `${v}`, pieTitle: 'Occupancy by Category',
    metrics: [
      { key: 'rooms',      label: 'Rooms', stroke: '#3b82f6', fillId: 'fRooms', color: '#3b82f6' },
      { key: 'restaurant', label: 'Food',  stroke: '#10b981', fillId: 'fRest',  color: '#10b981' },
      { key: 'other',      label: 'Other', stroke: '#8b5cf6', fillId: 'fOther', color: '#8b5cf6' },
    ],
  },
  occupancy: {
    title: 'Weekly Occupancy Trends', subtitle: 'Occupancy percentages across room categories',
    yFmt: (v) => `${v}%`, pieTitle: 'Booking Channels',
    metrics: [
      { key: 'standard',     label: 'Standard',     stroke: '#3b82f6', fillId: 'fStd',  color: '#3b82f6' },
      { key: 'deluxe',       label: 'Deluxe',       stroke: '#10b981', fillId: 'fDlx',  color: '#10b981' },
      { key: 'suite',        label: 'Suite',        stroke: '#f59e0b', fillId: 'fSte',  color: '#f59e0b' },
      { key: 'presidential', label: 'Presidential', stroke: '#8b5cf6', fillId: 'fPres', color: '#8b5cf6' },
    ],
  },
  inventory: {
    title: 'Weekly Inventory & Stock Trends', subtitle: 'Stock values, order costs, and waste tracking',
    yFmt: (v) => `${v}`, pieTitle: 'Stock Categories',
    metrics: [
      { key: 'stockValue',  label: 'Stock Value',  stroke: '#3b82f6', fillId: 'fStock', color: '#3b82f6' },
      { key: 'orderCosts',  label: 'Order Costs',  stroke: '#f59e0b', fillId: 'fOrder', color: '#f59e0b' },
      { key: 'waste',       label: 'Waste',        stroke: '#ef4444', fillId: 'fWaste', color: '#ef4444' },
    ],
  },
  staff: {
    title: 'Weekly HRMS & Payroll Trends', subtitle: 'Payroll cost, active staff headcount, and overtime hours',
    yFmt: (v) => `${v}`, pieTitle: 'Staffing by Department',
    metrics: [
      { key: 'payrollCost', label: 'Payroll Cost',  stroke: '#10b981', fillId: 'fPayroll', color: '#10b981' },
      { key: 'activeStaff', label: 'Active Staff',  stroke: '#3b82f6', fillId: 'fStaff',   color: '#3b82f6' },
      { key: 'overtime',    label: 'Overtime Hrs',  stroke: '#8b5cf6', fillId: 'fOt',      color: '#8b5cf6' },
    ],
  },
};

const QuickCard = ({ title, icon: Icon, color, onClick }: { title: string; icon: any; color: string; onClick: () => void }) => (
  <Card className="hover:shadow-lg transition-all cursor-pointer border border-slate-100 dark:border-border/40 shadow-sm group bg-white dark:bg-card hover:scale-[1.02] duration-200" onClick={onClick}>
    <CardContent className="p-4 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color} bg-opacity-10`}><Icon className={`h-5 w-5 ${color.replace('bg-', 'text-')}`} /></div>
      <div>
        <p className="text-sm font-bold group-hover:text-primary transition-colors">{title}</p>
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Generate Now</p>
      </div>
    </CardContent>
  </Card>
);

export default function Reports() {
  const { toast } = useToast();
  const user = useAuthStore(s => s.user);
  const isSuperAdmin = user?.role === 'super_admin' || (user as any)?.is_superuser;

  const [activeModule, setActiveModule]   = useState<ModuleKey>('revenue');
  const [pendingModule, setPendingModule] = useState<ModuleKey>('revenue');
  const [pendingFrom, setPendingFrom]     = useState('');
  const [pendingTo, setPendingTo]         = useState('');
  const [pendingDept, setPendingDept]     = useState('all');

  const [isLoading, setIsLoading]       = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  const [revenueData,   setRevenueData]   = useState<RevenueDataPoint[]>([]);
  const [occupancyData, setOccupancyData] = useState<OccupancyDataPoint[]>([]);
  const [pieData,       setPieData]       = useState<RoomDistributionItem[]>([]);
  const [performance,   setPerformance]   = useState<PerformanceReport>({
    totalRevenue: 0, totalBookings: 0, avgOccupancy: 0, topRoomType: 'N/A', foodSales: 0,
  });
  const [superStats, setSuperStats] = useState<{ totalHotels: number; totalHotelAdmins: number } | null>(null);

  // ── Fetch all data on mount ──────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    try {
      if (isSuperAdmin) {
        // SuperAdmin: use dashboard/super/ for stats, skip hotel-specific endpoints
        const [stats, rev, dist] = await Promise.all([
          getSuperAdminStats(),
          getRevenueReport().catch(() => []),
          getRoomDistributionReport().catch(() => []),
        ]);
        setPerformance({
          totalRevenue: stats.totalRevenue,
          totalBookings: stats.totalBookings,
          avgOccupancy: stats.occupancyRate,
          topRoomType: `${stats.totalHotels} Hotels`,
          foodSales: 0,
        });
        setSuperStats({ totalHotels: stats.totalHotels, totalHotelAdmins: stats.totalHotelAdmins });
        // Use revenueOverview from super dashboard as chart data if revenue API fails
        if (rev.length === 0 && stats.revenueOverview.length > 0) {
          const mapped: RevenueDataPoint[] = stats.revenueOverview.map(r => ({
            name: r.month, rooms: r.revenue, restaurant: 0, other: 0,
          }));
          setRevenueData(mapped);
        } else {
          setRevenueData(rev);
        }
        setPieData(dist);
        setOccupancyData([]); // superadmin has no per-hotel occupancy breakdown
      } else {
        // Hotel admin / owner: all endpoints work with hotel context
        const [rev, occ, dist, perf] = await Promise.all([
          getRevenueReport(),
          getOccupancyReport(),
          getRoomDistributionReport(),
          getHotelAdminDashboardStats(),
        ]);
        setRevenueData(rev);
        setOccupancyData(occ);
        setPieData(dist);
        setPerformance(perf);
      }
    } catch (err) {
      toast({ title: 'Could not load report data', description: 'Check server connection.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }, [isSuperAdmin, toast]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Resolve chart data ────────────────────────────────────────────────────
  const chartData: any[] =
    activeModule === 'revenue'   ? revenueData :
    activeModule === 'occupancy' ? occupancyData :
    activeModule === 'inventory' ? STATIC_INVENTORY_DATA :
    STATIC_STAFF_DATA;

  const activePieData =
    activeModule === 'revenue'   ? pieData.map(d => ({ name: d.name, value: d.value, color: d.color })) :
    activeModule === 'occupancy' ? STATIC_OCC_PIE :
    activeModule === 'inventory' ? STATIC_INV_PIE :
    STATIC_STAFF_PIE;

  const cfg = MODULE_META[activeModule];

  // ── Stats cards ────────────────────────────────────────────────────────────
  const foodSalesSum = revenueData.reduce((s, d) => s + (d.restaurant ?? 0), 0);
  const statCards = [
    { title: 'Total Revenue',  value: `₹${performance.totalRevenue.toLocaleString('en-IN')}`, icon: DollarSign,   cls: 'text-emerald-500', trend: { value: 12, isPositive: true } },
    { title: 'Occupancy',      value: `${performance.avgOccupancy}%`,                          icon: BedDouble,    cls: 'text-blue-500',   trend: { value: 5,  isPositive: true } },
    { title: 'Total Bookings', value: performance.totalBookings.toLocaleString(),               icon: ClipboardList,cls: 'text-purple-500', trend: { value: 8,  isPositive: true } },
    {
      title: isSuperAdmin ? 'Total Hotels' : 'Top Room Type',
      value: isSuperAdmin ? `${superStats?.totalHotels ?? 0}` : performance.topRoomType,
      icon: isSuperAdmin ? Building2 : TrendingUp,
      cls: 'text-amber-500',
    },
    {
      title: isSuperAdmin ? 'Hotel Admins' : 'Food Sales',
      value: isSuperAdmin ? `${superStats?.totalHotelAdmins ?? 0}` : `₹${(performance.foodSales ?? 0).toLocaleString('en-IN')}`,
      icon: isSuperAdmin ? Users : Utensils,
      cls: 'text-rose-500',
      trend: { value: 15, isPositive: true },
    },
    { title: 'Inv. Value', value: '—', icon: Package, cls: 'text-slate-500' },
  ];

  // ── Apply filter ──────────────────────────────────────────────────────────
  const handleApply = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setActiveModule(pendingModule);
      setIsGenerating(false);
      toast({ title: 'Filters Applied' });
    }, 300);
  };

  // ── Export ────────────────────────────────────────────────────────────────
  const buildHTML = () => {
    const headers = cfg.metrics.map(m => `<th>${m.label}</th>`).join('');
    const rows = chartData.map(r => `<tr><td>${r.name}</td>${cfg.metrics.map(m => `<td>${cfg.yFmt(r[m.key] ?? 0)}</td>`).join('')}</tr>`).join('');
    return `<html><head><title>${cfg.title}</title><style>body{font-family:sans-serif;padding:40px}table{width:100%;border-collapse:collapse}th,td{padding:10px;border-bottom:1px solid #eee;font-size:12px}th{background:#f8fafc;font-weight:800;text-transform:uppercase}</style></head><body><h2>${cfg.title}</h2><table><thead><tr><th>Day</th>${headers}</tr></thead><tbody>${rows}</tbody></table></body></html>`;
  };
  const handlePrint = () => {
    const f = document.createElement('iframe'); f.style.display = 'none'; document.body.appendChild(f);
    const d = f.contentWindow?.document || f.contentDocument;
    if (d) { d.open(); d.write(buildHTML()); d.close(); setTimeout(() => { f.contentWindow?.focus(); f.contentWindow?.print(); document.body.removeChild(f); }, 500); }
  };
  const handleExport = () => {
    const rows = chartData.map(r => { const o: any = { Day: r.name }; cfg.metrics.forEach(m => { o[m.label] = r[m.key] ?? 0; }); return o; });
    exportToCSV(rows, `${activeModule}_report`);
    toast({ title: 'Exported as CSV' });
  };

  if (isLoading) return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
      className="p-3 space-y-3 pb-6 bg-blue-100 dark:bg-slate-950/50">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-white dark:bg-card rounded-xl shadow-sm border border-slate-100 dark:border-border/40">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground uppercase">Reports & Analytics</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Comprehensive operational intelligence and financial insights</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9 font-bold text-xs" onClick={handlePrint}><Download className="h-4 w-4 mr-2" />PDF</Button>
          <Button variant="outline" size="sm" className="h-9 font-bold text-xs" onClick={handleExport}><FileText className="h-4 w-4 mr-2" />Excel</Button>
          <Button variant="outline" size="sm" className="h-9 font-bold text-xs" onClick={handlePrint}><Printer className="h-4 w-4 mr-2" />Print</Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-3 grid-cols-1 md:grid-cols-3 lg:grid-cols-6">
        {statCards.map((s, i) => (
          <StatCard key={i} title={s.title} value={s.value}
            icon={<s.icon className={s.cls} />}
            trend={(s as any).trend}
            className="border border-slate-100 dark:border-border/40 shadow-sm bg-white dark:bg-card rounded-xl" />
        ))}
      </div>

      {/* Filters */}
      <Card className="border border-slate-100 dark:border-border/40 shadow-sm bg-white dark:bg-card rounded-xl">
        <CardContent className="p-4">
          <div className="grid gap-4 md:grid-cols-5">
            <div>
              <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Module</Label>
              <Select value={pendingModule} onValueChange={v => setPendingModule(v as ModuleKey)}>
                <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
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
                <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">From</Label>
                <Input type="date" className="h-10" value={pendingFrom} onChange={e => setPendingFrom(e.target.value)} />
              </div>
              <div className="flex-1">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">To</Label>
                <Input type="date" className="h-10" value={pendingTo} onChange={e => setPendingTo(e.target.value)} />
              </div>
            </div>
            <div>
              <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Department</Label>
              <Select value={pendingDept} onValueChange={setPendingDept}>
                <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="front-office">Front Office</SelectItem>
                  <SelectItem value="restaurant">Restaurant</SelectItem>
                  <SelectItem value="housekeeping">Housekeeping</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button className="h-10 w-full bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-widest text-[10px]"
                onClick={handleApply} disabled={isGenerating}>
                {isGenerating ? <Loader2 className="h-3 w-3 mr-2 animate-spin" /> : <Filter className="h-3 w-3 mr-2" />}Apply
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Area Chart */}
        <Card className="lg:col-span-2 border border-slate-100 dark:border-border/40 shadow-sm bg-white dark:bg-card rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between p-4 pb-0 flex-wrap gap-2">
            <div>
              <CardTitle className="text-base font-black uppercase tracking-tight">{cfg.title}</CardTitle>
              <p className="text-xs text-muted-foreground">{cfg.subtitle}</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {cfg.metrics.map(m => (
                <div key={m.key} className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: m.color }} />
                  <span className="text-[10px] font-bold uppercase">{m.label}</span>
                </div>
              ))}
            </div>
          </CardHeader>
          <CardContent className="h-[320px] p-4 pt-2">
            {chartData.length === 0
              ? <div className="flex items-center justify-center h-full text-slate-400 text-sm font-semibold">No data available</div>
              : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      {cfg.metrics.map(m => (
                        <linearGradient key={m.fillId} id={m.fillId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor={m.color} stopOpacity={0.15} />
                          <stop offset="95%" stopColor={m.color} stopOpacity={0} />
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} tickFormatter={cfg.yFmt} />
                    <Tooltip />
                    {cfg.metrics.map(m => (
                      <Area key={m.key} type="monotone" dataKey={m.key}
                        stroke={m.stroke} strokeWidth={3}
                        fillOpacity={1} fill={`url(#${m.fillId})`} name={m.label} />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              )}
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card className="border border-slate-100 dark:border-border/40 shadow-sm bg-white dark:bg-card rounded-xl">
          <CardHeader className="p-4 pb-0">
            <CardTitle className="text-xs font-black uppercase tracking-widest">{cfg.pieTitle}</CardTitle>
          </CardHeader>
          <CardContent className="h-[340px] p-4">
            {activePieData.every(d => d.value === 0)
              ? <div className="flex items-center justify-center h-full text-slate-400 text-sm font-semibold">No data available</div>
              : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={activePieData} innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                      {activePieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Report Access */}
      <div className="space-y-3 pt-2">
        <h3 className="text-lg font-black uppercase tracking-tight text-slate-800">Quick Report Access</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <QuickCard title="Daily Revenue"     icon={DollarSign} color="bg-emerald-500" onClick={() => { setPendingModule('revenue');   setActiveModule('revenue');   }} />
          <QuickCard title="Occupancy Summary" icon={BedDouble}   color="bg-blue-500"   onClick={() => { setPendingModule('occupancy'); setActiveModule('occupancy'); }} />
          <QuickCard title="Staff Performance" icon={Users}       color="bg-purple-500" onClick={() => { setPendingModule('staff');     setActiveModule('staff');     }} />
          <QuickCard title="Inventory Audit"   icon={Package}     color="bg-amber-500"  onClick={() => { setPendingModule('inventory'); setActiveModule('inventory'); }} />
        </div>
      </div>
    </motion.div>
  );
}
