import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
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
import { 
  Building2, 
  Star, 
  BedDouble, 
  Plus, 
  ShieldCheck,
  Loader2,
  Pencil,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Globe,
  UserCog
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getHotels, createHotel, updateHotel, deleteHotel, Hotel } from '@/services/hotelService';
import { getStaff, getStaffAssignments } from '@/services/staffService';
import {motion} from 'framer-motion'

export default function Hotels() {
  const { toast } = useToast();
  
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);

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

  const fetchHotelsData = async () => {
    try {
      setIsLoading(true);
      const [hotelsData, staffData, assignmentData] = await Promise.all([
        getHotels(),
        getStaff(),
        getStaffAssignments(),
      ]);
      setHotels(hotelsData);
      setStaff(staffData);
      setAssignments(assignmentData);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Failed to fetch hotels", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHotelsData();
  }, []);

  const handleChange = (key: string, value: any) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const handleAdd = () => {
    setEditingHotel(null);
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

  const handleEdit = (hotel: Hotel) => {
    setEditingHotel(hotel);
    setFormState({
      name: hotel.name,
      address: hotel.address,
      city: hotel.city,
      state: hotel.state,
      country: hotel.country,
      pincode: hotel.pincode,
      email: hotel.email || '',
      phone_number: hotel.phone_number || '',
      code: hotel.code || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this property?')) return;
    try {
      await deleteHotel(id);
      toast({ title: "Property Removed", description: "Hotel deleted successfully." });
      fetchHotelsData();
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

      const payload: Partial<Hotel> = {
        ...formState,
        code: generatedCode,
        organization: orgId
      };

      if (editingHotel) {
        await updateHotel(editingHotel.id!, payload);
        toast({ title: "Success", description: "Property details updated." });
      } else {
        await createHotel(payload);
        toast({ title: "Success", description: "New property registered." });
      }
      
      setIsModalOpen(false);
      fetchHotelsData();
    } catch (error: any) {
      console.error('Submit Error:', error);
      toast({ 
        title: "Registration Failed", 
        description: "Please check all fields and try again.",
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

  const columns: Column[] = [
    {
      header: 'Hotel Identity',
      key: 'name',
      cell: (row: Hotel) => (
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center font-black text-indigo-600">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-slate-800 leading-none mb-1.5">{row.name}</span>
            <div className="flex gap-2 items-center">
              <Badge variant="outline" className="text-[10px] font-mono px-2 py-0 border-slate-200 text-slate-400">{row.code}</Badge>
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Administrator',
      key: 'admin',
      cell: (row: any) => {
        // Use the 'admins' array directly from the API response
        const primaryAdmin = row.admins?.find((a: any) => a.is_primary) || row.admins?.[0];
        
        return (
          <div className="flex items-center gap-3">
             <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center">
                <UserCog className="h-4 w-4 text-slate-400" />
             </div>
             <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-700">{primaryAdmin?.name || 'Unassigned'}</span>
                <span className="text-[10px] text-slate-400 font-medium">{primaryAdmin?.email || 'N/A'}</span>
             </div>
          </div>
        );
      },
    },
    {
      header: 'Primary Location',
      key: 'city',
      cell: (row: Hotel) => (
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-700">{row.city}</span>
          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{row.state}, {row.country}</span>
        </div>
      ),
    },
    {
      header: 'Inventory',
      key: 'rooms',
      cell: (row: Hotel) => (
        <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
           <BedDouble className="h-3.5 w-3.5" />
           <span>{row.total_rooms || 0} Rooms</span>
        </div>
      ),
    },
    {
      header: 'Availability',
      key: 'status',
      cell: (row: Hotel) => (
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${row.is_active !== false ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-400'}`} />
          <span className={`text-xs font-black uppercase tracking-wider ${row.is_active !== false ? 'text-emerald-600' : 'text-rose-500'}`}>
            {row.is_active !== false ? 'Active' : 'Offline'}
          </span>
        </div>
      ),
    },
    {
      header: '',
      key: 'actions',
      cell: (row: Hotel) => (
        <div className="flex justify-end gap-2">
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-indigo-50 text-indigo-600" onClick={() => handleEdit(row)}>
             <Pencil className="h-4 w-4" />
           </Button>
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-rose-50 text-rose-600" onClick={() => handleDelete(row.id!)}>
             <Trash2 className="h-4 w-4" />
           </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8 p-3 lg:p-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-slate-100">Hotel Properties</h1>
          <p className="text-slate-500 font-medium text-lg dark:text-slate-300">Manage your entire property portfolio and network connectivity.</p>
        </div>
        <Button
          onClick={handleAdd}
          className="shadow-md shadow-indigo-100 dark:shadow-indigo-400 transition-all active:scale-95"
        >
          <Plus className="mr-2 h-6 w-6" />
          Register New Hotel
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-20">
          <Loader2 className="h-12 w-12 animate-spin text-indigo-600" />
        </div>
      ) : (
        <>
          <motion.div variants={containerVariants} initial="hidden" animate="visible"className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div variants={itemVariants}>

            <StatCard title="Total Properties" value={hotels.length} icon={<Building2 className="h-5 w-5" />} color="indigo" />
            </motion.div>
             <motion.div variants={itemVariants}>

            <StatCard title="Active Units" value={hotels.filter(h => h.is_active !== false).length} icon={<ShieldCheck className="h-5 w-5" />} color="emerald" />
             </motion.div>
              <motion.div variants={itemVariants}>

            <StatCard title="Global Inventory" value={hotels.reduce((acc, h) => acc + (h.total_rooms || 0), 0)} icon={<BedDouble className="h-5 w-5" />} color="blue" />
              </motion.div>
               <motion.div variants={itemVariants}>

            <StatCard title="Network Health" value="99.9%" icon={<Star className="h-5 w-5" />} color="amber" />
               </motion.div>
          </motion.div>

          <Card className="border-none shadow-md shadow-slate-200/30 rounded-[1rem] overflow-hidden bg-white">
            <CardContent className="p-0">
              <DataTable columns={columns} data={hotels} />
            </CardContent>
          </Card>
        </>
      )}

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingHotel ? "Update Property" : "Register Property"}
        description="Add a new hotel branch to your organization's property network."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-8 py-4">
          <div className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-indigo-50 text-indigo-600 font-black text-xs">01</span>
                <h3 className="font-black text-slate-800 dark:text-slate-50 text-sm uppercase tracking-tight">Basic Profile</h3>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Hotel Name *</Label>
                  <Input value={formState.name} onChange={(e) => handleChange('name', e.target.value)} className="h-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="e.g. Royal Grand Hotel" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Internal Code</Label>
                  <Input value={formState.code} onChange={(e) => handleChange('code', e.target.value)} className="h-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="HTL-001" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Official Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-200" />
                    <Input type="email" value={formState.email} onChange={(e) => handleChange('email', e.target.value)} className="h-12 pl-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="hotel@org.com" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-200" />
                    <Input value={formState.phone_number} onChange={(e) => handleChange('phone_number', e.target.value)} className="h-12 pl-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="+91 00000 00000" />
                  </div>
                </div>
             </div>
          </div>

          <div className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 font-black text-xs">02</span>
                <h3 className="font-black text-slate-800 dark:text-slate-50 text-sm uppercase tracking-tight">Location Details</h3>
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Street Address *</Label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-200" />
                  <Input value={formState.address} onChange={(e) => handleChange('address', e.target.value)} className="h-12 pl-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" placeholder="123, Business Park" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">City *</Label>
                  <Input value={formState.city} onChange={(e) => handleChange('city', e.target.value)} className="h-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">State *</Label>
                  <Input value={formState.state} onChange={(e) => handleChange('state', e.target.value)} className="h-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Pincode *</Label>
                  <Input value={formState.pincode} onChange={(e) => handleChange('pincode', e.target.value)} className="h-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-200 ml-1">Country</Label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-200" />
                    <Input value={formState.country} onChange={(e) => handleChange('country', e.target.value)} className="h-12 pl-12 rounded-xl bg-slate-50/50 dark:placeholder:text-slate-100 border-slate-100" />
                  </div>
                </div>
             </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
