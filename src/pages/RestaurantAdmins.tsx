 import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserCheck, Eye, Mail, Utensils, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

 type Admin = {
  id: string;    
  name: string;
  email: string;
  restaurant: string;
  phone?: string;
  status?: 'active' | 'inactive';
  createdAt?: string;
};

export default function RestaurantAdmins() {
  const [admins] = useState<Admin[]>([
    { 
      id: '1', 
      name: 'Rahul Sharma', 
      email: 'rahul@mail.com', 
      restaurant: 'Spice Villa',
      phone: '+91 98765 43210',
      status: 'active',
      createdAt: '2024-01-15'
    },
    { 
      id: '2', 
      name: 'Amit Verma', 
      email: 'amit@mail.com', 
      restaurant: 'Food Hub',
      phone: '+91 98765 43211',
      status: 'active',
      createdAt: '2024-02-20'
    },
    { 
      id: '3', 
      name: 'Deepika Singh', 
      email: 'deepika@mail.com', 
      restaurant: 'Royal Kitchen',
      phone: '+91 98765 43212',
      status: 'active',
      createdAt: '2024-03-10'
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const { toast } = useToast();

  const activeAdmins = admins.filter(a => a.status === 'active').length;
  
  const columns: Column<Admin>[] = [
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
          {admin.phone && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>{admin.phone}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'restaurant',
      header: 'Assigned Restaurant',
      cell: (admin) => (
        <div className="flex items-center gap-2">
          <Utensils className="h-4 w-4 text-muted-foreground" />
          <span>{admin.restaurant}</span>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created Date',
      cell: (admin) => (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          {admin.createdAt}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (admin) => admin.status ? <StatusBadge status={admin.status} /> : <span>-</span>,
    },
    {
      key: 'actions',
      header: '',
      cell: (admin) => (
        <Button variant="ghost" size="icon" onClick={() => handleView(admin)}>
          <Eye className="h-4 w-4" />
        </Button>
      ),
      className: 'w-16',
    },
  ];

  const handleAdd = () => {
    setSelectedAdmin(null);
    setIsModalOpen(true);
  };

  const handleView = (a: Admin) => {
    setSelectedAdmin(a);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: 'Admin saved successfully' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Restaurant Admins"
        description="Manage and assign restaurant administrators"
        action={{ label: 'Add Admin', onClick: handleAdd }}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <StatCard
          title="Total Admins"
          value={admins.length}
          icon={<UserCheck className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Active Admins"
          value={activeAdmins}
          icon={<UserCheck className="h-5 w-5 text-green-500" />}
        />
      </div>

      <DataTable<Admin>
        data={admins}
        columns={columns}
        searchPlaceholder="Search admin..."
        searchKey="name"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedAdmin ? 'Admin Details' : 'Add Admin'}
        description={selectedAdmin ? 'Update admin information' : 'Add a new restaurant admin'}
        onSubmit={handleSubmit}
        submitLabel={selectedAdmin ? 'Update' : 'Add'}
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input placeholder="Admin full name" defaultValue={selectedAdmin?.name || ''} />
          </div>

          <div className="space-y-2">
            <Label>Email</Label>
            <Input placeholder="admin@email.com" type="email" defaultValue={selectedAdmin?.email || ''} />
          </div>

          <div className="space-y-2">
            <Label>Phone</Label>
            <Input placeholder="+91 XXXXX XXXXX" defaultValue={selectedAdmin?.phone || ''} />
          </div>

          <div className="space-y-2">
            <Label>Assigned Restaurant</Label>
            <Input placeholder="Select restaurant" defaultValue={selectedAdmin?.restaurant || ''} />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}