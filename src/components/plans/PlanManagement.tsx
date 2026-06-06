import React, { useState, useEffect } from 'react';
import { 
  Building2, CheckCircle2, Plus, X, Edit2, Trash2, ChevronDown, 
  Gauge, ListChecks, Check, Loader2, Zap, Shield, Crown, Pencil
} from 'lucide-react';
import { Button } from '../ui/button';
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
  AvailableOptions
} from '@/services/subscriptionService';

// --- Types ---
export interface Plan {
  id: string;
  name: string;
  price: number;
  yearlyPrice: number;
  hotels: number;
  features: string[];
  popular?: boolean;
  description?: string;
}

interface PlanManagementProps {
  plans: Plan[];
  onSave: (plans: Plan[]) => void;
}

// --- Components ---

const PlanCard = ({ plan, onEdit, onDelete }: { plan: any; onEdit: (p: any) => void; onDelete: (id: string) => void }) => {
  const isPopular = plan.name.toLowerCase().includes('enterprise') || plan.name.toLowerCase().includes('pro');

  return (
    <div className={`relative rounded-xl border-2 p-5 transition-all duration-200 ease-in-out hover:-translate-y-1 hover:shadow-lg ${
      isPopular 
        ? 'border-orange-500 bg-orange-50/30 dark:bg-orange-500/10 dark:border-orange-500' 
        : 'border-gray-200 bg-white dark:bg-slate-800/50 dark:border-slate-800'
    }`}>
      {isPopular && (
        <span className="absolute -top-3 left-4 bg-orange-500 text-white text-[10px] font-black tracking-widest px-3 py-1 rounded-full uppercase shadow-lg shadow-orange-500/20">
          Most Popular
        </span>
      )}

      <div className="flex items-center justify-between mb-4">
        <h4 className="font-black text-gray-900 dark:text-white text-lg tracking-tight">{plan.name}</h4>
        <div className="flex items-center gap-1">
          <button onClick={() => onEdit(plan)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors group">
            <Edit2 className="w-4 h-4 text-gray-400 dark:text-slate-500 group-hover:text-indigo-500 transition-colors" />
          </button>
          <button onClick={() => onDelete(plan.id)} className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors group">
            <Trash2 className="w-4 h-4 text-gray-400 dark:text-slate-500 group-hover:text-red-500 transition-colors" />
          </button>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-black text-gray-900 dark:text-white">₹{Number(plan.price).toLocaleString()}</span>
          <span className="text-sm text-gray-500 dark:text-slate-400 font-medium">/{plan.duration_days} days</span>
        </div>
        <p className="text-xs text-gray-400 dark:text-slate-500 font-medium mt-1 uppercase tracking-wider">Plan Code: {plan.code}</p>
      </div>

      <div className="flex items-center gap-2 mb-6 p-3 rounded-xl bg-gray-50 dark:bg-slate-900/50 border border-gray-100 dark:border-slate-800">
        <div className="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">
          <Building2 className="w-4 h-4 text-orange-500" />
        </div>
        <span className="font-bold text-gray-700 dark:text-slate-300 text-sm uppercase">{plan.plan_type} Type</span>
      </div>

      <ul className="space-y-3 mb-2">
        {plan.limits?.slice(0, 2).map((l: any, i: number) => (
          <li key={i} className="flex items-start gap-3 text-sm text-gray-600 dark:text-slate-400">
            <div className="mt-1 p-0.5 rounded-full bg-blue-50 dark:bg-blue-500/10">
              <Gauge className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            </div>
            <span className="font-medium leading-tight">{l.limit_name}: {l.limit_value === -1 ? 'Unlimited' : l.limit_value}</span>
          </li>
        ))}
        {plan.features?.slice(0, 2).map((f: any, i: number) => (
          <li key={i} className="flex items-start gap-3 text-sm text-gray-600 dark:text-slate-400">
            <div className="mt-1 p-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            </div>
            <span className="font-medium leading-tight">{f.feature_name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

// --- Main Export ---
export default function PlanManagement({ plans: initialPlans, onSave }: PlanManagementProps) {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [options, setOptions] = useState<AvailableOptions>({ feature_codes: [], limit_codes: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const { toast } = useToast();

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

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [plansData, optionsData] = await Promise.all([
        getMembershipPlans(),
        getAvailableOptions()
      ]);
      setPlans(plansData);
      setOptions(optionsData);
    } catch (error) {
      console.error("Fetch Data Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
    setIsModalOpen(true);
  };

  const toggleFeature = (featureCode: string) => {
    setSelectedFeatures(prev => {
      const exists = prev.find(f => f.feature_code === featureCode);
      return exists ? prev.filter(f => f.feature_code !== featureCode) : [...prev, { feature_code: featureCode, is_enabled: true }];
    });
  };

  const handleLimitChange = (limitCode: string, value: number) => {
    setSelectedLimits(prev => {
      const exists = prev.find(l => l.limit_code === limitCode);
      return exists ? prev.map(l => l.limit_code === limitCode ? { ...l, limit_value: value } : l) : [...prev, { limit_code: limitCode, limit_value: value }];
    });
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
        code: formState.code || formState.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_"),
        plan_type: formState.plan_type,
        price: Number(formState.price),
        duration_days: Number(formState.duration_days),
        description: formState.description,
        is_active: true,
        features: selectedFeatures.map(f => ({ ...f, feature_name: options.feature_codes.find(opt => opt.code === f.feature_code)?.name || f.feature_code })),
        limits: selectedLimits.map(l => ({ ...l, limit_name: options.limit_codes.find(opt => opt.code === l.limit_code)?.name || l.limit_code }))
      };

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
    if (confirm('Are you sure?')) {
      try {
        await deleteMembershipPlan(id);
        toast({ title: "Plan deleted" });
        fetchData();
      } catch (error) {
        toast({ title: "Delete failed", variant: "destructive" });
      }
    }
  };

  if (isLoading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto" /></div>;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-10">
        <div className="space-y-1">
          <h3 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3 tracking-tight">
            Subscription Plans
          </h3>
          <p className="text-sm text-gray-500 dark:text-slate-400 font-medium">Manage pricing tiers, room limits, and platform features.</p>
        </div>
        <Button 
          onClick={() => handleOpenModal()}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold h-12 px-6 rounded-xl shadow-lg shadow-orange-500/20 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add New Plan
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <PlanCard 
            key={plan.id} 
            plan={plan} 
            onEdit={handleOpenModal}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingPlan ? "Edit Subscription Tier" : "Architect New Tier"}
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
                <Input value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Unique Plan Code *</Label>
                <Input value={formState.code} onChange={(e) => setFormState({ ...formState, code: e.target.value })} className="h-12 rounded-xl" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Plan Type *</Label>
                <Select value={formState.plan_type} onValueChange={(val: any) => setFormState({...formState, plan_type: val})}>
                   <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                   <SelectContent>
                      <SelectItem value="hotel">Hotel Only</SelectItem>
                      <SelectItem value="restaurant">Restaurant Only</SelectItem>
                      <SelectItem value="both">Both (Hybrid)</SelectItem>
                   </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Pricing (INR) *</Label>
                <Input type="number" value={formState.price} onChange={(e) => setFormState({ ...formState, price: e.target.value })} className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Duration (Days)</Label>
                <Input type="number" value={formState.duration_days} onChange={(e) => setFormState({ ...formState, duration_days: parseInt(e.target.value) || 365 })} className="h-12 rounded-xl" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Plan Description</Label>
              <Textarea value={formState.description} onChange={(e) => setFormState({ ...formState, description: e.target.value })} className="rounded-2xl min-h-[100px]" />
            </div>
          </TabsContent>

          <TabsContent value="features" className="space-y-6">
            <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto">
              {options.feature_codes.map((feature) => (
                <div key={feature.code} className="flex items-center justify-between p-3 rounded-xl border">
                  <span className="text-sm font-black">{feature.name}</span>
                  <Switch checked={selectedFeatures.some(f => f.feature_code === feature.code)} onCheckedChange={() => toggleFeature(feature.code)} />
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="limits" className="space-y-6">
            <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto">
              {options.limit_codes.map((limit) => {
                const selectedLimit = selectedLimits.find(l => l.limit_code === limit.code);
                return (
                  <div key={limit.code} className="p-4 rounded-xl border">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-black text-sm">{limit.name}</span>
                      <Switch checked={!!selectedLimit} onCheckedChange={(checked) => handleLimitChange(limit.code, checked ? 10 : 0)} />
                    </div>
                    {selectedLimit && (
                      <Input type="number" value={selectedLimit.limit_value} onChange={(e) => handleLimitChange(limit.code, parseInt(e.target.value) || 0)} />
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