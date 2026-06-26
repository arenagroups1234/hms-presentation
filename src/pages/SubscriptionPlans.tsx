import React, { useState, useEffect, useCallback } from 'react';
import { 
  Building2, Plus, Edit2, Trash2, Loader2, Calendar, 
  IndianRupee, Layers, CheckCircle2, Shield, Zap,
  Settings, Save, X, Info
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
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const { toast } = useToast();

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

  const handleOpenModal = (plan?: MembershipPlan) => {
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
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (!formState.name || !formState.price || !formState.code) {
        toast({ title: "Please fill all required fields", variant: "destructive" });
        return;
      }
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
        <div className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.id} className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-purple-600 rounded-[2.6rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative flex flex-col h-full rounded-[2.5rem] bg-card border border-white/10 shadow-xl overflow-hidden">
                {/* Plan Header */}
                <div className="p-8 pb-4">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-4 rounded-3xl bg-primary/10 text-primary shadow-inner">
                      <Zap size={32} />
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge className={cn(
                        "rounded-xl font-black uppercase text-[10px] px-4 py-1.5 shadow-sm",
                        plan.is_active ? "bg-emerald-500 text-white" : "bg-slate-400 text-white"
                      )}>
                        {plan.is_active ? 'Active Tier' : 'Inactive'}
                      </Badge>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Code: {plan.code}</span>
                    </div>
                  </div>
                  <h3 className="text-3xl font-black text-gray-900 tracking-tight leading-none mb-2 group-hover:text-primary transition-colors">{plan.name}</h3>
                  <p className="text-sm text-slate-500 font-medium line-clamp-2 min-h-[2.5rem]">{plan.description || "No description provided for this tier."}</p>
                </div>

                {/* Pricing Area */}
                <div className="mx-8 mb-6 p-6 rounded-[2rem] bg-gray-50/50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Price Point</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold text-slate-400">₹</span>
                      <span className="text-4xl font-black tracking-tighter">{Number(plan.price).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Cycle</span>
                    <span className="text-sm font-black text-gray-700">{plan.duration_days} Days</span>
                  </div>
                </div>

                {/* Features & Limits Summary */}
                <div className="px-8 flex-1 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-muted/20 border border-white/10">
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">Enabled Features</p>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={16} className="text-emerald-500" />
                        <span className="text-lg font-black">{plan.features?.filter(f => f.is_enabled).length || 0}</span>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-muted/20 border border-white/10">
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">Capacity Limits</p>
                      <div className="flex items-center gap-2">
                        <Shield size={16} className="text-blue-500" />
                        <span className="text-lg font-black">{plan.limits?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-8 pt-6 flex gap-3">
                  <Button 
                    variant="secondary" 
                    onClick={() => handleOpenModal(plan)} 
                    className="flex-1 h-14 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all shadow-lg shadow-slate-200"
                  >
                    <Edit2 className="mr-2 h-4 w-4" />
                    Modify Plan
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="icon" 
                    onClick={() => handleDelete(plan.id!)} 
                    className="h-14 w-14 rounded-2xl shadow-lg shadow-rose-100"
                  >
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed Creation/Update Modal */}
      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingPlan ? "Modify Plan Intelligence" : "Initialize New Tier"}
        description={editingPlan ? `Re-architecting the ${editingPlan.name} tier parameters.` : "Design a new subscription protocol for the HMS grid."}
        onSubmit={handleSubmit}
        submitLabel={editingPlan ? "Update Protocol" : "Authorize Tier"}
        isLoading={isSubmitting}
        size="xl"
        className="rounded-[2.5rem]"
      >
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-muted/50 p-1.5 rounded-2xl h-14">
            <TabsTrigger value="general" className="rounded-xl font-black uppercase text-[10px] tracking-widest h-full data-[state=active]:bg-card data-[state=active]:shadow-sm">General Specs</TabsTrigger>
            <TabsTrigger value="features" className="rounded-xl font-black uppercase text-[10px] tracking-widest h-full data-[state=active]:bg-card data-[state=active]:shadow-sm">Feature Grid</TabsTrigger>
            <TabsTrigger value="limits" className="rounded-xl font-black uppercase text-[10px] tracking-widest h-full data-[state=active]:bg-card data-[state=active]:shadow-sm">Operational Limits</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6 py-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Plan Designation *</Label>
                <Input 
                  value={formState.name} 
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })} 
                  className="h-14 rounded-2xl bg-muted/50 border-none font-bold text-lg"
                  placeholder="e.g. Enterprise Quantum"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Unique Protocol Code *</Label>
                <Input 
                  value={formState.code} 
                  onChange={(e) => setFormState({ ...formState, code: e.target.value })} 
                  className="h-14 rounded-2xl bg-muted/50 border-none font-mono font-bold"
                  placeholder="EQ-001"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Service Price (INR) *</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <Input 
                    type="number" 
                    value={formState.price} 
                    onChange={(e) => setFormState({ ...formState, price: e.target.value })} 
                    className="h-14 pl-12 rounded-2xl bg-muted/50 border-none font-black text-xl"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Cycle Duration (Days) *</Label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <Input 
                    type="number" 
                    value={formState.duration_days} 
                    onChange={(e) => setFormState({ ...formState, duration_days: Number(e.target.value) })} 
                    className="h-14 pl-12 rounded-2xl bg-muted/50 border-none font-bold"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Operational Type</Label>
                <Select 
                  value={formState.plan_type} 
                  onValueChange={(val: any) => setFormState({ ...formState, plan_type: val })}
                >
                  <SelectTrigger className="h-14 rounded-2xl bg-muted/50 border-none font-bold px-6">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-white/10 shadow-2xl">
                    <SelectItem value="hotel" className="font-bold">Hotel Grid</SelectItem>
                    <SelectItem value="restaurant" className="font-bold">Restaurant Grid</SelectItem>
                    <SelectItem value="both" className="font-bold">Unified Grid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between p-6 rounded-2xl bg-muted/30 border border-white/5 h-14 mt-6">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 cursor-pointer">Deployment Status</Label>
                <div className="flex items-center gap-3">
                  <span className={cn("text-[9px] font-black uppercase tracking-widest", formState.is_active ? "text-emerald-500" : "text-slate-400")}>
                    {formState.is_active ? 'ENABLED' : 'DISABLED'}
                  </span>
                  <Switch 
                    checked={formState.is_active} 
                    onCheckedChange={(checked) => setFormState({ ...formState, is_active: checked })} 
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Service Description</Label>
              <Textarea 
                value={formState.description} 
                onChange={(e) => setFormState({ ...formState, description: e.target.value })} 
                className="min-h-[120px] rounded-[2rem] bg-muted/50 border-none font-medium p-6"
                placeholder="Describe the capabilities of this service tier..."
              />
            </div>
          </TabsContent>

          <TabsContent value="features" className="space-y-6 py-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-4 scrollbar-hide">
              {formState.features?.map((feature) => (
                <div 
                  key={feature.feature_code} 
                  onClick={() => toggleFeature(feature.feature_code)}
                  className={cn(
                    "flex items-center justify-between p-6 rounded-2xl border transition-all cursor-pointer hover:scale-[1.02]",
                    feature.is_enabled 
                      ? "bg-primary/5 border-primary/20 shadow-lg shadow-primary/5" 
                      : "bg-muted/30 border-white/5 opacity-60"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center transition-colors",
                      feature.is_enabled ? "bg-primary text-white shadow-lg shadow-primary/30" : "bg-muted text-slate-400"
                    )}>
                      {feature.is_enabled ? <CheckCircle2 size={20} /> : <Info size={20} />}
                    </div>
                    <div>
                      <p className="font-black text-sm text-foreground">{feature.feature_name || feature.feature_code}</p>
                      <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">{feature.feature_code}</p>
                    </div>
                  </div>
                  <Switch checked={feature.is_enabled} onCheckedChange={() => toggleFeature(feature.feature_code)} />
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="limits" className="space-y-6 py-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[400px] overflow-y-auto pr-4 scrollbar-hide">
              {formState.limits?.map((limit) => (
                <div key={limit.limit_code} className="p-6 rounded-2xl bg-muted/30 border border-white/5 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shadow-inner">
                      <Shield size={20} />
                    </div>
                    <div>
                      <p className="font-black text-sm text-foreground">{limit.limit_name || limit.limit_code}</p>
                      <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">{limit.limit_code}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Operational Capacity</Label>
                    <Input 
                      type="number" 
                      value={limit.limit_value} 
                      onChange={(e) => updateLimitValue(limit.limit_code, Number(e.target.value))} 
                      className="h-12 rounded-xl bg-card border-none font-black text-lg"
                    />
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </ModalForm>
    </div>
  );
}
