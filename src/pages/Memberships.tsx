import { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Eye, 
  Search, 
  Loader2, 
  ShieldCheck, 
  Building2, 
  Mail, 
  CheckCircle2, 
  XCircle,
  MoreVertical
} from 'lucide-react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  getMemberships, 
  createMembership, 
  updateMembership, 
  deleteMembership,
  Membership 
} from '@/services/membershipService';
import { getOrganizations } from '@/services/organizationService';
import { getRoles } from '@/services/roleService';
import { Organization } from '@/types/organization';
import { RoleDefinition } from '@/types/role';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import {motion} from 'framer-motion'

export default function Memberships() {
  const { toast } = useToast();
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingMembership, setEditingMembership] = useState<Membership | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Membership>({
    organization: '',
    user: '',
    role: '',
    is_active: true,
    is_deleted: false,
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setIsLoading(true);
      const [membersData, orgsData, rolesData] = await Promise.all([
        getMemberships(),
        getOrganizations(),
        getRoles()
      ]);
      setMemberships(membersData);
      setOrganizations(orgsData);
      setRoles(rolesData);
    } catch (error: any) {
      console.error("Fetch Error:", error.response?.data || error.message);
      toast({ 
        title: "Error", 
        description: "Failed to load management data from server", 
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (membership?: Membership) => {
    if (membership) {
      setEditingMembership(membership);
      setFormData({
        organization: membership.organization,
        user: membership.user,
        role: membership.role,
        is_active: membership.is_active,
        is_deleted: membership.is_deleted,
      });
    } else {
      setEditingMembership(null);
      setFormData({
        organization: '',
        user: '',
        role: '',
        is_active: true,
        is_deleted: false,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.organization || !formData.user || !formData.role) {
      toast({ title: "Validation Error", description: "All ID fields are required", variant: "destructive" });
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Clean payload: only send what the API expects
      const payload = {
        organization: formData.organization,
        user: formData.user,
        role: formData.role,
        is_active: formData.is_active,
        is_deleted: formData.is_deleted
      };

      if (editingMembership?.id) {
        await updateMembership(editingMembership.id, payload);
        toast({ title: "Success", description: "Membership updated successfully" });
      } else {
        await createMembership(payload as any);
        toast({ title: "Success", description: "Membership created successfully" });
      }
      setIsModalOpen(false);
      const updated = await getMemberships();
      setMemberships(updated);
    } catch (error: any) {
      console.error("Submit Error:", error.response?.data || error.message);
      
      // Extract specific field errors (e.g. { "user": ["Invalid UUID"] })
      const serverErrors = error.response?.data;
      let errorMsg = "Please verify the data provided";
      
      if (serverErrors && typeof serverErrors === 'object') {
        errorMsg = Object.entries(serverErrors)
          .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
          .join(' | ');
      }

      toast({ 
        title: "Operation failed", 
        description: errorMsg, 
        variant: "destructive" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setIsSubmitting(true);
      await deleteMembership(deleteId);
      toast({ title: "Success", description: "Membership deleted" });
      setMemberships(memberships.filter(m => m.id !== deleteId));
      setDeleteId(null);
    } catch (error) {
      toast({ title: "Error", description: "Delete operation failed", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredMemberships = useMemo(() => {
    return memberships.filter(m => 
      m.organization_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.user.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [memberships, searchTerm]);

  return (
    <div className="space-y-6 p-6">
      <PageHeader 
        title="Membership Management" 
        description="Connect users to organizations with specific roles and permissions."
        action={{
          label: "Add Membership",
          onClick: () => handleOpenModal(),
          icon: <Plus className="h-4 w-4" />
        }}
      />

      <Card className="border-none shadow-sm rounded-3xl overflow-hidden">
        <CardHeader className="bg-white dark:bg-slate-800 pb-3">
          <div className="flex items-center gap-4 relative max-w-md">
            <Search className="absolute left-3 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search by organization or email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 rounded-2xl border-slate-100  focus-visible:ring-blue-500"
            />
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-none dark:bg-slate-800">
                    <TableHead className="font-bold text-slate-500 uppercase text-[11px] tracking-widest">Organization</TableHead>
                    <TableHead className="font-bold text-slate-500 uppercase text-[11px] tracking-widest">User</TableHead>
                    <TableHead className="font-bold text-slate-500 uppercase text-[11px] tracking-widest">Role</TableHead>
                    <TableHead className="font-bold text-slate-500 uppercase text-[11px] tracking-widest">Status</TableHead>
                    <TableHead className="font-bold text-slate-500 uppercase text-[11px] tracking-widest text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMemberships.map((membership) => (
                    <TableRow key={membership.id} className="group border-b border-slate-50 hover:bg-slate-50/50 dark:hover:bg-slate-700 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 dark:text-white">{membership.organization_name || 'Organization'}</span>
                            <span className="text-[10px] font-mono text-slate-400 dark:group-hover:text-slate-200">{membership.organization.split('-')[0]}...</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-full bg-slate-100 text-slate-500">
                            <Mail className="h-3 w-3" />
                          </div>
                          <span className="font-medium text-slate-600 group-hover:text-slate-200">{membership.user_email || membership.user}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-100 rounded-lg flex items-center gap-1 w-fit">
                          <ShieldCheck className="h-3 w-3" />
                          {membership.role_name || 'Member'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn(
                          "rounded-full px-3",
                          membership.is_active ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : "bg-slate-100 text-slate-500 hover:bg-slate-100"
                        )}>
                          {membership.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 ">
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-blue-600 dark:group-hover:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-600/80">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-amber-600 dark:group-hover:text-slate-300 hover:bg-amber-50 dark:hover:bg-amber-600/80"
                            onClick={() => handleOpenModal(membership)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-600 dark:group-hover:text-slate-300  hover:bg-red-50 dark:hover:bg-red-600/80"
                            onClick={() => setDeleteId(membership.id!)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredMemberships.length === 0 && !isLoading && (
                <div className="text-center py-20 text-slate-400">
                  <ShieldCheck className="h-12 w-12 mx-auto mb-4 opacity-10" />
                  <p className="font-medium">No memberships found matching your search.</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal Form */}
      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingMembership ? "Edit Membership" : "Add Membership"}
        description="Define the relationship between a user and an organization."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
        className="max-w-md"
      >
        <div className="space-y-5 pt-4">
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase text-slate-400">Organization *</Label>
            <Select 
              value={formData.organization} 
              onValueChange={(val) => setFormData({...formData, organization: val})}
            >
              <SelectTrigger className="rounded-xl border-slate-200">
                <SelectValue placeholder="Select Organization" />
              </SelectTrigger>
              <SelectContent>
                {organizations.map(org => (
                  <SelectItem key={org.id} value={org.id}>{org.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase text-slate-400">User ID / Email *</Label>
            <Input 
              placeholder="UUID of the user" 
              value={formData.user} 
              onChange={(e) => setFormData({...formData, user: e.target.value})}
              className="rounded-xl border-slate-200"
            />
            <p className="text-[10px] text-slate-400">Enter the unique identifier for the user account.</p>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase text-slate-400">Role *</Label>
            <Select 
              value={formData.role} 
              onValueChange={(val) => setFormData({...formData, role: val})}
            >
              <SelectTrigger className="rounded-xl border-slate-200">
                <SelectValue placeholder="Select Role" />
              </SelectTrigger>
              <SelectContent>
                {roles.map(role => (
                  <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-4 pt-2">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-700">Active Status</span>
                <span className="text-[10px] text-slate-500">Allow user to access the organization.</span>
              </div>
              <Switch 
                checked={formData.is_active} 
                onCheckedChange={(val) => setFormData({...formData, is_active: val})} 
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50/30 rounded-2xl border border-red-100">
              <div className="flex flex-col">
                <span className="text-sm font-bold text-red-700">Soft Deleted</span>
                <span className="text-[10px] text-red-500">Mark membership as deleted but keep logs.</span>
              </div>
              <Switch 
                checked={formData.is_deleted} 
                onCheckedChange={(val) => setFormData({...formData, is_deleted: val})} 
              />
            </div>
          </div>
        </div>
      </ModalForm>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent className="rounded-3xl border-none shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold">Remove Membership?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-500">
              This will revoke the user's access to this organization. This action can be undone by editing the membership status later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="rounded-xl border-slate-200 font-bold">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="rounded-xl bg-red-600 hover:bg-red-700 font-bold"
            >
              Confirm Removal
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
