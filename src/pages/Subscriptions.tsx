import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Zap, Shield, Crown, Plus } from 'lucide-react';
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
  const [plans, setPlans] = useState(INITIAL_PLANS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPlan, setNewPlan] = useState({ name: '', price: '', description: '', features: '' });
  const { toast } = useToast();

  const handleAddPlan = () => {
    setNewPlan({ name: '', price: '', description: '', features: '' });
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    const plan = {
      ...newPlan,
      features: newPlan.features.split(',').map(f => f.trim()).filter(f => f),
      icon: Zap,
      color: 'orange'
    };
    setPlans([...plans, plan]);
    toast({ title: "Subscription plan added successfully" });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription Plans"
        description="Choose the right plan to scale your hotel business"
        action={{ label: 'Add New Plan', onClick: handleAddPlan, icon: <Plus className="h-4 w-4" /> }}
      />

      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <Card 
            key={plan.name} 
            className={cn(
              "relative overflow-hidden flex flex-col shadow-card border-2 transition-all hover:border-primary/50",
              plan.popular ? "border-primary scale-105 z-10" : "border-border"
            )}
          >
            {plan.popular && (
              <div className="absolute top-0 right-0">
                <Badge className="rounded-none rounded-bl-lg px-3 py-1 bg-primary text-white">
                  MOST POPULAR
                </Badge>
              </div>
            )}
            
            <CardHeader>
              <div className={cn(
                "w-12 h-12 rounded-lg flex items-center justify-center mb-4",
                plan.popular ? "bg-primary/10" : "bg-muted"
              )}>
                <plan.icon className={cn(
                  "h-6 w-6",
                  plan.popular ? "text-primary" : "text-muted-foreground"
                )} />
              </div>
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            
            <CardContent className="flex-1 space-y-6">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold">₹{plan.price}</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              
              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm">
                    <div className="rounded-full bg-emerald-500/10 p-0.5">
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    </div>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            
            <CardFooter>
              <Button 
                className={cn(
                  "w-full py-6 text-lg font-semibold",
                  plan.popular ? "gradient-primary border-0" : "variant-outline"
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
        title="Add New Plan"
        description="Create a new subscription tier for hotels"
        onSubmit={handleSubmit}
        submitLabel="Add Plan"
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Plan Name</Label>
            <Input id="name" value={newPlan.name} onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })} placeholder="e.g., Growth" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Monthly Price (₹)</Label>
            <Input id="price" value={newPlan.price} onChange={(e) => setNewPlan({ ...newPlan, price: e.target.value })} placeholder="e.g., 4,999" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={newPlan.description} onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })} placeholder="What's included in this plan?" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="features">Features (comma-separated)</Label>
            <Textarea id="features" value={newPlan.features} onChange={(e) => setNewPlan({ ...newPlan, features: e.target.value })} placeholder="Feature 1, Feature 2, Feature 3..." />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
