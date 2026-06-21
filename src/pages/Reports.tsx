import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import {
  TrendingUp,
  Users,
  Calendar,
  Filter,
  Download,
  Printer,
  FileText,
  Activity,
  Package,
  Utensils,
  Settings2,
  DollarSign,
  BedDouble,
  RefreshCw,
  Loader2,
  ClipboardList
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { exportToCSV } from '@/lib/utils';
import { motion } from 'framer-motion';

const MODULE_CONFIGS: Record<string, any> = {
  revenue: {
    title: "Weekly Revenue Trends",
    subtitle: "Comparative analysis across revenue streams",
    yAxisFormatter: (v: number) => `$${v}`,
    metrics: [
      { key: 'rooms', label: 'Rooms', stroke: '#3b82f6', fill: 'url(#colorRooms)', color: '#3b82f6' },
      { key: 'restaurant', label: 'Food', stroke: '#10b981', fill: 'url(#colorRest)', color: '#10b981' },
      { key: 'other', label: 'Other', stroke: '#8b5cf6', fill: 'url(#colorOther)', color: '#8b5cf6' }
    ],
    data: [
      { name: 'Mon', rooms: 4500, restaurant: 2400, other: 800 },
      { name: 'Tue', rooms: 5200, restaurant: 1398, other: 1200 },
      { name: 'Wed', rooms: 4800, restaurant: 9800, other: 1000 },
      { name: 'Thu', rooms: 6100, restaurant: 3908, other: 1500 },
      { name: 'Fri', rooms: 8900, restaurant: 4800, other: 2100 },
      { name: 'Sat', rooms: 9500, restaurant: 7800, other: 2500 },
      { name: 'Sun', rooms: 8200, restaurant: 6300, other: 1800 },
    ],
    pieTitle: "Occupancy by Category",
    pieData: [
      { name: 'Standard', value: 35, color: '#3b82f6' },
      { name: 'Deluxe', value: 45, color: '#10b981' },
      { name: 'Suite', value: 15, color: '#f59e0b' },
      { name: 'Presidential', value: 5, color: '#8b5cf6' },
    ],
    barTitle: "Departmental Expenses",
    barKey: "value",
    barColor: "#f59e0b",
    barData: [
      { dept: 'Front Office', value: 12000 },
      { dept: 'Housekeeping', value: 18500 },
      { dept: 'Restaurant', value: 24000 },
      { dept: 'Maintenance', value: 8900 },
      { dept: 'Marketing', value: 5500 },
    ]
  },
  occupancy: {
    title: "Weekly Occupancy Trends",
    subtitle: "Occupancy percentages across room categories",
    yAxisFormatter: (v: number) => `${v}%`,
    metrics: [
      { key: 'standard', label: 'Standard', stroke: '#3b82f6', fill: 'url(#colorStandard)', color: '#3b82f6' },
      { key: 'deluxe', label: 'Deluxe', stroke: '#10b981', fill: 'url(#colorDeluxe)', color: '#10b981' },
      { key: 'suite', label: 'Suite', stroke: '#f59e0b', fill: 'url(#colorSuite)', color: '#f59e0b' },
      { key: 'presidential', label: 'Presidential', stroke: '#8b5cf6', fill: 'url(#colorPresidential)', color: '#8b5cf6' }
    ],
    data: [
      { name: 'Mon', standard: 65, deluxe: 50, suite: 40, presidential: 20 },
      { name: 'Tue', standard: 70, deluxe: 55, suite: 45, presidential: 20 },
      { name: 'Wed', standard: 75, deluxe: 60, suite: 50, presidential: 40 },
      { name: 'Thu', standard: 80, deluxe: 65, suite: 55, presidential: 40 },
      { name: 'Fri', standard: 90, deluxe: 85, suite: 75, presidential: 60 },
      { name: 'Sat', standard: 95, deluxe: 90, suite: 80, presidential: 80 },
      { name: 'Sun', standard: 85, deluxe: 75, suite: 60, presidential: 40 },
    ],
    pieTitle: "Booking Channels",
    pieData: [
      { name: 'Online OTA', value: 45, color: '#3b82f6' },
      { name: 'Direct Walk-in', value: 25, color: '#10b981' },
      { name: 'Corporate', value: 20, color: '#f59e0b' },
      { name: 'Travel Agent', value: 10, color: '#8b5cf6' },
    ],
    barTitle: "Average Stay Length (Days)",
    barKey: "value",
    barColor: '#3b82f6',
    barData: [
      { dept: 'Standard Room', value: 1.8 },
      { dept: 'Deluxe Room', value: 2.5 },
      { dept: 'Suite Room', value: 4.2 },
      { dept: 'Presidential Suite', value: 5.5 },
    ]
  },
  inventory: {
    title: "Weekly Inventory & Stock Trends",
    subtitle: "Stock values, order costs, and waste tracking",
    yAxisFormatter: (v: number) => `$${v}`,
    metrics: [
      { key: 'stockValue', label: 'Stock Value', stroke: '#3b82f6', fill: 'url(#colorStockValue)', color: '#3b82f6' },
      { key: 'orderCosts', label: 'Order Costs', stroke: '#f59e0b', fill: 'url(#colorOrderCosts)', color: '#f59e0b' },
      { key: 'waste', label: 'Waste', stroke: '#ef4444', fill: 'url(#colorWaste)', color: '#ef4444' }
    ],
    data: [
      { name: 'Mon', stockValue: 18500, orderCosts: 2000, waste: 300 },
      { name: 'Tue', stockValue: 17800, orderCosts: 500, waste: 250 },
      { name: 'Wed', stockValue: 19500, orderCosts: 4200, waste: 400 },
      { name: 'Thu', stockValue: 18900, orderCosts: 800, waste: 350 },
      { name: 'Fri', stockValue: 22000, orderCosts: 6500, waste: 600 },
      { name: 'Sat', stockValue: 20500, orderCosts: 1200, waste: 800 },
      { name: 'Sun', stockValue: 19000, orderCosts: 400, waste: 500 },
    ],
    pieTitle: "Stock Categories",
    pieData: [
      { name: 'F&B Supplies', value: 40, color: '#3b82f6' },
      { name: 'Room Amenities', value: 25, color: '#10b981' },
      { name: 'Housekeeping Supply', value: 20, color: '#f59e0b' },
      { name: 'Maintenance Stock', value: 15, color: '#8b5cf6' },
    ],
    barTitle: "Stock Turnover Rate",
    barKey: "value",
    barColor: '#10b981',
    barData: [
      { dept: 'F&B Supplies', value: 8.5 },
      { dept: 'Amenities', value: 5.8 },
      { dept: 'Housekeeping', value: 4.2 },
      { dept: 'Maintenance', value: 2.1 },
    ]
  },
  staff: {
    title: "Weekly HRMS & Payroll Trends",
    subtitle: "Payroll cost, active staff headcount, and overtime hours",
    yAxisFormatter: (v: number) => `${v}`,
    metrics: [
      { key: 'payrollCost', label: 'Payroll Cost ($)', stroke: '#10b981', fill: 'url(#colorPayrollCost)', color: '#10b981' },
      { key: 'activeStaff', label: 'Active Staff (x10)', stroke: '#3b82f6', fill: 'url(#colorActiveStaff)', color: '#3b82f6' },
      { key: 'overtime', label: 'Overtime Hours', stroke: '#8b5cf6', fill: 'url(#colorOvertime)', color: '#8b5cf6' }
    ],
    data: [
      { name: 'Mon', payrollCost: 4200, activeStaff: 480, overtime: 12 },
      { name: 'Tue', payrollCost: 4200, activeStaff: 500, overtime: 15 },
      { name: 'Wed', payrollCost: 4300, activeStaff: 520, overtime: 22 },
      { name: 'Thu', payrollCost: 4250, activeStaff: 510, overtime: 18 },
      { name: 'Fri', payrollCost: 4800, activeStaff: 580, overtime: 35 },
      { name: 'Sat', payrollCost: 5200, activeStaff: 600, overtime: 48 },
      { name: 'Sun', payrollCost: 4600, activeStaff: 540, overtime: 28 },
    ],
    pieTitle: "Staffing by Department",
    pieData: [
      { name: 'F&B Service', value: 35, color: '#3b82f6' },
      { name: 'Housekeeping', value: 30, color: '#10b981' },
      { name: 'Front Office', value: 20, color: '#f59e0b' },
      { name: 'Maintenance', value: 10, color: '#8b5cf6' },
      { name: 'Administration', value: 5, color: '#ec4899' },
    ],
    barTitle: "Average Training Hours",
    barKey: "value",
    barColor: '#8b5cf6',
    barData: [
      { dept: 'F&B Service', value: 15 },
      { dept: 'Front Office', value: 12 },
      { dept: 'Maintenance', value: 10 },
      { dept: 'Housekeeping', value: 8 },
    ]
  }
};

const Hammer = ({ className }: { className?: string }) => <Activity className={className} />;

const QuickReportCard = ({ 
  title, 
  icon: Icon, 
  color,
  onClick 
}: { 
  title: string; 
  icon: any; 
  color: string;
  onClick: () => void;
}) => (
  <Card 
    className="hover:shadow-lg transition-all cursor-pointer border border-slate-100 dark:border-border/40 shadow-sm group bg-white dark:bg-card hover:scale-[1.02] duration-200"
    onClick={onClick}
  >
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

export default function Reports() {
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const [pendingReportType, setPendingReportType] = useState('revenue');
  const [pendingDepartment, setPendingDepartment] = useState('all');
  const [pendingFromDate, setPendingFromDate] = useState('');
  const [pendingToDate, setPendingToDate] = useState('');

  const [reportType, setReportType] = useState('revenue');
  const [department, setDepartment] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const generateReportHTML = () => {
    const stats = getStats();
    const metricsHeaders = currentConfig.metrics.map((m: any) => `<th style="text-align: right;">${m.label}</th>`).join('');
    const rows = currentConfig.data.map((row: any) => `
      <tr>
        <td style="font-weight: bold; color: #0f172a;">${row.name}</td>
        ${currentConfig.metrics.map((m: any) => `<td style="text-align: right; color: #475569;">${currentConfig.yAxisFormatter ? currentConfig.yAxisFormatter(row[m.key]) : row[m.key]}</td>`).join('')}
      </tr>
    `).join('');

    const statsCards = stats.map((s: any) => `
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; text-align: center;">
        <div style="font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 4px;">${s.title}</div>
        <div style="font-size: 16px; font-weight: 900; color: #0f172a;">${s.value}</div>
      </div>
    `).join('');

    return `
      <html>
        <head>
          <title>${currentConfig.title}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body { font-family: 'Outfit', sans-serif; color: #1e293b; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo h1 { font-size: 22px; font-weight: 900; color: #0f172a; margin: 0; text-transform: uppercase; }
            .logo p { font-size: 10px; font-weight: 700; color: #94a3b8; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title h2 { font-size: 18px; font-weight: 800; color: #6366f1; margin: 0; text-transform: uppercase; text-align: right; }
            .stats-grid { display: grid; grid-template-cols: repeat(3, 1fr); gap: 15px; margin-bottom: 30px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #f8fafc; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; padding: 12px; border-bottom: 2px solid #e2e8f0; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 12px; }
            .footer { text-align: center; margin-top: 40px; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 10px; color: #94a3b8; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo"><h1>NP Digital Solutions</h1><p>Property Grid Intelligence</p></div>
            <div class="title"><h2>${currentConfig.title}</h2><p>Report Period: Weekly</p></div>
          </div>
          <div class="stats-grid">
            ${statsCards}
          </div>
          <h3 style="font-size: 14px; font-weight: 800; text-transform: uppercase; color: #0f172a; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 10px;">Weekly Breakdown</h3>
          <table>
            <thead>
              <tr>
                <th style="text-align: left;">Day</th>
                ${metricsHeaders}
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
          <div class="footer">NP Digital Solutions • Reports & Analytics Confidential Audit • Generated by HMS AI</div>
        </body>
      </html>
    `;
  };

  const handlePrint = () => {
    toast({ title: 'Report Sent to Printer', description: 'Opening print dialog...' });
    const reportHtml = generateReportHTML();
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(reportHtml);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        document.body.removeChild(iframe);
      }, 500);
    }
  };

  const handleExportExcel = () => {
    const dataToExport = currentConfig.data.map((row: any) => {
      const newRow: any = { Day: row.name };
      currentConfig.metrics.forEach((metric: any) => {
        newRow[metric.label] = row[metric.key];
      });
      return newRow;
    });
    exportToCSV(dataToExport, `${reportType}_report`);
    toast({ title: 'Export Successful', description: 'Report exported as CSV/Excel.' });
  };

  const getStats = () => {
    let factor = 1;
    if (fromDate && toDate) {
      const diffTime = Math.abs(new Date(toDate).getTime() - new Date(fromDate).getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      factor = Math.max(0.1, diffDays / 7);
    }

    let revenueBase = 128450;
    let occupancyBase = 84.2;
    let bookingsBase = 458;
    let adrBase = 215;
    let foodSalesBase = 42180;
    let inventoryBase = 18500;

    if (department === 'restaurant') {
      revenueBase = 42180; occupancyBase = 0; bookingsBase = 182; adrBase = 45; foodSalesBase = 42180; inventoryBase = 8200;
    } else if (department === 'front-office') {
      revenueBase = 86270; occupancyBase = 84.2; bookingsBase = 276; adrBase = 312; foodSalesBase = 0; inventoryBase = 4100;
    }

    const scaledRevenue = Math.round(revenueBase * factor);
    const scaledBookings = Math.round(bookingsBase * factor);
    
    return [
      { title: "Total Revenue", value: `$${scaledRevenue.toLocaleString()}`, icon: 'dollar', trend: { value: 12, isPositive: true }, colorClass: "text-emerald-500" },
      { title: "Occupancy", value: occupancyBase > 0 ? (occupancyBase + (factor - 1) * 2).toFixed(1) + '%' : '0.0%', icon: 'bed', trend: { value: 5, isPositive: true }, colorClass: "text-blue-500" },
      { title: "Total Bookings", value: scaledBookings.toLocaleString(), icon: 'clipboard', trend: { value: 8, isPositive: true }, colorClass: "text-purple-500" },
      { title: "Avg. Daily Rate", value: adrBase > 0 ? '$' + Math.round(adrBase + (factor - 1) * 5) : 'N/A', icon: 'trending', trend: { value: 2, isPositive: true }, colorClass: "text-amber-500" },
      { title: "Food Sales", value: `$${Math.round(foodSalesBase * factor).toLocaleString()}`, icon: 'utensils', trend: { value: 15, isPositive: true }, colorClass: "text-rose-500" },
      { title: "Inv. Value", value: '$' + Math.round(inventoryBase).toLocaleString(), icon: 'package', colorClass: "text-slate-500" },
    ];
  };

  const handleApplyFilters = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setReportType(pendingReportType);
      setDepartment(pendingDepartment);
      setFromDate(pendingFromDate);
      setToDate(pendingToDate);
      setIsGenerating(false);
      toast({ title: 'Filters Applied', description: 'Report dashboard updated.' });
    }, 600);
  };

  const handleQuickAccess = (title: string, module: string, dept: string, isDaily?: boolean) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    setPendingReportType(module);
    setPendingDepartment(dept);
    if (isDaily) {
      setPendingFromDate(todayStr);
      setPendingToDate(todayStr);
    } else {
      setPendingFromDate('');
      setPendingToDate('');
    }
    handleApplyFilters();
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const currentConfig = MODULE_CONFIGS[reportType];
  const currentStats = getStats();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-3 space-y-3 pb-6 animate-fade-in bg-blue-100 dark:bg-slate-950/50"

    >
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-3 p-4 bg-white dark:bg-card rounded-xl shadow-sm border border-slate-100 dark:border-border/40">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground uppercase">Reports & Analytics</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Comprehensive operational intelligence and financial insights</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9 font-bold text-xs" onClick={handlePrint}>
            <Download className="h-4 w-4 mr-2" /> PDF
          </Button>
          <Button variant="outline" size="sm" className="h-9 font-bold text-xs" onClick={handleExportExcel}>
            <FileText className="h-4 w-4 mr-2" /> Excel
          </Button>
          <Button variant="outline" size="sm" className="h-9 font-bold text-xs" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" /> Print
          </Button>
        </div>
      </div>

      <div className="grid gap-3 grid-cols-1 md:grid-cols-3 lg:grid-cols-6">
        {currentStats.map((stat, i) => {
          const IconComponent = 
            stat.icon === 'dollar' ? DollarSign :
            stat.icon === 'bed' ? BedDouble :
            stat.icon === 'clipboard' ? ClipboardList :
            stat.icon === 'trending' ? TrendingUp :
            stat.icon === 'utensils' ? Utensils : Package;
          return (
            <StatCard 
              key={i}
              title={stat.title} 
              value={stat.value} 
              icon={<IconComponent className={stat.colorClass} />} 
              trend={stat.trend} 
              className="border border-slate-100 dark:border-border/40 shadow-sm bg-white dark:bg-card rounded-xl" 
            />
          );
        })}
      </div>

      <Card className="border border-slate-100 dark:border-border/40 shadow-sm bg-white dark:bg-card rounded-xl">
        <CardContent className="p-4">
          <div className="grid gap-4 md:grid-cols-5">
            <div>
              <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Module</Label>
              <Select value={pendingReportType} onValueChange={setPendingReportType}>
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
                <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">From</Label>
                <Input type="date" className="h-10 bg-background/50 border-muted-foreground/20" value={pendingFromDate} onChange={(e) => setPendingFromDate(e.target.value)} />
              </div>
              <div className="flex-1">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">To</Label>
                <Input type="date" className="h-10 bg-background/50 border-muted-foreground/20" value={pendingToDate} onChange={(e) => setPendingToDate(e.target.value)} />
              </div>
            </div>
            <div>
              <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Department</Label>
              <Select value={pendingDepartment} onValueChange={setPendingDepartment}>
                <SelectTrigger className="h-10 bg-background/50 border-muted-foreground/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="front-office">Front Office</SelectItem>
                  <SelectItem value="restaurant">Restaurant</SelectItem>
                  <SelectItem value="housekeeping">Housekeeping</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button className="h-10 w-full bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-widest text-[10px]" onClick={handleApplyFilters} disabled={isGenerating}>
                {isGenerating ? <Loader2 className="h-3 w-3 mr-2 animate-spin" /> : <Filter className="h-3 w-3 mr-2" />} Apply
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 border border-slate-100 dark:border-border/40 shadow-sm bg-white dark:bg-card rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between p-4 pb-0">
            <div>
              <CardTitle className="text-base font-black uppercase tracking-tight">{currentConfig.title}</CardTitle>
              <p className="text-xs text-muted-foreground">{currentConfig.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              {currentConfig.metrics.map((metric: any) => (
                <div key={metric.key} className="flex items-center gap-1.5 mr-4">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: metric.color }} />
                  <span className="text-[10px] font-bold uppercase">{metric.label}</span>
                </div>
              ))}
            </div>
          </CardHeader>
          <CardContent className="h-[320px] p-4 pt-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={currentConfig.data}>
                <defs>
                  <linearGradient id="colorRooms" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient>
                  <linearGradient id="colorRest" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                  <linearGradient id="colorOther" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15}/><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} tickFormatter={currentConfig.yAxisFormatter} />
                <Tooltip />
                {currentConfig.metrics.map((metric: any) => (
                  <Area key={metric.key} type="monotone" dataKey={metric.key} stroke={metric.stroke} strokeWidth={3} fillOpacity={1} fill={metric.fill} name={metric.label} />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border border-slate-100 dark:border-border/40 shadow-sm bg-white dark:bg-card rounded-xl">
            <CardHeader className="p-4 pb-0"><CardTitle className="text-xs font-black uppercase tracking-widest">{currentConfig.pieTitle}</CardTitle></CardHeader>
            <CardContent className="h-[260px] p-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={currentConfig.pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {currentConfig.pieData.map((entry: any, index: number) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <h3 className="text-lg font-black uppercase tracking-tight text-slate-800">Quick Report Access</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <QuickReportCard title="Daily Revenue" icon={DollarSign} color="bg-emerald-500" onClick={() => handleQuickAccess("Daily Revenue", "revenue", "all", true)} />
          <QuickReportCard title="Occupancy Summary" icon={BedDouble} color="bg-blue-500" onClick={() => handleQuickAccess("Occupancy Summary", "occupancy", "front-office")} />
          <QuickReportCard title="Staff Performance" icon={Users} color="bg-purple-500" onClick={() => handleQuickAccess("Staff Performance", "staff", "all")} />
          <QuickReportCard title="Inventory Audit" icon={Package} color="bg-amber-500" onClick={() => handleQuickAccess("Inventory Audit", "inventory", "housekeeping")} />
        </div>
      </div>
    </motion.div>
  );
}
