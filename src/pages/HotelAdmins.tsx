import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { mockHotelAdmins, mockHotels } from '@/data/mockData';
import { User } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Mail, Phone, Building2, UserCog } from 'lucide-react';

export default function HotelAdmins() {
  const [admins, setAdmins] = useState<User[]>(mockHotelAdmins);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<User | null>(null);
  const { toast } = useToast();

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Admin Name',
      cell: (admin) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="font-medium text-primary">
              {admin.name.split(' ').map((n) => n[0]).join('')}
            </span>
          </div>
          <div>
            <p className="font-medium">{admin.name}</p>
            <p className="text-xs text-muted-foreground">{admin.id.toUpperCase()}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Contact Info',
      cell: (admin) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="h-3 w-3 text-muted-foreground" />
            {admin.email}
          </div>
        </div>
      ),
    },
    {
      key: 'hotelId',
      header: 'Assigned Hotel',
      cell: (admin) => {
        const hotel = mockHotels.find(h => h.id === admin.hotelId);
        return (
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span>{hotel?.name || 'Not Assigned'}</span>
          </div>
        );
      },
    },
    {
      key: 'createdAt',
      header: 'Created Date',
      cell: (admin) => admin.createdAt,
    },
    {
      key: 'actions',
      header: '',
      cell: (admin) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setSelectedAdmin(admin);
            setIsModalOpen(true);
          }}
        >
          Edit
        </Button>
      ),
    },
  ];

  const handleAdd = () => {
    setSelectedAdmin(null);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: selectedAdmin ? 'Admin updated' : 'Admin added',
      description: 'The hotel administrator has been saved successfully.',
    });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotel Administrators"
        description="Manage hotel-level administrator accounts"
        action={{
          label: 'Add Admin',
          onClick: handleAdd,
          icon: <UserCog className="h-4 w-4 mr-2" />
        }}
      />

      <DataTable
        data={admins}
        columns={columns}
        searchPlaceholder="Search admins by name or email..."
        searchKey="name"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedAdmin ? 'Edit Admin' : 'Add New Admin'}
        description="Fill in the details for the hotel administrator account"
        onSubmit={handleSubmit}
        submitLabel={selectedAdmin ? 'Update Admin' : 'Create Admin'}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input id="name" defaultValue={selectedAdmin?.name} placeholder="Enter full name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input id="email" type="email" defaultValue={selectedAdmin?.email} placeholder="admin@hotel.com" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hotel">Assign Hotel</Label>
            <Select defaultValue={selectedAdmin?.hotelId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a hotel" />
              </SelectTrigger>
              <SelectContent>
                {mockHotels.map((hotel) => (
                  <SelectItem key={hotel.id} value={hotel.id}>
                    {hotel.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {!selectedAdmin && (
            <div className="space-y-2">
              <Label htmlFor="password">Temporary Password</Label>
              <Input id="password" type="password" placeholder="••••••••" required />
            </div>
          )}
        </div>
      </ModalForm>
    </div>
  );
}
