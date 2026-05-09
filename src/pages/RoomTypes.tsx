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
  type RoomType,
} from '@/services/roomService';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import { Pencil, Trash2, Layers, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function RoomTypes() {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [selectedRoomType, setSelectedRoomType] =
    useState<RoomType | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    capacity: 2,
    base_price: 0,

    extra_bed_allowed: false,
    extra_bed_price: 0,

    is_active: true,
    is_deleted: false,
  });

  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);

      const data = await getRoomTypes();

      setRoomTypes(data);
    } catch (error) {
      console.error('Error fetching room types:', error);

      toast({
        title: 'Error',
        description: 'Failed to load room types',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns: Column<RoomType>[] = [
    {
      key: 'name',
      header: 'Room Type',

      cell: (type) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Layers className="h-5 w-5 text-primary" />
          </div>

          <div>
            <p className="font-medium">{type.name}</p>

            <p className="text-sm text-muted-foreground">
              Code: {type.code}
            </p>

            <p className="text-sm text-muted-foreground truncate max-w-[200px]">
              {type.description || 'No description'}
            </p>
          </div>
        </div>
      ),
    },

    {
      key: 'capacity',
      header: 'Capacity',

      cell: (type) => (
        <span>{type.capacity} Persons</span>
      ),
    },

    {
      key: 'base_price',
      header: 'Base Price',

      cell: (type) => (
        <span className="font-medium text-success">
          ₹{type.base_price}
        </span>
      ),
    },

    {
      key: 'actions',
      header: '',

      cell: (type) => (
        <div className="flex items-center gap-2">
          <button
            className="p-2 hover:bg-accent rounded-md transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(type);
            }}
          >
            <Pencil className="h-4 w-4" />
          </button>

          <button
            className="p-2 hover:bg-destructive/10 rounded-md transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(type);
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </button>
        </div>
      ),

      className: 'w-24',
    },
  ];

  const handleAdd = () => {
    setSelectedRoomType(null);

    setFormData({
      name: '',
      code: '',
      description: '',
      capacity: 2,
      base_price: 0,

      extra_bed_allowed: false,
      extra_bed_price: 0,

      is_active: true,
      is_deleted: false,
    });

    setIsModalOpen(true);
  };

  const handleEdit = (type: RoomType) => {
    setSelectedRoomType(type);

    setFormData({
      name: type.name || '',
      code: type.code || '',
      description: type.description || '',

      capacity: type.capacity || 0,
      base_price: type.base_price || 0,

      extra_bed_allowed: type.extra_bed_allowed || false,
      extra_bed_price: type.extra_bed_price || 0,

      is_active: type.is_active ?? true,
      is_deleted: type.is_deleted ?? false,
    });

    setIsModalOpen(true);
  };

  const handleDelete = (type: RoomType) => {
    setSelectedRoomType(type);

    setIsDeleteOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        ...formData,
      };

      console.log('ROOM TYPE PAYLOAD =>', payload);

      if (selectedRoomType?.id) {
        await updateRoomType(selectedRoomType.id, payload);

        toast({
          title: 'Success',
          description: 'Room type updated successfully',
        });
      } else {
        await createRoomType(payload);

        toast({
          title: 'Success',
          description: 'Room type created successfully',
        });
      }

      setIsModalOpen(false);

      fetchData();
    } catch (error: any) {
      console.error('ROOM TYPE ERROR =>', error?.response?.data);

      toast({
        title: 'Error',
        description:
          error?.response?.data
            ? JSON.stringify(error.response.data)
            : 'Failed to save room type',

        variant: 'destructive',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (selectedRoomType?.id) {
      try {
        await deleteRoomType(selectedRoomType.id);

        toast({
          title: 'Deleted',
          description: 'Room type removed successfully',
        });

        fetchData();
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to delete room type',
          variant: 'destructive',
        });
      }
    }

    setIsDeleteOpen(false);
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
        title="Room Types"
        description="Define and manage room categories and pricing"
        action={{
          label: 'Add Room Type',
          onClick: handleAdd,
        }}
      />

      <DataTable
        data={roomTypes}
        columns={columns}
        searchPlaceholder="Search room types..."
        searchKey="name"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={
          selectedRoomType
            ? 'Edit Room Type'
            : 'Add Room Type'
        }
        description="Set pricing and capacity for this category"
        onSubmit={handleSubmit}
        submitLabel={
          selectedRoomType ? 'Update' : 'Create'
        }
      >
        <div className="grid gap-4">

          {/* ROOM NAME */}
          <div className="space-y-2">
            <Label>Type Name</Label>

            <Input
              value={formData.name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value,
                })
              }
              placeholder="e.g. Deluxe Suite"
            />
          </div>

          {/* ROOM CODE */}
          <div className="space-y-2">
            <Label>Room Code</Label>

            <Input
              value={formData.code}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  code: e.target.value,
                })
              }
              placeholder="e.g. DLX"
            />
          </div>

          {/* DESCRIPTION */}
          <div className="space-y-2">
            <Label>Description</Label>

            <Textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
                })
              }
              placeholder="Brief description of room type"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">

            {/* BASE PRICE */}
            <div className="space-y-2">
              <Label>Base Price (₹)</Label>

              <Input
                type="number"
                value={formData.base_price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    base_price:
                      Number(e.target.value) || 0,
                  })
                }
              />
            </div>

            {/* CAPACITY */}
            <div className="space-y-2">
              <Label>Capacity</Label>

              <Input
                type="number"
                value={formData.capacity}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    capacity:
                      Number(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>

          {/* EXTRA BED */}
          <div className="grid grid-cols-2 gap-4">

            <div className="space-y-2">
              <Label>Extra Bed Price</Label>

              <Input
                type="number"
                value={formData.extra_bed_price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    extra_bed_price:
                      Number(e.target.value) || 0,
                  })
                }
              />
            </div>

            <div className="flex items-center gap-3 mt-8">
              <input
                type="checkbox"
                checked={formData.extra_bed_allowed}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    extra_bed_allowed:
                      e.target.checked,
                  })
                }
              />

              <Label>Extra Bed Allowed</Label>
            </div>
          </div>
        </div>
      </ModalForm>

      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Room Type"
        description={`Are you sure you want to delete "${selectedRoomType?.name}"?`}
        onConfirm={handleConfirmDelete}
        confirmLabel="Delete"
        variant="destructive"
      />
    </div>
  );
}