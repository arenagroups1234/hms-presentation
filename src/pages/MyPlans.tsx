import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { CreditCard, CheckCircle2, Clock, Calendar, Download, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getActiveSubscription, getSubscriptionHistory } from '@/services/subscriptionService';
import { SubscriptionHistory } from '@/types';

const MyPlans = () => {
  const [activeSub, setActiveSub] = useState<any>(null);
  const [history, setHistory] = useState<SubscriptionHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [sub, hist] = await Promise.all([
        getActiveSubscription(),
        getSubscriptionHistory()
      ]);
      setActiveSub(sub);
      setHistory(hist);
      setLoading(false);
    };
    fetchData();
  }, []);

  const columns = useMemo(() => [
    { key: 'id', header: 'Invoice ID', cell: (item: SubscriptionHistory) => item.id },
    { key: 'planName', header: 'Plan', cell: (item: SubscriptionHistory) => item.planName },
    { 
      key: 'amount', 
      header: 'Amount',
      cell: (item: SubscriptionHistory) => `₹${item.amount.toLocaleString()}`
    },
    { key: 'date', header: 'Date', cell: (item: SubscriptionHistory) => item.date },
    { 
      key: 'status', 
      header: 'Status',
      cell: (item: SubscriptionHistory) => (
        <Badge className={item.status === 'paid' ? 'bg-emerald-500' : 'bg-red-500'}>
          {item.status.toUpperCase()}
        </Badge>
      )
    },
    {
      key: 'actions',
      header: 'Invoice',
      cell: () => (
        <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
          <Download className="w-4 h-4 mr-2" />
          PDF
        </Button>
      )
    }
  ], []);

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 space-y-6 bg-slate-50/50 min-h-screen">
      <PageHeader 
        title="My Subscription" 
        description="Manage your enterprise plan and billing history"
        icon={CreditCard}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 overflow-hidden border-none shadow-xl bg-white/70 backdrop-blur-md">
          <div className="h-2 bg-gradient-to-r from-blue-600 to-emerald-500" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-2xl font-bold text-slate-800">
                {activeSub.plan.name} Plan
              </CardTitle>
              <CardDescription>Enterprise Grade Hospitality Suite</CardDescription>
            </div>
            <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50 py-1 px-3">
              <Zap className="w-3 h-3 mr-1 fill-emerald-500" /> ACTIVE
            </Badge>
          </CardHeader>
          <CardContent className="space-y-6 pt-4">
            <div className="flex items-end gap-2">
              <span className="text-4xl font-bold text-slate-900">₹{activeSub.plan.price}</span>
              <span className="text-slate-500 mb-1">/ {activeSub.plan.billingCycle}</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-slate-600">Plan Validity</span>
                <span className="text-blue-600">{activeSub.daysRemaining} Days Left</span>
              </div>
              <Progress value={(activeSub.daysRemaining / 365) * 100} className="h-2 bg-slate-100" />
              <div className="flex justify-between text-xs text-slate-400">
                <span>Started: {activeSub.startDate}</span>
                <span>Expires: {activeSub.expiryDate}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">Billing Cycle</p>
                  <p className="font-semibold text-slate-700">Monthly</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">Next Payment</p>
                  <p className="font-semibold text-slate-700">{activeSub.expiryDate}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-lg">Included Features</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {activeSub.plan.features.map((feature: string, idx: number) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-600">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button className="w-full mt-8 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-200">
              Upgrade Plan
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md">
        <CardHeader>
          <CardTitle>Purchase History</CardTitle>
          <CardDescription>Track all your previous plan payments and invoices</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={columns}
            data={history}
            searchPlaceholder="Search invoices..."
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default MyPlans;
