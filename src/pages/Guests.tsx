import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { mockGuests } from '@/data/mockData';
import { Guest } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, UserCheck, Crown, Mail, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export default function Guests() {
  const [guests] = useState<Guest[]>(mockGuests);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const { toast } = useToast();

  const columns: Column<Guest>[] = [
    {
      key: 'name',
      header: 'Guest',
      cell: (guest) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <UserCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium">{guest.name}</span>
              {guest.vipStatus && (
                <Crown className="h-4 w-4 text-warning" />
              )}
            </div>
            <p className="text-sm text-muted-foreground">{guest.nationality}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      cell: (guest) => (
        <div className="text-sm">
          <div className="flex items-center gap-1">
            <Mail className="h-3 w-3 text-muted-foreground" />
            <span>{guest.email}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Phone className="h-3 w-3" />
            <span>{guest.phone}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'id',
      header: 'ID',
      cell: (guest) => (
        <div className="text-sm">
          <p>{guest.idType}</p>
          <p className="text-muted-foreground font-mono">{guest.idNumber}</p>
        </div>
      ),
    },
    {
      key: 'bookings',
      header: 'Bookings',
      cell: (guest) => (
        <Badge variant="secondary">{guest.totalBookings}</Badge>
      ),
    },
    {
      key: 'spent',
      header: 'Total Spent',
      cell: (guest) => (
        <span className="font-medium">₹{guest.totalSpent.toLocaleString()}</span>
      ),
    },
    {
      key: 'vip',
      header: 'Status',
      cell: (guest) => (
        guest.vipStatus ? (
          <Badge className="bg-warning/10 text-warning border-warning/20">VIP</Badge>
        ) : (
          <Badge variant="secondary">Regular</Badge>
        )
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (guest) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleView(guest)}
        >
          <Eye className="h-4 w-4" />
        </Button>
      ),
      className: 'w-16',
    },
  ];

  const handleAdd = () => {
    setSelectedGuest(null);
    setIsModalOpen(true);
  };

  const handleView = (guest: Guest) => {
    setSelectedGuest(guest);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: 'Guest saved successfully' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Guests"
        description="Manage guest profiles and history"
        action={{ label: 'Add Guest', onClick: handleAdd }}
      />

      <DataTable
        data={guests}
        columns={columns}
        searchPlaceholder="Search guests..."
        searchKey="name"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedGuest ? 'Guest Details' : 'Add New Guest'}
        description={selectedGuest ? `Guest since ${selectedGuest.createdAt}` : 'Enter guest information'}
        onSubmit={handleSubmit}
        submitLabel={selectedGuest ? 'Update' : 'Add Guest'}
        size="lg"
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input defaultValue={selectedGuest?.name} placeholder="John Smith" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" defaultValue={selectedGuest?.email} placeholder="john@email.com" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input defaultValue={selectedGuest?.phone} placeholder="+1 555 0100" />
            </div>
            <div className="space-y-2">
              <Label>Nationality</Label>
              <Input defaultValue={selectedGuest?.nationality} placeholder="USA" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>ID Type</Label>
              <Input defaultValue={selectedGuest?.idType} placeholder="Passport" />
            </div>
            <div className="space-y-2">
              <Label>ID Number</Label>
              <Input defaultValue={selectedGuest?.idNumber} placeholder="AB123456" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input defaultValue={selectedGuest?.address} placeholder="123 Main St, City" />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}