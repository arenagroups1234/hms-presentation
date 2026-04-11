 import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Utensils, MapPin, Eye, Phone, Mail, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Restaurant = {
  id: string;
  name: string;
  city: string;
  country: string;
  address: string;
  status: 'active' | 'inactive';
  phone?: string;
  email?: string;
  manager?: string;
};

export default function Restaurants() {
  const [restaurants] = useState<Restaurant[]>([
    { 
      id: 'rest-001', 
      name: 'Spice Villa', 
      city: 'Delhi', 
      country: 'India', 
      address: 'Connaught Place, New Delhi', 
      status: 'active',
      phone: '+91 11 2374 0000',
      email: 'spice@villa.com',
      manager: 'Priya Singh'
    },
    { 
      id: 'rest-002', 
      name: 'Food Hub', 
      city: 'Mumbai', 
      country: 'India', 
      address: 'Andheri West, Mumbai', 
      status: 'inactive',
      phone: '+91 22 4001 0000',
      email: 'info@foodhub.com',
      manager: 'Akshay Patel'
    },
    { 
      id: 'rest-003', 
      name: 'Royal Kitchen', 
      city: 'Bangalore', 
      country: 'India', 
      address: 'Koramangala, Bangalore', 
      status: 'active',
      phone: '+91 80 2222 0000',
      email: 'royal@kitchen.com',
      manager: 'Neha Verma'
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const { toast } = useToast();

  const activeCount = restaurants.filter(r => r.status === 'active').length;
  const inactiveCount = restaurants.filter(r => r.status === 'inactive').length;
  const uniqueCities = new Set(restaurants.map(r => r.city)).size;

  const columns: Column<Restaurant>[] = [
    {
      key: 'name',
      header: 'Restaurant',
      cell: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <Utensils className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="font-medium">{r.name}</p>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span>{r.city}, {r.country}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'address',
      header: 'Address',
      cell: (r) => <span className="text-muted-foreground text-sm">{r.address}</span>,
    },
    {
      key: 'contact',
      header: 'Contact',
      cell: (r) => (
        <div className="space-y-1 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Phone className="h-3 w-3" />
            <span>{r.phone}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Mail className="h-3 w-3" />
            <span>{r.email}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'manager',
      header: 'Manager',
      cell: (r) => (
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">{r.manager}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (r) => (
        <Button variant="ghost" size="icon" onClick={() => handleView(r)}>
          <Eye className="h-4 w-4" />
        </Button>
      ),
      className: 'w-16',
    },
  ];

  const handleAdd = () => {
    setSelectedRestaurant(null);
    setIsModalOpen(true);
  };

  const handleView = (r: Restaurant) => {
    setSelectedRestaurant(r);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: 'Restaurant saved successfully' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Restaurants"
        description="Manage and monitor all restaurant locations"
        action={{ label: 'Add Restaurant', onClick: handleAdd }}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard 
          title="Total Restaurants" 
          value={restaurants.length} 
          icon={<Utensils className="h-5 w-5 text-primary" />} 
        />
        <StatCard 
          title="Active" 
          value={activeCount} 
          icon={<Utensils className="h-5 w-5 text-green-500" />} 
        />
        <StatCard 
          title="Cities" 
          value={uniqueCities} 
          icon={<MapPin className="h-5 w-5 text-blue-500" />} 
        />
      </div>

      <DataTable<Restaurant> 
        data={restaurants} 
        columns={columns} 
        searchPlaceholder="Search restaurants..." 
        searchKey="name" 
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedRestaurant ? 'Restaurant Details' : 'Add Restaurant'}
        description={selectedRestaurant ? 'Update restaurant information' : 'Add a new restaurant location'}
        onSubmit={handleSubmit}
        submitLabel={selectedRestaurant ? 'Update' : 'Add'}
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Restaurant Name</Label>
            <Input placeholder="Enter restaurant name" defaultValue={selectedRestaurant?.name || ''} />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>City</Label>
              <Input placeholder="City" defaultValue={selectedRestaurant?.city || ''} />
            </div>
            <div className="space-y-2">
              <Label>Country</Label>
              <Input placeholder="Country" defaultValue={selectedRestaurant?.country || ''} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Address</Label>
            <Input placeholder="Full address" defaultValue={selectedRestaurant?.address || ''} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input placeholder="Contact phone" defaultValue={selectedRestaurant?.phone || ''} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input placeholder="Contact email" defaultValue={selectedRestaurant?.email || ''} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Manager Name</Label>
            <Input placeholder="Restaurant manager" defaultValue={selectedRestaurant?.manager || ''} />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}