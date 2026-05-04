import { PageHeader } from '@/components/common/PageHeader';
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
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight,
  Download,
  Calendar,
  Filter,
  IndianRupee,
  ShoppingCart,
  BarChart3,
  PieChart as PieChartIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatCard } from '@/components/common/StatCard';
import { revenueChartData } from '@/data/mockData';
import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/authStore";

const peakHoursData = [
  { hour: '11am', orders: 12 },
  { hour: '12pm', orders: 45 },
  { hour: '1pm', orders: 58 },
  { hour: '2pm', orders: 32 },
  { hour: '3pm', orders: 15 },
  { hour: '4pm', orders: 10 },
  { hour: '5pm', orders: 18 },
  { hour: '6pm', orders: 35 },
  { hour: '7pm', orders: 62 },
  { hour: '8pm', orders: 75 },
  { hour: '9pm', orders: 48 },
  { hour: '10pm', orders: 20 },
];

const categoryData = [
  { name: 'Main Course', value: 45 },
  { name: 'Beverages', value: 25 },
  { name: 'Appetizers', value: 20 },
  { name: 'Desserts', value: 10 },
];

const COLORS = ['hsl(var(--primary))', 'hsl(var(--info))', 'hsl(var(--success))', 'hsl(var(--warning))'];

export default function RestaurantReports() {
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
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Reports & Analytics"
          description="In-depth analysis of restaurant sales and performance"
        />
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Calendar className="h-4 w-4" />
            Last 30 Days
          </Button>
          <Button size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Avg Order Value"
          value="₹842.00"
          icon={<IndianRupee className="h-5 w-5 text-primary" />}
          trend={{ value: 4.2, isPositive: true }}
        />
        <StatCard
          title="Table Turnover"
          value="4.2x"
          icon={<TrendingUp className="h-5 w-5 text-success" />}
          trend={{ value: 1.5, isPositive: true }}
          variant="success"
        />
        <StatCard
          title="Repeat Customers"
          value="28%"
          icon={<Users className="h-5 w-5 text-info" />}
          trend={{ value: 2.1, isPositive: false }}
          variant="info"
        />
        <StatCard
          title="Profit Margin"
          value="32.5%"
          icon={<BarChart3 className="h-5 w-5 text-warning" />}
          trend={{ value: 0.8, isPositive: true }}
          variant="warning"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-card">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Peak Hours Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className='pl-0 sm:pl-6 border'>
            <div className="h-[300px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={peakHoursData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="hsl(var(--border))"
                  />
                  <XAxis
                    dataKey="hour"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "hsl(var(--muted)/0.3)" }}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar
                    dataKey="orders"
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-primary" />
              Sales by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {categoryData.map((item, index) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-bold">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Top Performing Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  name: "Classic Burger",
                  growth: "+15.2%",
                  revenue: "₹42,000",
                },
                {
                  name: "Grilled Salmon",
                  growth: "+12.8%",
                  revenue: "₹38,500",
                },
                { name: "Caesar Salad", growth: "+8.4%", revenue: "₹22,100" },
                {
                  name: "Pasta Carbonara",
                  growth: "+5.2%",
                  revenue: "₹19,800",
                },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/20"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{item.name}</span>
                    <span className="text-[10px] text-success font-bold">
                      {item.growth} growth
                    </span>
                  </div>
                  <span className="text-sm font-bold">{item.revenue}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-destructive/80">
              Least Selling Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Tofu Steak", sales: "8", status: "Review" },
                { name: "Vegetable Clear Soup", sales: "12", status: "Review" },
                { name: "Mixed Fruit Bowl", sales: "15", status: "Stable" },
                { name: "Cold Coffee", sales: "18", status: "Stable" },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/20"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{item.name}</span>
                    <span className="text-[10px] text-muted-foreground uppercase">
                      {item.sales} orders this month
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-[10px] font-bold uppercase tracking-wider text-destructive hover:bg-destructive/10"
                  >
                    {item.status}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
