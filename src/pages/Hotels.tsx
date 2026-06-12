import { useState, useEffect, useCallback } from 'react';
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
import { motion } from 'framer-motion';

// Mock Hotel Type
interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  email?: string;
  phone_number?: string;
  code?: string;
  is_active?: boolean;
  total_rooms?: number;
  admins?: any[];
}

export default function Hotels() {
  const { toast } = useToast();
  
  const [hotels, setHotels] = useState<Hotel[]>([]);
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

  const fetchHotelsData = useCallback(async () => {
    try {
      setIsLoading(true);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockHotels: Hotel[] = [
        { id: '1', name: 'Grand Plaza Hotel', code: 'GP-001', address: '123, Luxury Road', city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400001', email: 'contact@grandplaza.com', phone_number: '+91 9876543210', is_active: true, total_rooms: 120, admins: [{ name: 'John Doe', email: 'john@grandplaza.com', is_primary: true }] },
        { id: '2', name: 'Seaside Resort', code: 'SR-002', address: 'Beach Front, 45', city: 'Goa', state: 'Goa', country: 'India', pincode: '403001', email: 'stay@seasideresort.com', phone_number: '+91 8765432109', is_active: true, total_rooms: 85, admins: [{ name: 'Sarah Smith', email: 'sarah@seasideresort.com', is_primary: true }] },
        { id: '3', name: 'Mountain View Lodge', code: 'MV-003', address: 'Hill Top, Sector 5', city: 'Shimla', state: 'Himachal Pradesh', country: 'India', pincode: '171001', email: 'hello@mountainview.com', phone_number: '+91 7654321098', is_active: true, total_rooms: 45, admins: [{ name: 'Mike Ross', email: 'mike@mountainview.com', is_primary: true }] },
        { id: '4', name: 'City Center Inn', code: 'CCI-004', address: 'Main Street, 89', city: 'Delhi', state: 'Delhi', country: 'India', pincode: '110001', email: 'info@citycenterinn.com', phone_number: '+91 6543210987', is_active: false, total_rooms: 60, admins: [{ name: 'Harvey Specter', email: 'harvey@cityinn.com', is_primary: true }] },
        { id: '5', name: 'Royal Heritage Palace', code: 'RHP-005', address: 'Palace Road, 1', city: 'Jaipur', state: 'Rajasthan', country: 'India', pincode: '302001', email: 'booking@royalheritage.com', phone_number: '+91 5432109876', is_active: true, total_rooms: 150, admins: [{ name: 'Rachel Zane', email: 'rachel@royalpalace.com', is_primary: true }] },
      ];
      
      setHotels(mockHotels);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Failed to fetch hotels", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchHotelsData();
  }, [fetchHotelsData]);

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
    setHotels(prev => prev.filter(h => h.id !== id));
    toast({ title: "Property Removed", description: "Hotel deleted successfully." });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newHotel: Hotel = {
      id: editingHotel ? editingHotel.id : Math.random().toString(36).substr(2, 9),
      ...formState,
      is_active: editingHotel ? editingHotel.is_active : true,
      total_rooms: editingHotel ? editingHotel.total_rooms : 50,
      admins: editingHotel ? editingHotel.admins : []
    };

    if (editingHotel) {
      setHotels(prev => prev.map(h => h.id === editingHotel.id ? newHotel : h));
      toast({ title: "Success", description: "Property details updated." });
    } else {
      setHotels(prev => [newHotel, ...prev]);
      toast({ title: "Success", description: "New property registered." });
    }
    
    setIsSubmitting(false);
    setIsModalOpen(false);
  };

  const columns: Column[] = [
    {
      header: 'Hotel Identity',
      key: 'name',
      cell: (row: Hotel) => (
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center font-black text-primary">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-foreground leading-none mb-1.5">{row.name}</span>
            <div className="flex gap-2 items-center">
              <Badge variant="outline" className="text-[10px] font-mono px-2 py-0 border-white/10 text-muted-foreground">{row.code}</Badge>
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Administrator',
      key: 'admin',
      cell: (row: any) => {
        const primaryAdmin = row.admins?.find((a: any) => a.is_primary) || row.admins?.[0];
        return (
          <div className="flex items-center gap-3">
             <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                <UserCog className="h-4 w-4 text-muted-foreground" />
             </div>
             <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground">{primaryAdmin?.name || 'Unassigned'}</span>
                <span className="text-[10px] text-muted-foreground font-medium">{primaryAdmin?.email || 'N/A'}</span>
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
          <span className="text-sm font-bold text-foreground">{row.city}</span>
          <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">{row.state}, {row.country}</span>
        </div>
      ),
    },
    {
      header: 'Inventory',
      key: 'rooms',
      cell: (row: Hotel) => (
        <div className="flex items-center gap-1.5 text-muted-foreground font-semibold">
           <BedDouble className="h-3.5 w-3.5" />
           <span className="text-sm">{row.total_rooms || 0} Rooms</span>
        </div>
      ),
    },
    {
      header: 'Availability',
      key: 'status',
      cell: (row: Hotel) => (
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${row.is_active !== false ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-400'}`} />
          <span className={`text-[10px] font-black uppercase tracking-wider ${row.is_active !== false ? 'text-emerald-600' : 'text-rose-500'}`}>
            {row.is_active !== false ? 'Active' : 'Offline'}
          </span>
        </div>
      ),
    },
    {
      header: 'Actions',
      key: 'actions',
      cell: (row: Hotel) => (
        <div className="flex justify-end gap-2">
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-primary/10 text-primary" onClick={() => handleEdit(row)}>
             <Pencil className="h-4 w-4" />
           </Button>
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-rose-500/10 text-rose-500" onClick={() => handleDelete(row.id!)}>
             <Trash2 className="h-4 w-4" />
           </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8 p-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">Hotel Properties</h1>
          <p className="text-muted-foreground font-medium text-lg">Manage your entire property portfolio and network connectivity.</p>
        </div>
        <Button onClick={handleAdd} className="h-14 px-8 rounded-2xl font-black text-lg shadow-xl hover:scale-105 transition-all">
          <Plus className="mr-2 h-6 w-6" />
          Register New Hotel
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-40 gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground animate-pulse">Syncing Property Database...</p>
        </div>
      ) : (
        <>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Properties" value={hotels.length} icon={<Building2 />} color="indigo" />
            <StatCard title="Active Units" value={hotels.filter(h => h.is_active !== false).length} icon={<ShieldCheck />} color="emerald" />
            <StatCard title="Global Inventory" value={hotels.reduce((acc, h) => acc + (h.total_rooms || 0), 0)} icon={<BedDouble />} color="blue" />
            <StatCard title="Network Health" value="99.99%" icon={<Star />} color="amber" />
          </motion.div>

          <Card className="border-white/10 shadow-2xl rounded-[2rem] overflow-hidden bg-card">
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
             <div className="flex items-center gap-3 border-b border-white/5 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-primary/10 text-primary font-black text-xs">01</span>
                <h3 className="font-black text-foreground text-sm uppercase tracking-tight">Basic Profile</h3>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Hotel Name *</Label>
                  <Input value={formState.name} onChange={(e) => handleChange('name', e.target.value)} className="h-12 rounded-xl bg-muted/50 border-white/5" placeholder="e.g. Royal Grand Hotel" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Internal Code</Label>
                  <Input value={formState.code} onChange={(e) => handleChange('code', e.target.value)} className="h-12 rounded-xl bg-muted/50 border-white/5" placeholder="HTL-001" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Official Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input type="email" value={formState.email} onChange={(e) => handleChange('email', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted/50 border-white/5" placeholder="hotel@org.com" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input value={formState.phone_number} onChange={(e) => handleChange('phone_number', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted/50 border-white/5" placeholder="+91 00000 00000" />
                  </div>
                </div>
             </div>
          </div>

          <div className="space-y-6">
             <div className="flex items-center gap-3 border-b border-white/5 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-emerald-500/10 text-emerald-500 font-black text-xs">02</span>
                <h3 className="font-black text-foreground text-sm uppercase tracking-tight">Location Details</h3>
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Street Address *</Label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input value={formState.address} onChange={(e) => handleChange('address', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted/50 border-white/5" placeholder="123, Business Park" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">City *</Label>
                  <Input value={formState.city} onChange={(e) => handleChange('city', e.target.value)} className="h-12 rounded-xl bg-muted/50 border-white/5" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">State *</Label>
                  <Input value={formState.state} onChange={(e) => handleChange('state', e.target.value)} className="h-12 rounded-xl bg-muted/50 border-white/5" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Pincode *</Label>
                  <Input value={formState.pincode} onChange={(e) => handleChange('pincode', e.target.value)} className="h-12 rounded-xl bg-muted/50 border-white/5" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Country</Label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input value={formState.country} onChange={(e) => handleChange('country', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted/50 border-white/5" />
                  </div>
                </div>
             </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
