import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Search, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import { Owner } from '@/types/owner';
import { getOwners, deleteOwner } from '@/services/ownerService';
import { getOrganizations } from '@/services/organizationService';
import { Organization } from '@/types/organization';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

const ITEMS_PER_PAGE = 10;
const formatRole = (owner: any) => {
  if (owner.role_name) return owner.role_name;
  if (owner.role) return owner.role.replace('_', ' ');
  return 'Organization Owner';
};

// Loading Skeleton Component
function TableSkeleton() {
  return (
    <>
      {[...Array(5)].map((_, i) => (
        <TableRow key={i} className="animate-pulse">
          <TableCell>
            <div className="h-4 bg-muted rounded w-32" />
          </TableCell>
          <TableCell>
            <div className="h-4 bg-muted rounded w-32" />
          </TableCell>
          <TableCell>
            <div className="h-4 bg-muted rounded w-24" />
          </TableCell>
          <TableCell>
            <div className="h-4 bg-muted rounded w-36" />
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
        <Users className="h-8 w-8 text-muted-foreground" />
      </div>
      <p className="text-lg font-semibold text-foreground">No owners found</p>
      <p className="text-sm text-muted-foreground mt-1">Get started by adding your first organization owner</p>
    </div>
  );
}

export default function OrganizationOwners() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [owners, setOwners] = useState<Owner[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrgFilter, setSelectedOrgFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setIsLoading(true);
      const [ownerData, orgData] = await Promise.all([getOwners(), getOrganizations()]);
      setOwners(ownerData);
      setOrganizations(orgData);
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

  // ✅ Get organization names from the array
  const getOrgNames = (owner: any) => {
    const ownedOrgs = owner.owned_organizations;
    if (!ownedOrgs || !Array.isArray(ownedOrgs) || ownedOrgs.length === 0) {
      return '-';
    }
    return ownedOrgs.map((org: any) => org.name || org.additionalProp1).join(', ');
  };

  // Filter owners based on search term and role
  const filteredOwners = useMemo(() => {
    return owners.filter((owner: any) => {
      // Only show organization owners here
      const role = (owner.role || '').toLowerCase();
      if (role !== 'org_owner' && role !== 'organization_owner') return false;

      const name = (owner.name || '').toLowerCase();
      const email = (owner.email || '').toLowerCase();
      const mobile = (owner.mobile || '');
      const search = searchTerm.toLowerCase();
      
      const orgMatch = selectedOrgFilter === 'all' || 
        (owner.owned_organizations && owner.owned_organizations.some((org: any) => String(org.id) === String(selectedOrgFilter)));

      return (
        orgMatch &&
        (name.includes(search) ||
        email.includes(search) ||
        mobile.includes(search))
      );
    });
  }, [owners, searchTerm, selectedOrgFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredOwners.length / ITEMS_PER_PAGE);
  const paginatedOwners = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredOwners.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredOwners, currentPage]);

  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(true);
      await deleteOwner(id);
      setOwners(owners.filter((owner) => owner.id !== id));
      toast({
        title: 'Success',
        description: 'Owner deleted successfully',
      });
      setDeleteId(null);
      if (paginatedOwners.length <= 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete owner',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = (isActive: any) => {
    return isActive === true || isActive === 'true'
      ? 'bg-green-100 text-green-800 hover:bg-green-100'
      : 'bg-red-100 text-red-800 hover:bg-red-100';
  };

  return (
    <div className="space-y-6 p-2 sm:p-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Organization Owners</h1>
          <p className="text-muted-foreground mt-2">Manage and oversee all organization owners</p>
        </div>
        <Button
          onClick={() => navigate('/organization-owners/add')}
          // className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Owner
        </Button>
      </div>

      {/* Search and Filter Section */}
      <Card className="border">
        <CardHeader className="pb-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2 relative">
              <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10"
              />
            </div>
            <Select value={selectedOrgFilter} onValueChange={(value) => {
              setSelectedOrgFilter(value);
              setCurrentPage(1);
            }}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by organization" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Organizations</SelectItem>
                {organizations.map((org) => (
                  <SelectItem key={org.id} value={org.id}>
                    {org.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      {/* Table Section */}
      <Card className="border">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Owners List</CardTitle>
          <CardDescription>
            Total: <span className="font-semibold text-foreground">{filteredOwners.length}</span> owners
            {(searchTerm || selectedOrgFilter !== 'all') && ` (filtered from ${owners.length})`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Mobile</TableHead>
                    <TableHead>Organization</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableSkeleton />
                </TableBody>
              </Table>
            </div>
          ) : filteredOwners.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Name</TableHead>
                      <TableHead className="font-semibold">Email</TableHead>
                      <TableHead className="font-semibold">Mobile</TableHead>
                      <TableHead className="font-semibold">Organization</TableHead>
                      <TableHead className="font-semibold">Role</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">Created</TableHead>
                      <TableHead className="text-right font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedOwners.map((owner: any) => (
                      <TableRow key={owner.id} className="hover:bg-muted/50 transition-colors">
                        <TableCell className="font-medium">
                          {owner.name || '-'}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{owner.email || '-'}</TableCell>
                        <TableCell className="text-sm">{owner.mobile || '-'}</TableCell>
                        <TableCell className="text-sm font-medium text-blue-600">
                          {getOrgNames(owner)}
                        </TableCell>
                        <TableCell className="text-sm">
                          <Badge variant="outline" className="capitalize">
                            {formatRole(owner)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusBadge(owner.is_active)}>
                            {owner.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {owner.created_at ? new Date(owner.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          }) : '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/organization-owners/edit/${owner.id}`)}
                              className="hover:bg-blue-100 text-blue-600"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteId(owner.id)}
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

      {/* Delete Confirmation Modal */}
      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Owner</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this owner? This action is permanent and cannot be undone.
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
