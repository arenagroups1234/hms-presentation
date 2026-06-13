import { useState, useEffect, useCallback } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  Calendar, 
  Clock, 
  IndianRupee, 
  Users, 
  Plus, 
  Trash2, 
  Edit2, 
  Loader2,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function Subscriptions() {
  const [plans, setPlans] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any | null>(null);
  
  const [formState, setFormState] = useState({ 
    hotelName: '', 
    startDate: '',
    endDate: '',
    dueDate: '',
    amount: '',
    numHotels: '',
    numStaff: '',
    status: 'active'
  });

  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockPlans: any[] = [
        {
          id: '1',
          name: 'Grand Plaza Resort',
          price: 2999,
          start_date: '2024-06-01',
          end_date: '2025-06-01',
          due_date: '2024-06-15',
          num_hotels: 1,
          num_staff: 10,
          status: 'active'
        },
        {
          id: '2',
          name: 'Seaside Luxury',
          price: 6999,
          start_date: '2024-05-15',
          end_date: '2025-05-15',
          due_date: '2024-05-30',
          num_hotels: 3,
          num_staff: 25,
          status: 'pending'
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

  const handleOpenModal = (plan?: any) => {
    if (plan) {
      setEditingPlan(plan);
      setFormState({
        hotelName: plan.name || '',
        startDate: plan.start_date || '',
        endDate: plan.end_date || '',
        dueDate: plan.due_date || '',
        amount: plan.price?.toString() || '',
        numHotels: plan.num_hotels?.toString() || '',
        numStaff: plan.num_staff?.toString() || '',
        status: plan.status || 'active'
      });
    } else {
      setEditingPlan(null);
      setFormState({ 
        hotelName: '', 
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        dueDate: '',
        amount: '',
        numHotels: '',
        numStaff: '',
        status: 'active'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (!formState.hotelName || !formState.amount) {
        toast({ title: "Validation Error", description: "Hotel Identity and Amount are required.", variant: "destructive" });
        return;
      }
      setIsSubmitting(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({ title: "Success", description: `Subscription ${editingPlan ? 'updated' : 'saved'} successfully.` });
      setIsSubmitting(false);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      toast({ title: "Error", description: "Failed to save subscription.", variant: "destructive" });
      setIsSubmitting(false);
    }
  };

  const handleDeletePlan = (id: string) => {
    if (!window.confirm('Delete this subscription record?')) return;
    setPlans(prev => prev.filter(p => p.id !== id));
    toast({ title: "Subscription removed" });
  };

  return (
    <div className="p-6 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-foreground uppercase">Hotel Subscriptions</h1>
          <p className="text-muted-foreground font-medium text-lg">Architect the billing structure and service cycles for properties.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="h-14 px-8 rounded-2xl font-black text-lg shadow-xl hover:scale-105 transition-all uppercase tracking-widest text-xs">
          <Plus className="mr-2 h-6 w-6" />
          Add Subscription
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-40">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.id} className={cn(
              "relative flex flex-col transition-all duration-300 rounded-[2.5rem] border-white/5 shadow-2xl overflow-hidden bg-card hover:-translate-y-1 group",
              plan.status === 'active' && "border-emerald-100"
            )}>
              <CardHeader className="pt-10 px-8">
                <div className="flex justify-between items-start">
                  <div className="p-3 rounded-2xl bg-primary/10 text-primary">
                    <Building2 size={28} />
                  </div>
                  <Badge className={cn(
                    "rounded-lg font-black uppercase text-[10px] px-4 py-1",
                    plan.status === 'active' ? "bg-emerald-500 text-white" : plan.status === 'expired' ? "bg-rose-500 text-white" : "bg-amber-500 text-white"
                  )}>
                    {plan.status}
                  </Badge>
                </div>
                <CardTitle className="text-2xl font-black mt-6">{plan.name}</CardTitle>
                <CardDescription className="font-bold text-xs uppercase tracking-widest text-slate-400">Subscription #{plan.id}</CardDescription>
              </CardHeader>

              <CardContent className="px-8 space-y-6">
                <div className="bg-muted/30 p-6 rounded-[2rem] text-center">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Billing Amount</span>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-xl font-bold text-muted-foreground">₹</span>
                    <span className="text-4xl font-black tracking-tighter">{plan.price.toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-y border-dashed border-border py-4">
                  <div>
                    <p className="text-[9px] font-black uppercase text-slate-400">Property Limit</p>
                    <p className="font-bold text-sm">{plan.num_hotels} Hotels</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-slate-400">Staff Limit</p>
                    <p className="font-bold text-sm">{plan.num_staff} Seats</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-400 uppercase tracking-widest text-[9px]">Valid From</span>
                    <span>{plan.start_date}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-400 uppercase tracking-widest text-[9px]">Valid Until</span>
                    <span>{plan.end_date}</span>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="p-8 pt-0 flex gap-3">
                <Button variant="secondary" onClick={() => handleOpenModal(plan)} className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-widest">Edit</Button>
                <Button variant="destructive" size="icon" onClick={() => handleDeletePlan(plan.id!)} className="h-12 w-12 rounded-xl">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingPlan ? "Edit Subscription" : "New Hotel Subscription"}
        description="Initialize billing and operational parameters."
        onSubmit={handleSubmit}
        submitLabel="Save Subscription"
        isLoading={isSubmitting}
        className="max-w-2xl rounded-[2.5rem]"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="md:col-span-2 space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Hotel Identity *</Label>
            <div className="relative">
              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input 
                value={formState.hotelName} 
                onChange={(e) => setFormState({ ...formState, hotelName: e.target.value })} 
                className="h-12 pl-12 rounded-xl bg-muted border-none font-bold"
                placeholder="Hotel Name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Start Date</Label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input type="date" value={formState.startDate} onChange={(e) => setFormState({ ...formState, startDate: e.target.value })} className="h-12 pl-12 rounded-xl bg-muted border-none font-bold" />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">End Date</Label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input type="date" value={formState.endDate} onChange={(e) => setFormState({ ...formState, endDate: e.target.value })} className="h-12 pl-12 rounded-xl bg-muted border-none font-bold" />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Due Date</Label>
            <div className="relative">
              <Clock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input type="date" value={formState.dueDate} onChange={(e) => setFormState({ ...formState, dueDate: e.target.value })} className="h-12 pl-12 rounded-xl bg-muted border-none font-bold" />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Amount (INR)</Label>
            <div className="relative">
              <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input type="number" value={formState.amount} onChange={(e) => setFormState({ ...formState, amount: e.target.value })} className="h-12 pl-12 rounded-xl bg-muted border-none font-bold" />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Num Hotels</Label>
            <div className="relative">
              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input type="number" value={formState.numHotels} onChange={(e) => setFormState({ ...formState, numHotels: e.target.value })} className="h-12 pl-12 rounded-xl bg-muted border-none font-bold" />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Num Staff</Label>
            <div className="relative">
              <Users className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input type="number" value={formState.numStaff} onChange={(e) => setFormState({ ...formState, numStaff: e.target.value })} className="h-12 pl-12 rounded-xl bg-muted border-none font-bold" />
            </div>
          </div>

          <div className="md:col-span-2 space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Status</Label>
            <Select value={formState.status} onValueChange={(val) => setFormState({ ...formState, status: val })}>
              <SelectTrigger className="h-12 rounded-xl bg-muted border-none font-bold"><SelectValue /></SelectTrigger>
              <SelectContent className="rounded-xl border-slate-100 shadow-2xl">
                <SelectItem value="active" className="font-bold">Active</SelectItem>
                <SelectItem value="inactive" className="font-bold">Inactive</SelectItem>
                <SelectItem value="pending" className="font-bold">Pending</SelectItem>
                <SelectItem value="expired" className="font-bold">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
