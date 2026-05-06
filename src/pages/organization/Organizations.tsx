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
    if (!planName) return <Badge variant="outline" className="text-slate-400">No Plan</Badge>;
    
    return (
      <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 flex items-center gap-1 w-fit">
        <CreditCard className="h-3 w-3" />
        {planName}
      </Badge>
    );
  };

  return (
    <div className="space-y-6 p-2 sm:p-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Organizations</h1>
          <p className="text-muted-foreground mt-2">Manage and organize all your organizations in one place</p>
        </div>
        <Button
          onClick={() => navigate('/organizations/add')}
          // className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Organization
        </Button>
      </div>

      {/* Search and Filter Section */}
      <Card className="border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2 relative">
            <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or city..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-10"
            />
          </div>
        </CardHeader>
      </Card>

      {/* Table Section */}
      <Card className="border">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Organizations List</CardTitle>
          <CardDescription>
            Total: <span className="font-semibold text-foreground">{filteredOrganizations.length}</span> organizations
            {searchTerm && ` (filtered from ${organizations.length})`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Business Type</TableHead>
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
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Name</TableHead>
                      <TableHead className="font-semibold">Plan</TableHead>
                      <TableHead className="font-semibold">Email</TableHead>
                      <TableHead className="font-semibold">Phone</TableHead>
                      <TableHead className="font-semibold">City</TableHead>
                      <TableHead className="font-semibold">Business Type</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="text-right font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedOrganizations.map((org: any) => (
                      <TableRow key={org.id} className="hover:bg-muted/50 transition-colors">
                        <TableCell className="font-medium">{org.name}</TableCell>
                        <TableCell>{getPlanBadge(org)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{org.email}</TableCell>
                        <TableCell className="text-sm">{getPhoneNumber(org)}</TableCell>
                        <TableCell className="text-sm">{org.city}</TableCell>
                        <TableCell className="text-sm">
                          <Badge variant="outline" className="capitalize">
                            {org.business_type || 'N/A'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getIsActive(org) ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                            {getIsActive(org) ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            {/* <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openPlanModal(org)}
                              className="hover:bg-blue-100 text-blue-600"
                              title="Assign Plan"
                            >
                              <CreditCard className="h-4 w-4" />
                            </Button> */}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/organizations/edit/${org.id}`)}
                              className="hover:bg-blue-100 text-blue-600"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteId(org.id)}
                              className="hover:bg-red-100 text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6 pt-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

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
