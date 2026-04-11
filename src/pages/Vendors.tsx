import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { mockVendors } from '@/data/mockData';
import { Vendor } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, Truck, Star, Mail, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export default function Vendors() {
  const [vendors] = useState<Vendor[]>(mockVendors);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const { toast } = useToast();

  const columns: Column<Vendor>[] = [
    {
      key: 'name',
      header: 'Vendor',
      cell: (vendor) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Truck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-medium">{vendor.name}</p>
            <p className="text-sm text-muted-foreground">{vendor.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact Person',
      cell: (vendor) => (
        <div>
          <p className="font-medium">{vendor.contactPerson}</p>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Mail className="h-3 w-3" />
            <span>{vendor.email}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      cell: (vendor) => (
        <div className="flex items-center gap-1">
          <Phone className="h-3 w-3 text-muted-foreground" />
          <span>{vendor.phone}</span>
        </div>
      ),
    },
    {
      key: 'rating',
      header: 'Rating',
      cell: (vendor) => (
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 text-warning fill-warning" />
          <span className="font-medium">{vendor.rating}</span>
        </div>
      ),
    },
    {
      key: 'orders',
      header: 'Total Orders',
      cell: (vendor) => <Badge variant="secondary">{vendor.totalOrders}</Badge>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (vendor) => <StatusBadge status={vendor.status} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (vendor) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleView(vendor)}
        >
          <Eye className="h-4 w-4" />
        </Button>
      ),
      className: 'w-16',
    },
  ];

  const handleAdd = () => {
    setSelectedVendor(null);
    setIsModalOpen(true);
  };

  const handleView = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: 'Vendor saved successfully' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendors"
        description="Manage supplier relationships"
        action={{ label: 'Add Vendor', onClick: handleAdd }}
      />

      <DataTable
        data={vendors}
        columns={columns}
        searchPlaceholder="Search vendors..."
        searchKey="name"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedVendor ? 'Vendor Details' : 'Add New Vendor'}
        description="Manage vendor information"
        onSubmit={handleSubmit}
        submitLabel={selectedVendor ? 'Update' : 'Add Vendor'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input defaultValue={selectedVendor?.name} placeholder="Vendor name" />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Input defaultValue={selectedVendor?.category} placeholder="Category" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Contact Person</Label>
              <Input defaultValue={selectedVendor?.contactPerson} placeholder="Contact name" />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input defaultValue={selectedVendor?.phone} placeholder="+1 555 0100" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input type="email" defaultValue={selectedVendor?.email} placeholder="vendor@email.com" />
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input defaultValue={selectedVendor?.address} placeholder="Business address" />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}