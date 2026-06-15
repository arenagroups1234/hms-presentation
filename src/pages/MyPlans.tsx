import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { CreditCard, CheckCircle2, Clock, Calendar, Download, Zap, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getActiveSubscription, getSubscriptionHistory, getSubscriptionPlans } from '@/services/subscriptionService';
import { SubscriptionHistory } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { ModalForm } from '@/components/common/ModalForm';

const MyPlans = () => {
  const [activeSub, setActiveSub] = useState<any>(null);
  const [history, setHistory] = useState<SubscriptionHistory[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Upgrade Plan state
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [availablePlans, setAvailablePlans] = useState<any[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [isUpgrading, setIsUpgrading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      const [sub, hist, plans] = await Promise.all([
        getActiveSubscription(),
        getSubscriptionHistory(),
        getSubscriptionPlans()
      ]);
      setActiveSub(sub);
      setHistory(hist);
      setAvailablePlans(plans);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleDownloadPDF = (invoice: SubscriptionHistory) => {
    const receiptHtml = `
      <html>
        <head>
          <title>Invoice - #${invoice.id}</title>
          <style>
            body { font-family: sans-serif; color: #333; padding: 40px; }
            .header { border-bottom: 2px solid #eee; padding-bottom: 20px; margin-bottom: 30px; }
            h1 { color: #1e3a8a; margin: 0; }
            .details { margin-bottom: 30px; }
            .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .total { font-weight: bold; font-size: 1.2em; border-top: 2px solid #333; margin-top: 20px; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>NP Digital Solutions</h1>
            <p>Subscription Invoice</p>
          </div>
          <div class="details">
            <div class="row"><span>Invoice ID:</span> <span>${invoice.id}</span></div>
            <div class="row"><span>Date:</span> <span>${invoice.date}</span></div>
            <div class="row"><span>Plan Name:</span> <span>${invoice.planName}</span></div>
            <div class="row"><span>Status:</span> <span>${invoice.status.toUpperCase()}</span></div>
          </div>
          <div class="row total">
            <span>Total Amount Paid:</span> <span>₹${invoice.amount.toLocaleString()}</span>
          </div>
          <p style="margin-top: 50px; text-align: center; color: #888;">Thank you for your business.</p>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(receiptHtml);
      doc.close();
      setTimeout(() => {
        if (iframe.contentWindow) {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
        }
        setTimeout(() => document.body.removeChild(iframe), 500);
      }, 500);
    }
  };

  const handleUpgradeConfirm = async () => {
    if (!selectedPlanId) {
      toast({ title: 'Please select a plan', variant: 'destructive' });
      return;
    }
    setIsUpgrading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newPlan = availablePlans.find(p => p.id === selectedPlanId);
    
    if (newPlan) {
      setActiveSub({
        ...activeSub,
        plan: newPlan,
      });
      toast({ title: 'Plan Upgraded', description: `Successfully upgraded to ${newPlan.name} plan.` });
    }
    setIsUpgrading(false);
    setIsUpgradeModalOpen(false);
  };

  const handleExport = () => {
    if (history.length === 0) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }
    const headers = ['Invoice ID', 'Plan Name', 'Amount', 'Date', 'Status'];
    const csvContent = [
      headers.join(','),
      ...history.map(item => [
        item.id,
        item.planName,
        item.amount,
        item.date,
        item.status
      ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Subscription_History_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: 'Export Successful', description: 'Your data has been downloaded as CSV.' });
  };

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
      cell: (item: SubscriptionHistory) => (
        <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700" onClick={() => handleDownloadPDF(item)}>
          <Download className="w-4 h-4 mr-2" />
          PDF
        </Button>
      )
    }
  ], []);

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 space-y-6 bg-slate-50/50 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader 
          title="My Subscription" 
          description="Manage your enterprise plan and billing history"
          icon={CreditCard}
        />
        <Button onClick={handleExport} variant="outline" className="h-10 rounded-xl bg-card border-border font-bold uppercase tracking-widest text-[10px] gap-2 shadow-sm">
          <FileText className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 overflow-hidden border-none shadow-xl bg-white/70 backdrop-blur-md">
          <div className="h-2 bg-gradient-to-r from-blue-600 to-emerald-500" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-2xl font-bold text-slate-800">
                {activeSub?.plan?.name} Plan
              </CardTitle>
              <CardDescription>Enterprise Grade Hospitality Suite</CardDescription>
            </div>
            <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50 py-1 px-3">
              <Zap className="w-3 h-3 mr-1 fill-emerald-500" /> ACTIVE
            </Badge>
          </CardHeader>
          <CardContent className="space-y-6 pt-4">
            <div className="flex items-end gap-2">
              <span className="text-4xl font-bold text-slate-900">₹{activeSub?.plan?.price}</span>
              <span className="text-slate-500 mb-1">/ {activeSub?.plan?.billingCycle || 'monthly'}</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-slate-600">Plan Validity</span>
                <span className="text-blue-600">{activeSub?.daysRemaining} Days Left</span>
              </div>
              <Progress value={((activeSub?.daysRemaining || 0) / 365) * 100} className="h-2 bg-slate-100" />
              <div className="flex justify-between text-xs text-slate-400">
                <span>Started: {activeSub?.startDate}</span>
                <span>Expires: {activeSub?.expiryDate}</span>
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
                  <p className="font-semibold text-slate-700">{activeSub?.expiryDate}</p>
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
              {activeSub?.plan?.features?.map((feature: string, idx: number) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-600">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button 
              className="w-full mt-8 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-200"
              onClick={() => setIsUpgradeModalOpen(true)}
            >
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
            searchKey="id"
          />
        </CardContent>
      </Card>

      <ModalForm
        open={isUpgradeModalOpen}
        onOpenChange={setIsUpgradeModalOpen}
        title="Upgrade Subscription Plan"
        description="Select a new plan to upgrade your current subscription."
        onSubmit={handleUpgradeConfirm}
        submitLabel="Confirm Upgrade"
        isLoading={isUpgrading}
      >
        <div className="space-y-4 pt-4">
          {availablePlans.map((plan) => (
            <div 
              key={plan.id}
              onClick={() => setSelectedPlanId(plan.id)}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedPlanId === plan.id ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-300'}`}
            >
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold text-lg text-slate-800">{plan.name}</h4>
                <span className="font-black text-blue-600">₹{plan.price?.toLocaleString() || plan.price} / {plan.billingCycle || 'mo'}</span>
              </div>
              <ul className="grid grid-cols-2 gap-2 text-sm text-slate-600 mt-3">
                {plan.features?.slice(0, 4).map((f: string, i: number) => (
                  <li key={i} className="flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </ModalForm>
    </div>
  );
};

export default MyPlans;