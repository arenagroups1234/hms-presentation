import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Zap, Shield, Crown, Plus, X, Pencil, Loader2, Gauge, ListChecks } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  getMembershipPlans, 
  createMembershipPlan, 
  updateMembershipPlan, 
  deleteMembershipPlan,
  getPlanFeatures,
  getPlanLimits,
  MembershipPlan,
  PlanFeature,
  PlanLimit
} from '@/services/subscriptionService';

export default function Subscriptions() {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [availableFeatures, setAvailableFeatures] = useState<PlanFeature[]>([]);
  const [availableLimits, setAvailableLimits] = useState<PlanLimit[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  
  const [formState, setFormState] = useState({ 
    name: '', 
    price: '', 
    description: '', 
    duration_days: 30
  });

  const [selectedFeatures, setSelectedFeatures] = useState<PlanFeature[]>([]);
  const [selectedLimits, setSelectedLimits] = useState<PlanLimit[]>([]);

  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [plansData, featuresData, limitsData] = await Promise.all([
        getMembershipPlans(),
        getPlanFeatures(),
        getPlanLimits()
      ]);
      setPlans(plansData);
      setAvailableFeatures(featuresData);
      setAvailableLimits(limitsData);
    } catch (error: any) {
      console.error("Fetch Data Error:", error.response?.data || error.message);
      toast({ 
        title: "Failed to fetch data", 
        description: "The server encountered an error while loading plans, features or limits.",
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
        price: plan.price.toString(),
        description: plan.description || '',
        duration_days: plan.duration_days
      });
      setSelectedFeatures(plan.features || []);
      setSelectedLimits(plan.limits || []);
    } else {
      setEditingPlan(null);
      setFormState({ name: '', price: '', description: '', duration_days: 30 });
      setSelectedFeatures([]);
      setSelectedLimits([]);
    }
    setIsModalOpen(true);
  };

  const toggleFeature = (feature: PlanFeature) => {
    setSelectedFeatures(prev => {
      const exists = prev.find(f => f.feature_code === feature.feature_code);
      if (exists) {
        return prev.filter(f => f.feature_code !== feature.feature_code);
      } else {
        return [...prev, { ...feature, is_enabled: true }];
      }
    });
  };

  const handleLimitChange = (limitCode: string, value: number) => {
    setSelectedLimits(prev => {
      const exists = prev.find(l => l.limit_code === limitCode);
      if (exists) {
        return prev.map(l => l.limit_code === limitCode ? { ...l, limit_value: value } : l);
      } else {
        const template = availableLimits.find(l => l.limit_code === limitCode);
        return [...prev, { ...(template || { limit_name: limitCode, limit_code: limitCode }), limit_value: value }];
      }
    });
  };

  const removeLimit = (limitCode: string) => {
    setSelectedLimits(prev => prev.filter(l => l.limit_code !== limitCode));
  };

  const handleSubmit = async () => {
    try {
      if (!formState.name || !formState.price) {
        toast({ title: "Name and Price are required", variant: "destructive" });
        return;
      }

      setIsSubmitting(true);
      const payload: MembershipPlan = {
        name: formState.name,
        code: formState.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_"),
        plan_type: "hotel",
        price: formState.price,
        duration_days: formState.duration_days,
        description: formState.description,
        is_active: true,
        features: selectedFeatures,
        limits: selectedLimits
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
    } catch (error) {
      console.error('Submission Error:', error);
      toast({ 
        title: "Operation failed", 
        description: "Please check your input and try again.",
        variant: "destructive" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePlan = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await deleteMembershipPlan(id);
        toast({ title: "Plan deleted successfully" });
        fetchData();
      } catch (error) {
        console.error(error);
        toast({ title: "Failed to delete plan", variant: "destructive" });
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
    <div className="space-y-6">
      <PageHeader
        title="Subscription Plans"
        description="Choose the right plan to scale your hotel business"
        action={{ label: 'Add New Plan', onClick: () => handleOpenModal(), icon: <Plus className="h-4 w-4" /> }}
      />

      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => {
          const Icon = getPlanIcon(plan.name);
          const colorClass = getPlanColor(plan.name);
          const isPopular = plan.name.toLowerCase().includes('professional') || plan.name.toLowerCase().includes('growth');
          
          return (
            <Card
              key={plan.id || plan.name}
              className={cn(
                "relative flex flex-col transition-all duration-500 group rounded-[2rem] border-0 shadow-lg hover:shadow-xl hover:-translate-y-2 overflow-hidden bg-white dark:bg-slate-900",
                isPopular ? "ring-2 ring-primary scale-105 z-10 shadow-primary/20" : "border border-slate-100 dark:border-slate-800"
              )}
            >
              <div className={cn(
                "absolute -top-8 -right-8 w-48 h-48 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none",
                isPopular ? "bg-primary" : "bg-orange-400"
              )} />

              {isPopular && (
                <div className="absolute top-6 right-6">
                  <Badge className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/30">
                    MOST POPULAR
                  </Badge>
                </div>
              )}

              {plan.id && (
                <>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-6 left-6 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-all z-20 shadow-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePlan(plan.id!, plan.name);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>

                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute top-6 left-16 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-all z-20 shadow-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenModal(plan);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </>
              )}
              
              <CardHeader className="pt-16 pb-8 text-center px-8">
                <div className={cn(
                  "w-16 h-16 rounded-[1rem] flex items-center justify-center mb-2 mx-auto transition-all duration-500  group-hover:scale-110",
                  isPopular ? "bg-primary shadow-xl shadow-primary/30 text-white" : "bg-slate-50 dark:bg-slate-800 text-slate-400 shadow-inner"
                )}>
                  <Icon className={cn(
                    "h-10 w-10 transition-colors",
                    isPopular ? "text-white" : colorClass
                  )} />
                </div>
                <CardTitle className="text-2xl font-black tracking-tight mb-2 capitalize">{plan.name}</CardTitle>
                <CardDescription className="line-clamp-2 text-slate-500 dark:text-slate-400 font-medium">
                  {plan.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="flex-1 space-y-4 px-8">
                <div className="flex flex-col items-center justify-center py-2 bg-slate-50/50 dark:bg-slate-800/30 rounded-[2rem]">
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-bold text-slate-500">₹</span>
                    <span className="text-4xl font-black tracking-tighter">
                      {new Intl.NumberFormat('en-IN').format(Math.abs(Number(plan.price || 0)))}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mt-1">
                    {plan.duration_days} Days
                  </span>
                </div>
                
                <div className=" space-y-2">
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Plan Highlights</p>
                  <ul className="space-y-3">
                  {plan.limits.slice(0, 3).map((limit) => (
                    <li key={limit.limit_code} className="flex items-center gap-3 text-sm">
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <Gauge className="h-3 w-3 text-blue-500" />
                      </div>
                      <span className="text-slate-600 dark:text-slate-300 font-semibold">{limit.limit_name}: {limit.limit_value === -1 ? 'Unlimited' : limit.limit_value}</span>
                    </li>
                  ))}
                  {plan.features.slice(0, 3).map((feature) => (
                    <li key={feature.feature_code} className="flex items-center gap-3 text-sm ">
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center">
                        <Check className="h-3 w-3 text-emerald-500 stroke-[3px]" />
                      </div>
                      <span className="text-slate-600 dark:text-slate-300 font-semibold leading-tight">{feature.feature_name}</span>
                    </li>
                  ))}
                </ul>
                </div>
              </CardContent>
              
              <CardFooter className="">
                <Button 
                  className={cn(
                    "w-full py-7 text-base font-black rounded-2xl transition-all duration-300 shadow-lg ",
                    isPopular ? "bg-primary text-white hover:shadow-primary/40 hover:scale-[1.02]" : "bg-slate-900 text-white hover:bg-slate-800 hover:text-white dark:bg-white dark:text-slate-900"
                  )}
                  variant={isPopular ? "default" : "outline"}
                  onClick={() => handleChoosePlan(plan)}
                >
                  {isPopular ? 'Get Started Now' : 'Choose Plan'}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingPlan ? "Edit Plan" : "Add New Plan"}
        description={editingPlan ? "Update the details of this subscription tier" : "Create a new subscription tier for hotels"}
        onSubmit={handleSubmit}
        submitLabel={editingPlan ? "Update Plan" : "Add Plan"}
        isLoading={isSubmitting}
        className="max-w-2xl"
      >
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="features">Features</TabsTrigger>
            <TabsTrigger value="limits">Limits</TabsTrigger>
          </TabsList>
          
          <TabsContent value="basic" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Plan Name</Label>
                <Input id="name" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} placeholder="e.g., Growth" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price (₹)</Label>
                <Input id="price" type="number" value={formState.price} onChange={(e) => setFormState({ ...formState, price: e.target.value })} placeholder="e.g., 4999" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (Days)</Label>
              <Input id="duration" type="number" value={formState.duration_days} onChange={(e) => setFormState({ ...formState, duration_days: parseInt(e.target.value) || 30 })} placeholder="e.g., 30" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={formState.description} onChange={(e) => setFormState({ ...formState, description: e.target.value })} placeholder="What's included in this plan?" />
            </div>
          </TabsContent>

          <TabsContent value="features" className="space-y-4">
            <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto p-1">
              {availableFeatures.map((feature) => {
                const isSelected = selectedFeatures.some(f => f.feature_code === feature.feature_code);
                return (
                  <div 
                    key={feature.feature_code} 
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer",
                      isSelected ? "border-primary bg-primary/5 shadow-sm" : "hover:bg-slate-50 dark:hover:bg-slate-600"
                    )}
                    onClick={() => toggleFeature(feature)}
                  >
                    <div className="flex items-center gap-2">
                      <div className={cn("p-1.5 rounded-lg", isSelected ? "bg-primary text-white" : "bg-slate-100 text-slate-400")}>
                        <ListChecks className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium">{feature.feature_name}</span>
                    </div>
                    <Switch checked={isSelected} onCheckedChange={() => toggleFeature(feature)} />
                  </div>
                );
              })}
            </div>
            {availableFeatures.length === 0 && (
              <p className="text-center py-8 text-slate-500">No features available. Create some in Plan Features page.</p>
            )}
          </TabsContent>

          <TabsContent value="limits" className="space-y-4">
            <div className="space-y-3 max-h-[400px] overflow-y-auto p-1">
              {availableLimits.map((limit) => {
                const selectedLimit = selectedLimits.find(l => l.limit_code === limit.limit_code);
                const isSelected = !!selectedLimit;
                
                return (
                  <div key={limit.limit_code} className={cn(
                    "p-4 rounded-xl border transition-all",
                    isSelected ? "border-purple-500 bg-purple-50/50 dark:bg-slate-700 shadow-sm" : "hover:bg-slate-50 dark:hover:bg-slate-600"
                  )}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 ">
                        <div className={cn("p-1.5 rounded-lg", isSelected ? "bg-purple-500 text-white" : "bg-slate-100 text-slate-400")}>
                          <Gauge className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-sm">{limit.limit_name}</span>
                      </div>
                      <Switch 
                        checked={isSelected} 
                        onCheckedChange={(checked) => {
                          if (checked) handleLimitChange(limit.limit_code, limit.limit_value || 0);
                          else removeLimit(limit.limit_code);
                        }} 
                      />
                    </div>
                    
                    {isSelected && (
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex-1">
                          <Label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-200">Limit Value (-1 for Unlimited)</Label>
                          <Input 
                            type="number" 
                            className="h-8 mt-1" 
                            value={selectedLimit.limit_value} 
                            onChange={(e) => handleLimitChange(limit.limit_code, parseInt(e.target.value) || 0)}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {availableLimits.length === 0 && (
              <p className="text-center py-8 text-slate-500">No limits available. Create some in Plan Limits page.</p>
            )}
          </TabsContent>
        </Tabs>
      </ModalForm>
    </div>
  );
}
