import { useState, useEffect } from 'react';
import apiClient from '@/api/client';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { 
  Eye, 
  Building2, 
  Star, 
  BedDouble, 
  MapPin, 
  Plus, 
  Globe, 
  Hash, 
  Navigation,
  Phone,
  Mail,
  ShieldCheck
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function Hotels() {
  const [hotels, setHotels] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [formState, setFormState] = useState({
    name: '',
    city: '',
    country: '',
    address: '',
    state: '',
    pincode: ''
  });

  const { toast } = useToast();

  const fetchHotels = async () => {
    try {
      const res = await apiClient.get('/hotels/hotels/');
      
      // The API returns an array or an object with results
      const rawData = Array.isArray(res.data) ? res.data : (res.data.results || []);

      const data = rawData.map((h: any) => ({
        id: h.id,
        name: h.name,
        city: h.city,
        country: h.country,
        address: h.address,
        state: h.state,
        pincode: h.pincode,
        totalRooms: h.total_rooms || 0,
        rating: h.rating || 4.5,
        phone: h.phone || 'N/A',
        email: h.email || 'N/A',
        status: h.is_active ? 'active' : 'inactive'
      }));

      setHotels(data);
    } catch (err) {
      console.error(err);
      toast({ title: "Failed to fetch hotels", variant: "destructive" });
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  const handleChange = (key: string, value: string) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const handleAdd = () => {
    setSelectedHotel(null);
    setFormState({
      name: '',
      city: '',
      country: '',
      address: '',
      state: '',
      pincode: ''
    });
    setIsModalOpen(true);
  };

  const handleView = (hotel: any) => {
    setSelectedHotel(hotel);
    setFormState({
      name: hotel.name,
      city: hotel.city,
      country: hotel.country,
      address: hotel.address,
      state: hotel.state,
      pincode: hotel.pincode
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (selectedHotel) {
      setIsModalOpen(false);
      return;
    }

    if (!formState.name || !formState.city || !formState.country) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        name: formState.name.trim(),
        code: formState.name.toLowerCase().trim().replace(/\s+/g, "_"),
        address: formState.address.trim(),
        city: formState.city.trim(),
        state: formState.state.trim() || "NA",
        country: formState.country.trim(),
        pincode: formState.pincode.trim() || "000000",
        is_active: true,
        is_deleted: false,
        organization: "3fa85f64-5717-4562-b3fc-2c963f66afa6" // Default Org ID as per your backend requirement
      };

      await apiClient.post('/hotels/hotels/', payload);

      toast({ title: "Hotel added successfully" });
      setIsModalOpen(false);
      fetchHotels();
    } catch (err: any) {
      console.error(err);
      toast({ 
        title: "Add failed", 
        description: err.response?.data?.message || "Something went wrong while adding the hotel.",
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const activeHotels = hotels.filter((h) => h.status === 'active').length;
  const totalRooms = hotels.reduce((sum, h) => sum + (h.totalRooms || 0), 0);

  const columns: Column<any>[] = [
    {
      key: 'name',
      header: 'Hotel Details',
      cell: (hotel) => (
        <div className="flex items-center gap-4 py-1">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 leading-none mb-1">{hotel.name}</span>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {hotel.city}, {hotel.country}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'address',
      header: 'Full Address',
      cell: (hotel) => <span className="text-sm text-slate-600 line-clamp-1 max-w-[200px]">{hotel.address}</span>,
    },
    {
      key: 'rooms',
      header: 'Inventory',
      cell: (hotel) => (
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-900">{hotel.totalRooms} Rooms</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className={cn("h-3 w-3", s <= 4 ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200")} />
            ))}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Operational Status',
      cell: (hotel) => <StatusBadge status={hotel.status} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (hotel) => (
        <div className="flex justify-end">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full hover:bg-primary/10 hover:text-primary" onClick={() => handleView(hotel)}>
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotels Management"
        description="Monitor and manage all hotel properties in your organization"
        action={{ label: 'Add New Hotel', onClick: handleAdd, icon: <Plus className="h-4 w-4" /> }}
      />

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Properties" value={hotels.length} icon={<Building2 className="text-primary" />} />
        <StatCard title="Active Status" value={activeHotels} icon={<ShieldCheck className="text-emerald-500" />} />
        <StatCard title="Total Capacity" value={`${totalRooms} Units`} icon={<BedDouble className="text-blue-500" />} />
        <StatCard title="Avg Rating" value="4.8" icon={<Star className="text-amber-500" />} />
      </div>

      <Card className="rounded-3xl border-slate-200/60 shadow-sm overflow-hidden">
        <DataTable data={hotels} columns={columns} searchKey="name" />
      </Card>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedHotel ? "Property Details" : "Register New Hotel"}
        description={selectedHotel ? "View detailed information about this property." : "Enter property details to add it to your organization."}
        onSubmit={handleSubmit}
        submitLabel={selectedHotel ? "Close" : "Add Hotel"}
        isLoading={isLoading}
        size="lg"
      >
        <div className="grid gap-6 py-2">
          {/* Section 1: Basic Info */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 border-b pb-2">General Information</h4>
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label className="font-bold flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" /> Hotel Name <span className="text-red-500">*</span>
                </Label>
                <Input 
                  placeholder="e.g. Grand Plaza Resort" 
                  value={formState.name}
                  disabled={!!selectedHotel}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="rounded-xl h-11 focus-visible:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Location Info */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 border-b pb-2">Location & Address</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-bold flex items-center gap-2">
                  <Navigation className="h-4 w-4 text-primary" /> City <span className="text-red-500">*</span>
                </Label>
                <Input 
                  placeholder="e.g. Mumbai" 
                  value={formState.city}
                  disabled={!!selectedHotel}
                  onChange={(e) => handleChange("city", e.target.value)}
                  className="rounded-xl h-11"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold flex items-center gap-2">
                  <Globe className="h-4 w-4 text-primary" /> State
                </Label>
                <Input 
                  placeholder="e.g. Maharashtra" 
                  value={formState.state}
                  disabled={!!selectedHotel}
                  onChange={(e) => handleChange("state", e.target.value)}
                  className="rounded-xl h-11"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold flex items-center gap-2">
                  <Globe className="h-4 w-4 text-primary" /> Country <span className="text-red-500">*</span>
                </Label>
                <Input 
                  placeholder="e.g. India" 
                  value={formState.country}
                  disabled={!!selectedHotel}
                  onChange={(e) => handleChange("country", e.target.value)}
                  className="rounded-xl h-11"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold flex items-center gap-2">
                  <Hash className="h-4 w-4 text-primary" /> Pincode
                </Label>
                <Input 
                  placeholder="6-digit code" 
                  value={formState.pincode}
                  disabled={!!selectedHotel}
                  onChange={(e) => handleChange("pincode", e.target.value)}
                  className="rounded-xl h-11"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label className="font-bold flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" /> Full Address
                </Label>
                <Input 
                  placeholder="Street, Landmark, etc." 
                  value={formState.address}
                  disabled={!!selectedHotel}
                  onChange={(e) => handleChange("address", e.target.value)}
                  className="rounded-xl h-11"
                />
              </div>
            </div>
          </div>

          {!selectedHotel && (
            <div className="bg-primary/5 p-4 rounded-2xl flex items-start gap-3 border border-primary/10">
              <ShieldCheck className="h-5 w-5 text-primary mt-0.5" />
              <p className="text-[11px] text-slate-600 leading-relaxed">
                By adding this property, it will be automatically linked to your organization and set to <span className="font-bold text-primary italic">Active</span>. You can manage rooms and staff assignments from the property dashboard later.
              </p>
            </div>
          )}
        </div>
      </ModalForm>
    </div>
  );
}
