import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  Star, 
  BedDouble, 
  Plus, 
  ShieldCheck,
  Loader2,
  Pencil,
  Trash2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getHotels, createHotel, updateHotel, deleteHotel, Hotel } from '@/services/hotelService';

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

  const fetchHotelsData = async () => {
    try {
      setIsLoading(true);
      const data = await getHotels();
      setHotels(data);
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
    if (!window.confirm('Are you sure?')) return;
    try {
      await deleteHotel(id);
      toast({ title: "Success", description: "Hotel deleted successfully." });
      fetchHotelsData();
    } catch (error) {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      
      const orgId = localStorage.getItem('organization_id');
      if (!orgId) {
          toast({ title: "Error", description: "Organization ID not found. Please log in again.", variant: "destructive" });
          setIsSubmitting(false);
          return;
      }

      // Generate a temporary code if backend expects it but user doesn't provide it
      const generatedCode = formState.code || formState.name.toLowerCase().replace(/\s+/g, '-') + '-' + Math.random().toString(36).substring(2, 7);

      const payload: Partial<Hotel> = {
        name: formState.name,
        address: formState.address,
        city: formState.city,
        state: formState.state,
        country: formState.country,
        pincode: formState.pincode,
        email: formState.email || undefined,
        phone_number: formState.phone_number || undefined,
        code: generatedCode,
        organization: orgId
      };

      if (editingHotel) {
        await updateHotel(editingHotel.id!, payload);
        toast({ title: "Success", description: "Hotel updated successfully." });
      } else {
        await createHotel(payload);
        toast({ title: "Success", description: "Hotel created successfully." });
      }
      
      setIsModalOpen(false);
      fetchHotelsData();
    } catch (error: any) {
      console.error('Submit Error:', error.response?.data || error);
      const backendErrors = error.response?.data;
      let errorMsg = "Please check all fields.";
      
      if (backendErrors) {
          errorMsg = Object.entries(backendErrors)
            .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
            .join(' | ');
      }

      toast({ 
        title: "Operation Failed", 
        description: errorMsg,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column[] = [
    {
      header: 'Hotel Details',
      key: 'name',
      cell: (row: Hotel) => (
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-100 text-orange-600">
            <Building2 className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900">{row.name}</span>
            <div className="flex gap-2 items-center">
              <Badge variant="secondary" className="text-[9px] font-mono px-1.5 h-4">{row.code}</Badge>
              <span className="text-[10px] text-slate-400 font-medium">{row.city}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Location',
      key: 'city',
      cell: (row: Hotel) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-slate-700">{row.city}, {row.country}</span>
          <span className="text-[10px] text-slate-400 uppercase truncate max-w-[150px]">{row.address}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      key: 'status',
      cell: (row: Hotel) => <StatusBadge status={row.is_active !== false ? 'active' : 'inactive'} />,
    },
    {
      header: 'Actions',
      key: 'actions',
      cell: (row: Hotel) => (
        <div className="flex justify-end gap-2">
           <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600" onClick={() => handleEdit(row)}>
             <Pencil className="h-4 w-4" />
           </Button>
           <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600" onClick={() => handleDelete(row.id!)}>
             <Trash2 className="h-4 w-4" />
           </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotel Properties"
        description="Manage your hotel property portfolio."
        action={{ label: 'Add Hotel', onClick: handleAdd, icon: <Plus className="h-4 w-4" /> }}
      />

      {isLoading ? (
        <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Hotels" value={hotels.length} icon={<Building2 className="h-5 w-5" />} color="orange" />
            <StatCard title="Active Units" value={hotels.filter(h => h.is_active !== false).length} icon={<ShieldCheck className="h-5 w-5" />} color="emerald" />
            <StatCard title="Total Rooms" value={hotels.reduce((acc, h) => acc + (h.total_rooms || 0), 0)} icon={<BedDouble className="h-5 w-5" />} color="purple" />
            <StatCard title="Avg Rating" value="4.8" icon={<Star className="h-5 w-5" />} color="orange" />
          </div>

          <Card className="rounded-[2rem] border-0 shadow-xl overflow-hidden bg-white">
            <DataTable columns={columns} data={hotels} />
          </Card>
        </>
      )}

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingHotel ? "Update Hotel" : "Register New Hotel"}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Hotel Name *</Label>
              <Input value={formState.name} onChange={(e) => handleChange('name', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Property Code (Optional)</Label>
              <Input value={formState.code} onChange={(e) => handleChange('code', e.target.value)} placeholder="e.g. HTL-MUM-001" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={formState.email} onChange={(e) => handleChange('email', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input value={formState.phone_number} onChange={(e) => handleChange('phone_number', e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Street Address *</Label>
            <Input value={formState.address} onChange={(e) => handleChange('address', e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>City *</Label>
              <Input value={formState.city} onChange={(e) => handleChange('city', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>State *</Label>
              <Input value={formState.state} onChange={(e) => handleChange('state', e.target.value)} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Pincode *</Label>
              <Input value={formState.pincode} onChange={(e) => handleChange('pincode', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Country</Label>
              <Input value={formState.country} onChange={(e) => handleChange('country', e.target.value)} />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
