import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UserCheck, Mail, Utensils, Loader2, Phone, Trash2, Pencil, Link as LinkIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getStaff, deleteStaff, Staff, onboardAdmin, getStaffAssignments } from '@/services/staffService';
import { updateUser } from '@/services/userService';
import { getRestaurants, Restaurant } from '@/services/restaurantService';
import { getOwners } from '@/services/ownerService';
import { Badge } from '@/components/ui/badge';

export default function RestaurantAdmins() {
  const [staff, setStaff] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);
  const { toast } = useToast();

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    restaurantId: '',
    address: '',
    joiningDate: new Date().toISOString().split('T')[0],
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      
      // Get current user role
      const userStr = localStorage.getItem('auth-storage');
      const userRole = userStr ? JSON.parse(userStr).state?.user?.role : null;

      const promises: Promise<any>[] = [
        getStaff(),
        getRestaurants(),
        getStaffAssignments(),
      ];

      if (userRole === 'super_admin') {
        promises.push(getOwners().catch(err => {
            console.warn('Failed to fetch users from superadmin:', err);
            return [];
        }));
      }

      const [staffData, restaurantsData, assignmentData, usersData = []] = await Promise.all(promises);
      
      // Map staff data
      const restAdminsFromStaff = staffData
        .filter((s: any) => {
            const roleCode = s.role_code || (s.role && (s.role.code || s.role.name)) || '';
            return roleCode.toUpperCase() === 'RESTAURANT_ADMIN';
        })
        .map((s: any) => ({
            ...s,
            name: s.user?.name || 'N/A', 
            email: s.user?.email || 'N/A',
            is_staff_entry: true
        }));

      // Map users data
      const restAdminsFromUsers = usersData
        .filter((u: any) => {
          const roleCode = u.role || '';
          return roleCode.toUpperCase() === 'RESTAURANT_ADMIN';
        })
        // Avoid duplicates
        .filter((u: any) => !restAdminsFromStaff.some((s: any) => s.user?.id === u.id))
        .map((u: any) => ({
          id: u.id,
          user: u,
          name: u.name,
          email: u.email,
          role_code: u.role,
          is_staff_entry: false
        }));
      
      setStaff([...restAdminsFromStaff, ...restAdminsFromUsers]);
      setRestaurants(restaurantsData);
      setAssignments(assignmentData);
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to fetch data', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns: Column<any>[] = [
    {
      key: 'name',
      header: 'Admin Name',
      cell: (admin) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="font-medium text-primary">
              {admin.name !== 'N/A' ? admin.name.split(' ').map((n: string) => n[0]).join('') : 'U'}
            </span>
          </div>
          <div>
            <p className="font-medium">{admin.name}</p>
            <p className="text-xs text-muted-foreground">{admin.staff_code || 'No Code'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Contact Info',
      cell: (admin) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Mail className="h-3 w-3" /> {admin.email}
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Phone className="h-3 w-3" /> {admin.user?.mobile || 'N/A'}
          </div>
        </div>
      ),
    },
    {
      key: 'restaurant',
      header: 'Assigned Restaurant',
      cell: (admin) => {
        const assignment = assignments.find(a => a.staff === admin.id || (a.staff && a.staff.id === admin.id));
        const restName = assignment?.restaurant_name || (assignment?.restaurant && (assignment.restaurant.name || assignment.restaurant)) || null;
        
        if (!restName) return <Badge variant="outline" className="text-slate-400">Not Assigned</Badge>;

        return (
          <div className="flex items-center gap-2 text-pink-600 font-medium">
            <Utensils className="h-4 w-4" />
            <span>{restName}</span>
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: '',
      cell: (admin) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-blue-500" onClick={() => handleEdit(admin)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(admin.id!)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const handleAdd = () => {
    setEditingStaff(null);
    setFormState({ 
        name: '', email: '', mobile: '', password: '', 
        restaurantId: '', address: '', 
        joiningDate: new Date().toISOString().split('T')[0] 
    });
    setIsModalOpen(true);
  };

  const handleEdit = (admin: any) => {
    const assignment = assignments.find(a => a.staff === admin.id || (a.staff && a.staff.id === admin.id));
    const rId = assignment?.restaurant?.id || assignment?.restaurant || '';
    setEditingStaff(admin);
    setFormState({
      name: admin.user?.name || '',
      email: admin.user?.email || '',
      mobile: admin.user?.mobile || '',
      password: '',
      restaurantId: rId,
      address: admin.address || '',
      joiningDate: admin.joining_date || new Date().toISOString().split('T')[0],
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await deleteStaff(id);
      toast({ title: 'Deleted' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleSubmit = async () => {
    try {
      if (!formState.email || !formState.name || (!editingStaff && !formState.restaurantId)) {
        toast({ title: 'Validation Error', description: 'Missing fields', variant: 'destructive' });
        return;
      }

      setIsSubmitting(true);

      if (editingStaff) {
        await updateUser(editingStaff.user.id, {
          name: formState.name,
          email: formState.email,
          mobile: formState.mobile,
        });
        toast({ title: 'Admin details updated' });
      } else {
        // --- Unified Onboarding ---
        await onboardAdmin({
          email: formState.email,
          name: formState.name,
          mobile: formState.mobile,
          password: formState.password || 'Password@123',
          role_code: 'RESTAURANT_ADMIN',
          branch_id: formState.restaurantId,
          joining_date: formState.joiningDate,
          address: formState.address
        });

        toast({ title: 'Success', description: 'Restaurant Administrator onboarded successfully' });
      }

      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      console.error(error);
      const errorMsg = error.response?.data?.detail || error.message || 'Operation failed';
      toast({ title: 'Operation Failed', description: errorMsg, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Restaurant Admins"
        description="Unified onboarding for outlet managers"
        action={{ label: 'Onboard Admin', onClick: handleAdd }}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <StatCard title="Total Admins" value={staff.length} icon={<UserCheck className="h-5 w-5 text-primary" />} />
        <StatCard title="Active Admins" value={staff.filter(s => s.is_active !== false).length} icon={<UserCheck className="h-5 w-5 text-green-500" />} />
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <DataTable data={staff} columns={columns} searchKey="name" />
      )}

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingStaff ? "Edit Admin" : "Onboard New Admin"}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input value={formState.name} onChange={(e) => setFormState({...formState, name: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label>Email *</Label>
              <Input type="email" value={formState.email} onChange={(e) => setFormState({...formState, email: e.target.value})} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Mobile *</Label>
              <Input value={formState.mobile} onChange={(e) => setFormState({...formState, mobile: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label>Temporary Password</Label>
              <Input type="password" value={formState.password} onChange={(e) => setFormState({...formState, password: e.target.value})} placeholder="Default: Password@123" />
            </div>
          </div>

          {!editingStaff && (
            <>
              <div className="space-y-2">
                <Label>Select Restaurant Outlet *</Label>
                <Select value={formState.restaurantId} onValueChange={(val) => setFormState({...formState, restaurantId: val})}>
                  <SelectTrigger><SelectValue placeholder="Choose outlet" /></SelectTrigger>
                  <SelectContent>
                    {restaurants.map((r) => <SelectItem key={r.id} value={r.id!}>{r.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Joining Date</Label>
                  <Input type="date" value={formState.joiningDate} onChange={(e) => setFormState({...formState, joiningDate: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Staff Area/Address</Label>
                  <Input value={formState.address} onChange={(e) => setFormState({...formState, address: e.target.value})} placeholder="e.g. Food Court Area" />
                </div>
              </div>
            </>
          )}
        </div>
      </ModalForm>
    </div>
  );
}
