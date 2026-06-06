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
import {motion} from 'framer-motion'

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
      return <Badge variant="outline" className="text-slate-400 font-medium">No Org</Badge>;
    }
    return (
      <div className="flex flex-wrap gap-1">
        {ownedOrgs.map((org: any) => (
          <Badge key={org.id} className="bg-blue-50 text-blue-700 dark:hover:text-white border-blue-100 font-bold rounded-lg px-2">
            {org.name || 'Unknown'}
          </Badge>
        ))}
      </div>
    );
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

  return (
    <div className="space-y-6 p-2 sm:p-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-slate-100">Organization Owners</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">Manage and oversee all the primary stakeholders of your organizations.</p>
        </div>
        <Button
          onClick={() => navigate('/organization-owners/add')}
          // className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="mr-2 h-6 w-6" />
          Add Owner
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Search and Filters Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-md shadow-slate-200/50  rounded-[2rem] overflow-hidden ">
            <CardHeader className="pb-4">
              <CardTitle className="!text-sm font-black uppercase tracking-widest text-slate-400">Filter & Search</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  placeholder="Filter by name, email..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-12 pl-12 rounded-xl border-slate-100 font-medium"
                />
              </div>
              <Select value={selectedOrgFilter} onValueChange={(value) => {
                setSelectedOrgFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="h-12 rounded-xl  font-medium">
                  <SelectValue placeholder="Filter by organization" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="all">All Organizations</SelectItem>
                  {organizations.map((org) => (
                    <SelectItem key={org.id} value={org.id}>
                      {org.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md shadow-slate-200/50  rounded-[2rem] overflow-hidden  p-6">
            <div className="space-y-4">
              <motion.div initial={{y:20, opacity:0}} animate={{y:0,opacity:1}} transition={{duration:0.3,delay:0.15}} className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-200 border border-indigo-100">
                <p className="dark:text-indigo-800 text-indigo-600 font-black text-2xl">{owners.length}</p>
                <p className="dark:text-indigo-600 text-indigo-400 text-xs font-bold uppercase tracking-wider mt-1">Total Owners</p>
              </motion.div>
              <motion.div initial={{y:20, opacity:0}} animate={{y:0,opacity:1}} transition={{duration:0.3,delay:0.3}} className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-200 border border-emerald-100">
                <p className="dark:text-emerald-800 text-emerald-600 font-black text-2xl">{owners.filter(o => o.is_active).length}</p>
                <p className="dark:text-emerald-600 text-emerald-400 text-xs font-bold uppercase tracking-wider mt-1">Active Status</p>
              </motion.div>
            </div>
          </Card>
        </div>

        {/* Table Content */}
        <div className="lg:col-span-3">
          <Card className="border-none shadow-md shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white">
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-10">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-none hover:bg-transparent">
                        <TableHead>Name</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Organization</TableHead>
                        <TableHead>Status</TableHead>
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
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50/50 dark:bg-slate-800 border-b border-slate-100 hover:bg-slate-50/50">
                        <TableHead className="py-6 px-8 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200">Owner Details</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200">Contact Info</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200">Owned Entities</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200">Status</TableHead>
                        <TableHead className="py-6 px-8 text-right text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200">Control</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedOwners.map((owner: any) => (
                        <TableRow key={owner.id} className="group hover:bg-slate-50/80 dark:bg-slate-900 transition-all border-b border-slate-50 last:border-none">
                          <TableCell className="py-6 px-8">
                            <div className="flex items-center gap-4">
                              <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-slate-400 text-lg group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                                {owner.name?.charAt(0) || 'U'}
                              </div>
                              <div>
                                <p className="font-black text-slate-800 dark:text-slate-200 leading-none mb-1.5">{owner.name}</p>
                                <Badge variant="outline" className="text-[10px] uppercase font-black tracking-widest text-slate-400 border-slate-200">
                                  {formatRole(owner)}
                                </Badge>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-6">
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">{owner.email}</p>
                              <p className="text-xs font-medium text-slate-400">{owner.mobile || '-'}</p>
                            </div>
                          </TableCell>
                          <TableCell className="py-6 ">{getOrgNames(owner)}</TableCell>
                          <TableCell className="py-6">
                            <div className="flex items-center gap-2">
                              {owner.is_active ? (
                                <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                              ) : (
                                <div className="h-2 w-2 rounded-full bg-rose-400" />
                              )}
                              <span className={`text-xs font-black uppercase tracking-wider ${owner.is_active ? 'text-emerald-600' : 'text-rose-500'}`}>
                                {owner.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-6 px-8 text-right">
                            <div className="flex gap-2 justify-end ">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate(`/organization-owners/edit/${owner.id}`)}
                                className="h-10 w-10 rounded-xl dark:hover:bg-indigo-600/50 hover:bg-indigo-50 text-indigo-600"
                              >
                                <Pencil className="h-5 w-5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeleteId(owner.id)}
                                className="h-10 w-10 rounded-xl dark:hover:bg-rose-600/50 hover:bg-rose-50 text-rose-600"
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
                    Showing <span className="text-slate-900">{paginatedOwners.length}</span> of <span className="text-slate-900">{filteredOwners.length}</span>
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
