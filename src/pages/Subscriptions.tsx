import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Zap, Shield, Crown, Plus, X, Pencil, Loader2, Gauge, ListChecks, LayoutGrid } from 'lucide-react';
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
  AvailableOptions
} from '@/services/subscriptionService';

export default function Subscriptions() {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [options, setOptions] = useState<AvailableOptions>({ feature_codes: [], limit_codes: [] });
  
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  
  const [formState, setFormState] = useState({ 
    name: '', 
    code: '',
    price: '', 
    description: '', 
    duration_days: 365,
    plan_type: 'hotel' as 'hotel' | 'restaurant' | 'both'
  });

  const [featureSearch, setFeatureSearch] = useState('');
  const [limitSearch, setLimitSearch] = useState('');

  const [selectedFeatures, setSelectedFeatures] = useState<{ feature_code: string; is_enabled: boolean }[]>([]);
  const [selectedLimits, setSelectedLimits] = useState<{ limit_code: string; limit_value: number }[]>([]);

  const { toast } = useToast();

  // Auto-generate code from name
  useEffect(() => {
    if (!editingPlan && formState.name) {
      const slug = formState.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_");
      setFormState(prev => ({ ...prev, code: slug }));
    }
  }, [formState.name, editingPlan]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [plansData, optionsData] = await Promise.all([
        getMembershipPlans(),
        getAvailableOptions()
      ]);
      setPlans(plansData);
      setOptions(optionsData);
    } catch (error: any) {
      console.error("Fetch Data Error:", error.response?.data || error.message);
      toast({ 
        title: "Failed to fetch data", 
        description: "The server encountered an error while loading plans or options.",
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChoosePlan = (plan: MembershipPlan) => {
    toast({
      title: `${plan.name} Selected`,
      description: `You selected ₹${new Intl.NumberFormat('en-IN').format(Number(plan.price))} plan`,
    });
  };

  const handleOpenModal = (plan?: MembershipPlan) => {
    if (plan) {
      setEditingPlan(plan);
      setFormState({
        name: plan.name,
        code: plan.code,
        price: plan.price.toString(),
        description: plan.description || '',
        duration_days: plan.duration_days,
        plan_type: plan.plan_type
      });
      setSelectedFeatures(plan.features || []);
      setSelectedLimits(plan.limits || []);
    } else {
      setEditingPlan(null);
      setFormState({ name: '', code: '', price: '', description: '', duration_days: 365, plan_type: 'both' });
      setSelectedFeatures([]);
      setSelectedLimits([]);
    }
    setFeatureSearch('');
    setLimitSearch('');
    setIsModalOpen(true);
  };

  const toggleFeature = (featureCode: string) => {
    setSelectedFeatures(prev => {
      const exists = prev.find(f => f.feature_code === featureCode);
      if (exists) {
        return prev.filter(f => f.feature_code !== featureCode);
      } else {
        return [...prev, { feature_code: featureCode, is_enabled: true }];
      }
    });
  };

  const selectAllFeatures = () => {
    setSelectedFeatures(options.feature_codes.map(f => ({ feature_code: f.code, is_enabled: true })));
  };

  const clearAllFeatures = () => {
    setSelectedFeatures([]);
  };

  const handleLimitChange = (limitCode: string, value: number) => {
    setSelectedLimits(prev => {
      const exists = prev.find(l => l.limit_code === limitCode);
      if (exists) {
        return prev.map(l => l.limit_code === limitCode ? { ...l, limit_value: value } : l);
      } else {
        return [...prev, { limit_code: limitCode, limit_value: value }];
      }
    });
  };

  const removeLimit = (limitCode: string) => {
    setSelectedLimits(prev => prev.filter(l => l.limit_code !== limitCode));
  };

  const setStandardLimits = () => {
    const standard = options.limit_codes.map(l => {
      let val = 10;
      if (l.code.includes('user')) val = 5;
      if (l.code.includes('room')) val = 50;
      if (l.code.includes('order')) val = 1000;
      return { limit_code: l.code, limit_value: val };
    });
    setSelectedLimits(standard);
  };

  const setAllUnlimited = () => {
    setSelectedLimits(options.limit_codes.map(l => ({ limit_code: l.code, limit_value: -1 })));
  };

  const filteredFeatures = options.feature_codes.filter(f => 
    (f.name || '').toLowerCase().includes((featureSearch || '').toLowerCase()) || 
    (f.code || '').toLowerCase().includes((featureSearch || '').toLowerCase())
  );

  const filteredLimits = options.limit_codes.filter(l => 
    (l.name || '').toLowerCase().includes((limitSearch || '').toLowerCase()) || 
    (l.code || '').toLowerCase().includes((limitSearch || '').toLowerCase())
  );

  const handleSubmit = async () => {
    try {
      if (!formState.name || !formState.price) {
        toast({ title: "Name and Price are required", variant: "destructive" });
        return;
      }

      setIsSubmitting(true);
      
      // Clean features and limits to only send what the API expects
      const cleanedFeatures = selectedFeatures.map(f => ({
        feature_code: f.feature_code,
        is_enabled: f.is_enabled
      }));

      const cleanedLimits = selectedLimits.map(l => ({
        limit_code: l.limit_code,
        limit_value: l.limit_value
      }));

      const payload: MembershipPlan = {
        name: formState.name,
        code: formState.code || formState.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_"),
        plan_type: formState.plan_type,
        price: Number(formState.price),
        duration_days: Number(formState.duration_days),
        description: formState.description,
        is_active: true,
        features: cleanedFeatures,
        limits: cleanedLimits
      };

      if (editingPlan && editingPlan.id) {
        await updateMembershipPlan(editingPlan.id, payload);
        toast({ title: "Subscription plan updated successfully" });
      } else {
        await createMembershipPlan(payload);
        toast({ title: "Subscription plan added successfully" });
      }

      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      console.error('Submission Error:', error.response?.data || error);
      
      let errorMessage = "Please check your input and try again.";
      if (error.response?.data) {
        errorMessage = Object.entries(error.response.data)
          .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`)
          .join(' | ');
      }
      
      toast({ 
        title: "Operation failed", 
        description: errorMessage,
        variant: "destructive" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDuplicatePlan = (plan: MembershipPlan) => {
    setEditingPlan(null); // It's a new plan
    setFormState({
      name: `${plan.name} (Copy)`,
      code: `${plan.code}_copy_${Math.floor(Math.random() * 1000)}`,
      price: plan.price.toString(),
      description: plan.description || '',
      duration_days: plan.duration_days,
      plan_type: plan.plan_type
    });
    setSelectedFeatures(plan.features || []);
    setSelectedLimits(plan.limits || []);
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (plan: MembershipPlan) => {
    try {
      if (!plan.id) return;
      await updateMembershipPlan(plan.id, { is_active: !plan.is_active });
      toast({ title: `Plan ${!plan.is_active ? 'Activated' : 'Deactivated'} successfully` });
      fetchData();
    } catch (error: any) {
      toast({ 
        title: "Toggle failed", 
        description: error.response?.data?.detail || "Could not change plan status.",
        variant: "destructive" 
      });
    }
  };

  const handleDeletePlan = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This might fail if the plan is already in use.`)) {
      try {
        await deleteMembershipPlan(id);
        toast({ title: "Plan deleted successfully" });
        fetchData();
      } catch (error: any) {
        console.error("Delete Error:", error.response?.data || error);
        const detail = error.response?.data?.detail || error.response?.data?.message || "Internal Server Error";
        toast({ 
          title: "Failed to delete plan", 
          description: `Server Error: ${detail}. Pro-tip: Try deactivating it instead if it's already linked to organizations.`, 
          variant: "destructive" 
        });
      }
    }
  };

  const getPlanIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('enterprise') || n.includes('crown')) return Crown;
    if (n.includes('pro') || n.includes('shield')) return Shield;
    return Zap;
  };

  const getPlanColor = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('enterprise')) return 'text-purple-500';
    if (n.includes('pro')) return 'text-blue-500';
    return 'text-orange-500';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6 lg:p-10 max-w-[1600px] mx-auto">
      <PageHeader
        title="Subscription Tiers"
        description="Architect the billing structure and feature availability for your SaaS platform."
        action={{ label: 'Create New Plan', onClick: () => handleOpenModal(), icon: <Plus className="h-4 w-4" /> }}
      />

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan, index) => {
          const Icon = getPlanIcon(plan.name);
          const colorClass = getPlanColor(plan.name);
          const isPopular = plan.name.toLowerCase().includes('enterprise') || plan.name.toLowerCase().includes('professional');
          
          return (
            <Card
              key={plan.id || plan.code || `plan-${index}`}
              className={cn(
                "relative flex flex-col transition-all duration-500 group rounded-[3rem] border-0 shadow-2xl hover:shadow-primary/10 hover:-translate-y-3 overflow-hidden bg-white dark:bg-slate-900",
                isPopular ? "ring-2 ring-primary z-10" : "border border-slate-100"
              )}
            >
              <div className="absolute top-6 left-6 flex items-center gap-2 z-20">
                <Switch 
                  checked={plan.is_active} 
                  onCheckedChange={() => handleToggleStatus(plan)}
                  className="data-[state=checked]:bg-emerald-500"
                />
                <span className="text-[10px] font-black uppercase text-slate-400">
                  {plan.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="absolute top-6 right-6 flex gap-2">
                 <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-2xl hover:bg-slate-100 transition-all z-20"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenModal(plan);
                    }}
                  >
                    <Pencil className="h-4 w-4 text-slate-400" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-2xl hover:bg-indigo-50 hover:text-indigo-600 transition-all z-20"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDuplicatePlan(plan);
                    }}
                    title="Duplicate Plan"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-2xl hover:bg-rose-50 hover:text-rose-600 transition-all z-20"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePlan(plan.id!, plan.name);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
              </div>

              <CardHeader className="pt-16 pb-8 text-center px-8">
                <div className={cn(
                  "w-24 h-24 rounded-[2.5rem] flex items-center justify-center mb-8 mx-auto transition-all duration-700 group-hover:rotate-12 group-hover:scale-110",
                  isPopular ? "bg-primary shadow-2xl shadow-primary/30 text-white" : "bg-slate-50 text-slate-400"
                )}>
                  <Icon className="h-12 w-12" />
                </div>
                <CardTitle className="text-4xl font-black tracking-tight mb-2">{plan.name}</CardTitle>
                <div className="flex items-center justify-center gap-2 mb-2">
                   <Badge variant="outline" className="rounded-full bg-slate-50 font-mono text-[10px] uppercase border-slate-200">{plan.code}</Badge>
                   <Badge className="rounded-full bg-indigo-50 text-indigo-600 border-0 text-[10px] uppercase font-black tracking-widest">{plan.plan_type}</Badge>
                </div>
              </CardHeader>
              
              <CardContent className="flex-1 space-y-8 px-10">
                <div className="flex flex-col items-center justify-center py-6 bg-slate-50/50 rounded-[2.5rem]">
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-bold text-slate-400">₹</span>
                    <span className="text-5xl font-black tracking-tighter text-slate-900">
                      {new Intl.NumberFormat('en-IN').format(Number(plan.price || 0))}
                    </span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mt-2">
                    FOR {plan.duration_days} DAYS
                  </span>
                </div>
                
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                     <div className="h-px flex-1 bg-slate-100" />
                     <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Plan Breakdown</span>
                     <div className="h-px flex-1 bg-slate-100" />
                  </div>
                  <ul className="space-y-4">
                  {plan.limits.map((limit) => (
                    <li key={`limit-${limit.limit_code}`} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center">
                          <Gauge className="h-3 w-3 text-blue-500" />
                        </div>
                        <span className="text-sm font-bold text-slate-600">{options.limit_codes.find(l => l.code === limit.limit_code)?.name || limit.limit_code}</span>
                      </div>
                      <Badge variant="secondary" className="rounded-lg bg-slate-100 text-slate-900 font-black px-2">{limit.limit_value === -1 ? '∞' : limit.limit_value}</Badge>
                    </li>
                  ))}
                  {plan.features.map((feature) => (
                    <li key={`feature-${feature.feature_code}`} className="flex items-center gap-3 text-sm">
                      <div className="flex-shrink-0 w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center">
                        <Check className="h-3.5 w-3.5 text-emerald-500 stroke-[4px]" />
                      </div>
                      <span className="text-slate-700 font-bold">{options.feature_codes.find(f => f.code === feature.feature_code)?.name || feature.feature_code}</span>
                    </li>
                  ))}
                </ul>
                </div>
              </CardContent>
              
              <CardFooter className="p-10 pt-0">
                <Button 
                  className={cn(
                    "w-full h-16 text-base font-black rounded-2xl transition-all duration-300 shadow-xl",
                    isPopular ? "bg-primary text-white hover:shadow-primary/40" : "bg-slate-900 text-white hover:bg-slate-800"
                  )}
                  onClick={() => handleChoosePlan(plan)}
                >
                  Apply to Organizations
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingPlan ? "Edit Subscription Tier" : "Architect New Tier"}
        description="Define price, duration, and feature-sets for this subscription product."
        onSubmit={handleSubmit}
        submitLabel={editingPlan ? "Update Tier" : "Publish Tier"}
        isLoading={isSubmitting}
        className="max-w-3xl"
      >
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full grid grid-cols-3 mb-8">
            <TabsTrigger value="basic" className="rounded-xl font-black">01 BASIC INFO</TabsTrigger>
            <TabsTrigger value="features" className="rounded-xl font-black">02 FEATURES</TabsTrigger>
            <TabsTrigger value="limits" className="rounded-xl font-black">03 USAGE LIMITS</TabsTrigger>
          </TabsList>
          
          <TabsContent value="basic" className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Plan Display Name *</Label>
                <Input value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className="h-12 rounded-xl bg-slate-50/50 border-slate-100" placeholder="e.g. Enterprise Hybrid" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Unique Plan Code *</Label>
                <Input value={formState.code} onChange={(e) => setFormState({ ...formState, code: e.target.value })} className="h-12 rounded-xl bg-slate-50/50 border-slate-100" placeholder="ENT_HYB_001" />
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Plan Type *</Label>
                <Select value={formState.plan_type} onValueChange={(val: any) => setFormState({...formState, plan_type: val})}>
                   <SelectTrigger className="h-12 rounded-xl bg-slate-50/50 border-slate-100">
                      <SelectValue />
                   </SelectTrigger>
                   <SelectContent className="rounded-xl">
                      <SelectItem value="hotel">Hotel Only</SelectItem>
                      <SelectItem value="restaurant">Restaurant Only</SelectItem>
                      <SelectItem value="both">Both (Hybrid)</SelectItem>
                   </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Pricing (INR) *</Label>
                <Input type="number" value={formState.price} onChange={(e) => setFormState({ ...formState, price: e.target.value })} className="h-12 rounded-xl bg-slate-50/50 border-slate-100" placeholder="15000" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Duration (Days)</Label>
                <Input type="number" value={formState.duration_days} onChange={(e) => setFormState({ ...formState, duration_days: parseInt(e.target.value) || 365 })} className="h-12 rounded-xl bg-slate-50/50 border-slate-100" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Plan Description</Label>
              <Textarea value={formState.description} onChange={(e) => setFormState({ ...formState, description: e.target.value })} className="rounded-2xl bg-slate-50/50 border-slate-100 min-h-[100px]" placeholder="Summary of value proposition..." />
            </div>
          </TabsContent>

          <TabsContent value="features" className="space-y-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="relative flex-1">
                <Input 
                  placeholder="Search features..." 
                  value={featureSearch} 
                  onChange={(e) => setFeatureSearch(e.target.value)}
                  className="rounded-xl pl-10"
                />
                <ListChecks className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
              <Button type="button" variant="outline" size="sm" onClick={selectAllFeatures} className="rounded-xl font-bold">Select All</Button>
              <Button type="button" variant="outline" size="sm" onClick={clearAllFeatures} className="rounded-xl font-bold text-rose-500">Clear</Button>
            </div>

            <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredFeatures.map((feature, idx) => {
                const isSelected = selectedFeatures.some(f => f.feature_code === feature.code);
                return (
                  <div 
                    key={feature.code || `feature-${idx}`} 
                    className={cn(
                      "flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer",
                      isSelected ? "border-primary bg-primary/5 shadow-inner" : "hover:bg-slate-50 border-slate-100"
                    )}
                    onClick={() => toggleFeature(feature.code)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn("p-2 rounded-xl", isSelected ? "bg-primary text-white" : "bg-slate-100 text-slate-400")}>
                        <Check className="h-4 w-4 stroke-[3px]" />
                      </div>
                      <span className="text-sm font-black text-slate-700">{feature.name}</span>
                    </div>
                    <Switch checked={isSelected} onCheckedChange={() => toggleFeature(feature.code)} />
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="limits" className="space-y-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="relative flex-1">
                <Input 
                  placeholder="Search limits..." 
                  value={limitSearch} 
                  onChange={(e) => setLimitSearch(e.target.value)}
                  className="rounded-xl pl-10"
                />
                <Gauge className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
              <Button type="button" variant="outline" size="sm" onClick={setStandardLimits} className="rounded-xl font-bold">Standard</Button>
              <Button type="button" variant="outline" size="sm" onClick={setAllUnlimited} className="rounded-xl font-bold">Unlimited</Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setSelectedLimits([])} className="rounded-xl font-bold text-rose-500">Clear</Button>
            </div>

            <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredLimits.map((limit, idx) => {
                const selectedLimit = selectedLimits.find(l => l.limit_code === limit.code);
                const isSelected = !!selectedLimit;
                
                return (
                  <div key={limit.code || `limit-${idx}`} className={cn(
                    "p-5 rounded-[2rem] border transition-all",
                    isSelected ? "border-indigo-200 bg-indigo-50/30" : "hover:bg-slate-50 border-slate-100"
                  )}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={cn("p-2 rounded-xl", isSelected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400")}>
                          <Gauge className="h-4 w-4" />
                        </div>
                        <span className="font-black text-slate-800 text-sm">{limit.name}</span>
                      </div>
                      <Switch 
                        checked={isSelected} 
                        onCheckedChange={(checked) => {
                          if (checked) handleLimitChange(limit.code, 10);
                          else removeLimit(limit.code);
                        }} 
                      />
                    </div>
                    
                    {isSelected && (
                      <div className="space-y-1.5 px-1">
                        <Label className="text-[9px] uppercase font-black text-indigo-400 tracking-widest">Limit Value (-1 for ∞)</Label>
                        <Input 
                          type="number" 
                          className="h-10 rounded-xl bg-white border-indigo-100" 
                          value={selectedLimit.limit_value} 
                          onChange={(e) => handleLimitChange(limit.code, parseInt(e.target.value) || 0)}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </ModalForm>
    </div>
  );
}
