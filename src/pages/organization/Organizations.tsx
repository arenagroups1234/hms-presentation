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
    if (!planName) return <Badge variant="outline" className="text-muted-foreground font-medium">No Plan</Badge>;
    
    return (
      <Badge className="bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 border-indigo-100 dark:border-indigo-900/50 flex items-center gap-1 w-fit font-bold rounded-lg px-2 py-1">
        <CreditCard className="h-3 w-3" />
        {planName}
      </Badge>
    );
  };

  return (
    <div className="space-y-8 p-6 lg:p-10 max-w-[1600px] mx-auto min-h-screen bg-background text-foreground">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight text-foreground">Organizations</h1>
          <p className="text-muted-foreground font-medium text-lg">Manage and scale your business network from a central hub.</p>
        </div>
        <Button
          onClick={() => navigate('/organizations/add')}
          className=" text-white h-14 px-8 rounded-2xl font-black shadow-lg shadow-indigo-100 dark:shadow-none transition-all active:scale-95"
        >
          <Plus className="mr-2 h-6 w-6" />
          Add Organization
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Search and Filters Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-xl dark:shadow-none shadow-slate-200/50 rounded-[2rem] overflow-hidden bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="!text-sm font-black uppercase tracking-widest text-muted-foreground">Search Organizations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Filter by name, email..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-12 pl-12 rounded-xl border-border bg-muted/50 focus:bg-background transition-all font-medium"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl dark:shadow-none shadow-slate-200/50 rounded-[2rem] overflow-hidden bg-card p-6">
            <div  className="space-y-4">
              <motion.div initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay:0.15, // stagger effect
                  }} className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30">
                <p className="text-indigo-600 dark:text-indigo-400 font-black text-2xl">{organizations.length}</p>
                <p className="text-indigo-400 dark:text-indigo-500 text-xs font-bold uppercase tracking-wider mt-1">Total Entites</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay:0.3, // stagger effect
                  }} className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
                <p className="text-emerald-600 dark:text-emerald-400 font-black text-2xl">{organizations.filter(getIsActive).length}</p>
                <p className="text-emerald-400 dark:text-emerald-500 text-xs font-bold uppercase tracking-wider mt-1">Active Status</p>
              </motion.div>
            </div>
          </Card>
        </div>

        {/* Table Content */}
        <div className="lg:col-span-3">
          <Card className="border-none shadow-2xl dark:shadow-none shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-card">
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
                      <TableRow className="bg-muted/50 border-b border-border hover:bg-muted/50">
                        <TableHead className="py-6 px-8 text-[11px] font-black uppercase tracking-widest text-muted-foreground">Organization Info</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground">Subscription</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground">Location</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground">Type</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground">Status</TableHead>
                        <TableHead className="py-6 px-8 text-right text-[11px] font-black uppercase tracking-widest text-muted-foreground">Control</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedOrganizations.map((org: any) => (
                        <TableRow key={org.id} className="group hover:bg-muted/50 transition-all border-b border-border/50 last:border-none">
                          <TableCell className="py-6 px-8">
                            <div className="flex items-center gap-4">
                              <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center font-black text-muted-foreground text-lg group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {org.name?.charAt(0) || 'O'}
                              </div>
                              <div>
                                <p className="font-black text-foreground leading-none mb-1.5">{org.name}</p>
                                <p className="text-xs font-medium text-muted-foreground">{org.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-6">{getPlanBadge(org)}</TableCell>
                          <TableCell className="py-6">
                            <div className="flex items-center gap-1.5 text-muted-foreground font-semibold text-sm">
                              <span className="h-1.5 w-1.5 rounded-full bg-border" />
                              {org.city || 'N/A'}
                            </div>
                          </TableCell>
                          <TableCell className="py-6">
                            <Badge variant="outline" className="capitalize font-bold border-border text-muted-foreground rounded-lg px-2 py-0.5">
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
                              <span className={`text-xs font-black uppercase tracking-wider ${getIsActive(org) ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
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
                                className="h-10 w-10 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                              >
                                <Pencil className="h-5 w-5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeleteId(org.id)}
                                className="h-10 w-10 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/30 text-rose-600 dark:text-rose-400"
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
                <div className="flex items-center justify-between p-8 border-t border-border bg-muted/20">
                  <p className="text-sm font-bold text-muted-foreground">
                    Showing <span className="text-foreground">{paginatedOrganizations.length}</span> of <span className="text-foreground">{filteredOrganizations.length}</span>
                  </p>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="h-10 rounded-xl border-border font-bold px-4"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Prev
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="h-10 rounded-xl border-border font-bold px-4"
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
            <Label htmlFor="plan" className="text-foreground">Select Plan</Label>
            <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder="Select a membership plan" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {plans.map((plan) => (
                  <SelectItem key={plan.id} value={plan.id!} className="focus:bg-muted">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">{plan.name}</span>
                      <span className="text-xs text-muted-foreground">₹{plan.price} / {plan.duration_days} days</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {selectedPlanId && (
            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
              <h4 className="text-sm font-bold text-indigo-900 dark:text-indigo-300 mb-1">Plan Summary</h4>
              {plans.find(p => p.id === selectedPlanId)?.description && (
                <p className="text-xs text-indigo-700 dark:text-indigo-400 mb-2">{plans.find(p => p.id === selectedPlanId)?.description}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {plans.find(p => p.id === selectedPlanId)?.features?.slice(0, 3).map(f => (
                  <Badge key={f.feature_code} variant="outline" className="bg-background/50 text-[10px] border-border text-foreground">{f.feature_name}</Badge>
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
