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
  Eye, 
  Building2, 
  Star, 
  BedDouble, 
  MapPin, 
  Plus, 
  Globe, 
  Phone,
  Mail,
  ShieldCheck,
  AlertTriangle,
  Loader2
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
    code: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    is_active: true
  });

  // Gatekeeper checks
  const orgId = localStorage.getItem('active-org-id') || user?.organization_id;
  const hasHotelFeature = user?.features?.includes('hotel') || user?.role === 'super_admin' || user?.role === 'org_owner';
  
  // Note: For SuperAdmin we might use a different endpoint or handle differently
  // But based on user info, they are likely logged in as Org Owner or similar

  const fetchHotels = async () => {
    try {
      setIsLoading(true);
      // Ensure organization ID is set for the request context
      const res = await apiClient.get('/hotels/hotels/');
      
      const rawData = Array.isArray(res.data) ? res.data : (res.data.results || []);
      const formattedData = rawData.map((h: any) => ({
        id: h.id,
        name: h.name,
        code: h.code,
        city: h.city,
        country: h.country,
        address: h.address,
        state: h.state,
        pincode: h.pincode,
        totalRooms: h.total_rooms || 0,
        rating: h.rating || 4.5,
        status: h.is_active ? 'active' : 'inactive',
        organization: h.organization
      }));

      setHotels(formattedData);
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 403) {
        toast({ title: "Access Denied", description: "You don't have permission to view hotels or your subscription has expired.", variant: "destructive" });
      } else {
        toast({ title: "Failed to fetch hotels", variant: "destructive" });
      }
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
      code: '',
      address: '',
      city: '',
      state: '',
      country: 'India',
      pincode: '',
      is_active: true
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      
      const payload = {
        ...formState,
        code: formState.code || formState.name.toLowerCase().replace(/\s+/g, '_'),
        organization: orgId, // Send organization ID in payload as requested by user structure
        is_deleted: false
      };

      await apiClient.post('/hotels/hotels/', payload);
      
      toast({ title: "Success", description: "Hotel added successfully." });
      setIsModalOpen(false);
      fetchHotels();
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || "Failed to add hotel.";
      toast({ 
        title: "Error", 
        description: error.response?.status === 403 ? "Forbidden: Plan limit reached or feature locked." : errorMsg,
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
          <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
            <Building2 className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900">{row.name}</span>
            <span className="text-[10px] text-slate-400 font-mono uppercase">{row.code}</span>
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
          <span className="text-[10px] text-slate-400 uppercase font-black">{row.state} - {row.pincode}</span>
        </div>
      ),
    },
    {
      header: 'Rooms',
      key: 'totalRooms',
      cell: (row) => (
        <Badge variant="outline" className="bg-slate-50 font-bold border-slate-200">
          <BedDouble className="h-3 w-3 mr-1.5 text-slate-400" />
          {row.totalRooms} Rooms
        </Badge>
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
           <Button variant="ghost" size="icon" className="rounded-xl hover:bg-blue-50 text-blue-600">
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
        description="Manage your global hotel portfolio and property details."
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
            <StatCard title="Total Hotels" value={hotels.length} icon={<Building2 className="h-5 w-5" />} color="blue" />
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
        description="Expand your portfolio. This hotel will be automatically linked to your organization."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Hotel Name *</Label>
              <Input value={formState.name} onChange={(e) => handleChange('name', e.target.value)} placeholder="e.g. Royal Palms Resort" required />
            </div>
            <div className="space-y-2">
              <Label>Hotel Code (Slug)</Label>
              <Input value={formState.code} onChange={(e) => handleChange('code', e.target.value)} placeholder="e.g. royal_palms" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Address *</Label>
            <Input value={formState.address} onChange={(e) => handleChange('address', e.target.value)} placeholder="123 MG Road" required />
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
              <Label>Country *</Label>
              <Input value={formState.country} onChange={(e) => handleChange('country', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Pincode *</Label>
              <Input value={formState.pincode} onChange={(e) => handleChange('pincode', e.target.value)} required />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
