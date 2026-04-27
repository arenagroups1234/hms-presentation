import { useState,useEffect } from 'react';
import axios from 'axios';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Zap, Shield, Crown, Plus, X, Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const INITIAL_PLANS = [
  {
    name: 'Starter',
    price: '2,999',
    description: 'Perfect for small boutique hotels or guest houses.',
    features: [
      'Up to 20 Rooms',
      'Basic Booking Management',
      'Guest Records',
      'Daily Reports',
      'Email Support',
    ],
    icon: Zap,
    color: 'orange',
  },
  {
    name: 'Professional',
    price: '7,499',
    description: 'Ideal for medium-sized hotels with advanced needs.',
    features: [
      'Up to 100 Rooms',
      'Advanced POS System',
      'Inventory Management',
      'Staff Management (HRMS)',
      'WhatsApp Integration',
      'Priority Support',
    ],
    icon: Shield,
    color: 'primary',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: '14,999',
    description: 'Complete solution for large hotels and resorts.',
    features: [
      'Unlimited Rooms',
      'Multi-property Management',
      'Advanced Analytics & AI',
      'Custom Integrations',
      'dedicated Account Manager',
      '24/7 Phone Support',
    ],
    icon: Crown,
    color: 'purple',
  },
];

export default function Subscriptions() {
 
  const [plans, setPlans] = useState<any[]>([]); // ✅ UPDATED
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any>(null);
  const [formState, setFormState] = useState({ name: '', price: '', description: '', features: '' });
  const { toast } = useToast();

 const BASE_URL = import.meta.env.VITE_API_BASE_URL;
 const getHeaders = () => ({
    headers: {
      Authorization: `Token ${localStorage.getItem('auth-token')}`,
    },
  });

  // ✅ GET API
  const fetchPlans = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}api/subscriptions/subscription-plans/`,
        getHeaders()
      );

      const formattedPlans = res.data
        .filter((p: any) => !p.is_deleted) // remove deleted
        .map((plan: any) => ({
          id: plan.id,
          name: plan.name,
          price: new Intl.NumberFormat('en-IN').format(Math.abs(Number(plan.price))),
          description: plan.description,
          features: (plan.features || []).map((f: any) => typeof f === 'object' ? f.feature_name : f),
          icon: plan.name.toLowerCase().includes('enterprise') ? Crown : plan.name.toLowerCase().includes('pro') ? Shield : Zap,
          popular: plan.name.toLowerCase().includes('professional') || plan.name.toLowerCase().includes('growth'),
          color: plan.name.toLowerCase().includes('enterprise') ? 'text-purple-500' : plan.name.toLowerCase().includes('pro') ? 'text-blue-500' : 'text-orange-500',
        }));

      setPlans(formattedPlans);

    } catch (error) {
      console.error(error);
      toast({ title: "Failed to fetch plans", variant: "destructive" });
    }
  };

  // ✅ LOAD ON MOUNT
  useEffect(() => {
    fetchPlans();
  }, []);

  // ✅ OPEN MODAL
  const handleOpenModal = (plan?: any) => {
    if (plan) {
      setEditingPlan(plan);
      setFormState({
        name: plan.name,
        price: plan.price.toString().replace(/,/g, ''),
        description: plan.description || '',
        features: (plan.features || []).join(', '),
      });
    } else {
      setEditingPlan(null);
      setFormState({ name: '', price: '', description: '', features: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (!formState.name || !formState.price) {
        toast({ title: "Name and Price are required", variant: "destructive" });
        return;
      }

      const priceValue = parseFloat(formState.price.replace(/,/g, ''));
      if (isNaN(priceValue)) {
        toast({ title: "Please enter a valid price", variant: "destructive" });
        return;
      }

      const payload = {
        name: formState.name,
        code: formState.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_"),
        plan_type: "hotel",
        price: priceValue,
        duration_days: 30,
        description: formState.description,
        is_active: true,
        features: formState.features.split(',').map(f => f.trim()).filter(Boolean),
      };

      if (editingPlan) {
        await axios.patch(`${BASE_URL}api/subscriptions/subscription-plans/${editingPlan.id}/`, payload, getHeaders());
        toast({ title: "Subscription plan updated successfully" });
      } else {
        await axios.post(`${BASE_URL}api/subscriptions/subscription-plans/`, payload, getHeaders());
        toast({ title: "Subscription plan added successfully" });
      }

      setIsModalOpen(false);
      fetchPlans(); // refresh

    } catch (error) {
      console.error('Submission Error:', error);
      toast({ 
        title: "Failed to add plan", 
        description: "Please check if the plan name is unique and the API is reachable.",
        variant: "destructive" 
      });
    }
  };

  // ✅ REAL API DELETE
  const handleDeletePlan = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await axios.delete(`${BASE_URL}api/subscriptions/subscription-plans/${id}/`, getHeaders());
        toast({ title: "Plan deleted successfully" });
        fetchPlans();
      } catch (error) {
        console.error(error);
        toast({ title: "Failed to delete plan", variant: "destructive" });
      }
    }
  };


  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription Plans"
        description="Choose the right plan to scale your hotel business"
        action={{ label: 'Add New Plan', onClick: () => handleOpenModal(), icon: <Plus className="h-4 w-4" /> }}
      />

      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.id || plan.name}
            className={cn(
              "relative flex flex-col transition-all duration-500 group rounded-[2.5rem] border-0 shadow-lg hover:shadow-2xl hover:-translate-y-2 overflow-hidden bg-white dark:bg-slate-900",
              plan.popular ? "ring-2 ring-primary scale-105 z-10 shadow-primary/20" : "border border-slate-100 dark:border-slate-800"
            )}
          >
            {/* Decorative Background Blobs */}
            <div className={cn(
              "absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none",
              plan.popular ? "bg-primary" : "bg-slate-400"
            )} />

            {plan.popular && (
              <div className="absolute top-6 right-6">
                <Badge className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/30">
                  MOST POPULAR
                </Badge>
              </div>
            )}

            <Button
              variant="destructive"
              size="icon"
              className="absolute top-6 left-6 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-all z-20 shadow-sm"
              onClick={(e) => {
                e.stopPropagation();
                handleDeletePlan(plan.id, plan.name);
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
            
            <CardHeader className="pt-16 pb-8 text-center px-8">
              <div className={cn(
                "w-20 h-20 rounded-[2rem] flex items-center justify-center mb-6 mx-auto transition-all duration-500 group-hover:rotate-6 group-hover:scale-110",
                plan.popular ? "bg-primary shadow-xl shadow-primary/30 text-white" : "bg-slate-50 dark:bg-slate-800 text-slate-400 shadow-inner"
              )}>
                <plan.icon className={cn(
                  "h-10 w-10 transition-colors",
                  plan.popular ? "text-white" : plan.color
                )} />
              </div>
              <CardTitle className="text-3xl font-black tracking-tight mb-2">{plan.name}</CardTitle>
              <CardDescription className="line-clamp-2 text-slate-500 dark:text-slate-400 font-medium">
                {plan.description}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="flex-1 space-y-8 px-8">
              <div className="flex flex-col items-center justify-center py-4 bg-slate-50/50 dark:bg-slate-800/30 rounded-[2rem]">
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold text-slate-500">₹</span>
                  <span className="text-5xl font-black tracking-tighter">{plan.price}</span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mt-1">Year</span>
              </div>
              
              <div className="space-y-4">
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Key Features</p>
                <ul className="space-y-4">
                {plan.features.map((feature: string) => (
                  <li key={feature} className="flex items-center gap-3 text-sm">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center">
                      <Check className="h-3 w-3 text-emerald-500 stroke-[3px]" />
                    </div>
                    <span className="text-slate-600 dark:text-slate-300 font-semibold leading-tight">{feature}</span>
                  </li>
                ))}
              </ul>
              </div>
            </CardContent>
            
            <CardFooter className="p-8">
              <Button 
                className={cn(
                  "w-full py-7 text-base font-black rounded-2xl transition-all duration-300 shadow-lg",
                  plan.popular ? "bg-primary text-white hover:shadow-primary/40 hover:scale-[1.02]" : "bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
                )}
                variant={plan.popular ? "default" : "outline"}
              >
                {plan.popular ? 'Get Started Now' : 'Choose Plan'}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Card className="bg-primary/5 border-primary/20 mt-12">
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div>
              <h3 className="text-xl font-bold mb-2">Need a custom plan for your hotel chain?</h3>
              <p className="text-muted-foreground">Contact our sales team for personalized features and bulk pricing for 10+ properties.</p>
            </div>
            <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/10">
              Contact Sales
            </Button>
          </div>
        </CardContent>
      </Card>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingPlan ? "Edit Plan" : "Add New Plan"}
        description={editingPlan ? "Update the details of this subscription tier" : "Create a new subscription tier for hotels"}
        onSubmit={handleSubmit}
        submitLabel={editingPlan ? "Update Plan" : "Add Plan"}
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Plan Name</Label>
            <Input id="name" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} placeholder="e.g., Growth" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Monthly Price (₹)</Label>
            <Input id="price" value={formState.price} onChange={(e) => setFormState({ ...formState, price: e.target.value })} placeholder="e.g., 4,999" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={formState.description} onChange={(e) => setFormState({ ...formState, description: e.target.value })} placeholder="What's included in this plan?" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="features">Features (comma-separated)</Label>
            <Textarea id="features" value={formState.features} onChange={(e) => setFormState({ ...formState, features: e.target.value })} placeholder="Feature 1, Feature 2, Feature 3..." />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
