import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Mail, 
  Phone, 
  Building2, 
  UserCog, 
  Loader2, 
  Trash2, 
  Pencil, 
  Plus, 
  Calendar, 
  MapPin, 
  ShieldCheck, 
  Users 
} from 'lucide-react';
import { getStaff, deleteStaff, onboardAdmin, getStaffAssignments } from '@/services/staffService';
import { updateUser } from '@/services/userService';
import { getHotels, Hotel } from '@/services/hotelService';
import { useAuthStore } from '@/stores/authStore';
import {motion} from 'framer-motion'

export default function HotelAdmins() {
  const { user } = useAuthStore();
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
      const [staffData, hotelsData, assignmentData] = await Promise.all([
        getStaff(),
        getHotels(),
        getStaffAssignments(),
      ]);
      
      const hotelAdmins = staffData
        .filter((s: any) => {
            const role = (s.permission_role || s.role_name || (typeof s.role === 'object' ? s.role?.name : '') || '').toString().toUpperCase();
            return role.includes('HOTEL ADMIN') || role.includes('HOTEL_ADMIN');
        })
        .map((admin: any) => ({
          ...admin,
          name: admin.user_name || admin.user?.name || admin.name || (typeof admin.user === 'object' ? admin.user?.username : '') || 'N/A',
          email: admin.user_email || admin.user?.email || admin.email || 'N/A',
          mobile: admin.phone || admin.mobile || admin.phone_number || admin.user?.mobile || admin.user?.phone || admin.user?.phone_number || 'N/A',
        }));
      
      setStaff(hotelAdmins);
      setHotels(hotelsData);
      setAssignments(assignmentData);
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to fetch administrative data', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const columns: Column<any>[] = [
    {
      key: 'name',
      header: 'Administrator',
      cell: (admin) => (
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center font-black text-indigo-600 text-lg">
            {(admin.name || 'U').charAt(0)}
          </div>
          <div>
            <p className="font-black text-slate-800 leading-none mb-1.5">{admin.name}</p>
            <Badge variant="outline" className="font-mono text-[10px] uppercase border-slate-200 text-slate-400">
              {admin.staff_code || 'PROVISIONAL'}
            </Badge>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Communication',
      cell: (admin) => (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <Mail className="h-3.5 w-3.5 text-slate-400" /> {admin.email}
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Phone className="h-3.5 w-3.5 text-slate-300" /> {admin.mobile || 'N/A'}
          </div>
        </div>
      ),
    },
    {
      key: 'hotel',
      header: 'Assigned Property',
      cell: (admin) => {
        // Method 1: Check standard assignments array
        const assignment = assignments.find(a => {
            const sId = (typeof a.staff === 'object' && a.staff !== null) ? (a.staff as any).id : a.staff;
            return sId === admin.id;
        });
        
        if (assignment) {
            const hId = (typeof assignment.hotel === 'object' && assignment.hotel !== null) ? (assignment.hotel as any).id : assignment.hotel;
            const hotel = hotels.find(h => h.id === hId);
            if (hotel) return (
                <div className="flex items-center gap-2 text-indigo-600 font-bold bg-indigo-50/50 px-3 py-1.5 rounded-xl border border-indigo-100">
                    <Building2 className="h-4 w-4" />
                    <span className="text-sm">{hotel.name}</span>
                </div>
            );
        }

        // Method 2: Check nested admins array in hotel objects
        const assignedHotel = hotels.find(h => 
          (h as any).admins?.some((a: any) => (a.staff_id === admin.id || a.id === admin.id))
        );
        
        const hotelName = assignedHotel?.name || 'Unassigned';
        
        return (
          <div className="flex items-center gap-2 text-indigo-600 font-bold bg-indigo-50/50 px-3 py-1.5 rounded-xl border border-indigo-100">
            <Building2 className="h-4 w-4" />
            <span className="text-sm">{hotelName}</span>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      cell: (admin) => (
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${admin.is_active ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-400'}`} />
          <span className={`text-xs font-black uppercase tracking-wider ${admin.is_active ? 'text-emerald-600' : 'text-rose-500'}`}>
            {admin.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (admin) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-indigo-50 text-indigo-600" onClick={() => handleEdit(admin)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-rose-50 text-rose-600" onClick={() => handleDelete(admin.id!)}>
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
    if (!window.confirm('Are you sure you want to revoke this administrator access?')) return;
    try {
      await deleteStaff(id);
      toast({ title: 'Access Revoked', description: 'Administrator profile removed.' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleSubmit = async () => {
    try {
      if (!formState.email || !formState.name || (!editingStaff && !formState.hotelId)) {
        toast({ title: 'Missing Info', description: 'Please complete required fields (*)', variant: 'destructive' });
        return;
      }

      setIsSubmitting(true);

      if (editingStaff) {
        await updateUser(editingStaff.user.id, {
          name: formState.name,
          email: formState.email,
          mobile: formState.mobile,
        });
        toast({ title: 'Profile Updated' });
      } else {
        await onboardAdmin({
          email: formState.email,
          name: formState.name,
          mobile: formState.mobile,
          password: formState.password || 'SecurePassword123',
          role_code: 'hotel_admin',
          branch_id: formState.hotelId,
          joining_date: formState.joiningDate,
          address: formState.address
        });
        toast({ title: 'Onboarding Successful', description: 'Hotel Admin account and permissions created.' });
      }

      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      console.error('Submit Error:', error);
      toast({ 
        title: 'Onboarding Failed', 
        description: error.response?.data?.detail || error.message || 'Atomic transaction failed.', 
        variant: 'destructive' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 p-3 lg:p-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-slate-100">Hotel Administrators</h1>
          <p className="text-slate-500 font-medium text-lg dark:text-slate-300">Manage unified onboarding for your property network.</p>
        </div>
        <Button
          onClick={handleAdd}
          className="shadow-md shadow-indigo-100 dark:shadow-indigo-400 transition-all active:scale-95"
        >
          <Plus className="mr-2 h-6 w-6" />
          Onboard New Admin
        </Button>
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={itemVariants}>
          <StatCard title="Total Network Admins" value={staff.length} icon={<UserCog className="h-5 w-5" />} color="indigo" />
        </motion.div>
        <motion.div variants={itemVariants}>            
          <StatCard title="Active Assignments" value={staff.filter(s => s.user?.is_active).length} icon={<ShieldCheck className="h-5 w-5" />} color="emerald" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard title="Properties Covered" value={hotels.length} icon={<Building2 className="h-5 w-5" />} color="blue" />
        </motion.div>
      </motion.div>

      <Card className="border-none shadow-md shadow-slate-200/50 rounded-[1rem] overflow-hidden bg-white">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center p-20">
              <Loader2 className="h-12 w-12 animate-spin text-indigo-600" />
            </div>
          ) : (
            <DataTable data={staff} columns={columns} searchKey="name" />
          )}
        </CardContent>
      </Card>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingStaff ? "Update Administrator" : "Unified Admin Onboarding"}
        description="This atomic request creates a User Account, Staff Profile, and Branch Assignment."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-8 py-4">
          <div className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-indigo-50 text-indigo-600 font-black text-xs">01</span>
                <h3 className="font-black text-slate-800 dark:text-slate-50 text-sm uppercase tracking-tight">Account Credentials</h3>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Full Name *</Label>
                  <Input value={formState.name} onChange={(e) => setFormState({...formState, name: e.target.value})} className="h-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="e.g. Suresh Raina" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Login Email *</Label>
                  <Input type="email" value={formState.email} onChange={(e) => setFormState({...formState, email: e.target.value})} className="h-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="suresh.hotel@example.com" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Mobile Number *</Label>
                  <Input value={formState.mobile} onChange={(e) => setFormState({...formState, mobile: e.target.value})} className="h-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="9876543210" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Password</Label>
                  <Input type="password" value={formState.password} onChange={(e) => setFormState({...formState, password: e.target.value})} className="h-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="Default: SecurePassword123" />
                </div>
             </div>
          </div>

          {!editingStaff && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 font-black text-xs">02</span>
                <h3 className="font-black text-slate-800 dark:text-slate-50 text-sm uppercase tracking-tight">Branch Assignment</h3>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Select Hotel Branch *</Label>
                <Select value={formState.hotelId} onValueChange={(val) => setFormState({...formState, hotelId: val})}>
                  <SelectTrigger className="h-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100">
                    <SelectValue placeholder="Search and choose branch" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl shadow-2xl border-slate-100">
                    {hotels.map((h) => <SelectItem key={h.id} value={h.id!} className="rounded-xl my-1">{h.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Joining Date</Label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-200" />
                    <Input type="date" value={formState.joiningDate} onChange={(e) => setFormState({...formState, joiningDate: e.target.value})} className="h-12 pl-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">On-site Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-200" />
                    <Input value={formState.address} onChange={(e) => setFormState({...formState, address: e.target.value})} className="h-12 pl-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="e.g. Mumbai Main Branch" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ModalForm>
    </div>
  );
}
