import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { mockHotels } from '@/data/mockData';
import { Hotel } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, Building2, Star, BedDouble, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Hotels() {
  const [hotels] = useState<Hotel[]>(mockHotels);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const { toast } = useToast();

  const activeHotels = hotels.filter((h) => h.status === 'active').length;
  const totalRooms = hotels.reduce((sum, h) => sum + h.totalRooms, 0);

  const columns: Column<Hotel>[] = [
    {
      key: 'name',
      header: 'Hotel',
      cell: (hotel) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="font-medium">{hotel.name}</p>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span>{hotel.city}, {hotel.country}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'address',
      header: 'Address',
      cell: (hotel) => <span className="text-muted-foreground">{hotel.address}</span>,
    },
    {
      key: 'rooms',
      header: 'Rooms',
      cell: (hotel) => (
        <div className="flex items-center gap-1">
          <BedDouble className="h-4 w-4 text-muted-foreground" />
          <span>{hotel.totalRooms}</span>
        </div>
      ),
    },
    {
      key: 'rating',
      header: 'Rating',
      cell: (hotel) => (
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 text-warning fill-warning" />
          <span className="font-medium">{hotel.rating}</span>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      cell: (hotel) => (
        <div className="text-sm">
          <p>{hotel.phone}</p>
          <p className="text-muted-foreground">{hotel.email}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (hotel) => <StatusBadge status={hotel.status} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (hotel) => (
        <Button variant="ghost" size="icon" onClick={() => handleView(hotel)}>
          <Eye className="h-4 w-4" />
        </Button>
      ),
      className: 'w-16',
    },
  ];

  const handleAdd = () => {
    setSelectedHotel(null);
    setIsModalOpen(true);
  };

  const handleView = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: 'Hotel saved successfully' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotels"
        description="Manage all hotels in the system"
        action={{ label: 'Add Hotel', onClick: handleAdd }}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Total Hotels"
          value={hotels.length}
          icon={<Building2 className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Active"
          value={activeHotels}
          icon={<Building2 className="h-5 w-5 text-success" />}
        />
        <StatCard
          title="Total Rooms"
          value={totalRooms}
          icon={<BedDouble className="h-5 w-5 text-info" />}
        />
        <StatCard
          title="Avg. Rating"
          value={(hotels.reduce((sum, h) => sum + h.rating, 0) / hotels.length).toFixed(1)}
          icon={<Star className="h-5 w-5 text-warning" />}
        />
      </div>

      <DataTable
        data={hotels}
        columns={columns}
        searchPlaceholder="Search hotels..."
        searchKey="name"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedHotel ? 'Hotel Details' : 'Add New Hotel'}
        description="Manage hotel information"
        onSubmit={handleSubmit}
        submitLabel={selectedHotel ? 'Update' : 'Add Hotel'}
        size="lg"
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Hotel Name</Label>
            <Input defaultValue={selectedHotel?.name} placeholder="Hotel name" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>City</Label>
              <Input defaultValue={selectedHotel?.city} placeholder="City" />
            </div>
            <div className="space-y-2">
              <Label>Country</Label>
              <Input defaultValue={selectedHotel?.country} placeholder="Country" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input defaultValue={selectedHotel?.address} placeholder="Full address" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input defaultValue={selectedHotel?.phone} placeholder="+1 234 567 8900" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" defaultValue={selectedHotel?.email} placeholder="info@hotel.com" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Total Rooms</Label>
            <Input type="number" defaultValue={selectedHotel?.totalRooms} placeholder="Number of rooms" />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}