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
  LineChart,
  Line,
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
  IndianRupee, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter,
  Download,
  Printer,
  FileText,
  Activity,
  Package,
  Utensils,
  Settings2,
  DollarSign,
  BedDouble
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

const MODULE_CONFIGS: Record<string, {
  title: string;
  subtitle: string;
  yAxisFormatter: (v: number) => string;
  metrics: { key: string; label: string; stroke: string; fill: string; color: string }[];
  data: any[];
  pieData: { name: string; value: number; color: string }[];
  pieTitle: string;
  barData: { dept: string; value: number }[];
  barTitle: string;
  barKey: string;
  barColor: string;
}> = {
  revenue: {
    title: "Weekly Revenue Trends",
    subtitle: "Comparative analysis across revenue streams",
    yAxisFormatter: (v) => `$${v}`,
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
    yAxisFormatter: (v) => `${v}%`,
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
    yAxisFormatter: (v) => `$${v}`,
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
    yAxisFormatter: (v) => `${v}`,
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
const revenueData = [
  { name: 'Mon', rooms: 4000, restaurant: 2400 },
  { name: 'Tue', rooms: 3000, restaurant: 1398 },
  { name: 'Wed', rooms: 2000, restaurant: 9800 },
  { name: 'Thu', rooms: 2780, restaurant: 3908 },
  { name: 'Fri', rooms: 1890, restaurant: 4800 },
  { name: 'Sat', rooms: 2390, restaurant: 3800 },
  { name: 'Sun', rooms: 3490, restaurant: 4300 },
];

const occupancyData = [
  { name: 'Deluxe', value: 400, color: '#3b82f6' },
  { name: 'Super Deluxe', value: 300, color: '#10b981' },
  { name: 'Suite', value: 300, color: '#f59e0b' },
  { name: 'Single', value: 200, color: '#ef4444' },
];

const departmentalExpenses = [
  { dept: 'Kitchen', cost: 4500 },
  { dept: 'Housekeeping', cost: 2100 },
  { dept: 'Maintenance', cost: 3800 },
  { dept: 'Front Office', cost: 1200 },
  { dept: 'Security', cost: 900 },
];

const QuickReportCard = ({ title, icon: Icon, color }: any) => (
  <Card className="group hover:shadow-lg transition-all cursor-pointer border-none shadow-md bg-white/50 backdrop-blur-sm">
    <CardContent className="p-4 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color} text-white shadow-lg shadow-${color.split('-')[1]}-200 group-hover:scale-110 transition-transform`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <h4 className="text-sm font-black uppercase tracking-tight text-slate-700">{title}</h4>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Generate Analysis</p>
      </div>
    </CardContent>
  </Card>
);

export default function Reports() {
  const [isLoading, setIsLoading] = useState(true);
  
  // Pending filter states (inputs)
  const [pendingReportType, setPendingReportType] = useState('revenue');
  const [pendingDepartment, setPendingDepartment] = useState('all');
  const [pendingFromDate, setPendingFromDate] = useState('');
  const [pendingToDate, setPendingToDate] = useState('');

  // Applied filter states (passed to chart and calculators)
  const [reportType, setReportType] = useState('revenue');
  const [department, setDepartment] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);
  const { toast } = useToast();

  const handlePrint = () => {
    const reportHtml = `
      <html>
        <head>
          <title>Operational Intelligence Executive Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body { font-family: 'Outfit', sans-serif; color: #1e293b; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo h1 { font-size: 22px; font-weight: 900; color: #0f172a; margin: 0; text-transform: uppercase; letter-spacing: -0.5px; }
            .logo p { font-size: 10px; font-weight: 700; color: #94a3b8; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title h2 { font-size: 18px; font-weight: 800; color: #6366f1; margin: 0; text-transform: uppercase; text-align: right; }
            .stats { display: grid; grid-template-cols: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
            .stat-card { background: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 15px; text-align: center; }
            .stat-card p { font-size: 9px; font-weight: 800; color: #64748b; margin: 0 0 5px 0; text-transform: uppercase; }
            .stat-card h3 { font-size: 18px; font-weight: 900; color: #0f172a; margin: 0; }
            .section-title { font-size: 12px; font-weight: 900; text-transform: uppercase; color: #64748b; margin: 30px 0 15px 0; border-left: 4px solid #6366f1; padding-left: 10px; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #f8fafc; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; font-size: 11px; }
            .footer { text-align: center; margin-top: 40px; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 10px; color: #94a3b8; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo"><h1>NP Digital Solutions</h1><p>HMS Strategic Intelligence</p></div>
            <div class="title"><h2>Executive Operational Audit</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          
          <div class="section-title">Global Key Performance Indicators</div>
          <div class="stats">
            <div class="stat-card"><p>Gross Revenue</p><h3>$128,450.00</h3></div>
            <div class="stat-card"><p>Occupancy Yield</p><h3 style="color: #059669">84.2%</h3></div>
            <div class="stat-card"><p>ADR Performance</p><h3>$215.00</h3></div>
          </div>

          <div class="section-title">Departmental Performance Matrix</div>
          <table>
            <thead>
              <tr>
                <th>Operational Sector</th>
                <th>Revenue Node</th>
                <th>Expense Node</th>
                <th style="text-align: right;">Net Performance</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Front Office (Rooms)</td><td>$84,200.00</td><td>$12,000.00</td><td style="text-align: right; font-weight: 800; color: #059669">+$72,200.00</td></tr>
              <tr><td>Restaurant (F&B)</td><td>$42,180.00</td><td>$24,000.00</td><td style="text-align: right; font-weight: 800; color: #059669">+$18,180.00</td></tr>
              <tr><td>Housekeeping</td><td>$0.00</td><td>$18,500.00</td><td style="text-align: right; font-weight: 800; color: #dc2626">-$18,500.00</td></tr>
              <tr><td>Maintenance</td><td>$0.00</td><td>$8,900.00</td><td style="text-align: right; font-weight: 800; color: #dc2626">-$8,900.00</td></tr>
            </tbody>
          </table>

          <div class="section-title">Inventory & Asset Liquidity</div>
          <div class="stats">
            <div class="stat-card"><p>Inventory Value</p><h3>$18,500.00</h3></div>
            <div class="stat-card"><p>Supply Turnover</p><h3>4.2x</h3></div>
            <div class="stat-card"><p>Asset Health</p><h3 style="color: #0ea5e9">SECURE</h3></div>
          </div>

          <div class="footer">NP Digital Solutions • Strategic Intelligence Confidential Report • Generated by HMS AI Engine</div>
        </body>
      </html>
    `;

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

  // Compute stats based on applied filters
  const getStats = () => {
    let factor = 1;
    if (fromDate && toDate) {
      const diffTime = Math.abs(new Date(toDate).getTime() - new Date(fromDate).getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      factor = Math.max(0.1, diffDays / 7);
    }

    // Base values (Weekly, All Departments)
    let revenueBase = 128450;
    let occupancyBase = 84.2;
    let bookingsBase = 458;
    let adrBase = 215;
    let foodSalesBase = 42180;
    let inventoryBase = 18500;

    if (department === 'restaurant') {
      revenueBase = 42180;
      occupancyBase = 0;
      bookingsBase = 182;
      adrBase = 45;
      foodSalesBase = 42180;
      inventoryBase = 8200;
    } else if (department === 'front-office') {
      revenueBase = 86270;
      occupancyBase = 84.2;
      bookingsBase = 276;
      adrBase = 312;
      foodSalesBase = 0;
      inventoryBase = 4100;
    } else if (department === 'housekeeping') {
      revenueBase = 0;
      occupancyBase = 84.2;
      bookingsBase = 0;
      adrBase = 0;
      foodSalesBase = 0;
      inventoryBase = 6200;
    }

    const scaledRevenue = Math.round(revenueBase * factor);
    const scaledBookings = Math.round(bookingsBase * factor);
    const scaledFoodSales = Math.round(foodSalesBase * factor);
    
    const finalOccupancy = occupancyBase > 0 ? (Math.min(100, Math.max(10, occupancyBase + (factor - 1) * 2))).toFixed(1) + '%' : '0.0%';
    const finalAdr = adrBase > 0 ? '$' + Math.round(adrBase + (factor - 1) * 5) : 'N/A';
    const finalInventory = '$' + Math.round(inventoryBase).toLocaleString();

    return [
      { title: "Total Revenue", value: scaledRevenue > 0 ? `$${scaledRevenue.toLocaleString()}` : "$0", icon: 'dollar', trend: { value: 12, isPositive: true }, colorClass: "text-emerald-500" },
      { title: "Occupancy", value: finalOccupancy, icon: 'bed', trend: { value: 5, isPositive: true }, colorClass: "text-blue-500" },
      { title: "Total Bookings", value: scaledBookings > 0 ? scaledBookings.toLocaleString() : "0", icon: 'clipboard', trend: { value: 8, isPositive: true }, colorClass: "text-purple-500" },
      { title: "Avg. Daily Rate", value: finalAdr, icon: 'trending', trend: { value: 2, isPositive: true }, colorClass: "text-amber-500" },
      { title: "Food Sales", value: scaledFoodSales > 0 ? `$${scaledFoodSales.toLocaleString()}` : "$0", icon: 'utensils', trend: { value: 15, isPositive: true }, colorClass: "text-rose-500" },
      { title: "Inv. Value", value: finalInventory, icon: 'package', colorClass: "text-slate-500" },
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
      
      const moduleName = pendingReportType === 'revenue' ? 'Financial Revenue' :
                         pendingReportType === 'occupancy' ? 'Room Occupancy' :
                         pendingReportType === 'inventory' ? 'Inventory & Stock' : 'HRMS & Payroll';
      
      const deptName = pendingDepartment === 'all' ? 'All Departments' :
                       pendingDepartment === 'front-office' ? 'Front Office' :
                       pendingDepartment === 'restaurant' ? 'Restaurant' : 'Housekeeping';

      toast({
        title: 'Filters Applied',
        description: `Recalculated ${moduleName} report for ${deptName}.`,
      });
    }, 600);
  };

  const handleQuickAccess = (title: string, module: string, dept: string, isDaily?: boolean) => {
    setPendingReportType(module);
    setPendingDepartment(dept);
    
    const todayStr = new Date().toISOString().slice(0, 10);
    if (isDaily) {
      setPendingFromDate(todayStr);
      setPendingToDate(todayStr);
    } else {
      setPendingFromDate('');
      setPendingToDate('');
    }

    setIsGenerating(true);
    setTimeout(() => {
      setReportType(module);
      setDepartment(dept);
      if (isDaily) {
        setFromDate(todayStr);
        setToDate(todayStr);
      } else {
        setFromDate('');
        setToDate('');
      }
      setIsGenerating(false);
      toast({
        title: 'Quick Report Loaded',
        description: `Configured dashboard for "${title}" successfully.`,
      });
    }, 600);
  };

  const exportToExcel = () => {
    const currentConfig = MODULE_CONFIGS[reportType];
    const data = currentConfig.data;
    const metrics = currentConfig.metrics;
    
    // Headers
    let headers = ['Day'];
    metrics.forEach(m => headers.push(m.label));
    
    let csvContent = headers.join(',') + '\n';
    
    data.forEach((row: any) => {
      let line = [row.name];
      metrics.forEach(m => {
        line.push(row[m.key]);
      });
      csvContent += line.join(',') + '\n';
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    const moduleLabel = reportType === 'revenue' ? 'Revenue' :
                       reportType === 'occupancy' ? 'Occupancy' :
                       reportType === 'inventory' ? 'Inventory' : 'HRMS';
    
    const dateStr = new Date().toISOString().slice(0, 10);
    link.setAttribute('download', `Report_${moduleLabel}_${department}_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: 'Excel Export Successful',
      description: `CSV file downloaded successfully for ${moduleLabel}.`,
    });
  };

  const printReport = (isPdf: boolean) => {
    const currentConfig = MODULE_CONFIGS[reportType];
    const dateStr = new Date().toLocaleDateString();
    const currentStats = getStats();
    
    const htmlContent = `
      <html>
        <head>
          <title>HMS Report - ${currentConfig.title}</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              color: #1e293b;
              margin: 40px;
              line-height: 1.5;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 2px solid #e2e8f0;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .title {
              font-size: 22px;
              font-weight: 800;
              color: #0f172a;
              text-transform: uppercase;
              letter-spacing: -0.5px;
            }
            .meta {
              font-size: 11px;
              color: #64748b;
              margin-top: 4px;
            }
            .grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 15px;
              margin-bottom: 35px;
            }
            .card {
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              padding: 12px 15px;
              background: #f8fafc;
            }
            .card-title {
              font-size: 9px;
              text-transform: uppercase;
              font-weight: 700;
              color: #64748b;
              margin-bottom: 4px;
            }
            .card-value {
              font-size: 18px;
              font-weight: 800;
              color: #0f172a;
            }
            .section-title {
              font-size: 14px;
              font-weight: 700;
              color: #0f172a;
              margin-bottom: 12px;
              text-transform: uppercase;
              border-left: 4px solid #0f172a;
              padding-left: 8px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 35px;
            }
            th {
              background-color: #f1f5f9;
              color: #475569;
              text-align: left;
              padding: 8px 10px;
              font-size: 10px;
              text-transform: uppercase;
              font-weight: 700;
              border-bottom: 2px solid #cbd5e1;
            }
            td {
              padding: 8px 10px;
              border-bottom: 1px solid #e2e8f0;
              font-size: 12px;
            }
            .columns {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 30px;
            }
            .footer {
              text-align: center;
              font-size: 9px;
              color: #94a3b8;
              margin-top: 40px;
              border-top: 1px solid #e2e8f0;
              padding-top: 12px;
            }
            @media print {
              body { margin: 20px; }
              .card { background: #ffffff !important; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="title">${currentConfig.title}</div>
              <div class="meta">Department: ${department === 'all' ? 'All Departments' : department.toUpperCase()} | Date Range: ${fromDate || 'N/A'} to ${toDate || 'N/A'}</div>
            </div>
            <div style="text-align: right">
              <div style="font-weight: 700; font-size: 12px;">HMS Operations Hub</div>
              <div class="meta">Date: ${dateStr}</div>
            </div>
          </div>

          <div class="section-title">Key Performance Indicators</div>
          <div class="grid">
            ${currentStats.map(stat => `
              <div class="card">
                <div class="card-title">${stat.title}</div>
                <div class="card-value">${stat.value}</div>
              </div>
            `).join('')}
          </div>

          <div class="section-title">Weekly Breakdown</div>
          <table>
            <thead>
              <tr>
                <th>Day</th>
                ${currentConfig.metrics.map(m => `<th>${m.label}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${currentConfig.data.map(row => `
                <tr>
                  <td style="font-weight: 700;">${row.name}</td>
                  ${currentConfig.metrics.map(m => `<td>${m.key === 'payrollCost' ? '$' : ''}${row[m.key].toLocaleString()}${reportType === 'occupancy' ? '%' : ''}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="columns">
            <div>
              <div class="section-title">${currentConfig.pieTitle}</div>
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Share (%)</th>
                  </tr>
                </thead>
                <tbody>
                  ${currentConfig.pieData.map(row => `
                    <tr>
                      <td>${row.name}</td>
                      <td>${row.value}%</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div>
              <div class="section-title">${currentConfig.barTitle}</div>
              <table>
                <thead>
                  <tr>
                    <th>Department / Room</th>
                    <th>Value</th>
                  </tr>
                </thead>
                <tbody>
                  ${currentConfig.barData.map(row => `
                    <tr>
                      <td>${row.dept}</td>
                      <td>${currentConfig.barKey === 'cost' || reportType === 'revenue' ? '$' : ''}${row.value.toLocaleString()}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="footer">
            Generated by HMS Reports Engine. Confidential document.
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();
    }

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 300);

    toast({
      title: isPdf ? 'PDF Saved' : 'Report Sent to Printer',
      description: `Sent to print job for ${currentConfig.title}.`,
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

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
      className="hover:shadow-lg transition-all cursor-pointer border-none shadow-sm group bg-card/60 backdrop-blur-sm hover:scale-[1.02] duration-200"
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

  const currentConfig = MODULE_CONFIGS[reportType];
  const currentStats = getStats();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8 pb-10"
    >
      <PageHeader
        title="Reports & Analytics"
        description="Comprehensive operational intelligence and financial insights"
      >
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9" onClick={() => printReport(true)}>
            <Download className="h-4 w-4 mr-2" /> PDF
          </Button>
          <Button variant="outline" size="sm" className="h-9" onClick={exportToExcel}>
            <FileText className="h-4 w-4 mr-2" /> Excel
          </Button>
          <Button variant="outline" size="sm" className="h-9" onClick={() => printReport(false)}>
            <Printer className="h-4 w-4 mr-2" /> Print
          </Button>
        </div>
      </PageHeader>

      {/* Analytics Overview Cards */}
      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-6">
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
              className="border-none shadow-md" 
            />
          );
        })}
      </div>

      {/* Advanced Filters */}
      <Card className="border-none shadow-sm bg-card/50 backdrop-blur-md">
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-5">
            <div className="col-span-1">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Report Module</Label>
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
                <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">From Date</Label>
                <Input 
                  type="date" 
                  className="h-10 bg-background/50 border-muted-foreground/20" 
                  value={pendingFromDate}
                  onChange={(e) => setPendingFromDate(e.target.value)}
                />
              </div>
              <div className="flex-1">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">To Date</Label>
                <Input 
                  type="date" 
                  className="h-10 bg-background/50 border-muted-foreground/20" 
                  value={pendingToDate}
                  onChange={(e) => setPendingToDate(e.target.value)}
                />
              </div>
            </div>
            <div>
              <Label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Department</Label>
              <Select value={pendingDepartment} onValueChange={setPendingDepartment}>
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
              <Button 
                className="h-10 w-full bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-widest text-[10px]"
                onClick={handleApplyFilters}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-3 w-3 mr-2 animate-spin" /> Recalculating...
                  </>
                ) : (
                  <>
                    <Filter className="h-3 w-3 mr-2" /> Apply Filters
                  </>
                )}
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
              <CardTitle className="text-lg font-black uppercase tracking-tight">{currentConfig.title}</CardTitle>
              <p className="text-xs text-muted-foreground">{currentConfig.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              {currentConfig.metrics.map((metric) => (
                <div key={metric.key} className="flex items-center gap-1.5 mr-4">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: metric.color }} />
                  <span className="text-[10px] font-bold uppercase">{metric.label}</span>
                </div>
              ))}
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                onClick={handleApplyFilters}
                disabled={isGenerating}
              >
                <RefreshCw className={`h-4 w-4 ${isGenerating ? 'animate-spin' : ''}`} />
              </Button>
  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20 animate-fade-in">
      {/* Premium Glass Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader
          title="Executive Intelligence"
          description="Consolidated operational metrics, fiscal performance and strategic yield analysis terminal."
          icon={TrendingUp}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" className="h-10 rounded-xl bg-white border-2 border-slate-100 font-bold uppercase tracking-widest text-[10px] gap-2 shadow-sm" onClick={handlePrint}>
            <Printer className="h-4 w-4" /> Print Report
          </Button>
          <Button variant="outline" size="sm" className="h-10 rounded-xl bg-white border-2 border-slate-100 font-bold uppercase tracking-widest text-[10px] gap-2 shadow-sm" onClick={() => handleExport('excel')}>
            <Download className="h-4 w-4" /> Export Excel
          </Button>
        </div>
      </div>

      {/* Main Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Performance Area */}
        <Card className="lg:col-span-2 border-none shadow-2xl bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
          <CardHeader className="flex flex-row items-center justify-between p-8 pb-2">
            <div>
              <CardTitle className="text-lg font-black uppercase tracking-tighter text-slate-800">Revenue Trajectory</CardTitle>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-1.5"><Activity className="w-3 h-3 text-primary" /> Live Data Stream • Last 7 Days</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-100 font-black text-[9px] px-2 py-1 rounded-lg">ROOMS</Badge>
              <Badge variant="outline" className="bg-emerald-50 text-emerald-600 border-emerald-100 font-black text-[9px] px-2 py-1 rounded-lg">REST.</Badge>
            </div>
          </CardHeader>
          <CardContent className="h-[350px] p-8 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={currentConfig.data}>
                <defs>
                  {/* Revenue */}
                  <linearGradient id="colorRooms" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRest" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOther" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  
                  {/* Occupancy */}
                  <linearGradient id="colorStandard" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorDeluxe" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSuite" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPresidential" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  
                  {/* Inventory */}
                  <linearGradient id="colorStockValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOrderCosts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorWaste" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  
                  {/* HRMS */}
                  <linearGradient id="colorPayrollCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorActiveStaff" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOvertime" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  fontWeight="bold" 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={currentConfig.yAxisFormatter} 
                />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                {currentConfig.metrics.map((metric) => (
                  <Area 
                    key={metric.key} 
                    type="monotone" 
                    dataKey={metric.key} 
                    stroke={metric.stroke} 
                    strokeWidth={3} 
                    fillOpacity={1} 
                    fill={metric.fill} 
                    name={metric.label}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Side Charts / Metrics */}
        <div className="space-y-8">
          <Card className="border-none shadow-xl glassmorphism">
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase tracking-widest">{currentConfig.pieTitle}</CardTitle>
            </CardHeader>
            <CardContent className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={currentConfig.pieData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {currentConfig.pieData.map((entry, index) => (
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
              <CardTitle className="text-sm font-black uppercase tracking-widest">{currentConfig.barTitle}</CardTitle>
            </CardHeader>
            <CardContent className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={currentConfig.barData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="dept" type="category" stroke="#94a3b8" fontSize={10} fontWeight="bold" width={100} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey={currentConfig.barKey} fill={currentConfig.barColor} radius={[0, 4, 4, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Report Access */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black uppercase tracking-tighter text-slate-800">Quick Report Access</h3>
          <Button variant="link" className="text-primary font-bold text-xs uppercase tracking-widest">View All Modules</Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <QuickReportCard 
            title="Daily Revenue Report" 
            icon={DollarSign} 
            color="bg-emerald-500" 
            onClick={() => handleQuickAccess("Daily Revenue Report", "revenue", "all", true)}
          />
          <QuickReportCard 
            title="Room Occupancy Summary" 
            icon={BedDouble} 
            color="bg-blue-500" 
            onClick={() => handleQuickAccess("Room Occupancy Summary", "occupancy", "front-office")}
          />
          <QuickReportCard 
            title="Staff Performance Log" 
            icon={Users} 
            color="bg-purple-500" 
            onClick={() => handleQuickAccess("Staff Performance Log", "staff", "all")}
          />
          <QuickReportCard 
            title="Inventory Audit" 
            icon={Package} 
            color="bg-amber-500" 
            onClick={() => handleQuickAccess("Inventory Audit", "inventory", "housekeeping")}
          />
          <QuickReportCard 
            title="Guest Satisfaction Index" 
            icon={Activity} 
            color="bg-rose-500" 
            onClick={() => handleQuickAccess("Guest Satisfaction Index", "occupancy", "all")}
          />
          <QuickReportCard 
            title="Kitchen Consumption" 
            icon={Utensils} 
            color="bg-indigo-500" 
            onClick={() => handleQuickAccess("Kitchen Consumption", "inventory", "restaurant")}
          />
          <QuickReportCard 
            title="Maintenance History" 
            icon={Hammer} 
            color="bg-slate-500" 
            onClick={() => handleQuickAccess("Maintenance History", "inventory", "housekeeping")}
          />
          <QuickReportCard 
            title="Audit & Security Log" 
            icon={Settings2} 
            color="bg-teal-500" 
            onClick={() => handleQuickAccess("Audit & Security Log", "revenue", "front-office")}
          />
        </div>
      </div>
    </motion.div>
  );
}

const Hammer = ({ className }: { className?: string }) => <Activity className={className} />;
