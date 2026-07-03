import { useState, useEffect } from 'react';
import { cn } from "@/lib/utils";
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { Vendor } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, Truck, Star, Mail, Phone, Loader2, Plus, Trash2, Pencil } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { getVendors, createVendor, updateVendor, deleteVendor } from '@/services/vendorService';

export default function Vendors() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const { toast } = useToast();

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    rating: 5,
    status: 'active' as any
  });

  const fetchVendors = async () => {
    try {
      setIsLoading(true);
      const data = await getVendors();
      setVendors(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to load vendors', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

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
      key: 'status',
      header: 'Status',
      cell: (vendor) => <StatusBadge status={vendor.status} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (vendor) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={() => handleEdit(vendor)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="destructive" size="icon" onClick={() => handleDelete(vendor.id!)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const handleAdd = () => {
    setSelectedVendor(null);
    setFormData({
      name: '',
      category: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      rating: 5,
      status: 'active'
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleEdit = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setFormData({
      name: vendor.name,
      category: vendor.category,
      contactPerson: vendor.contactPerson,
      phone: vendor.phone,
      email: vendor.email,
      address: vendor.address || '',
      rating: vendor.rating || 5,
      status: vendor.status || 'active'
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this vendor?')) {
      try {
        await deleteVendor(id);
        toast({ title: 'Success', description: 'Vendor deleted successfully' });
        fetchVendors();
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete vendor', variant: 'destructive' });
      }
    }
  };

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name || !formData.name.trim()) {
      newErrors.name = 'Company Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Company Name must be at least 2 characters';
    }

    if (formData.contactPerson && formData.contactPerson.trim().length < 2) {
      newErrors.contactPerson = 'Contact Person must be at least 2 characters';
    }

    if (!formData.phone || !formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be exactly 10 digits';
    }

    if (formData.email && formData.email.trim() && !/^[\w.+-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      const firstError = Object.values(newErrors)[0];
      toast({ title: 'Validation Error', description: firstError, variant: 'destructive' });
      return;
    }

    setFormErrors({});
    try {
      if (selectedVendor?.id) {
        await updateVendor(selectedVendor.id, formData);
        toast({ title: 'Success', description: 'Vendor updated successfully' });
      } else {
        await createVendor(formData);
        toast({ title: 'Success', description: 'Vendor created successfully' });
      }
      setIsModalOpen(false);
      fetchVendors();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save vendor', variant: 'destructive' });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendors"
        description="Manage supplier relationships"
        action={{ label: 'Add Vendor', onClick: handleAdd, icon: <Plus className="h-4 w-4" /> }}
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
        title={selectedVendor ? 'Edit Vendor' : 'Add New Vendor'}
        description="Manage vendor information"
        onSubmit={handleSubmit}
        submitLabel={selectedVendor ? 'Update' : 'Add Vendor'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Company Name *</Label>
              <Input 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20)})} 
                maxLength={20}
                placeholder="Vendor name" 
                className={cn(formErrors.name ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "")}
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Input value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="Category" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Contact Person</Label>
              <Input 
                value={formData.contactPerson} 
                onChange={e => setFormData({...formData, contactPerson: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20)})} 
                maxLength={20}
                placeholder="Contact name" 
                className={cn(formErrors.contactPerson ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "")}
              />
            </div>
            <div className="space-y-2">
              <Label>Phone *</Label>
              <Input 
                value={formData.phone} 
                onChange={e => setFormData({...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})} 
                maxLength={10}
                placeholder="9876543210" 
                className={cn(formErrors.phone ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "")}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input 
              type="email" 
              value={formData.email} 
              onChange={e => setFormData({...formData, email: e.target.value})} 
              placeholder="vendor@email.com" 
              className={cn(formErrors.email ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "")}
            />
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Business address" />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}