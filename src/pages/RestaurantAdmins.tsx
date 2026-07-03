import { useState, useEffect } from 'react';
import { cn } from "@/lib/utils";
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
  UserCheck, 
  Mail, 
  Utensils, 
  Loader2, 
  Phone, 
  Trash2, 
  Pencil, 
  Plus, 
  Calendar, 
  MapPin, 
  ShieldCheck, 
  ShoppingBag,
  ChevronLeft
} from 'lucide-react';
import { getStaff, deleteStaff, onboardAdmin, getStaffAssignments } from '@/services/staffService';
import { updateUser } from '@/services/userService';
import { getRestaurants, Restaurant } from '@/services/restaurantService';
import { useAuthStore } from '@/stores/authStore';
import {motion} from 'framer-motion'

export default function RestaurantAdmins() {
  const { user } = useAuthStore();
  const [staff, setStaff] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);
  const { toast } = useToast();

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    restaurantId: '',
    address: '',
    joiningDate: new Date().toISOString().split('T')[0],
    is_active: true,
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [staffData, restaurantsData, assignmentData] = await Promise.all([
        getStaff(),
        getRestaurants(),
        getStaffAssignments(),
      ]);
      
      const restAdmins = staffData
        .filter((s: any) => {
            const role = (s.permission_role || s.role_name || (typeof s.role === 'object' ? s.role?.name : '') || '').toString().toUpperCase();
            return role.includes('RESTAURANT ADMIN') || role.includes('RESTAURANT_ADMIN') || role.includes('REST_ADMIN');
        })
        .map((admin: any) => ({
          ...admin,
          name: admin.user_name || admin.user?.name || admin.name || (typeof admin.user === 'object' ? admin.user?.username : '') || 'N/A',
          email: admin.user_email || admin.user?.email || admin.email || 'N/A',
          mobile: admin.phone || admin.mobile || admin.phone_number || admin.user?.mobile || admin.user?.phone || admin.user?.phone_number || 'N/A',
          is_active: admin.user?.is_active ?? admin.is_active,
        }));
      
      setStaff(restAdmins);
      setRestaurants(restaurantsData);
      setAssignments(assignmentData);
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to fetch restaurant administrative data', variant: 'destructive' });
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
      header: 'Administrator',
      cell: (admin) => (
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-pink-50 flex items-center justify-center font-black text-pink-600 text-lg">
            {(admin.name || 'U').charAt(0)}
          </div>
          <div>
            <p className="font-black text-foreground leading-none mb-1.5">{admin.name}</p>
            <Badge variant="outline" className="font-mono text-[10px] uppercase border-border text-slate-400">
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
      key: 'restaurant',
      header: 'Assigned Outlet',
      cell: (admin) => {
        const assignment = assignments.find(a => a.staff === admin.id || (a.staff && a.staff.id === admin.id));
        const restId = assignment?.restaurant?.id || assignment?.restaurant;
        const restaurant = restaurants.find(r => r.id === restId);
        const restName = restaurant?.name || assignment?.restaurant_name || 'Unassigned';
        
        return (
          <div className="flex items-center gap-2 text-pink-600 font-bold bg-pink-50/50 px-3 py-1.5 rounded-xl border border-pink-100">
            <Utensils className="h-4 w-4" />
            <span className="text-sm">{restName}</span>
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
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-pink-50 text-pink-600" onClick={() => handleEdit(admin)}>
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
    setFormErrors({});
    setFormState({ 
        name: '', email: '', mobile: '', password: '', 
        restaurantId: '', address: '', 
        joiningDate: new Date().toISOString().split('T')[0],
        is_active: true,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (admin: any) => {
    const assignment = assignments.find(a => a.staff === admin.id || (a.staff && a.staff.id === admin.id));
    const rId = assignment?.restaurant?.id || assignment?.restaurant || '';
    setEditingStaff(admin);
    setFormErrors({});
    setFormState({
      name: admin.user?.name || admin.name || '',
      email: admin.user?.email || admin.email || '',
      mobile: admin.user?.mobile || admin.mobile || '',
      password: '',
      restaurantId: rId,
      address: admin.address || '',
      joiningDate: admin.joining_date || new Date().toISOString().split('T')[0],
      is_active: admin.is_active,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to revoke this restaurant administrator access?')) return;
    try {
      await deleteStaff(id);
      toast({ title: 'Access Revoked', description: 'Administrator profile removed.' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    if (!formState.name) {
      newErrors.name = 'Full Name is required';
    } else if (formState.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formState.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[\w.+-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/.test(formState.email)) {
      newErrors.email = 'Invalid email address';
    }

    if (!formState.mobile) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formState.mobile)) {
      newErrors.mobile = 'Mobile number must be exactly 10 digits';
    }

    if (!editingStaff && !formState.restaurantId) {
      newErrors.restaurantId = 'Restaurant assignment is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      const firstError = Object.values(newErrors)[0];
      toast({ title: 'Validation Error', description: firstError, variant: 'destructive' });
      return;
    }

    setFormErrors({});
    try {
      setIsSubmitting(true);

      if (editingStaff) {
        await updateUser(editingStaff.user?.id || editingStaff.user_id, {
          name: formState.name,
          email: formState.email,
          mobile: formState.mobile,
          is_active: formState.is_active,
        });
        toast({ title: 'Profile Updated' });
      } else {
        await onboardAdmin({
          email: formState.email,
          name: formState.name,
          mobile: formState.mobile,
          password: formState.password || 'SecurePassword123',
          role_code: 'restaurant_admin',
          branch_id: formState.restaurantId,
          joining_date: formState.joiningDate,
          address: formState.address,
          is_active: formState.is_active,
        });
        toast({ title: 'Onboarding Successful', description: 'Restaurant Admin account and permissions created.' });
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
  

  if (isModalOpen) {
    return (
      <div className="space-y-6 p-4 sm:p-6 bg-white min-h-screen animate-fade-in">
        <div className="flex items-center gap-4 bg-white p-4 rounded-xl border-b border-slate-100 mb-6">
          <Button variant="ghost" size="icon" onClick={() => setIsModalOpen(false)} className="rounded-full h-10 w-10 border border-slate-200">
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
              {editingStaff ? "Update Administrator" : "Unified Restaurant Onboarding"}
            </h1>
            <p className="text-slate-500 text-xs font-semibold">This atomic request creates a User Account, Staff Profile, and Branch Assignment.</p>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6 max-w-5xl">
          <div className="space-y-8 py-4 bg-white">
            <div className="space-y-6">
               <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                  <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-pink-50 text-pink-600 font-black text-xs">01</span>
                  <h3 className="font-black text-foreground dark:text-slate-100 text-sm uppercase tracking-tight">Account Credentials</h3>
               </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Full Name *</Label>
                    <Input 
                      value={formState.name} 
                      onChange={(e) => setFormState({...formState, name: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20)})} 
                      maxLength={20}
                      className={cn("h-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-200", formErrors.name ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-200")} 
                      placeholder="e.g. Rahul Dravid" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Login Email *</Label>
                    <Input 
                      type="email" 
                      value={formState.email} 
                      onChange={(e) => setFormState({...formState, email: e.target.value})} 
                      className={cn("h-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-200", formErrors.email ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-200")} 
                      placeholder="rahul.resto@example.com" 
                    />
                  </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Mobile Number *</Label>
                    <Input 
                      value={formState.mobile} 
                      onChange={(e) => setFormState({...formState, mobile: e.target.value.replace(/\D/g, '').slice(0, 10)})} 
                      maxLength={10}
                      className={cn("h-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-200", formErrors.mobile ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-200")} 
                      placeholder="9988776655" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Password</Label>
                    <Input type="password" value={formState.password} onChange={(e) => setFormState({...formState, password: e.target.value})} className="h-12 rounded-xl bg-muted/50 border-slate-200" placeholder="Default: SecurePassword123" />
                  </div>
               </div>
               <div className="flex items-center gap-4 pt-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Account Status</Label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={formState.is_active} 
                      onChange={(e) => setFormState({...formState, is_active: e.target.checked})}
                      className="h-4 w-4 rounded border-border text-pink-600 focus:ring-pink-600"
                    />
                    <span className="text-sm font-bold text-slate-700">{formState.is_active ? 'Active' : 'Inactive'}</span>
                  </div>
               </div>
            </div>

            {!editingStaff && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                  <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 font-black text-xs">02</span>
                  <h3 className="font-black text-foreground dark:text-slate-100 text-sm uppercase tracking-tight">Outlet Assignment</h3>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Select Restaurant Outlet *</Label>
                  <Select value={formState.restaurantId} onValueChange={(val) => setFormState({...formState, restaurantId: val})}>
                    <SelectTrigger className="h-12 rounded-xl bg-muted/50 border-slate-200">
                      <SelectValue placeholder="Search and choose outlet" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl shadow-2xl border-slate-200 bg-white">
                      {restaurants.map((r) => <SelectItem key={r.id} value={r.id!} className="rounded-xl my-1">{r.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Joining Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                      <Input type="date" value={formState.joiningDate} onChange={(e) => setFormState({...formState, joiningDate: e.target.value})} className="h-12 pl-12 rounded-xl bg-muted/50 border-slate-200" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Outlet Area/Address</Label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                      <Input value={formState.address} onChange={(e) => setFormState({...formState, address: e.target.value})} className="h-12 pl-12 rounded-xl bg-muted/50 border-slate-200 dark:placeholder:text-slate-200" placeholder="e.g. Food Court Area" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
            <Button 
              onClick={handleSubmit} 
              disabled={isSubmitting}
              className="bg-[#2d2d2d] hover:bg-[#3d3d3d] text-white font-bold rounded-xl px-8 h-11 text-sm shadow-md"
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
            <Button 
              variant="outline"
              onClick={() => setIsModalOpen(false)} 
              disabled={isSubmitting}
              className="bg-white hover:bg-slate-50 border border-slate-200 rounded-xl px-8 h-11 text-sm"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-3 lg:p-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight text-foreground dark:text-slate-100">Restaurant Admins</h1>
          <p className="text-muted-foreground dark:text-slate-300 font-medium text-lg">Manage unified onboarding for your outlet network.</p>
        </div>
        <Button
          onClick={handleAdd}
          className="shadow-md dark:shadow-indigo-400 transition-all active:scale-95"
        >
          <Plus className="mr-2 h-6 w-6" />
          Onboard New Admin
        </Button>
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={itemVariants}>
          <StatCard title="Total Network Admins" value={staff.length} icon={<UserCheck className="h-5 w-5" />} color="pink" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard title="Active Assignments" value={staff.filter(s => s.user?.is_active).length} icon={<ShieldCheck className="h-5 w-5" />} color="emerald" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard title="Outlets Covered" value={restaurants.length} icon={<ShoppingBag className="h-5 w-5" />} color="rose" />
        </motion.div>
      </motion.div>

      <Card className="border-none shadow-md shadow-slate-200/50 rounded-[1rem] overflow-hidden bg-card">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center p-20">
              <Loader2 className="h-12 w-12 animate-spin text-pink-600" />
            </div>
          ) : (
            <DataTable data={staff} columns={columns} searchKey="name" />
          )}
        </CardContent>
      </Card>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingStaff ? "Update Administrator" : "Unified Restaurant Onboarding"}
        description="This atomic request creates a User Account, Staff Profile, and Branch Assignment."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-8 py-4">
          <div className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-pink-50 text-pink-600 font-black text-xs">01</span>
                <h3 className="font-black text-foreground dark:text-slate-100 text-sm uppercase tracking-tight">Account Credentials</h3>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Full Name *</Label>
                  <Input 
                    value={formState.name} 
                    onChange={(e) => setFormState({...formState, name: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20)})} 
                    maxLength={20}
                    className={cn("h-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-200", formErrors.name ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-100")} 
                    placeholder="e.g. Rahul Dravid" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Login Email *</Label>
                  <Input 
                    type="email" 
                    value={formState.email} 
                    onChange={(e) => setFormState({...formState, email: e.target.value})} 
                    className={cn("h-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-200", formErrors.email ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-100")} 
                    placeholder="rahul.resto@example.com" 
                  />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Mobile Number *</Label>
                  <Input 
                    value={formState.mobile} 
                    onChange={(e) => setFormState({...formState, mobile: e.target.value.replace(/\D/g, '').slice(0, 10)})} 
                    maxLength={10}
                    className={cn("h-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-200", formErrors.mobile ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-100")} 
                    placeholder="9988776655" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Password</Label>
                  <Input type="password" value={formState.password} onChange={(e) => setFormState({...formState, password: e.target.value})} className="h-12 rounded-xl bg-muted/50 border-slate-100" placeholder="Default: SecurePassword123" />
                </div>
             </div>
             <div className="flex items-center gap-4 pt-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Account Status</Label>
                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    checked={formState.is_active} 
                    onChange={(e) => setFormState({...formState, is_active: e.target.checked})}
                    className="h-4 w-4 rounded border-border text-pink-600 focus:ring-pink-600"
                  />
                  <span className="text-sm font-bold text-slate-700">{formState.is_active ? 'Active' : 'Inactive'}</span>
                </div>
             </div>
          </div>

          {!editingStaff && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 font-black text-xs">02</span>
                <h3 className="font-black text-foreground dark:text-slate-100 text-sm uppercase tracking-tight">Outlet Assignment</h3>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Select Restaurant Outlet *</Label>
                <Select value={formState.restaurantId} onValueChange={(val) => setFormState({...formState, restaurantId: val})}>
                  <SelectTrigger className="h-12 rounded-xl bg-muted/50 border-slate-100">
                    <SelectValue placeholder="Search and choose outlet" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl shadow-2xl border-slate-100">
                    {restaurants.map((r) => <SelectItem key={r.id} value={r.id!} className="rounded-xl my-1">{r.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Joining Date</Label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                    <Input type="date" value={formState.joiningDate} onChange={(e) => setFormState({...formState, joiningDate: e.target.value})} className="h-12 pl-12 rounded-xl bg-muted/50 border-slate-100" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Outlet Area/Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                    <Input value={formState.address} onChange={(e) => setFormState({...formState, address: e.target.value})} className="h-12 pl-12 rounded-xl bg-muted/50 border-slate-100 dark:placeholder:text-slate-200" placeholder="e.g. Food Court Area" />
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
