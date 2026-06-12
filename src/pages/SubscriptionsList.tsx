import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CreditCard, CheckCircle2, Clock, AlertTriangle, Building2, User, IndianRupee, TrendingUp } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

interface Subscription {
  id: string;
  orgName: string;
  ownerName: string;
  planName: string;
  amount: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'expiring_soon';
}

const mockSubscriptions: Subscription[] = [
  { id: '1', orgName: 'Oceanic Hotels', ownerName: 'John Doe', planName: 'Pro Plan', amount: 9999, startDate: '2024-01-01', endDate: '2025-01-01', status: 'active' },
  { id: '2', orgName: 'Mountain Retreat', ownerName: 'Sarah Smith', planName: 'Starter', amount: 1999, startDate: '2023-05-15', endDate: '2024-05-15', status: 'expired' },
  { id: '3', orgName: 'City Center Inn', ownerName: 'Mike Ross', planName: 'Growth', amount: 4999, startDate: '2024-03-10', endDate: '2024-06-10', status: 'expiring_soon' },
  { id: '4', orgName: 'Luxury Suites', ownerName: 'Alice Wong', planName: 'Pro Plan', amount: 9999, startDate: '2023-01-01', endDate: '2024-01-01', status: 'expired' },
  { id: '5', orgName: 'Seaside Resort', ownerName: 'Robert Brown', planName: 'Growth', amount: 4999, startDate: '2024-02-20', endDate: '2025-02-20', status: 'active' },
  { id: '6', orgName: 'Royal Heritage', ownerName: 'Anita Desai', planName: 'Pro Plan', amount: 9999, startDate: '2024-05-01', endDate: '2025-05-01', status: 'active' },
  { id: '7', name: 'Grand Palace', ownerName: 'Vikram Singh', planName: 'Growth', amount: 4999, startDate: '2024-04-15', endDate: '2024-07-15', status: 'expiring_soon' }
] as any;

export default function SubscriptionsList() {
  const location = useLocation();
  const defaultTab = location.pathname.includes('expired') ? 'expired' : 'active';
  const [activeTab, setActiveTab] = useState(defaultTab);

  const filteredData = useMemo(() => {
    if (activeTab === 'active') {
      return mockSubscriptions.filter(s => s.status === 'active' || s.status === 'expiring_soon');
    }
    return mockSubscriptions.filter(s => s.status === 'expired');
  }, [activeTab]);

  const columns: Column<Subscription>[] = [
    {
      key: 'org',
      header: 'Organization',
      cell: (sub) => (
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center font-black text-primary">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="font-black text-foreground leading-none mb-1.5">{sub.orgName || (sub as any).name}</p>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              <User className="w-3 h-3" />
              <span>{sub.ownerName}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Plan Intelligence',
      cell: (sub) => (
        <div className="space-y-1">
          <Badge variant="secondary" className="font-black text-[10px] uppercase bg-muted text-foreground border-white/5">{sub.planName}</Badge>
          <p className="text-xs font-bold text-primary flex items-center gap-0.5">
            <IndianRupee className="w-3 h-3" />
            {sub.amount.toLocaleString()}<span className="text-[10px] text-muted-foreground">/year</span>
          </p>
        </div>
      ),
    },
    {
      key: 'validity',
      header: 'Cycle Timeline',
      cell: (sub) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs font-bold text-foreground">{sub.startDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3" />
            <span className="text-[10px] font-medium text-muted-foreground">Expires: {sub.endDate}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Billing Status',
      cell: (sub) => (
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${
            sub.status === 'active' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 
            sub.status === 'expiring_soon' ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 
            'bg-rose-400'
          }`} />
          <span className={`text-[10px] font-black uppercase tracking-wider ${
            sub.status === 'active' ? 'text-emerald-600' : 
            sub.status === 'expiring_soon' ? 'text-amber-500' : 
            'text-rose-500'
          }`}>
            {sub.status.replace('_', ' ')}
          </span>
        </div>
      ),
    },
  ];

  const stats = {
    total: mockSubscriptions.length,
    active: mockSubscriptions.filter(s => s.status === 'active').length,
    expiring: mockSubscriptions.filter(s => s.status === 'expiring_soon').length,
    revenue: mockSubscriptions.filter(s => s.status !== 'expired').reduce((acc, s) => acc + s.amount, 0),
  };

  return (
    <div className="p-6 space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-black tracking-tight text-foreground">Payment Details</h1>
        <p className="text-muted-foreground font-medium text-lg">Monitor transaction history and active plan cycles.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Active Subscriptions', value: stats.active + stats.expiring, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Pending Renewals', value: stats.expiring, icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-500/10' },
          { label: 'Total Revenue', value: `₹${(stats.revenue / 1000).toFixed(1)}k`, icon: TrendingUp, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'System Uptime', value: '99.99%', icon: CreditCard, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        ].map((stat, i) => (
          <Card key={i} className="border-white/10 shadow-xl overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{stat.label}</p>
                  <h3 className="text-3xl font-black">{stat.value}</h3>
                </div>
                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                  <stat.icon size={24} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-6">
        <TabsList className="bg-muted/50 p-1 rounded-xl h-auto border border-white/5">
          <TabsTrigger value="active" className="rounded-lg px-8 py-2.5 font-black text-xs uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white">Active</TabsTrigger>
          <TabsTrigger value="expired" className="rounded-lg px-8 py-2.5 font-black text-xs uppercase tracking-widest data-[state=active]:bg-rose-600 data-[state=active]:text-white">Expired</TabsTrigger>
        </TabsList>
        
        <Card className="border-white/10 shadow-2xl rounded-[2rem] overflow-hidden bg-card">
          <CardContent className="p-0">
            <DataTable 
              data={filteredData} 
              columns={columns} 
            />
          </CardContent>
        </Card>
      </Tabs>
    </div>
  );
}
