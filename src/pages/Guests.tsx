import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, UserCheck, Crown, Mail, Phone, Loader2, Plus, Pencil, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { 
  getGuests, 
  createGuest, 
  updateGuest, 
  deleteGuest, 
  type Guest 
} from '@/services/hotelAdminGuestService';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function Guests() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [guestToDelete, setGuestToDelete] = useState<string | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<Guest>>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    id_type: 'aadhaar',
    id_number: '',
    address: ''
  });

  const fetchGuests = async () => {
    try {
      setLoading(true);
      const data = await getGuests();
      setGuests(data);
    } catch (error) {
      console.error('Error fetching guests:', error);
      toast({ title: 'Error', description: 'Failed to load guests', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, []);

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
              <span className="font-medium">{guest.first_name} {guest.last_name}</span>
            </div>
            <p className="text-sm text-muted-foreground">{guest.address}</p>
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
          <p className="capitalize">{guest.id_type?.replace('_', ' ')}</p>
          <p className="text-muted-foreground font-mono">{guest.id_number}</p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (guest) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={() => handleEdit(guest)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => { setGuestToDelete(guest.id!); setIsDeleting(true); }}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-24',
    },
  ];

  const handleAdd = () => {
    setSelectedGuest(null);
    setFormData({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      id_type: 'aadhaar',
      id_number: '',
      address: ''
    });
    setIsModalOpen(true);
  };

  const handleEdit = (guest: Guest) => {
    setSelectedGuest(guest);
    setFormData({
      first_name: guest.first_name,
      last_name: guest.last_name,
      email: guest.email,
      phone: guest.phone,
      id_type: guest.id_type,
      id_number: guest.id_number,
      address: guest.address
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (selectedGuest?.id) {
        await updateGuest(selectedGuest.id, formData);
        toast({ title: 'Success', description: 'Guest profile updated' });
      } else {
        await createGuest(formData);
        toast({ title: 'Success', description: 'Guest profile created' });
      }
      setIsModalOpen(false);
      fetchGuests();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save guest profile', variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    if (!guestToDelete) return;
    try {
      await deleteGuest(guestToDelete);
      toast({ title: 'Success', description: 'Guest profile deleted' });
      fetchGuests();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete guest profile', variant: 'destructive' });
    } finally {
      setIsDeleting(false);
      setGuestToDelete(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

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
        searchKey="first_name"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedGuest ? 'Edit Guest' : 'Add New Guest'}
        description="Enter guest information"
        onSubmit={handleSubmit}
        submitLabel={selectedGuest ? 'Update' : 'Add Guest'}
        size="lg"
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>First Name</Label>
              <Input 
                value={formData.first_name} 
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} 
                placeholder="John" 
              />
            </div>
            <div className="space-y-2">
              <Label>Last Name</Label>
              <Input 
                value={formData.last_name} 
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} 
                placeholder="Smith" 
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <Input 
                type="email" 
                value={formData.email} 
                onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                placeholder="john@email.com" 
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input 
                value={formData.phone} 
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })} 
                placeholder="+91 00000 00000" 
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>ID Type</Label>
              <Select 
                value={formData.id_type} 
                onValueChange={(val: any) => setFormData({ ...formData, id_type: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aadhaar">Aadhaar</SelectItem>
                  <SelectItem value="passport">Passport</SelectItem>
                  <SelectItem value="driving_license">Driving License</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>ID Number</Label>
              <Input 
                value={formData.id_number} 
                onChange={(e) => setFormData({ ...formData, id_number: e.target.value })} 
                placeholder="ID Number" 
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input 
              value={formData.address} 
              onChange={(e) => setFormData({ ...formData, address: e.target.value })} 
              placeholder="123 Main St, City" 
            />
          </div>
        </div>
      </ModalForm>

      <ConfirmDialog
        open={isDeleting}
        onOpenChange={setIsDeleting}
        title="Delete Guest Profile"
        description="Are you sure you want to delete this guest profile? This action cannot be undone."
        onConfirm={handleDelete}
      />
    </div>
  );
}