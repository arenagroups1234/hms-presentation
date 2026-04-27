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
  Eye,
  Mail,
  Phone
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/stores/authStore';
import apiClient from '@/api/client';

export default function Hotels() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  
  const [hotels, setHotels] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone_number: '',
    street_address: '',
    city: '',
    state: '',
    country: 'India',
    pincode: ''
  });

  const fetchHotels = async () => {
    try {
      setIsLoading(true);
      const res = await apiClient.get('/hotels/hotels/');
      
      const rawData = Array.isArray(res.data) ? res.data : (res.data.results || []);
      const formattedData = rawData.map((h: any) => ({
        id: h.id,
        name: h.name,
        email: h.email,
        phone: h.phone_number,
        city: h.city,
        country: h.country,
        address: h.street_address,
        status: h.is_active !== false ? 'active' : 'inactive',
        totalRooms: h.total_rooms || 0,
      }));

      setHotels(formattedData);
    } catch (err: any) {
      console.error(err);
      toast({ 
        title: "Failed to fetch hotels", 
        description: err.response?.status === 403 ? "Access Denied: Check your plan or organization access." : "Server error occurred.",
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  const handleChange = (key: string, value: any) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const handleAdd = () => {
    setFormState({
      name: '',
      email: '',
      phone_number: '',
      street_address: '',
      city: '',
      state: '',
      country: 'India',
      pincode: ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      
      // ✅ PAYLOAD MATCHING BACKEND REQUIREMENTS
      const payload = {
        name: formState.name,
        email: formState.email,
        phone_number: formState.phone_number,
        street_address: formState.street_address,
        city: formState.city,
        country: formState.country
        // Note: state and pincode added if backend supports, otherwise ignored
      };

      await apiClient.post('/hotels/hotels/', payload);
      
      toast({ title: "Success", description: "Hotel registered successfully." });
      setIsModalOpen(false);
      fetchHotels();
    } catch (error: any) {
      console.error('Submit Error:', error);
      const errorMsg = error.response?.data?.detail || "Check all mandatory fields.";
      toast({ 
        title: "Registration Failed", 
        description: error.response?.status === 403 ? "Forbidden: Plan limit reached or invalid organization context." : errorMsg,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column[] = [
    {
      header: 'Hotel Name',
      key: 'name',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-100 text-orange-600">
            <Building2 className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900">{row.name}</span>
            <span className="text-[10px] text-slate-400 font-mono uppercase">{row.email}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Location',
      key: 'city',
      cell: (row) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-slate-700">{row.city}, {row.country}</span>
          <span className="text-[10px] text-slate-400 uppercase font-bold truncate max-w-[200px]">{row.address}</span>
        </div>
      ),
    },
    {
      header: 'Contact',
      key: 'phone',
      cell: (row) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-[11px] font-medium text-slate-600">
             <Phone className="h-3 w-3 mr-1 text-slate-400" /> {row.phone || 'N/A'}
          </div>
          <div className="flex items-center text-[11px] font-medium text-slate-600">
             <Mail className="h-3 w-3 mr-1 text-slate-400" /> {row.email || 'N/A'}
          </div>
        </div>
      ),
    },
    {
      header: 'Status',
      key: 'status',
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Actions',
      key: 'actions',
      cell: (row) => (
        <div className="flex justify-end gap-2">
           <Button variant="ghost" size="icon" className="rounded-xl hover:bg-orange-50 text-orange-600">
             <Eye className="h-4 w-4" />
           </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotel Properties"
        description="Expand your portfolio and manage property details."
        action={{
          label: 'Add Hotel',
          onClick: handleAdd,
          icon: <Plus className="h-4 w-4" />,
        }}
      />

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Hotels" value={hotels.length} icon={<Building2 className="h-5 w-5" />} color="orange" />
            <StatCard title="Active Units" value={hotels.filter(h => h.status === 'active').length} icon={<ShieldCheck className="h-5 w-5" />} color="emerald" />
            <StatCard title="Total Rooms" value={hotels.reduce((acc, h) => acc + h.totalRooms, 0)} icon={<BedDouble className="h-5 w-5" />} color="purple" />
            <StatCard title="Avg Rating" value="4.8" icon={<Star className="h-5 w-5" />} color="orange" />
          </div>

          <Card className="rounded-[2.5rem] border-0 shadow-xl overflow-hidden bg-white">
            <div className="p-8 border-b bg-slate-50/50 flex justify-between items-center">
              <CardTitle className="text-xl font-black tracking-tight">Active Portfolio</CardTitle>
              <Badge variant="outline" className="rounded-full px-4 py-1 bg-white shadow-sm border-slate-200 text-slate-500 font-bold">
                {hotels.length} Properties
              </Badge>
            </div>
            <DataTable columns={columns} data={hotels} />
          </Card>
        </>
      )}

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Register New Hotel"
        description="This property will be automatically linked to your organization."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Hotel Name *</Label>
              <Input value={formState.name} onChange={(e) => handleChange('name', e.target.value)} placeholder="e.g. Royal Palms Resort" required />
            </div>
            <div className="space-y-2">
              <Label>Email Address *</Label>
              <Input type="email" value={formState.email} onChange={(e) => handleChange('email', e.target.value)} placeholder="contact@hotel.com" required />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone Number *</Label>
              <Input value={formState.phone_number} onChange={(e) => handleChange('phone_number', e.target.value)} placeholder="9988776655" required />
            </div>
            <div className="space-y-2">
              <Label>Street Address *</Label>
              <Input value={formState.street_address} onChange={(e) => handleChange('street_address', e.target.value)} placeholder="789 Beach Road" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>City *</Label>
              <Input value={formState.city} onChange={(e) => handleChange('city', e.target.value)} placeholder="Goa" required />
            </div>
            <div className="space-y-2">
              <Label>Country *</Label>
              <Input value={formState.country} onChange={(e) => handleChange('country', e.target.value)} required />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
