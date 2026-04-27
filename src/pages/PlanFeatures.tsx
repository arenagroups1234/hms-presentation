import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Pencil, Trash2, CheckCircle2, XCircle, Loader2, Building2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ModalForm } from '@/components/common/ModalForm';
import { Switch } from '@/components/ui/switch';
import { 
  getMembershipPlans, 
  updateMembershipPlan,
  MembershipPlan,
  PlanFeature 
} from '@/services/subscriptionService';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function PlanFeatures() {
  const { toast } = useToast();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingFeature, setEditingFeature] = useState<PlanFeature | null>(null);
  
  const [formData, setFormData] = useState({
    feature_name: '',
    feature_code: '',
    is_enabled: true
  });

  const fetchPlans = async () => {
    try {
      setIsLoading(true);
      const data = await getMembershipPlans();
      setPlans(data);
      if (selectedPlan) {
        const updated = data.find(p => p.id === selectedPlan.id);
        if (updated) setSelectedPlan(updated);
      }
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to fetch plans', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleOpenModal = (feature?: PlanFeature) => {
    if (!selectedPlan) {
      toast({ title: "No Plan Selected", description: "Please select a plan first.", variant: "destructive" });
      return;
    }
    if (feature) {
      setEditingFeature(feature);
      setFormData({
        feature_name: feature.feature_name,
        feature_code: feature.feature_code,
        is_enabled: feature.is_enabled
      });
    } else {
      setEditingFeature(null);
      setFormData({ feature_name: '', feature_code: '', is_enabled: true });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!selectedPlan || !selectedPlan.id) return;
    if (!formData.feature_name || !formData.feature_code) {
      toast({ title: 'Validation Error', description: 'Name and Code are required', variant: 'destructive' });
      return;
    }

    try {
      setIsSubmitting(true);
      
      let updatedFeatures: PlanFeature[] = [];
      if (editingFeature) {
        updatedFeatures = (selectedPlan.features || []).map(f => 
          f.feature_code === editingFeature.feature_code ? { ...formData } : f
        );
      } else {
        updatedFeatures = [...(selectedPlan.features || []), { ...formData }];
      }

      await updateMembershipPlan(selectedPlan.id, { features: updatedFeatures });
      
      toast({ title: 'Success', description: 'Plan features updated successfully' });
      setIsModalOpen(false);
      fetchPlans();
    } catch (error: any) {
      console.error("Update Features Error:", error.response?.data || error.message);
      toast({ title: 'Error', description: 'Failed to update plan features', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (featureCode: string) => {
    if (!selectedPlan || !selectedPlan.id) return;
    if (!confirm('Are you sure you want to remove this feature from the plan?')) return;
    
    try {
      const updatedFeatures = (selectedPlan.features || []).filter(f => f.feature_code !== featureCode);
      await updateMembershipPlan(selectedPlan.id, { features: updatedFeatures });
      toast({ title: 'Success', description: 'Feature removed' });
      fetchPlans();
    } catch (error) {
      toast({ title: 'Error', description: 'Delete failed', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plan Features"
        description="Enable or disable specific features for each subscription plan."
        action={selectedPlan ? { 
          label: 'Add Feature', 
          onClick: () => handleOpenModal(), 
          icon: <Plus className="h-4 w-4" /> 
        } : undefined}
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Plan Selection Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-2">Select Plan</h3>
          <div className="space-y-2">
            {plans.map((plan) => (
              <div
                key={plan.id}
                onClick={() => setSelectedPlan(plan)}
                className={cn(
                  "p-4 rounded-2xl cursor-pointer transition-all border flex items-center gap-3",
                  selectedPlan?.id === plan.id 
                    ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" 
                    : "bg-white border-slate-100 hover:border-primary/50 hover:bg-primary/5"
                )}
              >
                <div className={cn(
                  "p-2 rounded-xl",
                  selectedPlan?.id === plan.id ? "bg-white/20" : "bg-slate-100"
                )}>
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-bold text-sm leading-tight">{plan.name}</p>
                  <p className={cn(
                    "text-[10px] font-medium uppercase",
                    selectedPlan?.id === plan.id ? "text-white/70" : "text-slate-400"
                  )}>{plan.plan_type}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Features Display Area */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : selectedPlan ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {(selectedPlan.features || []).map((feature) => (
                <Card key={feature.feature_code} className="rounded-3xl border-slate-200 overflow-hidden group hover:shadow-lg transition-all">
                  <CardHeader className="bg-slate-50/50 border-b pb-4">
                    <div className="flex justify-between items-start">
                      <div className="p-2 rounded-xl bg-white border shadow-sm">
                        {feature.is_enabled ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <XCircle className="h-5 w-5 text-slate-400" />}
                      </div>
                      <div className="flex gap-2">
                        <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg" onClick={() => handleOpenModal(feature)}>
                          <Pencil className="h-4 w-4 text-slate-400" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg hover:text-red-500" onClick={() => handleDelete(feature.feature_code)}>
                          <Trash2 className="h-4 w-4 text-slate-400" />
                        </Button>
                      </div>
                    </div>
                    <CardTitle className="mt-4 text-xl font-bold">{feature.feature_name}</CardTitle>
                    <CardDescription>
                      <code className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded uppercase">{feature.feature_code}</code>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4 flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-500">Status</span>
                    <Badge className={feature.is_enabled ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : "bg-slate-100 text-slate-600 hover:bg-slate-100"}>
                      {feature.is_enabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
              
              {(!selectedPlan.features || selectedPlan.features.length === 0) && (
                <div className="col-span-full py-20 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed">
                  <CheckCircle2 className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 font-medium">No features configured for {selectedPlan.name}.</p>
                  <Button variant="link" onClick={() => handleOpenModal()} className="mt-2 font-bold text-primary">Add the first feature</Button>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-200">
              <div className="p-6 bg-white rounded-full shadow-sm mb-4">
                <Building2 className="h-10 w-10 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Select a Plan</h3>
              <p className="text-slate-500 max-w-xs">Select a subscription plan from the sidebar to manage its available features.</p>
            </div>
          )}
        </div>
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingFeature ? "Edit Feature" : "Add Feature"}
        description={`Configure feature for ${selectedPlan?.name}`}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="feature_name">Feature Name *</Label>
            <Input 
              id="feature_name" 
              value={formData.feature_name} 
              onChange={e => setFormData({...formData, feature_name: e.target.value})} 
              placeholder="e.g., WhatsApp Notifications"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="feature_code">Feature Code *</Label>
            <Input 
              id="feature_code" 
              value={formData.feature_code} 
              onChange={e => setFormData({...formData, feature_code: e.target.value})} 
              placeholder="e.g., whatsapp_alert"
              disabled={!!editingFeature}
            />
          </div>
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border">
            <div className="space-y-0.5">
              <Label>Enabled</Label>
              <p className="text-xs text-slate-500">Should this feature be active in this plan?</p>
            </div>
            <Switch 
              checked={formData.is_enabled} 
              onCheckedChange={checked => setFormData({...formData, is_enabled: checked})} 
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
