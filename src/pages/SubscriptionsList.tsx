import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, CheckCircle2, Clock, AlertTriangle, Building2, User } from 'lucide-react';
import { useLocation } from 'react-router-dom';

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
];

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
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-muted flex items-center justify-center">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <p className="font-medium text-sm">{sub.orgName}</p>
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <User className="w-3 h-3" />
              <span>{sub.ownerName}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Plan Details',
      cell: (sub) => (
        <div>
          <p className="font-medium text-sm">{sub.planName}</p>
          <p className="text-xs text-muted-foreground">₹{sub.amount.toLocaleString()}/year</p>
        </div>
      ),
    },
    {
      key: 'validity',
      header: 'Validity',
      cell: (sub) => (
        <div className="text-xs">
          <p>From: {sub.startDate}</p>
          <p className="text-muted-foreground text-[10px]">To: {sub.endDate}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (sub) => <StatusBadge status={sub.status} />,
    },
  ];

  const stats = {
    total: mockSubscriptions.length,
    active: mockSubscriptions.filter(s => s.status === 'active').length,
    expiring: mockSubscriptions.filter(s => s.status === 'expiring_soon').length,
    expired: mockSubscriptions.filter(s => s.status === 'expired').length,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription Management"
        description="Monitor and manage all client subscriptions"
      />

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-primary/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium">Total</CardTitle>
            <CreditCard className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent><div className="text-xl font-bold">{stats.total}</div></CardContent>
        </Card>
        <Card className="bg-success/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-success">Active</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent><div className="text-xl font-bold text-success">{stats.active}</div></CardContent>
        </Card>
        <Card className="bg-warning/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-warning">Expiring Soon</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent><div className="text-xl font-bold text-warning">{stats.expiring}</div></CardContent>
        </Card>
        <Card className="bg-destructive/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-destructive">Expired</CardTitle>
            <Clock className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent><div className="text-xl font-bold text-destructive">{stats.expired}</div></CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList>
          <TabsTrigger value="active">Active Subscriptions</TabsTrigger>
          <TabsTrigger value="expired">Expired Subscriptions</TabsTrigger>
        </TabsList>
        <div className="mt-4">
          <DataTable 
            data={filteredData} 
            columns={columns} 
            searchPlaceholder="Search organization..." 
            searchKey="orgName" 
          />
        </div>
      </Tabs>
    </div>
  );
}
