import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { CreditCard, CheckCircle2, Clock, Calendar, Download, Zap, AlertTriangle, ShoppingBag, Gem, Crown, Sparkles, Building2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getActiveSubscription, getSubscriptionHistory, getSubscriptionPlans, purchaseSubscription, checkIfPlanHasMidFeature } from '@/services/subscriptionService';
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
  const [activeSub, setActiveSub] = useState<any>(null);  // null = no plan
  const [history, setHistory] = useState<SubscriptionHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Upgrade Plan state
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [availablePlans, setAvailablePlans] = useState<any[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [isUpgrading, setIsUpgrading] = useState(false);
  const { toast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [sub, hist, plans] = await Promise.all([
        getActiveSubscription(),
        getSubscriptionHistory(),
        getSubscriptionPlans()
      ]);
      setActiveSub(sub);   // null if no plan
      setHistory(hist);
      setAvailablePlans(plans);
    } catch (e: any) {
      setError('Failed to load subscription data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (isUpgradeModalOpen && availablePlans.length > 0) {
      if (activeSub?.plan?.name || activeSub?.package_name) {
        const activeName = (activeSub.plan?.name || activeSub.package_name || '').toLowerCase();
        const matchedPlan = availablePlans.find(p => p.name?.toLowerCase() === activeName || p.id === activeSub.plan?.id);
        if (matchedPlan) {
          setSelectedPlanId(matchedPlan.id);
        } else if (availablePlans[0]) {
          setSelectedPlanId(availablePlans[0].id);
        }
      } else if (availablePlans[0]) {
        setSelectedPlanId(availablePlans[0].id);
      }
    }
  }, [isUpgradeModalOpen, activeSub, availablePlans]);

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
      key: 'rzp_test_mockKey12345',
      amount: Math.round(Number(newPlan.price) * 100),
      currency: 'INR',
      name: 'HotelMind Solutions',
      description: `Subscribe to ${newPlan.name}`,
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
        contact: user?.mobile || ''
      },
      theme: { color: '#383f93' },
      handler: async function (response: any) {
        try {
          const updatedSub = await purchaseSubscription(newPlan);
          setActiveSub(updatedSub);
          const hist = await getSubscriptionHistory();
          setHistory(hist);
          toast({
            title: 'Payment Successful',
            description: `Payment ID: ${response.razorpay_payment_id}. Subscribed to ${newPlan.name}.`,
          });
        } catch (error) {
          toast({ title: 'Activation Failed', description: 'Failed to activate plan after payment.', variant: 'destructive' });
        } finally {
          setIsUpgrading(false);
          setIsUpgradeModalOpen(false);
        }
      },
      modal: { ondismiss: function () { setIsUpgrading(false); } }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  };

  const handleExport = () => {
    const exportData = history.map(item => ({
      'Invoice ID': item.id,
      'Plan Name': item.planName,
      'Amount (₹)': item.amount,
      'Date': item.date,
      'Status': item.status
    }));
    exportToCSV(exportData, 'Subscription_History');
    toast({ title: 'Success', description: 'History exported as CSV' });
  };

  const columns = useMemo(() => [
    { key: 'id', header: 'Invoice ID', cell: (item: SubscriptionHistory) => (
      <span className="font-mono text-xs text-slate-500">{item.id.slice(0, 8)}…</span>
    )},
    { key: 'planName', header: 'Plan', cell: (item: SubscriptionHistory) => (
      <span className="font-bold text-slate-800">{item.planName}</span>
    )},
    { 
      key: 'amount', 
      header: 'Amount',
      cell: (item: SubscriptionHistory) => <span className="font-black">₹{item.amount.toLocaleString('en-IN')}</span>
    },
    { key: 'date', header: 'Date', cell: (item: SubscriptionHistory) => item.date },
    { 
      key: 'status', 
      header: 'Status',
      cell: (item: SubscriptionHistory) => (
        <Badge className={item.status === 'paid' ? 'bg-emerald-500' : item.status === 'failed' ? 'bg-red-500' : 'bg-amber-500'}>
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

  if (loading) {
    return (
      <div className="p-6 min-h-screen bg-blue-100 dark:bg-slate-950/50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-semibold text-sm">Loading subscription data...</p>
        </div>
      </div>
    );
  }

  // ── No Plan State ────────────────────────────────────────────────────────────
  const hasNoPlan = !activeSub || activeSub.status === 'inactive';

  return (
    <div className="p-6 space-y-6 bg-blue-100 dark:bg-slate-950/50 min-h-screen">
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

      {hasNoPlan && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-600 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Active Subscription Plan</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">You do not have an active plan for this property. Feature pages are restricted. Please purchase a plan below to unlock all HMS features.</p>
            </div>
          </div>
          <Button onClick={() => setIsUpgradeModalOpen(true)} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl shadow-md flex-shrink-0">
            <ShoppingBag className="w-4 h-4 mr-2" /> Purchase a Plan Now
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Plan Card */}
        <Card className={cn(
          "lg:col-span-2 overflow-hidden border-none shadow-xl bg-white/70 backdrop-blur-md",
          hasNoPlan && "border-2 border-dashed border-rose-200"
        )}>
          {!hasNoPlan ? (
            <div className="h-2 bg-gradient-to-r from-blue-600 to-emerald-500" />
          ) : (
            <div className="h-2 bg-gradient-to-r from-rose-400 to-orange-400" />
          )}

          {hasNoPlan ? (
            /* ── Empty State ── */
            <CardContent className="flex flex-col items-center justify-center py-14 space-y-5 text-center">
              <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-rose-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">No Active Subscription</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-sm">
                  You don't have an active plan. Purchase a plan to unlock all features of HotelMind.
                </p>
              </div>
              <Button
                className="mt-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg font-bold px-8"
                onClick={() => setIsUpgradeModalOpen(true)}
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                Purchase a Plan
              </Button>
            </CardContent>
          ) : (
            /* ── Active Plan Detail ── */
            <>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-2xl font-bold text-slate-800">
                    {activeSub.plan?.name}
                  </CardTitle>
                  <CardDescription className="text-slate-400 font-medium text-sm mt-1">
                    {activeSub.raw?.description || 'Enterprise Grade Hospitality Suite'}
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50 py-1 px-3">
                  <Zap className="w-3 h-3 mr-1 fill-emerald-500" /> ACTIVE
                </Badge>
              </CardHeader>
              <CardContent className="space-y-6 pt-4">
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-bold text-slate-900">
                    ₹{Number(activeSub.plan?.price).toLocaleString('en-IN')}
                  </span>
                  <span className="text-slate-500 mb-1">/ {activeSub.plan?.billingCycle || 'monthly'}</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-slate-600">Plan Validity</span>
                    <span className="text-blue-600 font-bold">{activeSub.daysRemaining} Days Left</span>
                  </div>
                  <Progress value={Math.min(((activeSub.daysRemaining || 0) / 365) * 100, 100)} className="h-2 bg-slate-100" />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Started: {activeSub.startDate || 'N/A'}</span>
                    <span>Expires: {activeSub.expiryDate || 'N/A'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <Clock className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase">Billing Cycle</p>
                      <p className="font-semibold text-slate-700">{activeSub.plan?.billingCycle || 'Monthly'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-50 rounded-lg">
                      <Calendar className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase">Next Payment</p>
                      <p className="font-semibold text-slate-700">{activeSub.expiryDate || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </>
          )}
        </Card>

        {/* Features / Upgrade Card */}
        <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-lg">
              {hasNoPlan ? 'Get Started' : 'Included Features'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {hasNoPlan ? (
              <div className="text-sm text-slate-500 space-y-3">
                <p>Choose a plan that fits your hotel's needs and unlock the full HotelMind experience.</p>
                <ul className="space-y-2 mt-4">
                  {['Room Management', 'Guest Management', 'Reports & Analytics', 'Support Center'].map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-slate-600 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <ul className="space-y-3">
                {activeSub?.plan?.features?.length > 0
                  ? activeSub.plan.features.map((feature: any, idx: number) => (
                      <li key={idx} className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        {typeof feature === 'string' ? feature : feature?.name || feature?.feature_code}
                      </li>
                    ))
                  : <li className="text-slate-400 text-sm">Features are managed by your plan administrator.</li>
                }
              </ul>
            )}
            <Button 
              className="w-full mt-8 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-200 font-bold"
              onClick={() => setIsUpgradeModalOpen(true)}
            >
              {hasNoPlan ? 'Purchase Plan' : 'Upgrade Plan'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Purchase History */}
      <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md">
        <CardHeader>
          <CardTitle>Purchase History</CardTitle>
          <CardDescription>Track all your previous plan payments and invoices</CardDescription>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <CreditCard className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-semibold text-sm">No payment history yet.</p>
            </div>
          ) : (
            <DataTable 
              columns={columns}
              data={history}
              searchPlaceholder="Search invoices..."
              searchKey="planName"
            />
          )}
        </CardContent>
      </Card>

      {/* Upgrade / Purchase Modal */}
      <ModalForm
        open={isUpgradeModalOpen}
        onOpenChange={setIsUpgradeModalOpen}
        title={hasNoPlan ? 'Purchase Subscription Plan' : 'Upgrade Subscription Plan'}
        description="Select a premium plan that fits your property needs to activate all features."
        onSubmit={handleUpgradeConfirm}
        submitLabel={hasNoPlan ? 'Confirm & Purchase Plan' : 'Confirm & Upgrade Plan'}
        isLoading={isUpgrading}
        size="lg"
      >
        <div className="space-y-4 pt-2">
          {availablePlans.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              <p className="text-sm font-semibold">No plans available. Please contact your administrator.</p>
            </div>
          ) : (
            availablePlans.map((plan) => {
              const isSelected = selectedPlanId === plan.id;
              const durationDays = plan.duration_days || 30;
              const durationLabel = durationDays === 30 ? '30 Days (Monthly)' : durationDays === 180 ? '180 Days (6 Months)' : durationDays === 365 ? '365 Days (1 Year)' : `${durationDays} Days`;
              
              const hasMidFeature = checkIfPlanHasMidFeature(plan);
              const isCurrentPlan = !!(activeSub && (
                (activeSub.plan?.id && activeSub.plan.id === plan.id) ||
                (activeSub.plan?.name && activeSub.plan.name.toLowerCase() === plan.name.toLowerCase()) ||
                (activeSub.package_name && activeSub.package_name.toLowerCase() === plan.name.toLowerCase())
              ));

              return (
                <div 
                  key={plan.id}
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={cn(
                    "relative p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 shadow-sm",
                    isSelected 
                      ? "border-blue-600 bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-white shadow-md ring-2 ring-blue-500/20" 
                      : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-md"
                  )}
                >
                  {/* Top Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pr-6">
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-lg text-slate-900">
                        {plan.name}
                      </h4>
                      {isCurrentPlan && (
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-white" /> Active Plan
                        </span>
                      )}
                    </div>

                    {/* Price Tag */}
                    <div className="text-right">
                      <span className="text-xl font-black text-blue-700">₹{Number(plan.price).toLocaleString('en-IN')}</span>
                      <span className="text-xs font-semibold text-slate-500 ml-1">/ {durationDays === 30 ? 'mo' : durationDays === 365 ? 'yr' : `${durationDays}d`}</span>
                    </div>
                  </div>

                  {/* Plan Description */}
                  {plan.description && (
                    <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                      {plan.description}
                    </p>
                  )}

                  {/* Duration & MID Feature Indicator Badges */}
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      Validity: {durationLabel}
                    </span>

                    {hasMidFeature ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 text-xs font-extrabold shadow-xs">
                        <Gem className="w-3.5 h-3.5 text-emerald-600" />
                        💎 MID Feature Included (POS & Restaurant)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-500 text-xs font-semibold">
                        ⚡ Standard Hotel PMS Only
                      </span>
                    )}
                  </div>

                  {/* Feature Checklist - Clean 2 Types (MID ON vs MID OFF) */}
                  {hasMidFeature ? (
                    <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>Room Booking & Reservation PMS</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>Guest Check-in & Invoicing</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>Reports & Revenue Analytics</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Restaurant POS & Menu Management</span>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>Room Booking & Reservation PMS</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>Guest Check-in & Invoicing</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>Reports & Revenue Analytics</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-400 font-medium">
                        <span className="w-4 h-4 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-[10px]">✕</span>
                        <span>No Restaurant POS (MID Feature OFF)</span>
                      </div>
                    </div>
                  )}

                  {/* Selection Checkmark */}
                  <div className="absolute top-4 right-4">
                    {isSelected ? (
                      <CheckCircle2 className="w-6 h-6 text-blue-600 fill-blue-100" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-slate-300" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </ModalForm>
    </div>
  );
};

export default MyPlans;