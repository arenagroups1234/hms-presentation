import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { CreditCard, CheckCircle2, Clock, Calendar, Download, Zap, FileText, Printer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getActiveSubscription, getSubscriptionHistory, getSubscriptionPlans, purchaseSubscription } from '@/services/subscriptionService';
import { SubscriptionHistory } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { ModalForm } from '@/components/common/ModalForm';
import { cn, exportToCSV } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';


const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const MyPlans = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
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
            <h1>HotelMind Solutions</h1>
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
    const newPlan = availablePlans.find(p => p.id === selectedPlanId);
    if (!newPlan) return;

    setIsUpgrading(true);

    const loaded = await loadRazorpayScript();
    if (!loaded) {
      toast({
        title: 'Payment Gateway Error',
        description: 'Failed to load Razorpay SDK. Please check your internet connection.',
        variant: 'destructive'
      });
      setIsUpgrading(false);
      return;
    }

    const options = {
      key: 'rzp_test_mockKey12345', // Razorpay Test Mode Key
      amount: Math.round(Number(newPlan.price) * 100), // amount in paise
      currency: 'INR',
      name: 'HotelMind Solutions',
      description: `Upgrade to ${newPlan.name}`,
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
        contact: user?.mobile || ''
      },
      theme: {
        color: '#383f93',
      },
      handler: async function (response: any) {
        try {
          const updatedSub = await purchaseSubscription(newPlan);
          setActiveSub(updatedSub);
          
          const hist = await getSubscriptionHistory();
          setHistory(hist);

          toast({
            title: 'Payment Successful',
            description: `Payment ID: ${response.razorpay_payment_id}. Upgraded to ${newPlan.name} plan.`,
          });
        } catch (error) {
          toast({ title: 'Activation Failed', description: 'Failed to activate plan after payment.', variant: 'destructive' });
        } finally {
          setIsUpgrading(false);
          setIsUpgradeModalOpen(false);
        }
      },
      modal: {
        ondismiss: function () {
          setIsUpgrading(false);
        }
      }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  };

  const handleExport = () => {
    const exportData = history.map(item => ({
      'Invoice ID': item.id,
      'Plan Name': item.planName,
      'Amount (₹)': item.amount,
      'Disbursement Date': item.date,
      'Status': item.status
    }));
    exportToCSV(exportData, 'Subscription_History');
    toast({ title: 'Success', description: 'History exported as CSV' });
  };

  const handlePrintReport = () => {
    if (history.length === 0) {
      toast({ title: 'No data to print', variant: 'destructive' });
      return;
    }

    const historyRows = history.map(item => `
      <tr>
        <td style="font-mono; font-size: 10px; font-weight: 700; color: #94a3b8;">#${item.id}</td>
        <td style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${item.planName}</td>
        <td style="font-weight: 700; color: #475569; font-size: 11px;">${item.date}</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${item.status === 'paid' ? 'background: #d1fae5; color: #065f46;' : 'background: #fee2e2; color: #991b1b;'}">
            ${item.status}
          </span>
        </td>
        <td style="text-align: right; font-weight: 800; color: #0f172a;">₹${item.amount.toLocaleString()}</td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Subscription Fiscal Statement</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body { font-family: 'Outfit', sans-serif; color: #1e293b; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo h1 { font-size: 22px; font-weight: 900; color: #1e3a8a; margin: 0; text-transform: uppercase; letter-spacing: -0.5px; }
            .logo p { font-size: 10px; font-weight: 700; color: #94a3b8; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title h2 { font-size: 18px; font-weight: 800; color: #2563eb; margin: 0; text-transform: uppercase; text-align: right; }
            .stats { display: grid; grid-template-cols: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
            .stat-card { background: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 15px; text-align: center; }
            .stat-card p { font-size: 9px; font-weight: 800; color: #64748b; margin: 0 0 5px 0; text-transform: uppercase; }
            .stat-card h3 { font-size: 18px; font-weight: 900; color: #0f172a; margin: 0; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #f8fafc; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
            .footer { text-align: center; margin-top: 40px; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 10px; color: #94a3b8; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo"><h1>HotelMind Solutions</h1><p>Enterprise Subscription Matrix</p></div>
            <div class="title"><h2>Global Billing Report</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Active Plan</p><h3>${activeSub?.plan?.name}</h3></div>
            <div class="stat-card"><p>Days Left</p><h3 style="color: #2563eb">${activeSub?.daysRemaining}</h3></div>
            <div class="stat-card"><p>Total Invoices</p><h3>${history.length}</h3></div>
            <div class="stat-card"><p>LTV</p><h3>₹${history.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Service Plan</th>
                <th>Disbursement Date</th>
                <th style="text-align: center;">Payment Status</th>
                <th style="text-align: right;">Amount Paid</th>
              </tr>
            </thead>
            <tbody>${historyRows}</tbody>
          </table>
          <div class="footer">HotelMind Solutions • Subscription Account Audit • Generated by HMS AI</div>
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
    <div className="p-6 space-y-6  bg-blue-100 dark:bg-slate-950/50 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader 
          title="Account Intelligence & Subscriptions" 
          description="Comprehensive audit of current service tier and fiscal disbursement history."
          icon={CreditCard}
        />
        <div className="flex gap-2">
          <Button onClick={handleExport} variant="outline" className="h-10 rounded-xl bg-card border-border font-bold uppercase tracking-widest text-[10px] gap-2 shadow-sm text-emerald-600 border-emerald-200 bg-emerald-50/50">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 overflow-hidden border-none shadow-xl bg-white/70 backdrop-blur-md">
          <div className="h-2 bg-gradient-to-r from-blue-600 to-emerald-500" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-2xl font-bold text-slate-800">
                {activeSub?.plan?.name !== 'N/A' ? `${activeSub?.plan?.name} Plan` : 'No Active Plan'}
              </CardTitle>
              <CardDescription>Enterprise Grade Hospitality Suite</CardDescription>
            </div>
            {activeSub?.status === 'active' ? (
              <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50 py-1 px-3">
                <Zap className="w-3 h-3 mr-1 fill-emerald-500" /> ACTIVE
              </Badge>
            ) : (
              <Badge variant="destructive" className="py-1 px-3 uppercase tracking-wider font-bold">
                Inactive
              </Badge>
            )}
          </CardHeader>
          <CardContent className="space-y-6 pt-4">
            <div className="flex items-end gap-2">
              <span className="text-4xl font-bold text-slate-900">
                {activeSub?.plan?.name !== 'N/A' ? `₹${activeSub?.plan?.price}` : 'Service Suspended'}
              </span>
              {activeSub?.plan?.name !== 'N/A' && (
                <span className="text-slate-500 mb-1">/ {activeSub?.plan?.billingCycle || 'monthly'}</span>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-slate-600">Plan Validity</span>
                <span className={activeSub?.status === 'active' ? 'text-blue-600 font-bold' : 'text-rose-500 font-bold'}>
                  {activeSub?.status === 'active' ? `${activeSub?.daysRemaining} Days Left` : 'Expired / Not Purchased'}
                </span>
              </div>
              <Progress value={activeSub?.status === 'active' ? ((activeSub?.daysRemaining || 0) / 365) * 100 : 0} className="h-2 bg-slate-100" />
              <div className="flex justify-between text-xs text-slate-400">
                <span>Started: {activeSub?.startDate || 'N/A'}</span>
                <span>Expires: {activeSub?.expiryDate || 'N/A'}</span>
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
              {activeSub?.plan?.features?.map((feature: any, idx: number) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-600">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  {feature?.name || feature?.feature_code || feature}
                </li>
              ))}
            </ul>
            <Button 
              className="w-full mt-8 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-200 font-bold"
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
                {plan.features?.slice(0, 4).map((f: any, i: number) => (
                  <li key={i} className="flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    {f?.name || f?.feature_code || f}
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