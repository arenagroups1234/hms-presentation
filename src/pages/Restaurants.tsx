import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Utensils, 
  Plus, 
  Loader2, 
  TrendingUp, 
  ShieldCheck, 
  Pencil, 
  Trash2, 
  Users,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Globe,
  ShoppingBag,
  UserCheck,
  ChevronLeft
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getRestaurants, updateRestaurant, deleteRestaurant, Restaurant, createRestaurant } from '@/services/restaurantService';
import { getStaff, getStaffAssignments } from '@/services/staffService';
import {motion} from 'framer-motion'

export default function Restaurants() {
  const { toast } = useToast();
  
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);

  const [formState, setFormState] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    email: '',
    phone_number: '',
    code: ''
  });

  const fetchRestaurantsData = async () => {
    try {
      setIsLoading(true);
      const [restaurantsData, staffData, assignmentData] = await Promise.all([
        getRestaurants(),
        getStaff(),
        getStaffAssignments(),
      ]);
      setRestaurants(restaurantsData);
      setStaff(staffData);
      setAssignments(assignmentData);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Failed to fetch restaurants", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurantsData();
  }, []);

  const handleChange = (key: string, value: any) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const handleAdd = () => {
    setEditingRestaurant(null);
    setFormState({
      name: '',
      address: '',
      city: '',
      state: '',
      country: 'India',
      pincode: '',
      email: '',
      phone_number: '',
      code: ''
    });
    setIsModalOpen(true);
  };

  const handleEdit = (restaurant: Restaurant) => {
    setEditingRestaurant(restaurant);
    setFormState({
      name: restaurant.name,
      address: restaurant.address,
      city: restaurant.city,
      state: restaurant.state,
      country: restaurant.country,
      pincode: restaurant.pincode,
      email: restaurant.email || '',
      phone_number: restaurant.phone_number || '',
      code: restaurant.code || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this outlet?')) return;
    try {
      await deleteRestaurant(id);
      toast({ title: "Outlet Removed", description: "Restaurant deleted successfully." });
      fetchRestaurantsData();
    } catch (error) {
      toast({ title: "Deletion Failed", variant: "destructive" });
    }
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      
      const orgId = localStorage.getItem('organization_id');
      if (!orgId) {
          toast({ title: "Session Error", description: "Organization ID not found.", variant: "destructive" });
          setIsSubmitting(false);
          return;
      }

      const generatedCode = formState.code || formState.name.toLowerCase().replace(/\s+/g, '-') + '-' + Math.random().toString(36).substring(2, 7);

      const payload: Partial<Restaurant> = {
        ...formState,
        code: generatedCode,
        organization: orgId
      };

      if (editingRestaurant) {
        await updateRestaurant(editingRestaurant.id!, payload);
        toast({ title: "Success", description: "Outlet details updated." });
      } else {
        await createRestaurant(payload);
        toast({ title: "Success", description: "New outlet registered." });
      }
      
      setIsModalOpen(false);
      fetchRestaurantsData();
    } catch (error: any) {
      console.error('Submit Error:', error);
      toast({ 
        title: "Operation Failed", 
        description: "Please check all fields.",
        variant: "destructive"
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

  const columns: Column<Restaurant>[] = [
    {
      header: 'Outlet Identity',
      key: 'name',
      cell: (row: Restaurant) => (
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-pink-50 flex items-center justify-center font-black text-pink-600">
            <Utensils className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-foreground dark:text-slate-200 leading-none mb-1.5">{row.name}</span>
            <Badge variant="outline" className="text-[10px] font-mono px-2 py-0 border-border text-slate-400 w-fit">{row.code}</Badge>
          </div>
        </div>
      ),
    },
    {
      header: 'Administrator',
      key: 'admin',
      cell: (row: Restaurant) => {
        // Find assignment for this restaurant
        const assignment = assignments.find(a => {
          const restId = (typeof a.restaurant === 'object' && a.restaurant !== null) ? (a.restaurant as any).id : a.restaurant;
          return String(restId) === String(row.id);
        });

        // Find staff details for the assigned staff ID
        const staffId = (typeof assignment?.staff === 'object' && assignment?.staff !== null) ? (assignment?.staff as any).id : assignment?.staff;
        const adminStaff = staff.find(s => String(s.id) === String(staffId));
        
        const adminName = adminStaff?.user?.name || 
                        adminStaff?.user_name || 
                        (typeof adminStaff?.user === 'object' ? adminStaff?.user?.username : '') || 
                        'Unassigned';
        
        const adminEmail = adminStaff?.user?.email || 
                         adminStaff?.user_email || 
                         (typeof adminStaff?.user === 'object' ? adminStaff?.user?.email : 'N/A');
        
        return (
          <div className="flex items-center gap-3">
             <div className="h-8 w-8 rounded-full bg-indigo-50 flex items-center justify-center">
                <UserCheck className="h-4 w-4 text-indigo-500" />
             </div>
             <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{adminName}</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-300 font-medium">{adminEmail}</span>
             </div>
          </div>
        );
      },
    },
    {
      header: 'Location',
      key: 'city',
      cell: (row: Restaurant) => (
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-700">{row.address || row.city}</span>
          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{row.city}, {row.state}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      key: 'status',
      cell: (row: Restaurant) => (
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${row.is_active !== false ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-400'}`} />
          <span className={`text-xs font-black uppercase tracking-wider ${row.is_active !== false ? 'text-emerald-600' : 'text-rose-500'}`}>
            {row.is_active !== false ? 'Active' : 'Inactive'}
          </span>
        </div>
      ),
    },
    {
      header: 'Actions',
      key: 'actions',
      cell: (row: Restaurant) => (
        <div className="flex justify-start gap-1">
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-amber-300/60 text-amber-600" onClick={() => handleEdit(row)}>
             <Pencil className="h-4 w-4" />
           </Button>
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-rose-300/60 text-rose-600" onClick={() => handleDelete(row.id!)}>
             <Trash2 className="h-4 w-4" />
           </Button>
        </div>
      ),
    },
  ];

  if (isModalOpen) {
    return (
      <div className="space-y-6 p-4 sm:p-6 bg-white min-h-screen animate-fade-in">
        <div className="flex items-center gap-4 bg-white p-4 rounded-xl border-b border-slate-100 mb-6">
          <Button variant="ghost" size="icon" onClick={() => setIsModalOpen(false)} className="rounded-full h-10 w-10 border border-slate-200">
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
              {editingRestaurant ? "Edit Outlet" : "Register Outlet"}
            </h1>
            <p className="text-slate-500 text-xs font-semibold">Add a new dining branch to your organization's hospitality network.</p>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6 max-w-5xl">
          <div className="space-y-8 py-4 bg-white">
            <div className="space-y-6">
               <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                  <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-pink-50 text-pink-600 font-black text-xs">01</span>
                  <h3 className="font-black text-foreground dark:text-slate-100 text-sm uppercase tracking-tight">Outlet Profile</h3>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Restaurant Name *</Label>
                    <Input value={formState.name} onChange={(e) => handleChange('name', e.target.value)} className="h-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-100 border-slate-200" placeholder="e.g. Spice Route" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Internal Code</Label>
                    <Input value={formState.code} onChange={(e) => handleChange('code', e.target.value)} className="h-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-100 border-slate-200" placeholder="REST-001" />
                  </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Official Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                      <Input type="email" value={formState.email} onChange={(e) => handleChange('email', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-100 border-slate-200" placeholder="outlet@org.com" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                      <Input maxLength={10} value={formState.phone_number} onChange={(e) => handleChange('phone_number', e.target.value.replace(/\D/g, '').slice(0, 10))} className="h-12 pl-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-100 border-slate-200" placeholder="9876543210" />
                    </div>
                  </div>
               </div>
            </div>

            <div className="space-y-6">
               <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                  <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 font-black text-xs">02</span>
                  <h3 className="font-black text-foreground dark:text-slate-100 text-sm uppercase tracking-tight">Location Details</h3>
               </div>
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Street Address *</Label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                    <Input value={formState.address} onChange={(e) => handleChange('address', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted/50 border-slate-200 dark:placeholder:text-white" placeholder="45, Food Court, Mall"  />
                  </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">City *</Label>
                    <Input value={formState.city} onChange={(e) => handleChange('city', e.target.value)} className="h-12 rounded-xl bg-muted/50 border-slate-200 dark:placeholder:text-white" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">State *</Label>
                    <Input value={formState.state} onChange={(e) => handleChange('state', e.target.value)} className="h-12 rounded-xl bg-muted/50 border-slate-200 dark:placeholder:text-white" />
                  </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Pincode *</Label>
                    <Input value={formState.pincode} onChange={(e) => handleChange('pincode', e.target.value)} className="h-12 rounded-xl bg-muted/50 border-slate-200 dark:placeholder:text-white" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Country</Label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                      <Input value={formState.country} onChange={(e) => handleChange('country', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted/50 border-slate-200" />
                    </div>
                  </div>
               </div>
            </div>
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
    <div className="space-y-8 p-6 p-3 lg:p-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight text-foreground dark:text-slate-100 ">Restaurants</h1>
          <p className="text-muted-foreground dark:text-slate-300 font-medium text-lg">Manage your dining outlets portfolio and kitchen network.</p>
        </div>
        <Button
          onClick={handleAdd}
          className="shadow-md dark:shadow-indigo-400 transition-all active:scale-95"
        >
          <Plus className="mr-2 h-6 w-6" />
          Add New Outlet
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-20">
          <Loader2 className="h-12 w-12 animate-spin text-pink-600" />
        </div>
      ) : (
        <>
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div variants={itemVariants}>
              <StatCard title="Total Outlets" value={restaurants.length} icon={<ShoppingBag className="h-5 w-5" />} color="pink" />
             </motion.div>
            <motion.div variants={itemVariants}>
              <StatCard title="Active Units" value={restaurants.filter(r => r.is_active !== false).length} icon={<ShieldCheck className="h-5 w-5" />} color="emerald" />
            </motion.div>
            <motion.div variants={itemVariants}>    
              <StatCard title="Growth" value="+12.5%" icon={<TrendingUp className="h-5 w-5" />} color="rose" />
            </motion.div>
            <motion.div variants={itemVariants}>
              <StatCard title="Total Staff" value="45" icon={<Users className="h-5 w-5" />} color="amber" />
            </motion.div>
          </motion.div>

          <Card className="border-none shadow-md shadow-slate-200/50 rounded-[1rem] overflow-hidden bg-card">
            <CardContent className="p-0">
              <DataTable columns={columns} data={restaurants} />
            </CardContent>
          </Card>
        </>
      )}

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingRestaurant ? "Edit Outlet" : "Register Outlet"}
        description="Add a new dining branch to your organization's hospitality network."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-8 py-4">
          <div className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-pink-50 text-pink-600 font-black text-xs">01</span>
                <h3 className="font-black text-foreground dark:text-slate-100 text-sm uppercase tracking-tight">Outlet Profile</h3>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Restaurant Name *</Label>
                  <Input value={formState.name} onChange={(e) => handleChange('name', e.target.value)} className="h-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="e.g. Spice Route" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Internal Code</Label>
                  <Input value={formState.code} onChange={(e) => handleChange('code', e.target.value)} className="h-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="REST-001" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Official Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                    <Input type="email" value={formState.email} onChange={(e) => handleChange('email', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="outlet@org.com" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                    <Input maxLength={10} value={formState.phone_number} onChange={(e) => handleChange('phone_number', e.target.value.replace(/\D/g, '').slice(0, 10))} className="h-12 pl-12 rounded-xl bg-muted/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="9876543210" />
                  </div>
                </div>
             </div>
          </div>

          <div className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 font-black text-xs">02</span>
                <h3 className="font-black text-foreground dark:text-slate-100 text-sm uppercase tracking-tight">Location Details</h3>
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Street Address *</Label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                  <Input value={formState.address} onChange={(e) => handleChange('address', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted/50 border-slate-100 dark:placeholder:text-white" placeholder="45, Food Court, Mall"  />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">City *</Label>
                  <Input value={formState.city} onChange={(e) => handleChange('city', e.target.value)} className="h-12 rounded-xl bg-muted/50 border-slate-100 dark:placeholder:text-white" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">State *</Label>
                  <Input value={formState.state} onChange={(e) => handleChange('state', e.target.value)} className="h-12 rounded-xl bg-muted/50 border-slate-100 dark:placeholder:text-white" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Pincode *</Label>
                  <Input value={formState.pincode} onChange={(e) => handleChange('pincode', e.target.value)} className="h-12 rounded-xl bg-muted/50 border-slate-100 dark:placeholder:text-white" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-white ml-1">Country</Label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white" />
                    <Input value={formState.country} onChange={(e) => handleChange('country', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted/50 border-slate-100" />
                  </div>
                </div>
             </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}