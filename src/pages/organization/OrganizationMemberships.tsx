import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  Building2, 
  CreditCard, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  Filter,
  CheckCircle2,
  AlertCircle,
  Plus,
  Pencil,
  Trash2,
  Clock
} from 'lucide-react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { getOrganizations } from '@/services/organizationService';
import { 
  getMembershipPlans, 
  getOrganizationSubscriptions,
  createOrganizationSubscription,
  updateOrganizationSubscription,
  deleteOrganizationSubscription,
  MembershipPlan,
  OrganizationSubscription
} from '@/services/subscriptionService';
import { Organization } from '@/types/organization';
import { PageHeader } from '@/components/common/PageHeader';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {motion} from 'framer-motion'

const ITEMS_PER_PAGE = 10;

export default function OrganizationMemberships() {
  const { toast } = useToast();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [subscriptions, setSubscriptions] = useState<OrganizationSubscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filterPlan, setFilterPlan] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [editingSubscription, setEditingSubscription] = useState<OrganizationSubscription | null>(null);
  const [formState, setFormState] = useState({
    planId: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [orgsData, plansData, subsData] = await Promise.all([
        getOrganizations(),
        getMembershipPlans(),
        getOrganizationSubscriptions()
      ]);
      setOrganizations(orgsData);
      setPlans(plansData);
      setSubscriptions(subsData);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load data',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAssignModal = (org: Organization, sub?: OrganizationSubscription) => {
    setSelectedOrg(org);
    if (sub) {
      setEditingSubscription(sub);
      setFormState({
        planId: typeof sub.plan === 'string' ? sub.plan : (sub.plan as any).id,
        startDate: sub.start_date ? new Date(sub.start_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        endDate: sub.end_date ? new Date(sub.end_date).toISOString().split('T')[0] : ''
      });
    } else {
      setEditingSubscription(null);
      setFormState({
        planId: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!selectedOrg || !formState.planId) {
      toast({ title: "Please select a plan", variant: "destructive" });
      return;
    }

    try {
      setIsSubmitting(true);
      const payload: Partial<OrganizationSubscription> = {
        organization: selectedOrg.id,
        plan: formState.planId,
        start_date: formState.startDate,
        end_date: formState.endDate || undefined
      };

      if (editingSubscription?.id) {
        await updateOrganizationSubscription(editingSubscription.id, payload);
        toast({ title: "Subscription updated successfully" });
      } else {
        await createOrganizationSubscription(payload);
        toast({ title: "Subscription assigned successfully" });
      }

      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to save subscription',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSubscription = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this subscription?')) return;

    try {
      await deleteOrganizationSubscription(id);
      toast({ title: "Subscription cancelled successfully" });
      fetchData();
    } catch (error) {
      toast({ title: "Failed to delete", variant: "destructive" });
    }
  };

  // Map subscriptions to organizations for easier access
  const orgSubMap = useMemo(() => {
    const map: Record<string, OrganizationSubscription> = {};
    subscriptions.forEach(sub => {
      if (typeof sub.organization === 'string') {
        map[sub.organization] = sub;
      } else if ((sub.organization as any).id) {
        map[(sub.organization as any).id] = sub;
      }
    });
    return map;
  }, [subscriptions]);

  // Get unique plan names for filtering
  const availablePlans = useMemo(() => {
    const planNames = new Set<string>();
    subscriptions.forEach((sub: any) => {
      const name = sub.plan_name || (typeof sub.plan === 'object' ? sub.plan.name : '');
      if (name) planNames.add(name);
    });
    return Array.from(planNames);
  }, [subscriptions]);

  // Filter logic
  const filteredData = useMemo(() => {
    return organizations.filter((org) => {
      const sub = orgSubMap[org.id!];
      const planName = sub?.plan_name || (typeof sub?.plan === 'object' ? (sub.plan as any).name : 'No Plan');
      
      const matchesSearch = 
        org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filterPlan === 'all' || planName === filterPlan || (filterPlan === 'No Plan' && !sub);
      
      return matchesSearch && matchesFilter;
    });
  }, [organizations, orgSubMap, searchTerm, filterPlan]);

  // Pagination
  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredData.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredData, currentPage]);

  const getPlanBadge = (orgId: string) => {
    const sub = orgSubMap[orgId];
    const planName = sub?.plan_name || (typeof sub?.plan === 'object' ? (sub.plan as any).name : null);
    
    if (!planName) return <Badge variant="outline" className="text-slate-400">No Plan</Badge>;
    
    return (
      <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200">
        <CreditCard className="h-3 w-3 mr-1" />
        {planName}
      </Badge>
    );
  };

  const getStatusBadge = (orgId: string) => {
    const sub = orgSubMap[orgId];
    if (!sub) return null;
    
    const status = sub.status || (sub.is_active ? 'active' : 'inactive');
    
    switch (status.toLowerCase()) {
      case 'active':
        return (
          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case 'expired':
        return (
          <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-red-200">
            <AlertCircle className="h-3 w-3 mr-1" />
            Expired
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 p-2 sm:p-6">
      <PageHeader 
        title="Organization Memberships" 
        description="Track which organizations are subscribed to which membership plans."
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="md:col-span-1 border-slate-200 shadow-sm rounded-2xl h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="!text-[15px] font-bold flex items-center gap-2 text-slate-500 uppercase tracking-wider">
              <Filter className="h-4 w-4" />
              Filter By Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 px-2">
            <motion.div className="" initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay:0.15, // stagger effect
                  }}>

            <Button 
              variant={filterPlan === 'all' ? 'default' : 'outline'} 
              className="w-full justify-start rounded-xl font-bold"
              onClick={() => { setFilterPlan('all'); setCurrentPage(1); }}
            >
              All Memberships
            </Button>
            </motion.div>
            <motion.div className="" initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay:0.3, // stagger effect
              }}>
              <Button 
                variant={filterPlan === 'No Plan' ? 'default' : 'outline'} 
                className="w-full justify-start rounded-xl font-bold"
                onClick={() => { setFilterPlan('No Plan'); setCurrentPage(1); }}
              >
                Unsubscribed
              </Button>
            </motion.div>

            {availablePlans.map((plan,index) => (
              <motion.div className="" key={plan} initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay:index*0.31, // stagger effect
                  }}>
              <Button 
                key={plan}
                variant={filterPlan === plan ? 'default' : 'outline'} 
                className="w-full justify-start rounded-xl font-bold flex flex-wrap"
                onClick={() => { setFilterPlan(plan); setCurrentPage(1); }}
              >
                {plan}
              </Button>
              </motion.div>
            ))}
            
          </CardContent>
        </Card>

        <div className="md:col-span-3 space-y-4">
          <Card className="border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="pb-0 pt-6 px-6">
              <div className="flex items-center gap-4 relative">
                <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search organization or email..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-10 rounded-xl border-slate-200"
                />
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : filteredData.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Building2 className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>No memberships found matching your criteria.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50 border-none">
                        <TableHead className="font-bold text-slate-600 rounded-l-xl">Organization</TableHead>
                        <TableHead className="font-bold text-slate-600">Current Plan</TableHead>
                        <TableHead className="font-bold text-slate-600">Status</TableHead>
                        <TableHead className="font-bold text-slate-600">Expiry Date</TableHead>
                        <TableHead className="font-bold text-slate-600 rounded-r-xl">Joined On</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedData.map((org: Organization) => {
                        const sub = orgSubMap[org.id!];
                        return (
                          <TableRow key={org.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-900">{org.name}</span>
                                <span className="text-xs text-slate-500">{org.email}</span>
                              </div>
                            </TableCell>
                            <TableCell>{getPlanBadge(org.id!)}</TableCell>
                            <TableCell>{getStatusBadge(org.id!)}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <Calendar className="h-3 w-3" />
                                {sub?.end_date ? new Date(sub.end_date).toLocaleDateString() : 'N/A'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {sub ? (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                      onClick={() => handleOpenAssignModal(org, sub)}
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                      onClick={() => handleDeleteSubscription(sub.id!)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </>
                                ) : (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 gap-1 text-[10px] font-bold uppercase tracking-wider"
                                    onClick={() => handleOpenAssignModal(org)}
                                  >
                                    <Plus className="h-3 w-3" />
                                    Assign Plan
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6">
                      <p className="text-sm text-slate-500 font-medium">Showing {(currentPage-1)*ITEMS_PER_PAGE + 1} to {Math.min(currentPage*ITEMS_PER_PAGE, filteredData.length)} of {filteredData.length}</p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                          className="rounded-xl"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                          disabled={currentPage === totalPages}
                          className="rounded-xl"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingSubscription ? "Edit Subscription" : "Assign Subscription"}
        description={selectedOrg ? `Manage subscription for ${selectedOrg.name}` : "Select a plan for this organization"}
        onSubmit={handleSubmit}
        submitLabel={editingSubscription ? "Update Subscription" : "Assign Plan"}
        isLoading={isSubmitting}
      >
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="plan">Select Membership Plan</Label>
            <Select 
              value={formState.planId} 
              onValueChange={(value) => setFormState({ ...formState, planId: value })}
            >
              <SelectTrigger id="plan" className="w-full">
                <SelectValue placeholder="Choose a plan" />
              </SelectTrigger>
              <SelectContent>
                {plans.map((plan) => (
                  <SelectItem key={plan.id} value={plan.id!}>
                    <div className="flex items-center justify-between w-full gap-4">
                      <span className="font-medium">{plan.name}</span>
                      <span className="text-slate-500 text-xs">₹{plan.price} / {plan.duration_days} days</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate" className="flex items-center gap-2">
                <Clock className="h-3 w-3" />
                Start Date
              </Label>
              <Input 
                id="startDate" 
                type="date" 
                value={formState.startDate} 
                onChange={(e) => setFormState({ ...formState, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate" className="flex items-center gap-2 text-slate-500">
                <Calendar className="h-3 w-3" />
                End Date (Optional)
              </Label>
              <Input 
                id="endDate" 
                type="date" 
                value={formState.endDate} 
                onChange={(e) => setFormState({ ...formState, endDate: e.target.value })}
                placeholder="Leave empty for auto"
              />
              <p className="text-[10px] text-slate-400 italic">If left empty, will be calculated from plan duration</p>
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
