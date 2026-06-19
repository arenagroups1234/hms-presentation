import React, { useState, useEffect } from 'react';
import { 
  Building2, CheckCircle2, Plus, X, Edit2, Trash2, ChevronDown, 
  Gauge, ListChecks, Check, Loader2, Zap, Shield, Crown, Pencil,
  Calendar, Clock, IndianRupee, Users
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
  const isActive = plan.status === 'active';
  const isExpired = plan.status === 'expired';

  return (
    <div className={cn(
      "relative rounded-[2rem] border p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-card dark:bg-slate-900",
      isActive ? "border-emerald-100 shadow-emerald-100/20" : "border-slate-100"
    )}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2.5 rounded-2xl",
            isActive ? "bg-emerald-50 text-emerald-600" : "bg-muted text-slate-400"
          )}>
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-black text-foreground dark:text-white text-lg leading-none">{plan.name}</h4>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Subscription #{plan.id?.substring(0, 6)}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => onEdit(plan)} className="p-2 hover:bg-muted rounded-xl transition-colors">
            <Edit2 className="w-4 h-4 text-slate-400 hover:text-primary" />
          </button>
          <button onClick={() => onDelete(plan.id)} className="p-2 hover:bg-rose-50 rounded-xl transition-colors">
            <Trash2 className="w-4 h-4 text-slate-400 hover:text-rose-500" />
          </button>
        </div>
      </div>

      <div className="mb-6 bg-muted/50 dark:bg-slate-800/50 p-4 rounded-2xl space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Billing Amount</p>
            <span className="text-3xl font-black text-foreground dark:text-white">₹{Number(plan.price).toLocaleString()}</span>
          </div>
          <Badge className={cn(
            "rounded-lg font-black uppercase text-[9px] px-3 py-1",
            isActive ? "bg-emerald-500 text-white" : isExpired ? "bg-rose-500 text-white" : "bg-amber-500 text-white"
          )}>
            {plan.status || 'Active'}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-700">
          <div>
            <p className="text-[9px] font-black uppercase text-slate-400">Hotels</p>
            <p className="font-bold text-sm">{plan.num_hotels || 0} Units</p>
          </div>
          <div>
            <p className="text-[9px] font-black uppercase text-slate-400">Staff</p>
            <p className="font-bold text-sm">{plan.num_staff || 0} Seats</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-400 font-bold uppercase tracking-widest text-[9px]">
            <Calendar className="w-3.5 h-3.5" /> Start
          </div>
          <span className="font-black text-slate-700 dark:text-slate-300">{plan.start_date || '-'}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-400 font-bold uppercase tracking-widest text-[9px]">
            <Calendar className="w-3.5 h-3.5" /> End
          </div>
          <span className="font-black text-slate-700 dark:text-slate-300">{plan.end_date || '-'}</span>
        </div>
        <div className="flex items-center justify-between text-xs pt-2 border-t border-dashed border-border dark:border-slate-700">
          <div className="flex items-center gap-2 text-rose-400 font-bold uppercase tracking-widest text-[9px]">
            <Clock className="w-3.5 h-3.5" /> Due Date
          </div>
          <span className="font-black text-rose-500">{plan.due_date || '-'}</span>
        </div>
      </div>
    </div>
  );
};

