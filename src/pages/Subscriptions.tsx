import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Landmark, Loader2, Eye, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  getHotels,
  getSubscriptions,
  createSubscription,
  updateSubscription,
  deleteSubscription,
  getMembershipPlans,
  type Hotel,
  type Subscription,
  type SubscriptionPayload,
  type MembershipPlan,
} from '@/services/subscriptionService';

const PACKAGE_OPTIONS = ['Monthly', 'Quarterly', 'Half Yearly', 'Yearly', 'Starter', 'Professional'];
const STATUS_OPTIONS = ['Paid', 'Unpaid'];

const emptyForm = {
  hotel: '',
  package_name: 'Monthly',
  description: '',
  start_date: '',
  end_date: '',
  due_date: '',
  amount: '',
  no_of_repo_agents: '',
  no_of_office_staff: '',
  per_repo_agent_amount: '',
  status: 'Paid',
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', { month: 'short', day: '2-digit', year: 'numeric' });
};

const calculateEndDate = (startDateStr: string, days: number = 30): string => {
  if (!startDateStr) return '';
  const d = new Date(startDateStr);
  if (isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

const calculateDueDate = (endDateStr: string, daysBefore: number = 5): string => {
  if (!endDateStr) return '';
  const d = new Date(endDateStr);
  if (isNaN(d.getTime())) return '';
  d.setDate(d.getDate() - daysBefore);
  return d.toISOString().split('T')[0];
};

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [membershipPlans, setMembershipPlans] = useState<MembershipPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isViewing, setIsViewing] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formState, setFormState] = useState(emptyForm);
  const [navigationHandled, setNavigationHandled] = useState(false);
  const [cameFromHotels, setCameFromHotels] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const location = useLocation();
  const navigationState = location.state as { targetHotelId?: string; targetHotelName?: string; subscriptionId?: string } | null;

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [subs, hotelList, plansList] = await Promise.all([
        getSubscriptions(),
        getHotels(),
        getMembershipPlans(),
      ]);
      setSubscriptions(subs);
      setHotels(hotelList);
      setMembershipPlans(plansList);
    } catch (error: any) {
      toast({ title: 'Failed to load data', description: error?.response?.data?.detail || 'Server error', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  useEffect(() => {
    if (!isLoading && navigationState?.targetHotelId && !navigationHandled) {
      setCameFromHotels(true);
      const existingSub = subscriptions.find(s => s.hotel === navigationState.targetHotelId);
      if (existingSub) {
        handleOpenForm(existingSub, true);
      } else {
        setEditingId(null);
        setFormState({
          ...emptyForm,
          hotel: navigationState.targetHotelId,
          package_name: 'Monthly',
          description: 'Monthly Package',
        });
        setIsViewing(false);
        setIsFormOpen(true);
      }
      setNavigationHandled(true);
      window.history.replaceState({}, document.title);
    }
  }, [isLoading, navigationState, subscriptions, navigationHandled]);

  const handleOpenForm = (sub?: Subscription, view = false) => {
    setIsViewing(view);
    if (sub) {
      setIsEditMode(false);
      setEditingId(sub.id);
      
      const matchingPlan = membershipPlans.find(p => p.name.toLowerCase() === sub.package_name?.toLowerCase());
      if (matchingPlan) {
        setSelectedPlanId(matchingPlan.id);
      } else {
        setSelectedPlanId('');
      }

      setFormState({
        hotel: sub.hotel,
        package_name: sub.package_name,
        description: sub.description || '',
        start_date: sub.start_date || '',
        end_date: sub.end_date || '',
        due_date: sub.due_date || '',
        amount: sub.amount || '0',
        no_of_repo_agents: String(sub.no_of_repo_agents || ''),
        no_of_office_staff: String(sub.no_of_office_staff || ''),
        per_repo_agent_amount: sub.per_repo_agent_amount || '',
        status: (sub.status === 'Paid' || sub.status === 'Unpaid') ? sub.status : 'Paid',
      });
    } else {
      setIsEditMode(true);
      setEditingId(null);
      setSelectedPlanId('');
      setFormState(emptyForm);
    }
    setIsFormOpen(true);
  };

  const handleSubmit = async () => {
    if (!formState.hotel || !formState.amount) {
      toast({ title: 'Validation Error', description: 'Hotel and Amount are required.', variant: 'destructive' });
      return;
    }
    setIsSubmitting(true);
    const payload: SubscriptionPayload = {
      hotel: formState.hotel,
      package_name: formState.package_name,
      description: formState.description,
      start_date: formState.start_date,
      end_date: formState.end_date,
      due_date: formState.due_date,
      amount: parseFloat(formState.amount) || 0,
      no_of_repo_agents: parseInt(formState.no_of_repo_agents) || 0,
      no_of_office_staff: parseInt(formState.no_of_office_staff) || 0,
      per_repo_agent_amount: parseFloat(formState.per_repo_agent_amount) || 0,
      status: formState.status,
      is_active: formState.status === 'Paid' || formState.status === 'Succeeded',
    };
    try {
      if (editingId) {
        await updateSubscription(editingId, payload);
        toast({ title: 'Updated', description: 'Subscription updated successfully.' });
      } else {
        await createSubscription(payload);
        toast({ title: 'Created', description: 'Subscription created successfully.' });
      }
      navigate('/hotels');
    } catch (error: any) {
      const msg = error?.response?.data ? JSON.stringify(error.response.data) : 'Failed to save.';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this subscription?')) return;
    try {
      await deleteSubscription(id);
      toast({ title: 'Deleted', description: 'Subscription removed.' });
      setSubscriptions(prev => prev.filter(s => s.id !== id));
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to delete.', variant: 'destructive' });
    }
  };

  const field = (label: string, children: React.ReactNode, required = false) => (
    <div className="grid grid-cols-12 gap-4 items-center">
      <label className="col-span-12 md:col-span-3 font-semibold text-slate-700 dark:text-slate-300 text-sm">
        {label}{required && ' *'}
      </label>
      <div className="col-span-12 md:col-span-9">{children}</div>
    </div>
  );

  const inputCls = 'h-11 rounded-xl border-slate-200 focus:bg-white text-slate-800 dark:text-white text-sm font-semibold';
  const selectCls = 'h-11 rounded-xl border-slate-200 text-slate-800 dark:text-white text-sm font-semibold bg-white dark:bg-slate-900';
  const isReadOnly = isViewing || (!!editingId && !isEditMode);

  if (isFormOpen) {
    return (
      <div className="p-6 space-y-6 animate-scale-in bg-blue-100 dark:bg-slate-950/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-card p-6 rounded-2xl shadow-sm border border-border">
          <div className="flex items-center gap-3">
            <Landmark className="h-6 w-6 text-slate-700" />
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
              {isViewing ? 'View Subscription' : (editingId ? 'Edit Subscription' : 'Add Subscription')}
            </h1>
          </div>
          <Button variant="outline" onClick={() => {
            if (cameFromHotels) {
              navigate('/hotels');
            } else {
              setIsFormOpen(false);
            }
          }}
            className="h-10 px-6 rounded-full border border-slate-200 font-bold text-xs">
            Cancel & Go Back
          </Button>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-6 max-w-3xl mx-auto">

            {field('Hotel *',
              <Select disabled={isReadOnly || !!editingId} value={formState.hotel} onValueChange={v => setFormState({ ...formState, hotel: v })}>
                <SelectTrigger className={selectCls}>
                  <SelectValue placeholder="Select Hotel" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-200 bg-white dark:bg-slate-900">
                  {hotels.map(h => (
                    <SelectItem key={h.id} value={h.id} className="text-sm font-semibold">{h.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>, true
            )}

            {field('Select Plan *',
              <Select 
                disabled={isReadOnly} 
                value={selectedPlanId} 
                onValueChange={(planId) => {
                  setSelectedPlanId(planId);
                  const selectedPlan = membershipPlans.find(p => p.id === planId);
                  if (selectedPlan) {
                    const days = selectedPlan.duration_days || 30;
                    const calculatedEnd = formState.start_date 
                      ? calculateEndDate(formState.start_date, days) 
                      : formState.end_date;
                    const calculatedDue = calculatedEnd 
                      ? calculateDueDate(calculatedEnd, 5) 
                      : formState.due_date;

                    setFormState(prev => ({
                      ...prev,
                      package_name: selectedPlan.name,
                      description: selectedPlan.description || `${selectedPlan.name} Package`,
                      amount: String(selectedPlan.price),
                      end_date: calculatedEnd || prev.end_date,
                      due_date: calculatedDue || prev.due_date,
                    }));
                  }
                }}
              >
                <SelectTrigger className={selectCls}>
                  <SelectValue placeholder="Select Membership Plan" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-200 bg-white dark:bg-slate-900">
                  {membershipPlans.map(plan => (
                    <SelectItem key={plan.id} value={plan.id} className="text-sm font-semibold">
                      {plan.name} — ₹{Number(plan.price).toLocaleString('en-IN')} ({plan.duration_days || 30} Days)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>, true
            )}

            {field('Package Name *',
              <Input 
                disabled={isReadOnly} 
                value={formState.package_name} 
                onChange={e => setFormState({ ...formState, package_name: e.target.value })}
                className={inputCls} 
                placeholder="Package Name" 
              />, true
            )}

            {field('Start Date',
              <Input 
                disabled={isReadOnly} 
                type="date" 
                value={formState.start_date} 
                onChange={e => {
                  const startDateVal = e.target.value;
                  const selectedPlan = membershipPlans.find(p => p.id === selectedPlanId || p.name.toLowerCase() === formState.package_name.toLowerCase());
                  const days = selectedPlan?.duration_days || 30;
                  const calculatedEnd = calculateEndDate(startDateVal, days);
                  const calculatedDue = calculatedEnd ? calculateDueDate(calculatedEnd, 5) : '';
                  
                  setFormState(prev => ({
                    ...prev,
                    start_date: startDateVal,
                    end_date: calculatedEnd,
                    due_date: calculatedDue,
                    amount: selectedPlan ? String(selectedPlan.price) : (prev.amount || '4999')
                  }));
                }} 
                className={inputCls} 
              />
            )}

            {field('End Date',
              <Input 
                disabled={isReadOnly} 
                type="date" 
                value={formState.end_date} 
                onChange={e => {
                  const endDateVal = e.target.value;
                  const calculatedDue = endDateVal ? calculateDueDate(endDateVal, 5) : formState.due_date;
                  setFormState({ ...formState, end_date: endDateVal, due_date: calculatedDue });
                }} 
                className={inputCls} 
              />
            )}

            {field('Due Date',
              <Input 
                disabled={isReadOnly} 
                type="date" 
                value={formState.due_date} 
                onChange={e => setFormState({ ...formState, due_date: e.target.value })} 
                className={inputCls} 
              />
            )}

            {field('Amount (INR) *',
              <Input 
                disabled={true} 
                type="number" 
                value={formState.amount} 
                readOnly
                className={cn(inputCls, "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold cursor-not-allowed border-slate-200")} 
                placeholder="4999.00" 
                required 
              />, true
            )}


            {field('Status',
              <Select disabled={isReadOnly} value={formState.status} onValueChange={v => setFormState({ ...formState, status: v })}>
                <SelectTrigger className={selectCls}><SelectValue /></SelectTrigger>
                <SelectContent className="rounded border-slate-200 bg-white dark:bg-slate-900">
                  {STATUS_OPTIONS.map(s => <SelectItem key={s} value={s} className="text-sm font-semibold">{s}</SelectItem>)}
                </SelectContent>
              </Select>
            )}

            <div className="grid grid-cols-12 gap-4 pt-6 border-t border-border/40">
              <div className="col-span-12 md:col-span-3" />
              <div className="col-span-12 md:col-span-9 flex gap-3">
                {isViewing ? (
                  <>
                    <Button type="button" onClick={() => {
                      if (cameFromHotels) {
                        navigate('/hotels');
                      } else {
                        setIsFormOpen(false);
                      }
                    }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl px-8 h-11 text-sm min-w-[120px]">
                      Close
                    </Button>
                    <Button type="button" onClick={() => { setIsViewing(false); setIsEditMode(true); }}
                      className="bg-[#2d2d2d] hover:bg-[#3d3d3d] text-white font-bold rounded-xl px-8 h-11 text-sm min-w-[120px]">
                      Edit
                    </Button>
                  </>
                ) : editingId && !isEditMode ? (
                  <>
                    <Button type="button" onClick={() => setIsEditMode(true)}
                      className="bg-[#2d2d2d] hover:bg-[#3d3d3d] text-white font-bold rounded-xl px-8 h-11 text-sm min-w-[120px]">
                      Edit
                    </Button>
                    <Button type="button" onClick={() => {
                      if (cameFromHotels) {
                        navigate('/hotels');
                      } else {
                        setIsFormOpen(false);
                      }
                    }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl px-8 h-11 text-sm min-w-[120px]">
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button type="submit" disabled={isSubmitting}
                      className="bg-[#2d2d2d] hover:bg-[#3d3d3d] text-white font-bold rounded-xl px-8 h-11 text-sm min-w-[120px]">
                      {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
                    </Button>
                    <Button type="button" onClick={() => {
                      if (cameFromHotels) {
                        navigate('/hotels');
                      } else if (editingId) {
                        setIsViewing(true);
                        setIsEditMode(false);
                      } else {
                        setIsFormOpen(false);
                      }
                    }} disabled={isSubmitting}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl px-8 h-11 text-sm min-w-[120px]">
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 space-y-3 animate-fade-in bg-blue-100 dark:bg-slate-950/50">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-card p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-border/40">
        <div className="flex items-center gap-3">
          <Landmark className="h-6 w-6 text-slate-700" />
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Hotel Subscription List</h1>
        </div>
        <Button onClick={() => handleOpenForm()}
          className="h-10 px-6 bg-[#2d2d2d] hover:bg-[#3d3d3d] text-white rounded-full font-bold text-xs uppercase tracking-wider">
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
                  <th className="px-6 py-5 w-16 text-center">#</th>
                  <th className="px-6 py-5">Hotel Name</th>
                  <th className="px-6 py-5">Package</th>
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
                    <td colSpan={10} className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                      No subscription records found.
                    </td>
                  </tr>
                ) : (
                  subscriptions.map((sub, idx) => (
                    <tr key={sub.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-center font-bold text-slate-700 text-sm">{idx + 1}</td>
                      <td className="px-6 py-4 font-bold text-slate-800 text-sm">{sub.hotel_details?.name ?? '—'}</td>
                      <td className="px-6 py-4 font-bold text-indigo-600 dark:text-indigo-400 text-sm">{sub.package_name}</td>
                      <td className="px-6 py-4 text-slate-500 font-bold text-sm">{sub.description || '—'}</td>
                      <td className="px-6 py-4 text-slate-600 font-bold text-xs">{formatDate(sub.start_date)}</td>
                      <td className="px-6 py-4 text-slate-600 font-bold text-xs">{formatDate(sub.end_date)}</td>
                      <td className="px-6 py-4 text-slate-600 font-bold text-xs">{formatDate(sub.due_date)}</td>
                      <td className="px-6 py-4 text-right font-black text-slate-800 text-sm">
                        {parseFloat(sub.amount).toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${sub.is_active ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-600'}`}>
                          {sub.is_active ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button variant="ghost" size="icon"
                            className="h-8 w-8 rounded bg-[#3a3a3a] hover:bg-[#4a4a4a] text-white"
                            onClick={() => handleOpenForm(sub, true)} title="View">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon"
                            className="h-8 w-8 rounded bg-rose-50 hover:bg-rose-100 border border-transparent hover:border-rose-200 text-rose-600"
                            onClick={() => handleDelete(sub.id)} title="Delete">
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
          <div className="text-center py-4 border-t border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {subscriptions.length} records found
          </div>
        </div>
      )}
    </div>
  );
}
