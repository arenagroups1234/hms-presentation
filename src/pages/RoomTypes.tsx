import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
  getRoomTypes,
  createRoomType,
  updateRoomType,
  deleteRoomType,
  type RoomTypeDetail as RoomType,
} from '@/services/roomService';
import { getAmenities, createAmenity, type Amenity } from '@/services/amenityService';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

import { Pencil, Trash2, Layers, Loader2, Plus, Check, ChevronsUpDown, Image as ImageIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

export default function RoomTypes() {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [availableAmenities, setAvailableAmenities] = useState<Amenity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAmenityModalOpen, setIsAmenityModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    capacity: 2,
    base_price: 0,
    extra_bed_allowed: false,
    extra_bed_price: 0,
    amenities: [] as string[],
    images: [] as File[],
  });

  const [amenityFormData, setAmenityFormData] = useState({
    name: '',
    icon: null as File | null,
    description: '',
  });

  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [typesData, amenitiesData] = await Promise.all([
        getRoomTypes(),
        getAmenities(),
      ]);
      setRoomTypes(typesData);
      setAvailableAmenities(amenitiesData);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to load data', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreateAmenity = async () => {
    try {
      if (!amenityFormData.icon) return toast({ title: 'Icon Required', variant: 'destructive' });
      await createAmenity(amenityFormData);
      toast({ title: 'Amenity Created' });
      setIsAmenityModalOpen(false);
      setAmenityFormData({ name: '', icon: null, description: '' });
      fetchData();
    } catch (error) { toast({ title: 'Error', variant: 'destructive' }); }
  };

  const columns: Column<RoomType>[] = [
    {
      key: 'image',
      header: 'Preview',
      cell: (type) => {
        const primaryImg = type.images?.find(img => img.is_primary) || type.images?.[0];
        return (
          <Avatar className="h-12 w-12 rounded-lg">
            <AvatarImage src={primaryImg?.image} alt={type.name} className="object-cover" />
            <AvatarFallback className="rounded-lg bg-primary/10"><ImageIcon className="h-5 w-5 text-primary" /></AvatarFallback>
          </Avatar>
        );
      }
    },
    {
      key: 'name',
      header: 'Room Category',
      cell: (type) => (
        <div className="flex flex-col">
          <span className="font-bold text-sm">{type.name}</span>
          <span className="text-[10px] text-muted-foreground uppercase">{type.code}</span>
          <div className="flex gap-1 mt-1">
            {type.amenities?.slice(0, 3).map(a => (
              <img key={a.id} src={a.icon} alt={a.name} title={a.name} className="h-4 w-4 rounded-full border bg-muted p-0.5" />
            ))}
          </div>
        </div>
      ),
    },
    {
      key: 'pricing',
      header: 'Pricing & Capacity',
      cell: (type) => (
        <div className="flex flex-col">
          <span className="font-medium text-success text-sm">₹{type.base_price}</span>
          <span className="text-[10px] text-muted-foreground">{type.capacity} Adults Max</span>
        </div>
      )
    },
    {
      key: 'actions',
      header: '',
      cell: (type) => (
        <div className="flex items-center gap-2 justify-end">
          <Button variant="ghost" size="icon" onClick={() => handleEdit(type)}><Pencil className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" onClick={() => handleDelete(type)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
        </div>
      ),
    },
  ];

  const handleAdd = () => {
    setSelectedRoomType(null);
    setFormData({ name: '', code: '', description: '', capacity: 2, base_price: 0, extra_bed_allowed: false, extra_bed_price: 0, amenities: [], images: [] });
    setIsModalOpen(true);
  };

  const handleEdit = (type: RoomType) => {
    setSelectedRoomType(type);
    setFormData({
      name: type.name,
      code: type.code,
      description: type.description || '',
      capacity: type.capacity,
      base_price: Number(type.base_price),
      extra_bed_allowed: type.extra_bed_allowed,
      extra_bed_price: Number(type.extra_bed_price),
      amenities: type.amenities?.map(a => a.id) || [],
      images: [],
    });
    setIsModalOpen(true);
  };

  const handleDelete = (type: RoomType) => { setSelectedRoomType(type); setIsDeleteOpen(true); };

  const handleConfirmDelete = async () => {
    if (selectedRoomType?.id) {
      try {
        await deleteRoomType(selectedRoomType.id);
        toast({ title: 'Deleted', description: 'Room type removed successfully' });
        fetchData();
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete room type', variant: 'destructive' });
      }
    }
    setIsDeleteOpen(false);
  };

  const handleSubmit = async () => {
    try {
      if (selectedRoomType?.id) await updateRoomType(selectedRoomType.id, formData);
      else await createRoomType(formData);
      toast({ title: 'Success', description: `Room type ${selectedRoomType ? 'updated' : 'created'} successfully` });
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) { 
      toast({ 
        title: 'Error', 
        description: error?.response?.data?.detail || error?.response?.data ? JSON.stringify(error.response.data) : 'Failed to save room type', 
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
      <div className="flex items-center justify-between">
        <PageHeader title="Room Types" description="Manage categories, amenities, and pricing" />
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsAmenityModalOpen(true)} className="gap-2"><Plus className="h-4 w-4" /> Amenity</Button>
          <Button size="sm" onClick={handleAdd} className="gap-2"><Plus className="h-4 w-4" /> Room Type</Button>
        </div>
      </div>

      <DataTable data={roomTypes} columns={columns} searchKey="name" />

      <ModalForm 
        open={isModalOpen} onOpenChange={setIsModalOpen} 
        title={selectedRoomType ? 'Update Category' : 'New Category'} 
        onSubmit={handleSubmit}
      >
        <div className="space-y-4 max-h-[70vh] overflow-y-auto px-1">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1"><Label>Type Name</Label><Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
            <div className="space-y-1"><Label>Code</Label><Input value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} /></div>
          </div>
          <div className="space-y-1"><Label>Description</Label><Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} /></div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1"><Label>Base Price</Label><Input type="number" value={formData.base_price} onChange={e => setFormData({...formData, base_price: Number(e.target.value)})} /></div>
            <div className="space-y-1"><Label>Max Capacity</Label><Input type="number" value={formData.capacity} onChange={e => setFormData({...formData, capacity: Number(e.target.value)})} /></div>
          </div>

          <div className="space-y-1">
            <Label>Amenities</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-between h-auto py-2"><div className="flex flex-wrap gap-1">{formData.amenities.length > 0 ? formData.amenities.map(id => <Badge key={id} variant="secondary" className="text-[10px]">{availableAmenities.find(a => a.id === id)?.name}</Badge>) : "Select..."}</div><ChevronsUpDown className="h-4 w-4 opacity-50" /></Button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search..." />
                  <CommandList>
                    <CommandEmpty>Not found</CommandEmpty>
                    <CommandGroup>
                      {availableAmenities.map(a => (
                        <CommandItem key={a.id} onSelect={() => setFormData(p => ({...p, amenities: p.amenities.includes(a.id!) ? p.amenities.filter(i => i !== a.id) : [...p.amenities, a.id!]}))}>
                          <Check className={cn("mr-2 h-4 w-4", formData.amenities.includes(a.id!) ? "opacity-100" : "opacity-0")} />
                          {a.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-1">
            <Label>Room Images</Label>
            <Input type="file" multiple accept="image/*" onChange={e => setFormData({...formData, images: Array.from(e.target.files || [])})} className="cursor-pointer" />
            <p className="text-[10px] text-muted-foreground">Select one or more images for the gallery.</p>
          </div>
        </div>
      </ModalForm>

      <ModalForm open={isAmenityModalOpen} onOpenChange={setIsAmenityModalOpen} title="New Amenity" onSubmit={handleCreateAmenity}>
        <div className="space-y-4">
          <div className="space-y-1"><Label>Name</Label><Input value={amenityFormData.name} onChange={e => setAmenityFormData({...amenityFormData, name: e.target.value})} /></div>
          <div className="space-y-1"><Label>Icon File</Label><Input type="file" accept="image/*" onChange={e => setAmenityFormData({...amenityFormData, icon: e.target.files?.[0] || null})} /></div>
          <div className="space-y-1"><Label>Description</Label><Textarea value={amenityFormData.description} onChange={e => setAmenityFormData({...amenityFormData, description: e.target.value})} /></div>
        </div>
      </ModalForm>

      <ConfirmDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen} title="Delete Type?" onConfirm={handleConfirmDelete} variant="destructive" />
    </div>
  );
}
