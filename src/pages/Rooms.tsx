 import { useState, useEffect } from 'react';

import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';

import {
  getRooms,
  getRoomTypes,
  createRoom,
  updateRoom,
  deleteRoom,
  type Room,
  type RoomTypeDetail as RoomType,
} from '@/services/roomService';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import {
  Pencil,
  Trash2,
  BedDouble,
  Loader2,
} from 'lucide-react';

import { useToast } from '@/hooks/use-toast';

export default function Rooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [selectedRoom, setSelectedRoom] =
    useState<Room | null>(null);

  const [formData, setFormData] = useState({
    room_number: '',
    room_type: '',

    floor: 1,

    status: 'available' as any,

    is_smoking: false,

    remarks: '',
  });

  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);

      const [roomsData, typesData] =
        await Promise.all([
          getRooms(),
          getRoomTypes(),
        ]);

      setRooms(roomsData);

      setRoomTypes(typesData);
    } catch (error) {
      console.error('Error fetching rooms:', error);

      toast({
        title: 'Error',
        description: 'Failed to load rooms data',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns: Column<Room>[] = [
    {
      key: 'room_number',

      header: 'Room',

      cell: (room) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BedDouble className="h-5 w-5 text-primary" />
          </div>

          <div>
            <p className="font-medium">
              Room {room.room_number}
            </p>

            <p className="text-sm text-muted-foreground">
              Floor {room.floor}
            </p>
          </div>
        </div>
      ),
    },

    {
      key: 'room_type',

      header: 'Type',

      cell: (room) => (
        <div className="flex flex-col">
          <span className="capitalize font-medium">
            {room.room_type_detail?.name || 'N/A'}
          </span>
          <span className="text-[10px] text-muted-foreground">
            ₹{room.room_type_detail?.base_price || '0'}
          </span>
        </div>
      ),
    },

    {
      key: 'status',

      header: 'Status',

      cell: (room) => (
        <div className="flex flex-col gap-1">
          <StatusBadge
            status={room.status?.toLowerCase()}
          />
          {room.calculated_status && (
            <span className="text-[10px] text-muted-foreground italic">
              ({room.calculated_status})
            </span>
          )}
        </div>
      ),
    },

    {
      key: 'actions',

      header: '',

      cell: (room) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();

              handleEdit(room);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();

              handleDelete(room);
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),

      className: 'w-24',
    },
  ];

  const handleAdd = () => {
    setSelectedRoom(null);

    setFormData({
      room_number: '',

      room_type: roomTypes[0]?.id || '',

      floor: 1,

      status: 'available',

      is_smoking: false,
       remarks: '',
    });

    setIsModalOpen(true);
  };

  const handleEdit = (room: Room) => {
    setSelectedRoom(room);

    setFormData({
      room_number: room.room_number || '',

      room_type: room.room_type || '',

      floor: room.floor || 1,

      status: room.status || 'available',

      is_smoking: room.is_smoking || false,

      remarks: room.remarks || '',
       
    });

    setIsModalOpen(true);
  };

  const handleDelete = (room: Room) => {
    setSelectedRoom(room);

    setIsDeleteOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        ...formData,
      };

      console.log('ROOM PAYLOAD =>', payload);

      if (selectedRoom?.id) {
        await updateRoom(selectedRoom.id, payload);

        toast({
          title: 'Success',
          description:
            'Room updated successfully',
        });
      } else {
        await createRoom(payload);

        toast({
          title: 'Success',
          description:
            'Room created successfully',
        });
      }

      setIsModalOpen(false);

      fetchData();
    } catch (error: any) {
      console.error(
        'ROOM ERROR =>',
        error?.response?.data
      );

      toast({
        title: 'Error',

        description:
          error?.response?.data
            ? JSON.stringify(
                error.response.data
              )
            : 'Failed to save room',

        variant: 'destructive',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (selectedRoom?.id) {
      try {
        await deleteRoom(selectedRoom.id);

        toast({
          title: 'Success',
          description:
            'Room deleted successfully',
        });

        fetchData();
      } catch (error) {
        toast({
          title: 'Error',
          description:
            'Failed to delete room',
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
        title="Rooms"
        description="Manage hotel rooms and availability"
        action={{
          label: 'Add Room',
          onClick: handleAdd,
        }}
      />

      <DataTable
        data={rooms}
        columns={columns}
        searchPlaceholder="Search rooms..."
        searchKey="room_number"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={
          selectedRoom
            ? 'Edit Room'
            : 'Add New Room'
        }
        description="Fill room details"
        onSubmit={handleSubmit}
        submitLabel={
          selectedRoom
            ? 'Update'
            : 'Create'
        }
      >
        <div className="grid gap-4">

          <div className="grid grid-cols-2 gap-4">

            <div className="space-y-2">
              <Label>Room Number</Label>

              <Input
                value={formData.room_number}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    room_number:
                      e.target.value,
                  })
                }
                placeholder="101"
              />
            </div>

            <div className="space-y-2">
              <Label>Floor</Label>

              <Input
                type="number"
                value={formData.floor}
                onChange={(e) =>
                  setFormData({
                    ...formData,

                    floor:
                      Number(
                        e.target.value
                      ) || 0,
                  })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">

            <div className="space-y-2">
              <Label>Room Type</Label>

              <Select
                value={formData.room_type}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    room_type: value,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select room type" />
                </SelectTrigger>

                <SelectContent>
                  {roomTypes.map((type) => (
                    <SelectItem
                      key={type.id}
                      value={type.id || ''}
                    >
                      {type.name} (₹{type.base_price})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>

              <Select
                value={formData.status}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    status: value,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="available">
                    Available
                  </SelectItem>

                  <SelectItem value="booked">
                    Booked
                  </SelectItem>

                  <SelectItem value="reserved">
                    Reserved
                  </SelectItem>

                  <SelectItem value="maintenance">
                    Maintenance
                  </SelectItem>

                  <SelectItem value="cleaning">
                    Cleaning
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Remarks</Label>

            <Textarea
              value={formData.remarks}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  remarks: e.target.value,
                })
              }
              placeholder="Room remarks"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_smoking"
              checked={formData.is_smoking}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  is_smoking:
                    e.target.checked,
                })
              }
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />

            <Label htmlFor="is_smoking">Smoking Allowed</Label>
          </div>
        </div>
      </ModalForm>

      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Room"
        description={`Are you sure you want to delete Room ${selectedRoom?.room_number}?`}
        onConfirm={handleConfirmDelete}
        confirmLabel="Delete"
        variant="destructive"
      />
    </div>
  );
}
