import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { 
  getAmenities, 
  createAmenity, 
  updateAmenity, 
  deleteAmenity, 
  type Amenity 
} from '@/services/amenityService';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Plus, Loader2, Image as ImageIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

export default function Amenities() {
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedAmenity, setSelectedAmenity] = useState<Amenity | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: null as File | null,
  });

  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const data = await getAmenities();
      setAmenities(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to load amenities', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns: Column<Amenity>[] = [
    {
      key: 'icon',
      header: 'Icon',
      cell: (amenity) => (
        <Avatar className="h-10 w-10 rounded-lg">
          <AvatarImage src={amenity.icon} alt={amenity.name} className="object-cover" />
          <AvatarFallback className="rounded-lg bg-primary/10">
            <ImageIcon className="h-5 w-5 text-primary" />
          </AvatarFallback>
        </Avatar>
      ),
    },
    {
      key: 'name',
      header: 'Name',
      cell: (amenity) => <span className="font-medium">{amenity.name}</span>,
    },
    {
      key: 'description',
      header: 'Description',
      cell: (amenity) => <span className="text-sm text-muted-foreground line-clamp-1">{amenity.description || 'No description'}</span>,
    },
    {
      key: 'actions',
      header: '',
      cell: (amenity) => (
        <div className="flex items-center gap-2 justify-end">
          <Button variant="ghost" size="icon" onClick={() => handleEdit(amenity)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => handleDelete(amenity)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  const handleAdd = () => {
    setSelectedAmenity(null);
    setFormData({ name: '', description: '', icon: null });
    setIsModalOpen(true);
  };

  const handleEdit = (amenity: Amenity) => {
    setSelectedAmenity(amenity);
    setFormData({
      name: amenity.name,
      description: amenity.description || '',
      icon: null, // Don't pre-set file input
    });
    setIsModalOpen(true);
  };

  const handleDelete = (amenity: Amenity) => {
    setSelectedAmenity(amenity);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedAmenity?.id) {
      try {
        await deleteAmenity(selectedAmenity.id);
        toast({ title: 'Success', description: 'Amenity deleted successfully' });
        fetchData();
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete amenity', variant: 'destructive' });
      }
    }
    setIsDeleteOpen(false);
  };

  const handleSubmit = async () => {
    try {
      if (selectedAmenity?.id) {
        await updateAmenity(selectedAmenity.id, formData);
        toast({ title: 'Success', description: 'Amenity updated successfully' });
      } else {
        if (!formData.icon) {
          toast({ title: 'Icon Required', description: 'Please select an icon for the new amenity', variant: 'destructive' });
          return;
        }
        await createAmenity(formData);
        toast({ title: 'Success', description: 'Amenity created successfully' });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast({ 
        title: 'Error', 
        description: error?.response?.data?.detail || 'Failed to save amenity', 
        variant: 'destructive' 
      });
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
        title="Amenities" 
        description="Manage hotel and room amenities" 
        action={{
          label: 'Add Amenity',
          onClick: handleAdd,
          icon: <Plus className="h-4 w-4" />
        }}
      />

      <DataTable data={amenities} columns={columns} searchKey="name" searchPlaceholder="Search amenities..." />

      <ModalForm 
        open={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        title={selectedAmenity ? 'Edit Amenity' : 'Add New Amenity'} 
        onSubmit={handleSubmit}
        submitLabel={selectedAmenity ? 'Update' : 'Create'}
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <Label>Name</Label>
            <Input 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})} 
              placeholder="e.g. Free Wi-Fi, Swimming Pool"
            />
          </div>
          <div className="space-y-1">
            <Label>Icon</Label>
            <Input 
              type="file" 
              accept="image/*" 
              onChange={e => setFormData({...formData, icon: e.target.files?.[0] || null})} 
            />
            {selectedAmenity && !formData.icon && (
              <p className="text-[10px] text-muted-foreground mt-1">Leave empty to keep current icon</p>
            )}
          </div>
          <div className="space-y-1">
            <Label>Description</Label>
            <Textarea 
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
              placeholder="Optional description"
            />
          </div>
        </div>
      </ModalForm>

      <ConfirmDialog 
        open={isDeleteOpen} 
        onOpenChange={setIsDeleteOpen} 
        title="Delete Amenity?" 
        description={`Are you sure you want to delete "${selectedAmenity?.name}"?`}
        onConfirm={handleConfirmDelete} 
        variant="destructive" 
      />
    </div>
  );
}
