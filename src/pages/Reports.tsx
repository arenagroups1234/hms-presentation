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

  const handleExport = (format: 'pdf' | 'excel') => {
    toast({
      title: 'Report Generated',
      description: `Your ${format.toUpperCase()} report is ready for download.`,
    });
  };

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
          <h3 className="text-xl font-black uppercase tracking-tighter text-slate-800">Quick Report Access</h3>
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
