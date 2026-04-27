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
import { Card, CardTitle } from '@/components/ui/card';
import { 
  Utensils, MapPin, Eye, Phone, Mail, Users, Plus, 
  AlertTriangle, Loader2, Star, TrendingUp 
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/stores/authStore';
import apiClient from '@/api/client';

export default function Restaurants() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  
  const [restaurants, setRestaurants] = useState<any[]>([]);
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
  const hasRestaurantFeature = user?.features?.includes('restaurant') || user?.role === 'super_admin' || user?.role === 'org_owner';

  const fetchRestaurants = async () => {
    try {
      setIsLoading(true);
      const res = await apiClient.get('/restaurant/restaurants/');
      const rawData = Array.isArray(res.data) ? res.data : (res.data.results || []);
      const formattedData = rawData.map((r: any) => ({
        id: r.id,
        name: r.name,
        code: r.code,
        city: r.city,
        country: r.country,
        address: r.address,
        state: r.state,
        pincode: r.pincode,
        status: r.is_active ? 'active' : 'inactive',
        organization: r.organization
      }));
      setRestaurants(formattedData);
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 403) {
        toast({ title: "Access Denied", description: "You don't have permission to view restaurants.", variant: "destructive" });
      } else {
        toast({ title: "Failed to fetch restaurants", variant: "destructive" });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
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
        organization: orgId,
        is_deleted: false
      };

      await apiClient.post('/restaurant/restaurants/', payload);
      
      toast({ title: "Success", description: "Restaurant added successfully." });
      setIsModalOpen(false);
      fetchRestaurants();
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || "Failed to add restaurant.";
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
      header: 'Restaurant Name',
      key: 'name',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-pink-100 text-pink-600">
            <Utensils className="h-4 w-4" />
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
        title="Restaurants"
        description="Manage and monitor all dining outlets in your organization."
        action={{
          label: 'Add Restaurant',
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
            <StatCard title="Total Outlets" value={restaurants.length} icon={<Utensils className="h-5 w-5" />} color="pink" />
            <StatCard title="Active Units" value={restaurants.filter(r => r.status === 'active').length} icon={<ShieldCheck className="h-5 w-5" />} color="emerald" />
            <StatCard title="Total Staff" value="45" icon={<Users className="h-5 w-5" />} color="purple" />
            <StatCard title="Daily Growth" value="+12%" icon={<TrendingUp className="h-5 w-5" />} color="orange" />
          </div>

          <Card className="rounded-[2.5rem] border-0 shadow-xl overflow-hidden bg-white">
            <div className="p-8 border-b bg-slate-50/50 flex justify-between items-center">
              <CardTitle className="text-xl font-black tracking-tight">Active Dining Network</CardTitle>
              <Badge variant="outline" className="rounded-full px-4 py-1 bg-white shadow-sm border-slate-200 text-slate-500 font-bold">
                {restaurants.length} Locations
              </Badge>
            </div>
            <DataTable columns={columns} data={restaurants} />
          </Card>
        </>
      )}

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Add Restaurant Outlet"
        description="Register a new dining location in your organization network."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Restaurant Name *</Label>
              <Input value={formState.name} onChange={(e) => handleChange('name', e.target.value)} placeholder="e.g. Spice Villa" required />
            </div>
            <div className="space-y-2">
              <Label>Restaurant Code (Slug)</Label>
              <Input value={formState.code} onChange={(e) => handleChange('code', e.target.value)} placeholder="e.g. spice_villa" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Address *</Label>
            <Input value={formState.address} onChange={(e) => handleChange('address', e.target.value)} placeholder="Connaught Place" required />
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

function ShieldCheck(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
