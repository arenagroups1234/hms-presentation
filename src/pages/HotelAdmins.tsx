import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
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
import { useToast } from '@/hooks/use-toast';
import { Mail, Phone, Building2, UserCog, Loader2, Trash2, Pencil } from 'lucide-react';
import { getStaff, deleteStaff, Staff, onboardAdmin, getStaffAssignments } from '@/services/staffService';
import { updateUser } from '@/services/userService';
import { getHotels, Hotel } from '@/services/hotelService';
import { getOwners } from '@/services/ownerService';

export default function HotelAdmins() {
  const [staff, setStaff] = useState<any[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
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
    hotelId: '',
    address: '',
    joiningDate: new Date().toISOString().split('T')[0],
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      
      // Get current user role from auth store or localStorage
      const userStr = localStorage.getItem('auth-storage');
      const userRole = userStr ? JSON.parse(userStr).state?.user?.role : null;
      
      const promises: Promise<any>[] = [
        getStaff(),
        getHotels(),
        getStaffAssignments(),
      ];

      // Only add getOwners if the user is a super_admin
      if (userRole === 'super_admin') {
        promises.push(getOwners().catch(err => {
            console.warn('Failed to fetch users from superadmin:', err);
            return [];
        }));
      }

      const [staffData, hotelsData, assignmentData, usersData = []] = await Promise.all(promises);
      
      // Map staff data
      const hotelAdminsFromStaff = staffData
        .filter((s: any) => {
            const roleCode = s.role_code || (s.role && (s.role.code || s.role.name)) || '';
            return roleCode.toUpperCase() === 'hotel_admin';
        })
        .map((s: any) => ({
          ...s,
          name: s.user?.name || 'N/A', 
          email: s.user?.email || 'N/A',
          is_staff_entry: true
        }));

      // Map users data (who have hotel_admin role but might not be in staff table yet)
      const hotelAdminsFromUsers = usersData
        .filter((u: any) => {
          const roleCode = u.role || '';
          return roleCode.toUpperCase() === 'hotel_admin';
        })
        // Avoid duplicates if user is already in staff list
        .filter((u: any) => !hotelAdminsFromStaff.some((s: any) => s.user?.id === u.id))
        .map((u: any) => ({
          id: u.id,
          user: u,
          name: u.name,
          email: u.email,
          role_code: u.role,
          is_staff_entry: false
        }));
      
      setStaff([...hotelAdminsFromStaff, ...hotelAdminsFromUsers]);
      setHotels(hotelsData);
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
      key: 'hotel',
      header: 'Assigned Hotel',
      cell: (admin) => {
        const assignment = assignments.find(a => a.staff === admin.id || (a.staff && a.staff.id === admin.id));
        const hotelName = assignment?.hotel_name || (assignment?.hotel && (assignment.hotel.name || assignment.hotel)) || 'Not Assigned';
        return (
          <div className="flex items-center gap-2 text-blue-600 font-medium">
            <Building2 className="h-4 w-4" />
            <span>{hotelName}</span>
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
        hotelId: '', address: '', 
        joiningDate: new Date().toISOString().split('T')[0] 
    });
    setIsModalOpen(true);
  };

  const handleEdit = (admin: any) => {
    const assignment = assignments.find(a => a.staff === admin.id || (a.staff && a.staff.id === admin.id));
    const hId = assignment?.hotel?.id || assignment?.hotel || '';
    setEditingStaff(admin);
    setFormState({
      name: admin.user?.name || '',
      email: admin.user?.email || '',
      mobile: admin.user?.mobile || '',
      password: '',
      hotelId: hId,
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
      if (!formState.email || !formState.name || (!editingStaff && !formState.hotelId)) {
        toast({ title: 'Validation Error', description: 'Please fill required fields', variant: 'destructive' });
        return;
      }

      setIsSubmitting(true);

      if (editingStaff) {
        await updateUser(editingStaff.user.id, {
          name: formState.name,
          email: formState.email,
          mobile: formState.mobile,
        });
        toast({ title: 'Admin updated' });
      } else {
        // --- Unified Onboarding ---
        await onboardAdmin({
          email: formState.email,
          name: formState.name,
          mobile: formState.mobile,
          password: formState.password || 'Password@123',
          role_code: 'hotel_admin',
          branch_id: formState.hotelId,
          joining_date: formState.joiningDate,
          address: formState.address
        });

        toast({ title: 'Success', description: 'Hotel Administrator onboarded successfully' });
      }

      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      console.error('Submit Error:', error);
      toast({ 
        title: 'Onboarding Failed', 
        description: error.response?.data?.detail || error.message || 'Error occurred', 
        variant: 'destructive' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotel Administrators"
        description="Unified onboarding for property managers"
        action={{ label: 'Onboard Admin', onClick: handleAdd, icon: <UserCog className="h-4 w-4 mr-2" /> }}
      />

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
                <Label>Select Hotel Branch *</Label>
                <Select value={formState.hotelId} onValueChange={(val) => setFormState({...formState, hotelId: val})}>
                  <SelectTrigger><SelectValue placeholder="Choose branch" /></SelectTrigger>
                  <SelectContent>
                    {hotels.map((h) => <SelectItem key={h.id} value={h.id!}>{h.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Joining Date</Label>
                  <Input type="date" value={formState.joiningDate} onChange={(e) => setFormState({...formState, joiningDate: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Staff Address</Label>
                  <Input value={formState.address} onChange={(e) => setFormState({...formState, address: e.target.value})} placeholder="e.g. Mumbai Main Branch" />
                </div>
              </div>
            </>
          )}
        </div>
      </ModalForm>
    </div>
  );
}
