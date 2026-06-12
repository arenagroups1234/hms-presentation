import { useState, useEffect, useCallback } from 'react';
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
import { motion } from 'framer-motion';

// Mock Types
interface MembershipPlan {
  id?: string;
  name: string;
  code: string;
  plan_type: 'hotel' | 'restaurant' | 'both';
  price: number;
  duration_days: number;
  description: string;
  is_active: boolean;
  features: { feature_code: string; feature_name?: string; is_enabled: boolean }[];
  limits: { limit_code: string; limit_name?: string; limit_value: number }[];
}

export default function Subscriptions() {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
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

  const { toast } = useToast();

  const mockFeatureCodes = [
    { code: 'booking_engine', name: 'Booking Engine' },
    { code: 'inventory_mgmt', name: 'Inventory Management' },
    { code: 'pos_system', name: 'Point of Sale (POS)' },
    { code: 'housekeeping', name: 'Housekeeping Module' },
    { code: 'analytics', name: 'Advanced Analytics' },
    { code: 'hrms', name: 'HRMS & Payroll' },
  ];

  const mockLimitCodes = [
    { code: 'max_users', name: 'Max Staff Users' },
    { code: 'max_rooms', name: 'Max Rooms' },
    { code: 'max_orders', name: 'Monthly Orders' },
  ];

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockPlans: MembershipPlan[] = [
        {
          id: '1',
          name: 'Starter',
          code: 'starter_plan',
          plan_type: 'hotel',
          price: 2999,
          duration_days: 30,
          description: 'Essential tools for boutique hotels and guest houses.',
          is_active: true,
          features: [
            { feature_code: 'booking_engine', is_enabled: true },
            { feature_code: 'housekeeping', is_enabled: true }
          ],
          limits: [
            { limit_code: 'max_users', limit_value: 5 },
            { limit_code: 'max_rooms', limit_value: 20 }
          ]
        },
        {
          id: '2',
          name: 'Business',
          code: 'business_growth',
          plan_type: 'both',
          price: 6999,
          duration_days: 30,
          description: 'Advanced scaling for growing hotel chains and restaurants.',
          is_active: true,
          features: [
            { feature_code: 'booking_engine', is_enabled: true },
            { feature_code: 'inventory_mgmt', is_enabled: true },
            { feature_code: 'pos_system', is_enabled: true },
            { feature_code: 'analytics', is_enabled: true }
          ],
          limits: [
            { limit_code: 'max_users', limit_value: 25 },
            { limit_code: 'max_rooms', limit_value: 100 }
          ]
        },
        {
          id: '3',
          name: 'Enterprise',
          code: 'enterprise_pro',
          plan_type: 'both',
          price: 14999,
          duration_days: 365,
          description: 'Full-throttle power for global hospitality enterprises.',
          is_active: true,
          features: mockFeatureCodes.map(f => ({ feature_code: f.code, is_enabled: true })),
          limits: mockLimitCodes.map(l => ({ limit_code: l.code, limit_value: -1 }))
        }
      ];
      
      setPlans(mockPlans);
    } catch (error: any) {
      toast({ title: "Failed to fetch data", variant: "destructive" });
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
        name: plan.name,
        code: plan.code,
        price: plan.price.toString(),
        description: plan.description || '',
        duration_days: plan.duration_days,
        plan_type: plan.plan_type
      });
    } else {
      setEditingPlan(null);
      setFormState({ name: '', code: '', price: '', description: '', duration_days: 365, plan_type: 'both' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newPlan: MembershipPlan = {
      id: editingPlan ? editingPlan.id : Math.random().toString(36).substr(2, 9),
      name: formState.name,
      code: formState.code || formState.name.toLowerCase().replace(/\s+/g, '_'),
      plan_type: formState.plan_type,
      price: Number(formState.price),
      duration_days: Number(formState.duration_days),
      description: formState.description,
      is_active: true,
      features: editingPlan ? editingPlan.features : [],
      limits: editingPlan ? editingPlan.limits : []
    };

    if (editingPlan) {
      setPlans(prev => prev.map(p => p.id === editingPlan.id ? newPlan : p));
    } else {
      setPlans(prev => [newPlan, ...prev]);
    }

    setIsSubmitting(false);
    setIsModalOpen(false);
    toast({ title: "Success", description: "Subscription plan updated." });
  };

  const handleDeletePlan = (id: string) => {
    if (!window.confirm('Delete this plan tier?')) return;
    setPlans(prev => prev.filter(p => p.id !== id));
    toast({ title: "Plan removed" });
  };

  return (
    <div className="p-6 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">Subscription Plans</h1>
          <p className="text-muted-foreground font-medium text-lg">Architect the billing structure and feature availability.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="h-14 px-8 rounded-2xl font-black text-lg shadow-xl hover:scale-105 transition-all">
          <Plus className="mr-2 h-6 w-6" />
          Create New Plan
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-40">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan, index) => {
            const isPopular = plan.name.toLowerCase().includes('enterprise') || plan.name.toLowerCase().includes('business');
            return (
              <Card key={plan.id} className={cn(
                "relative flex flex-col transition-all duration-500 rounded-[2.5rem] border-white/5 shadow-2xl overflow-hidden bg-card hover:-translate-y-2 group",
                isPopular && "ring-2 ring-primary"
              )}>
                {isPopular && (
                  <div className="absolute top-6 right-6">
                    <Badge className="bg-primary text-white font-black text-[10px] px-4 py-1 rounded-full uppercase tracking-widest">Enterprise</Badge>
                  </div>
                )}
                
                <CardHeader className="pt-12 text-center">
                  <div className={cn(
                    "w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-all group-hover:scale-110",
                    isPopular ? "bg-primary text-white shadow-xl shadow-primary/20" : "bg-muted text-muted-foreground"
                  )}>
                    {plan.name.toLowerCase().includes('starter') ? <Zap size={32} /> : plan.name.toLowerCase().includes('business') ? <Shield size={32} /> : <Crown size={32} />}
                  </div>
                  <CardTitle className="text-3xl font-black">{plan.name}</CardTitle>
                  <CardDescription className="font-medium mt-2">{plan.description}</CardDescription>
                </CardHeader>

                <CardContent className="flex-1 px-8 space-y-6">
                  <div className="bg-muted/30 p-6 rounded-[2rem] text-center">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-xl font-bold text-muted-foreground">₹</span>
                      <span className="text-5xl font-black tracking-tighter">{plan.price.toLocaleString()}</span>
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-2">Validity: {plan.duration_days} Days</p>
                  </div>

                  <ul className="space-y-4">
                    {plan.features.slice(0, 4).map((f, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <div className="h-5 w-5 rounded-full bg-emerald-500/10 flex items-center justify-center">
                          <Check className="h-3 w-3 text-emerald-500 stroke-[4px]" />
                        </div>
                        <span className="text-sm font-bold text-foreground/80">
                          {mockFeatureCodes.find(mc => mc.code === f.feature_code)?.name || f.feature_code}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter className="p-8 pt-0 flex gap-3">
                  <Button variant="secondary" onClick={() => handleOpenModal(plan)} className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-widest">Edit Plan</Button>
                  <Button variant="destructive" size="icon" onClick={() => handleDeletePlan(plan.id!)} className="h-12 w-12 rounded-xl shadow-lg">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingPlan ? "Edit Plan Tier" : "Create New Tier"}
        description="Define pricing and operational limits for this subscription."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-6 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Plan Name</Label>
              <Input value={formState.name} onChange={(e) => setFormState({...formState, name: e.target.value})} className="h-12 rounded-xl bg-muted/50 border-white/5" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Price (INR)</Label>
              <Input type="number" value={formState.price} onChange={(e) => setFormState({...formState, price: e.target.value})} className="h-12 rounded-xl bg-muted/50 border-white/5" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Validity (Days)</Label>
              <Input type="number" value={formState.duration_days} onChange={(e) => setFormState({...formState, duration_days: Number(e.target.value)})} className="h-12 rounded-xl bg-muted/50 border-white/5" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Plan Type</Label>
              <Select value={formState.plan_type} onValueChange={(v: any) => setFormState({...formState, plan_type: v})}>
                <SelectTrigger className="h-12 rounded-xl bg-muted/50 border-white/5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hotel">Hotel Only</SelectItem>
                  <SelectItem value="restaurant">Restaurant Only</SelectItem>
                  <SelectItem value="both">Hybrid (Both)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Description</Label>
            <Textarea value={formState.description} onChange={(e) => setFormState({...formState, description: e.target.value})} className="rounded-xl bg-muted/50 border-white/5" />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}

const Trash2 = ({ size, className }: { size?: number, className?: string }) => <X size={size} className={className} />;
