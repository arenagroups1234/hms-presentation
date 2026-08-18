import React, { useState, useEffect, useCallback } from 'react';
import { 
  Building2, Plus, Edit2, Trash2, Loader2, Calendar, 
  IndianRupee, Layers, CheckCircle2, Shield, Zap,
  Settings, Save, X, Info, Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  getMembershipPlans, 
  createMembershipPlan, 
  updateMembershipPlan, 
  deleteMembershipPlan,
  getAvailableOptions,
  MembershipPlan,
  PlanFeature,
  PlanLimit,
  AvailableOptions
} from '@/services/subscriptionService';

export default function SubscriptionPlans() {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [options, setOptions] = useState<AvailableOptions>({ feature_codes: [], limit_codes: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isViewing, setIsViewing] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const { toast } = useToast();
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formState, setFormState] = useState<Partial<MembershipPlan>>({
    name: '',
    code: '',
    plan_type: 'hotel',
    price: '',
    duration_days: 365,
    description: '',
    is_active: true,
    features: [],
    limits: []
  });

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [plansData, optionsData] = await Promise.all([
        getMembershipPlans(),
        getAvailableOptions().catch(() => ({ feature_codes: [], limit_codes: [] }))
      ]);
      setPlans(plansData);
      setOptions(optionsData);
    } catch (error) {
      console.error("Fetch Error:", error);
      toast({ title: "Failed to load data", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenModal = (plan?: MembershipPlan, isViewOnly = false) => {
    setIsViewing(isViewOnly);
    if (plan) {
      setEditingPlan(plan);
      setFormState({
        ...plan,
        features: plan.features || [],
        limits: plan.limits || []
      });
    } else {
      setEditingPlan(null);
      setFormState({ 
        name: '',
        code: '',
        plan_type: 'hotel',
        price: '',
        duration_days: 365,
        description: '',
        is_active: true,
        features: options.feature_codes.map(f => ({ feature_code: f.code, is_enabled: false, feature_name: f.name })),
        limits: options.limit_codes.map(l => ({ limit_code: l.code, limit_value: 0, limit_name: l.name }))
      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    if (!formState.name || !formState.name.trim()) {
      newErrors.name = 'Plan Designation is required';
    } else if (formState.name.trim().length < 2) {
      newErrors.name = 'Designation must be at least 2 characters';
    }

    if (!formState.code || !formState.code.trim()) {
      newErrors.code = 'Protocol Code is required';
    }

    if (!formState.price) {
      newErrors.price = 'Service Price is required';
    } else if (Number(formState.price) <= 0) {
      newErrors.price = 'Price must be greater than zero';
    }

    if (!formState.duration_days) {
      newErrors.duration_days = 'Cycle Duration is required';
    } else if (Number(formState.duration_days) <= 0) {
      newErrors.duration_days = 'Duration must be at least 1 day';
    }

    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      const firstError = Object.values(newErrors)[0];
      toast({ title: 'Validation Error', description: firstError, variant: 'destructive' });
      return;
    }

    setFormErrors({});
    try {
      setIsSubmitting(true);
      
      const payload = {
        ...formState,
        price: Number(formState.price),
        duration_days: Number(formState.duration_days)
      } as MembershipPlan;

      if (editingPlan?.id) {
        await updateMembershipPlan(editingPlan.id, payload);
        toast({ title: "Plan updated successfully" });
      } else {
        await createMembershipPlan(payload);
        toast({ title: "Plan created successfully" });
      }

      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast({ title: "Operation failed", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this plan? This may affect existing subscriptions.')) {
      try {
        await deleteMembershipPlan(id);
        toast({ title: "Plan deleted successfully" });
        fetchData();
      } catch (error) {
        toast({ title: "Delete failed", variant: "destructive" });
      }
    }
  };

  const toggleFeature = (code: string) => {
    setFormState(prev => ({
      ...prev,
      features: prev.features?.map(f => 
        f.feature_code === code ? { ...f, is_enabled: !f.is_enabled } : f
      )
    }));
  };

  const updateLimitValue = (code: string, value: number) => {
    setFormState(prev => ({
      ...prev,
      limits: prev.limits?.map(l => 
        l.limit_code === code ? { ...l, limit_value: value } : l
      )
    }));
  };

  const field = (label: string, children: React.ReactNode, required = false) => (
    <div className="grid grid-cols-12 gap-4 items-center">
      <label className="col-span-12 md:col-span-3 font-semibold text-slate-700 dark:text-slate-300 text-sm">
        {label}{required && ' *'}
      </label>
      <div className="col-span-12 md:col-span-9">{children}</div>
    </div>
  );

  const inputCls = 'h-11 rounded-xl border border-slate-200 focus:bg-white text-slate-800 dark:text-white text-sm font-semibold w-full px-4';
  const selectCls = 'h-11 rounded-xl border border-slate-200 text-slate-800 dark:text-white text-sm font-semibold bg-white dark:bg-slate-900 w-full';

  const getDurationLabel = (days: number) => {
    if (days === 30) return '1 Month';
    if (days === 90) return '3 Months';
    if (days === 180) return '6 Months';
    if (days === 365) return '1 Year';
    return `${days} Days`;
  };

  if (isModalOpen) {
    return (
      <div className="p-6 space-y-6 animate-scale-in bg-blue-100 dark:bg-slate-950/50 min-h-screen">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-card p-6 rounded-2xl shadow-sm border border-border">
          <div className="flex items-center gap-3">
            <Layers className="h-6 w-6 text-slate-700" />
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
              {isViewing ? "View Plan Details" : (editingPlan ? "Modify Plan Intelligence" : "Initialize New Tier")}
            </h1>
          </div>
          <Button variant="outline" onClick={() => setIsModalOpen(false)}
            className="h-10 px-6 rounded-full border border-slate-200 font-bold text-xs bg-white text-slate-700 hover:bg-slate-50">
            Cancel & Go Back
          </Button>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="max-w-3xl mx-auto space-y-6">
            {field('Plan Designation',
              <Input 
                disabled={isViewing}
                value={formState.name} 
                onChange={(e) => setFormState({ ...formState, name: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20) })} 
                maxLength={20}
                className={cn(inputCls, formErrors.name ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "")}
                placeholder="e.g. Enterprise Quantum"
              />, true
            )}

            {field('Unique Protocol Code',
              <Input 
                disabled={isViewing}
                value={formState.code} 
                onChange={(e) => setFormState({ ...formState, code: e.target.value.toUpperCase().slice(0, 10) })} 
                maxLength={10}
                className={cn(inputCls, formErrors.code ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "")}
                placeholder="EQ-001"
              />, true
            )}

            {field('Service Price (INR)',
              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input 
                  disabled={isViewing}
                  type="number" 
                  value={formState.price} 
                  onChange={(e) => setFormState({ ...formState, price: e.target.value.slice(0, 8) })} 
                  className={cn(inputCls, "pl-12", formErrors.price ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "")}
                />
              </div>, true
            )}

            {field('Cycle Duration',
              <Select 
                disabled={isViewing}
                value={String(formState.duration_days || 30)} 
                onValueChange={(val) => setFormState({ ...formState, duration_days: Number(val) })}
              >
                <SelectTrigger className={selectCls}>
                  <SelectValue placeholder="Select Duration" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-200 bg-white dark:bg-slate-900 shadow-2xl">
                  <SelectItem value="30" className="font-bold">1 Month</SelectItem>
                  <SelectItem value="90" className="font-bold">3 Months</SelectItem>
                  <SelectItem value="180" className="font-bold">6 Months</SelectItem>
                  <SelectItem value="365" className="font-bold">1 Year</SelectItem>
                </SelectContent>
              </Select>, true
            )}

            {field('Operational Type',
              <Select 
                disabled={isViewing}
                value={formState.plan_type} 
                onValueChange={(val: any) => setFormState({ ...formState, plan_type: val })}
              >
                <SelectTrigger className={selectCls}>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-200 bg-white dark:bg-slate-900 shadow-2xl">
                  <SelectItem value="hotel" className="font-bold">Hotel Grid</SelectItem>
                  <SelectItem value="restaurant" className="font-bold">Restaurant Grid</SelectItem>
                  <SelectItem value="both" className="font-bold">Unified Grid</SelectItem>
                </SelectContent>
              </Select>
            )}

            {field('MID Feature Status',
              <div className="flex items-center gap-3">
                <Switch 
                  disabled={isViewing}
                  checked={formState.is_active} 
                  onCheckedChange={(checked) => setFormState({ ...formState, is_active: checked })} 
                />
                <span className={cn("text-xs font-bold uppercase tracking-wider", formState.is_active ? "text-emerald-500" : "text-rose-500")}>
                  {formState.is_active ? 'MID FEATURE ON' : 'MID FEATURE OFF'}
                </span>
              </div>
            )}

            {field('Service Description',
              <Textarea 
                disabled={isViewing}
                value={formState.description} 
                onChange={(e) => setFormState({ ...formState, description: e.target.value })} 
                className="min-h-[100px] rounded-xl border border-slate-200 focus:bg-white text-slate-800 dark:text-white text-sm font-semibold p-4"
                placeholder="Describe the capabilities of this service tier..."
              />
            )}

            {isViewing ? (
              <div className="flex gap-3 pt-6 border-t border-slate-200">
                <Button 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-12 bg-slate-800 hover:bg-slate-950 text-white rounded-xl font-bold uppercase text-[10px] tracking-widest shadow-md transition-all animate-fade-in"
                >
                  Close
                </Button>
              </div>
            ) : (
              <div className="flex gap-3 pt-6 border-t border-slate-200">
                <Button 
                  onClick={handleSubmit} 
                  className="flex-1 h-12 bg-slate-800 hover:bg-slate-950 text-white rounded-xl font-bold uppercase text-[10px] tracking-widest shadow-md transition-all"
                  disabled={isSubmitting}
                >
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingPlan ? "Update Plan" : "Create Plan"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-12 rounded-xl border border-slate-200 text-slate-700 font-bold uppercase text-[10px] tracking-widest bg-white"
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 space-y-10 animate-fade-in bg-gray-50/50 min-h-screen">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-primary/10 text-primary border-none font-black px-4 py-1 text-[10px] uppercase tracking-widest rounded-full">System Architecture</Badge>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter text-gray-900 uppercase">Subscription Plans</h1>
          <p className="text-muted-foreground font-medium text-lg">Define and manage membership tiers, features, and operational limits.</p>
        </div>
        <Button 
          onClick={() => handleOpenModal()} 
          className="h-16 px-10 rounded-2xl font-black text-lg shadow-2xl shadow-primary/20 hover:scale-105 transition-all uppercase tracking-widest text-xs"
        >
          <Plus className="mr-3 h-6 w-6" />
          Create New Plan
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-40 space-y-4">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
          <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Loading Tier Intelligence...</p>
        </div>
      ) : (
        <div className="bg-card rounded-2xl overflow-hidden border border-border shadow-sm bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-muted/10 text-muted-foreground text-[10px] font-black uppercase tracking-widest text-left border-b border-border">
                  <th className="px-6 py-5 w-16 text-center">#</th>
                  <th className="px-6 py-5">Plan Name</th>
                  <th className="px-6 py-5">Protocol Code</th>
                  <th className="px-6 py-5">Price (INR)</th>
                  <th className="px-6 py-5">Billing Cycle</th>
                  <th className="px-6 py-5 text-center">MID Feature Status</th>
                  <th className="px-6 py-5 text-center w-36">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {plans.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                      No membership plans found.
                    </td>
                  </tr>
                ) : (
                  plans.map((plan, idx) => (
                    <tr key={plan.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-center font-bold text-slate-700 text-sm">{idx + 1}</td>
                      <td className="px-6 py-4 font-bold text-slate-800 text-sm">{plan.name}</td>
                      <td className="px-6 py-4 font-mono font-bold text-indigo-600 dark:text-indigo-400 text-xs">{plan.code}</td>
                      <td className="px-6 py-4 font-black text-slate-800 text-sm">
                        ₹{Number(plan.price).toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-bold text-xs">{getDurationLabel(plan.duration_days)}</td>
                      <td className="px-6 py-4 text-center">
                        <Badge className={plan.is_active ? 'bg-emerald-500 text-white font-bold' : 'bg-rose-500 text-white font-bold'}>
                          {plan.is_active ? 'MID FEATURE ON' : 'MID FEATURE OFF'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button variant="ghost" size="icon"
                            className="h-8 w-8 rounded bg-[#7c6255] hover:bg-[#8c7265] text-white"
                            onClick={() => handleOpenModal(plan, true)} title="View">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon"
                            className="h-8 w-8 rounded bg-[#7c6255] hover:bg-[#8c7265] text-white"
                            onClick={() => handleOpenModal(plan, false)} title="Edit">
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon"
                            className="h-8 w-8 rounded bg-[#c53030] hover:bg-[#dd3030] text-white"
                            onClick={() => handleDelete(plan.id!)} title="Delete">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

