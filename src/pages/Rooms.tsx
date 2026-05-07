import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { getRooms, getRoomTypes, deleteRoom, type Room, type RoomType } from '@/services/roomService';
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
import { Pencil, Trash2, BedDouble, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Rooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    room_number: '',
    room_type: '',
    floor: 1,
    status: 'AVAILABLE' as any,
  });
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [roomsData, typesData] = await Promise.all([
        getRooms(),
        getRoomTypes()
      ]);
      setRooms(roomsData);
      setRoomTypes(typesData);
    } catch (error) {
      console.error('Error fetching rooms:', error);
      toast({ title: 'Error', description: 'Failed to load rooms data', variant: 'destructive' });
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
            <p className="font-medium">Room {room.room_number}</p>
            <p className="text-sm text-muted-foreground">Floor {room.floor}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'room_type',
      header: 'Type',
      cell: (room) => {
        const type = roomTypes.find(t => t.id === room.room_type || t.name === room.room_type);
        return <span className="capitalize font-medium">{type?.name || room.room_type}</span>;
      },
    },
    {
      key: 'status',
      header: 'Status',
      cell: (room) => <StatusBadge status={room.status?.toLowerCase()} />,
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
      status: 'AVAILABLE',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (room: Room) => {
    setSelectedRoom(room);
    setFormData({
      room_number: room.room_number,
      room_type: room.room_type,
      floor: room.floor,
      status: room.status,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (room: Room) => {
    setSelectedRoom(room);
    setIsDeleteOpen(true);
  };

  const handleSubmit = async () => {
    toast({ title: 'Success', description: `Room ${selectedRoom ? 'updated' : 'added'} successfully` });
    setIsModalOpen(false);
    fetchData();
  };

  const handleConfirmDelete = async () => {
    if (selectedRoom?.id) {
      try {
        await deleteRoom(selectedRoom.id);
        toast({ title: 'Room deleted successfully' });
        fetchData();
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete room', variant: 'destructive' });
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
        description="Manage hotel rooms and their availability"
        action={{ label: 'Add Room', onClick: handleAdd }}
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
        title={selectedRoom ? 'Edit Room' : 'Add New Room'}
        description="Fill in the room details below"
        onSubmit={handleSubmit}
        submitLabel={selectedRoom ? 'Update' : 'Add Room'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Room Number</Label>
              <Input
                value={formData.room_number}
                onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                placeholder="e.g., 101"
              />
            </div>
            <div className="space-y-2">
              <Label>Floor</Label>
              <Input
                type="number"
                value={formData.floor}
                onChange={(e) => setFormData({ ...formData, floor: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Room Type</Label>
              <Select
                value={formData.room_type}
                onValueChange={(value) => setFormData({ ...formData, room_type: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {roomTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id || ''}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AVAILABLE">Available</SelectItem>
                  <SelectItem value="OCCUPIED">Occupied</SelectItem>
                  <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                  <SelectItem value="CLEANING">Cleaning</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </ModalForm>

      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Room"
        description={`Are you sure you want to delete Room ${selectedRoom?.room_number}? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        confirmLabel="Delete"
        variant="destructive"
      />
    </div>
  );
}
