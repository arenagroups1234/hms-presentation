import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Search, ChevronLeft, ChevronRight, Building2, CreditCard, Loader2 } from 'lucide-react';
import { Organization } from '@/types/organization';
import { getOrganizations, deleteOrganization } from '@/services/organizationService';
import { getMembershipPlans, assignSubscriptionToOrganization, MembershipPlan } from '@/services/subscriptionService';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { ModalForm } from '@/components/common/ModalForm';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';

const ITEMS_PER_PAGE = 10;

// Loading Skeleton Component
function TableSkeleton() {
  return (
    <>
      {[...Array(5)].map((_, i) => (
        <TableRow key={i} className="animate-pulse">
          <TableCell>
            <div className="h-4 bg-muted rounded w-40" />
          </TableCell>
          <TableCell>
            <div className="h-4 bg-muted rounded w-32" />
          </TableCell>
          <TableCell>
            <div className="h-4 bg-muted rounded w-24" />
          </TableCell>
          <TableCell>
            <div className="h-4 bg-muted rounded w-20" />
          </TableCell>
          <TableCell>
            <div className="h-4 bg-muted rounded w-24" />
          </TableCell>
          <TableCell>
            <div className="h-4 bg-muted rounded w-20" />
          </TableCell>
          <TableCell>
            <div className="h-4 bg-muted rounded w-20" />
          </TableCell>
          <TableCell>
            <div className="flex gap-2">
              <div className="h-8 bg-muted rounded w-8" />
              <div className="h-8 bg-muted rounded w-8" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

// Empty State Component
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="rounded-lg bg-muted p-4 mb-4">
        <Building2 className="h-8 w-8 text-muted-foreground" />
      </div>
      <p className="text-lg font-semibold text-foreground">No organizations found</p>
      <p className="text-sm text-muted-foreground mt-1">Get started by creating your first organization</p>
    </div>
  );
}

export default function Organizations() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Plan Assignment State
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [orgsData, plansData] = await Promise.all([
        getOrganizations(),
        getMembershipPlans()
      ]);
      setOrganizations(orgsData);
      setPlans(plansData);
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

  // Filter organizations based on search term
  const filteredOrganizations = useMemo(() => {
    return organizations.filter(
      (org) =>
        (org.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (org.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (org.city || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [organizations, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredOrganizations.length / ITEMS_PER_PAGE);
  const paginatedOrganizations = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredOrganizations.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredOrganizations, currentPage]);

  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(true);
      await deleteOrganization(id);
      setOrganizations(organizations.filter((org) => org.id !== id));
      toast({
        title: 'Success',
        description: 'Organization deleted successfully',
      });
      setDeleteId(null);
      if (paginatedOrganizations.length <= 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete organization',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAssignPlan = async () => {
    if (!selectedOrg || !selectedPlanId) return;

    try {
      setIsAssigning(true);
      await assignSubscriptionToOrganization({
        organization: selectedOrg.id,
        plan: selectedPlanId
      });
      toast({
        title: 'Success',
        description: `Plan assigned to ${selectedOrg.name} successfully`,
      });
      setIsPlanModalOpen(false);
      fetchData(); // Refresh to show updated plan if any
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to assign plan',
        variant: 'destructive',
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const openPlanModal = (org: Organization) => {
    setSelectedOrg(org);
    // Find current plan if it exists in the org object (assuming it might be there)
    const currentPlanId = (org as any).subscription?.plan?.id || '';
    setSelectedPlanId(currentPlanId);
    setIsPlanModalOpen(true);
  };

  // Resilient status check
  const getIsActive = (org: any) => {
    if (org.is_active === true || org.is_active === 'true') return true;
    if (org.status === 'active') return true;
    return false;
  };

  // Resilient phone check
  const getPhoneNumber = (org: any) => {
    return org.phone_number || org.phone || org.mobile || '-';
  };

  const getPlanBadge = (org: any) => {
    const planName = org.subscription?.plan?.name || org.current_plan?.name;
    if (!planName) return <Badge variant="outline" className="text-slate-400 font-medium">No Plan</Badge>;
    
    return (
      <Badge className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-100 flex items-center gap-1 w-fit font-bold rounded-lg px-2 py-1">
        <CreditCard className="h-3 w-3" />
        {planName}
      </Badge>
    );
  };

  return (
    <div className="space-y-8 p-6 lg:p-10 max-w-[1600px] mx-auto">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Organizations</h1>
          <p className="text-slate-500 font-medium text-lg">Manage and scale your business network from a central hub.</p>
        </div>
        <Button
          onClick={() => navigate('/organizations/add')}
          className="bg-indigo-600 hover:bg-indigo-700 text-white h-14 px-8 rounded-2xl font-black shadow-xl shadow-indigo-100 transition-all active:scale-95"
        >
          <Plus className="mr-2 h-6 w-6" />
          Add Organization
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Search and Filters Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="!text-sm font-black uppercase tracking-widest text-slate-400">Search Organizations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  placeholder="Filter by name, email..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-12 pl-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white transition-all font-medium"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden bg-white p-6">
            <div  className="space-y-4">
              <motion.div initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay:0.15, // stagger effect
                  }} className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
                <p className="text-indigo-600 font-black text-2xl">{organizations.length}</p>
                <p className="text-indigo-400 text-xs font-bold uppercase tracking-wider mt-1">Total Entites</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay:0.3, // stagger effect
                  }} className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                <p className="text-emerald-600 font-black text-2xl">{organizations.filter(getIsActive).length}</p>
                <p className="text-emerald-400 text-xs font-bold uppercase tracking-wider mt-1">Active Status</p>
              </motion.div>
            </div>
          </Card>
        </div>

        {/* Table Content */}
        <div className="lg:col-span-3">
          <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white">
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-10">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-none hover:bg-transparent">
                        <TableHead>Name</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableSkeleton />
                    </TableBody>
                  </Table>
                </div>
              ) : filteredOrganizations.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50/50 border-b border-slate-100 hover:bg-slate-50/50">
                        <TableHead className="py-6 px-8 text-[11px] font-black uppercase tracking-widest text-slate-400">Organization Info</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-slate-400">Subscription</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-slate-400">Location</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-slate-400">Type</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-slate-400">Status</TableHead>
                        <TableHead className="py-6 px-8 text-right text-[11px] font-black uppercase tracking-widest text-slate-400">Control</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedOrganizations.map((org: any) => (
                        <TableRow key={org.id} className="group hover:bg-slate-50/80 transition-all border-b border-slate-50 last:border-none">
                          <TableCell className="py-6 px-8">
                            <div className="flex items-center gap-4">
                              <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-slate-400 text-lg group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                                {org.name?.charAt(0) || 'O'}
                              </div>
                              <div>
                                <p className="font-black text-slate-800 leading-none mb-1.5">{org.name}</p>
                                <p className="text-xs font-medium text-slate-400">{org.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-6">{getPlanBadge(org)}</TableCell>
                          <TableCell className="py-6">
                            <div className="flex items-center gap-1.5 text-slate-600 font-semibold text-sm">
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                              {org.city || 'N/A'}
                            </div>
                          </TableCell>
                          <TableCell className="py-6">
                            <Badge variant="outline" className="capitalize font-bold border-slate-200 text-slate-500 rounded-lg px-2 py-0.5">
                              {org.business_type || 'N/A'}
                            </Badge>
                          </TableCell>
                          <TableCell className="py-6">
                            <div className="flex items-center gap-2">
                              {getIsActive(org) ? (
                                <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                              ) : (
                                <div className="h-2 w-2 rounded-full bg-rose-400" />
                              )}
                              <span className={`text-xs font-black uppercase tracking-wider ${getIsActive(org) ? 'text-emerald-600' : 'text-rose-500'}`}>
                                {getIsActive(org) ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-6 px-8 text-right">
                            <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate(`/organizations/edit/${org.id}`)}
                                className="h-10 w-10 rounded-xl hover:bg-indigo-50 text-indigo-600"
                              >
                                <Pencil className="h-5 w-5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeleteId(org.id)}
                                className="h-10 w-10 rounded-xl hover:bg-rose-50 text-rose-600"
                              >
                                <Trash2 className="h-5 w-5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between p-8 border-t border-slate-50 bg-slate-50/30">
                  <p className="text-sm font-bold text-slate-400">
                    Showing <span className="text-slate-900">{paginatedOrganizations.length}</span> of <span className="text-slate-900">{filteredOrganizations.length}</span>
                  </p>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="h-10 rounded-xl border-slate-200 font-bold px-4"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Prev
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="h-10 rounded-xl border-slate-200 font-bold px-4"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Plan Assignment Modal */}
      <ModalForm
        open={isPlanModalOpen}
        onOpenChange={setIsPlanModalOpen}
        title="Assign Subscription Plan"
        description={`Choose a plan for ${selectedOrg?.name}`}
        onSubmit={handleAssignPlan}
        submitLabel="Assign Plan"
        isLoading={isAssigning}
      >
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="plan">Select Plan</Label>
            <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a membership plan" />
              </SelectTrigger>
              <SelectContent>
                {plans.map((plan) => (
                  <SelectItem key={plan.id} value={plan.id!}>
                    <div className="flex flex-col">
                      <span className="font-medium">{plan.name}</span>
                      <span className="text-xs text-muted-foreground">₹{plan.price} / {plan.duration_days} days</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {selectedPlanId && (
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
              <h4 className="text-sm font-bold text-blue-900 mb-1">Plan Summary</h4>
              {plans.find(p => p.id === selectedPlanId)?.description && (
                <p className="text-xs text-blue-700 mb-2">{plans.find(p => p.id === selectedPlanId)?.description}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {plans.find(p => p.id === selectedPlanId)?.features?.slice(0, 3).map(f => (
                  <Badge key={f.feature_code} variant="outline" className="bg-white/50 text-[10px]">{f.feature_name}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </ModalForm>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Organization</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this organization? This action cannot be undone and will remove all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-4 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
