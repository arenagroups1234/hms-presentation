import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  Clock, 
  IndianRupee, 
  Plus, 
  Trash2, 
  Loader2,
  User,
  Pencil,
  Landmark
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface SubscriptionPackage {
  id: string;
  agency: string;
  packageName: string;
  description: string;
  startDate: string;
  endDate: string;
  dueDate: string;
  amount: number;
  noOfRepoAgents: number;
  noOfOfficeStaff: number;
  perRepoAgentAmount: number;
  status: string;
  isActive: string;
}

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPackage | null>(null);
  
  const [formState, setFormState] = useState({ 
    agency: '',
    packageName: 'Monthly', 
    description: 'Monthly',
    startDate: '',
    endDate: '',
    dueDate: '',
    amount: '',
    noOfRepoAgents: '',
    noOfOfficeStaff: '',
    perRepoAgentAmount: '',
    status: 'Paid'
  });

  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      // Fast fake delay for premium feel
      await new Promise(resolve => setTimeout(resolve, 400));
      
      const mockSubscriptions: SubscriptionPackage[] = [
        {
          id: '1',
          agency: 'Sri Guru Raghavendra Associates',
          packageName: 'Monthly',
          description: 'Monthly',
          startDate: '2026-06-08',
          endDate: '2026-07-09',
          dueDate: '2026-07-01',
          amount: 6000,
          noOfRepoAgents: 80,
          noOfOfficeStaff: 20,
          perRepoAgentAmount: 120,
          status: 'Paid',
          isActive: 'Yes'
        },
        {
          id: '2',
          agency: 'Anurag Agency',
          packageName: 'Monthly',
          description: 'Monthly Package',
          startDate: '2026-06-08',
          endDate: '2026-07-08',
          dueDate: '2026-06-25',
          amount: 6000,
          noOfRepoAgents: 60,
          noOfOfficeStaff: 10,
          perRepoAgentAmount: 100,
          status: 'Paid',
          isActive: 'Yes'
        }
      ];
      
      setSubscriptions(mockSubscriptions);
    } catch (error: any) {
      toast({ title: "Failed to fetch data", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenModal = (sub?: SubscriptionPackage) => {
    if (sub) {
      setEditingPlan(sub);
      setFormState({
        agency: sub.agency || '',
        packageName: sub.packageName || 'Monthly',
        description: sub.description || 'Monthly',
        startDate: sub.startDate || '',
        endDate: sub.endDate || '',
        dueDate: sub.dueDate || '',
        amount: sub.amount?.toString() || '',
        noOfRepoAgents: sub.noOfRepoAgents?.toString() || '',
        noOfOfficeStaff: sub.noOfOfficeStaff?.toString() || '',
        perRepoAgentAmount: sub.perRepoAgentAmount?.toString() || '',
        status: sub.status || 'Paid'
      });
    } else {
      setEditingPlan(null);
      setFormState({ 
        agency: '',
        packageName: 'Monthly', 
        description: 'Monthly', 
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        amount: '',
        noOfRepoAgents: '',
        noOfOfficeStaff: '',
        perRepoAgentAmount: '',
        status: 'Paid'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (!formState.agency || !formState.amount) {
        toast({ title: "Validation Error", description: "Agency and Amount are required.", variant: "destructive" });
        return;
      }
      setIsSubmitting(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newSub: SubscriptionPackage = {
        id: editingPlan ? editingPlan.id : (subscriptions.length > 0 ? (Math.max(...subscriptions.map(s => parseInt(s.id) || 0)) + 1).toString() : '1'),
        agency: formState.agency,
        packageName: formState.packageName || 'Monthly',
        description: formState.description || 'Monthly',
        startDate: formState.startDate,
        endDate: formState.endDate,
        dueDate: formState.dueDate,
        amount: parseInt(formState.amount) || 0,
        noOfRepoAgents: parseInt(formState.noOfRepoAgents) || 0,
        noOfOfficeStaff: parseInt(formState.noOfOfficeStaff) || 0,
        perRepoAgentAmount: parseInt(formState.perRepoAgentAmount) || 0,
        status: formState.status,
        isActive: formState.status === 'Paid' ? 'Yes' : 'No'
      };

      if (editingPlan) {
        setSubscriptions(prev => prev.map(s => s.id === editingPlan.id ? newSub : s));
        toast({ title: "Success", description: "Subscription record updated successfully." });
      } else {
        setSubscriptions(prev => [...prev, newSub]);
        toast({ title: "Success", description: "Subscription record created successfully." });
      }
      
      setIsSubmitting(false);
      setIsModalOpen(false);
    } catch (err) {
      toast({ title: "Error", description: "Failed to save subscription.", variant: "destructive" });
      setIsSubmitting(false);
    }
  };

  const handleDeletePlan = (id: string) => {
    if (!window.confirm('Delete this subscription record?')) return;
    setSubscriptions(prev => prev.filter(p => p.id !== id));
    toast({ title: "Subscription removed" });
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Title Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-6 rounded-2xl shadow-sm border border-border">
        <div className="flex items-center gap-3">
          <User className="h-6 w-6 text-slate-700" />
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Agency Subscription List</h1>
        </div>
        <Button 
          onClick={() => handleOpenModal()} 
          className="h-10 px-6 bg-[#2d2d2d] hover:bg-[#3d3d3d] text-white rounded-full font-bold text-xs uppercase tracking-wider transition-all"
        >
          Add New Subscription
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-40">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-card rounded-2xl overflow-hidden border border-border shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-muted/10 text-muted-foreground text-[10px] font-black uppercase tracking-widest text-left border-b border-border">
                  <th className="px-6 py-5 w-16 text-center">Id</th>
                  <th className="px-6 py-5">Package Name</th>
                  <th className="px-6 py-5">Description</th>
                  <th className="px-6 py-5">Start Date</th>
                  <th className="px-6 py-5">End Date</th>
                  <th className="px-6 py-5">Due Date</th>
                  <th className="px-6 py-5 text-right">Amount</th>
                  <th className="px-6 py-5 text-center">Is Active</th>
                  <th className="px-6 py-5 text-center w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                      No subscription records found.
                    </td>
                  </tr>
                ) : (
                  subscriptions.map((sub) => (
                    <tr key={sub.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-center font-bold text-slate-700 text-sm">
                        {sub.id}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800 text-sm">
                        {sub.packageName}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-500 text-sm">
                        {sub.description}
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-bold text-xs">
                        {formatDate(sub.startDate)}
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-bold text-xs">
                        {formatDate(sub.endDate)}
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-bold text-xs">
                        {formatDate(sub.dueDate)}
                      </td>
                      <td className="px-6 py-4 text-right font-black text-slate-800 text-sm">
                        {sub.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-center text-slate-600 font-bold text-sm">
                        {sub.isActive}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded bg-[#3a3a3a] hover:bg-[#4a4a4a] text-white flex items-center justify-center p-0" 
                            onClick={() => handleOpenModal(sub)}
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded bg-rose-50 hover:bg-rose-100 border border-transparent hover:border-rose-200 text-rose-600 flex items-center justify-center p-0" 
                            onClick={() => handleDeletePlan(sub.id)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Records Found centered under the table */}
          <div className="text-center py-4 border-t border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {subscriptions.length} records found
          </div>
        </div>
      )}

      {/* Subscription Form Modal - Side-by-side labels & inputs */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-white rounded-lg border">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-slate-800 border-b pb-4">
              <Landmark className="h-5.5 w-5.5 text-slate-700" />
              <span>{editingPlan ? "Edit Agency Subscription" : "Add Agency Subscription"}</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="p-6 pt-2 space-y-4">
            {/* 1. Agency */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-3 font-semibold text-slate-700 text-sm">
                Agency
              </label>
              <div className="col-span-9">
                <Input 
                  value={formState.agency} 
                  onChange={(e) => setFormState({ ...formState, agency: e.target.value })} 
                  className="h-10 rounded border-slate-200 bg-slate-50/50 focus:bg-white text-slate-800 text-sm font-semibold"
                  placeholder="e.g. Sri Guru Raghavendra Associates"
                />
              </div>
            </div>

            {/* 2. Start Date */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-3 font-semibold text-slate-700 text-sm">
                Start Date
              </label>
              <div className="col-span-9">
                <Input 
                  type="date" 
                  value={formState.startDate} 
                  onChange={(e) => setFormState({ ...formState, startDate: e.target.value })} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold"
                />
              </div>
            </div>

            {/* 3. End Date */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-3 font-semibold text-slate-700 text-sm">
                End Date
              </label>
              <div className="col-span-9">
                <Input 
                  type="date" 
                  value={formState.endDate} 
                  onChange={(e) => setFormState({ ...formState, endDate: e.target.value })} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold"
                />
              </div>
            </div>

            {/* 4. Due Date */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-3 font-semibold text-slate-700 text-sm">
                Due Date
              </label>
              <div className="col-span-9">
                <Input 
                  type="date" 
                  value={formState.dueDate} 
                  onChange={(e) => setFormState({ ...formState, dueDate: e.target.value })} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold"
                />
              </div>
            </div>

            {/* 5. Amount */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-3 font-semibold text-slate-700 text-sm">
                Amount
              </label>
              <div className="col-span-9">
                <Input 
                  type="number" 
                  value={formState.amount} 
                  onChange={(e) => setFormState({ ...formState, amount: e.target.value })} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold"
                  placeholder="6000"
                />
              </div>
            </div>

            {/* 6. No Of Repo Agents */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-3 font-semibold text-slate-700 text-sm">
                No Of Repo Agents
              </label>
              <div className="col-span-9">
                <Input 
                  type="number" 
                  value={formState.noOfRepoAgents} 
                  onChange={(e) => setFormState({ ...formState, noOfRepoAgents: e.target.value })} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold"
                  placeholder="80"
                />
              </div>
            </div>

            {/* 7. No Of Office Staff */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-3 font-semibold text-slate-700 text-sm">
                No Of Office Staff
              </label>
              <div className="col-span-9">
                <Input 
                  type="number" 
                  value={formState.noOfOfficeStaff} 
                  onChange={(e) => setFormState({ ...formState, noOfOfficeStaff: e.target.value })} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold"
                  placeholder="20"
                />
              </div>
            </div>

            {/* 8. Per Repo Agent Amount */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-3 font-semibold text-slate-700 text-sm">
                Per Repo Agent Amount
              </label>
              <div className="col-span-9">
                <Input 
                  type="number" 
                  value={formState.perRepoAgentAmount} 
                  onChange={(e) => setFormState({ ...formState, perRepoAgentAmount: e.target.value })} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold"
                  placeholder="120"
                />
              </div>
            </div>

            {/* 9. Status */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-3 font-semibold text-slate-700 text-sm">
                Status
              </label>
              <div className="col-span-9">
                <Select value={formState.status} onValueChange={(val) => setFormState({ ...formState, status: val })}>
                  <SelectTrigger className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white">
                    <SelectValue placeholder="Paid" />
                  </SelectTrigger>
                  <SelectContent className="rounded border-slate-200 bg-white">
                    <SelectItem value="Paid" className="text-sm font-semibold">Paid</SelectItem>
                    <SelectItem value="Unpaid" className="text-sm font-semibold">Unpaid</SelectItem>
                    <SelectItem value="Initialize" className="text-sm font-semibold">Initialize</SelectItem>
                    <SelectItem value="Pending" className="text-sm font-semibold">Pending</SelectItem>
                    <SelectItem value="Expired" className="text-sm font-semibold">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Buttons Row */}
            <div className="grid grid-cols-12 gap-4 pt-4">
              <div className="col-span-3" />
              <div className="col-span-9 flex gap-3">
                <Button 
                  onClick={handleSubmit} 
                  disabled={isSubmitting}
                  className="bg-[#3e3e3e] hover:bg-[#4e4e4e] text-white font-bold rounded px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : (editingPlan ? 'Update' : 'Save')}
                </Button>
                <Button 
                  onClick={() => setIsModalOpen(false)} 
                  disabled={isSubmitting}
                  className="bg-[#121c2c] hover:bg-[#1e2e46] text-white font-bold rounded px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
