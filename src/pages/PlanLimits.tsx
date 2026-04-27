import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Pencil, Trash2, Gauge, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ModalForm } from '@/components/common/ModalForm';
import { 
  getPlanLimits, 
  createPlanLimit, 
  updatePlanLimit, 
  deletePlanLimit,
  PlanLimit 
} from '@/services/subscriptionService';

export default function PlanLimits() {
  const { toast } = useToast();
  const [limits, setLimits] = useState<PlanLimit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingLimit, setEditingLimit] = useState<PlanLimit | null>(null);
  
  const [formData, setFormData] = useState({
    limit_name: '',
    limit_code: '',
    value: 0
  });

  const fetchLimits = async () => {
    try {
      setIsLoading(true);
      const data = await getPlanLimits();
      setLimits(Array.isArray(data) ? data : []);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch limits', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLimits();
  }, []);

  const handleOpenModal = (limit?: PlanLimit) => {
    if (limit) {
      setEditingLimit(limit);
      setFormData({
        limit_name: limit.limit_name,
        limit_code: limit.limit_code,
        value: limit.value
      });
    } else {
      setEditingLimit(null);
      setFormData({ limit_name: '', limit_code: '', value: 0 });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.limit_name || !formData.limit_code) {
      toast({ title: 'Validation Error', description: 'Name and Code are required', variant: 'destructive' });
      return;
    }

    try {
      setIsSubmitting(true);
      if (editingLimit) {
        await updatePlanLimit(editingLimit.id, formData);
        toast({ title: 'Success', description: 'Limit updated successfully' });
      } else {
        await createPlanLimit(formData);
        toast({ title: 'Success', description: 'Limit created successfully' });
      }
      setIsModalOpen(false);
      fetchLimits();
    } catch (error) {
      toast({ title: 'Error', description: 'Operation failed', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this limit template?')) return;
    try {
      await deletePlanLimit(id);
      toast({ title: 'Success', description: 'Limit deleted' });
      fetchLimits();
    } catch (error) {
      toast({ title: 'Error', description: 'Delete failed', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plan Limits"
        description="Define resource thresholds (e.g., Max Rooms, Max Users) for membership plans."
        action={{ label: 'Add Limit', onClick: () => handleOpenModal(), icon: <Plus className="h-4 w-4" /> }}
      />

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {limits.map((limit) => (
            <Card key={limit.id} className="rounded-3xl border-slate-200 overflow-hidden group hover:shadow-lg transition-all">
              <CardHeader className="bg-slate-50/50 border-b pb-4">
                <div className="flex justify-between items-start">
                  <div className="p-2 rounded-xl bg-white border shadow-sm">
                    <Gauge className="h-5 w-5 text-purple-500" />
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg" onClick={() => handleOpenModal(limit)}>
                      <Pencil className="h-4 w-4 text-slate-400" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg hover:text-red-500" onClick={() => handleDelete(limit.id)}>
                      <Trash2 className="h-4 w-4 text-slate-400" />
                    </Button>
                  </div>
                </div>
                <CardTitle className="mt-4 text-xl font-bold">{limit.limit_name}</CardTitle>
                <CardDescription>
                  <code className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded uppercase">{limit.limit_code}</code>
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4 flex justify-between items-center">
                <span className="text-sm font-medium text-slate-500">Default Value</span>
                <span className="text-lg font-black text-slate-900">{limit.value === -1 ? 'Unlimited' : limit.value}</span>
              </CardContent>
            </Card>
          ))}
          
          {limits.length === 0 && (
            <div className="col-span-full py-12 text-center bg-slate-50 rounded-3xl border-2 border-dashed">
              <p className="text-slate-500">No limits defined yet.</p>
              <Button variant="link" onClick={() => handleOpenModal()}>Create your first limit</Button>
            </div>
          )}
        </div>
      )}

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingLimit ? "Edit Limit" : "Create New Limit"}
        description="Global threshold template for membership plans."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="limit_name">Limit Name *</Label>
            <Input 
              id="limit_name" 
              value={formData.limit_name} 
              onChange={e => setFormData({...formData, limit_name: e.target.value})} 
              placeholder="e.g., Maximum Room Capacity"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="limit_code">Limit Code *</Label>
            <Input 
              id="limit_code" 
              value={formData.limit_code} 
              onChange={e => setFormData({...formData, limit_code: e.target.value})} 
              placeholder="e.g., max_rooms"
              disabled={!!editingLimit}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="value">Default Value (-1 for Unlimited)</Label>
            <Input 
              id="value" 
              type="number"
              value={formData.value} 
              onChange={e => setFormData({...formData, value: parseInt(e.target.value) || 0})} 
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