// --- Main Export ---
export default function PlanManagement({ plans: initialPlans, onSave }: PlanManagementProps) {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [options, setOptions] = useState<AvailableOptions>({ feature_codes: [], limit_codes: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const { toast } = useToast();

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

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [plansData] = await Promise.all([
        getMembershipPlans().catch(() => [])
      ]);
      
      if (plansData && plansData.length > 0) {
        setPlans(plansData);
      } else {
        // Fallback to mock data for instant feel
        const mockPlans: any[] = [
          { id: 'mock-1', name: 'Starter Node', price: 19990, start_date: '2024-01-01', end_date: '2025-01-01', due_date: '2025-01-15', status: 'active', num_hotels: 10, num_staff: 25 },
          { id: 'mock-2', name: 'Growth Engine', price: 49990, start_date: '2024-02-15', end_date: '2025-02-15', due_date: '2025-03-01', status: 'active', num_hotels: 50, num_staff: 100 },
          { id: 'mock-3', name: 'Enterprise Core', price: 99990, start_date: '2024-03-10', end_date: '2025-03-10', due_date: '2025-03-10', status: 'active', num_hotels: 500, num_staff: 1000 }
        ];
        setPlans(mockPlans);
      }
    } catch (error) {
      console.error("Fetch Data Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenForm = (plan?: any) => {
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
    setIsFormOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (!formState.hotelName || !formState.amount) {
        toast({ title: "Hotel Name and Amount are required", variant: "destructive" });
        return;
      }
      setIsSubmitting(true);

      const payload: any = {
        name: formState.hotelName,
        price: Number(formState.amount),
        start_date: formState.startDate,
        end_date: formState.endDate,
        due_date: formState.dueDate,
        num_hotels: Number(formState.numHotels),
        num_staff: Number(formState.numStaff),
        status: formState.status,
        is_active: formState.status === 'active'
      };

      if (editingPlan?.id) {
        await updateMembershipPlan(editingPlan.id, payload);
        toast({ title: "Subscription updated successfully" });
      } else {
        await createMembershipPlan(payload);
        toast({ title: "Subscription created successfully" });
      }

      setIsFormOpen(false);
      fetchData();
    } catch (error) {
      toast({ title: "Operation failed", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this subscription?')) {
      try {
        await deleteMembershipPlan(id);
        toast({ title: "Subscription deleted" });
        fetchData();
      } catch (error) {
        toast({ title: "Delete failed", variant: "destructive" });
      }
    }
  };

  if (isLoading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-primary" /></div>;

  if (isFormOpen) {
    return (
      <div className="bg-card dark:bg-slate-900 rounded-[2.5rem] border border-gray-200 dark:border-slate-800 p-4 sm:p-6 md:p-8 shadow-sm animate-scale-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 pb-6 border-b border-border/40">
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              {editingPlan ? "Edit Hotel Subscription" : "Create New Subscription"}
            </h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 font-medium">
              {editingPlan ? "Modify subscription parameters for the property." : "Initialize a new billing cycle for a hotel property."}
            </p>
          </div>
          <Button 
            variant="outline" 
            onClick={() => setIsFormOpen(false)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 px-6 font-bold h-12"
          >
            <X className="w-4 h-4 mr-2" />
            Cancel & Go Back
          </Button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Hotel Name - Full Width */}
            <div className="md:col-span-2 space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Hotel Identity *</Label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  value={formState.hotelName} 
                  onChange={(e) => setFormState({ ...formState, hotelName: e.target.value })} 
                  className="h-12 pl-12 rounded-xl bg-muted border-none font-bold placeholder:text-slate-300 text-foreground dark:text-white"
                  placeholder="e.g. Grand Plaza Resort"
                  required
                />
              </div>
            </div>

            {/* Start Date */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Activation Date</Label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  type="date" 
                  value={formState.startDate} 
                  onChange={(e) => setFormState({ ...formState, startDate: e.target.value })} 
                  className="h-12 pl-12 rounded-xl bg-muted border-none font-bold text-foreground dark:text-white"
                />
              </div>
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Expiry Date</Label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  type="date" 
                  value={formState.endDate} 
                  onChange={(e) => setFormState({ ...formState, endDate: e.target.value })} 
                  className="h-12 pl-12 rounded-xl bg-muted border-none font-bold text-foreground dark:text-white"
                />
              </div>
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Payment Due Date</Label>
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  type="date" 
                  value={formState.dueDate} 
                  onChange={(e) => setFormState({ ...formState, dueDate: e.target.value })} 
                  className="h-12 pl-12 rounded-xl bg-muted border-none font-bold text-foreground dark:text-white"
                />
              </div>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Subscription Amount (INR)</Label>
              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  type="number" 
                  value={formState.amount} 
                  onChange={(e) => setFormState({ ...formState, amount: e.target.value })} 
                  className="h-12 pl-12 rounded-xl bg-muted border-none font-bold text-foreground dark:text-white"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            {/* Property Limit */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Property Limit</Label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  type="number" 
                  value={formState.numHotels} 
                  onChange={(e) => setFormState({ ...formState, numHotels: e.target.value })} 
                  className="h-12 pl-12 rounded-xl bg-muted border-none font-bold text-foreground dark:text-white"
                  placeholder="Total Hotels"
                />
              </div>
            </div>

            {/* Staff Limit */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Staff Access Limit</Label>
              <div className="relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  type="number" 
                  value={formState.numStaff} 
                  onChange={(e) => setFormState({ ...formState, numStaff: e.target.value })} 
                  className="h-12 pl-12 rounded-xl bg-muted border-none font-bold text-foreground dark:text-white"
                  placeholder="Max Staff"
                />
              </div>
            </div>

            {/* Status - Full Width */}
            <div className="md:col-span-2 space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Account Status</Label>
              <Select 
                value={formState.status} 
                onValueChange={(val) => setFormState({ ...formState, status: val })}
              >
                <SelectTrigger className="h-12 rounded-xl bg-muted border-none font-bold px-4 text-foreground dark:text-white">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-100 dark:border-slate-800 shadow-2xl dark:bg-slate-900">
                  <SelectItem value="active" className="font-bold">Active</SelectItem>
                  <SelectItem value="inactive" className="font-bold">Inactive</SelectItem>
                  <SelectItem value="pending" className="font-bold">Pending</SelectItem>
                  <SelectItem value="expired" className="font-bold text-destructive">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-border/40">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsFormOpen(false)}
              className="h-12 px-6 rounded-xl font-bold border border-slate-200 dark:border-slate-700 dark:text-white"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="h-12 px-8 rounded-xl font-bold bg-black text-white hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-slate-200"
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
              ) : null}
              {editingPlan ? "Update Subscription" : "Save Subscription"}
            </Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-card dark:bg-slate-900 rounded-[2.5rem] border border-gray-200 dark:border-slate-800 p-4 sm:p-6 md:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-10">
        <div className="space-y-1">
          <h3 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3 tracking-tight">
            Hotel Subscriptions
          </h3>
          <p className="text-sm text-gray-500 dark:text-slate-400 font-medium">Manage active subscriptions and billing cycles for your properties.</p>
        </div>
        <Button 
          onClick={() => handleOpenForm()}
          className="bg-black hover:bg-slate-800 text-white dark:bg-white dark:text-black dark:hover:bg-slate-200 font-black h-14 px-8 rounded-2xl shadow-xl shadow-slate-200 dark:shadow-none transition-all active:scale-95 uppercase tracking-widest text-xs"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Subscription
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <PlanCard 
            key={plan.id} 
            plan={plan} 
            onEdit={handleOpenForm}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}