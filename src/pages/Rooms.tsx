import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { mockRooms } from '@/data/mockData';
import { Room, RoomType, RoomStatus } from '@/types';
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
import { Pencil, Trash2, BedDouble } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export default function Rooms() {
  const [rooms, setRooms] = useState<Room[]>(mockRooms);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    number: '',
    type: 'single' as RoomType,
    floor: 1,
    price: 0,
    status: 'available' as RoomStatus,
    capacity: 1,
    description: '',
  });
  const { toast } = useToast();

  const columns: Column<Room>[] = [
    {
      key: 'number',
      header: 'Room',
      cell: (room) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BedDouble className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-medium">Room {room.number}</p>
            <p className="text-sm text-muted-foreground">Floor {room.floor}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      cell: (room) => (
        <span className="capitalize font-medium">{room.type}</span>
      ),
    },
    {
      key: 'capacity',
      header: 'Capacity',
      cell: (room) => <span>{room.capacity} guests</span>,
    },
    {
      key: 'price',
      header: 'Price/Night',
      cell: (room) => <span className="font-medium">₹{room.price}</span>,
    },
    {
      key: 'amenities',
      header: 'Amenities',
      cell: (room) => (
        <div className="flex flex-wrap gap-1">
          {room.amenities.slice(0, 3).map((amenity) => (
            <Badge key={amenity} variant="secondary" className="text-xs">
              {amenity}
            </Badge>
          ))}
          {room.amenities.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{room.amenities.length - 3}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (room) => <StatusBadge status={room.status} />,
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
      number: '',
      type: 'single',
      floor: 1,
      price: 0,
      status: 'available',
      capacity: 1,
      description: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (room: Room) => {
    setSelectedRoom(room);
    setFormData({
      number: room.number,
      type: room.type,
      floor: room.floor,
      price: room.price,
      status: room.status,
      capacity: room.capacity,
      description: room.description,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (room: Room) => {
    setSelectedRoom(room);
    setIsDeleteOpen(true);
  };

  const handleSubmit = () => {
    if (selectedRoom) {
      setRooms(rooms.map((r) => (r.id === selectedRoom.id ? { ...r, ...formData } : r)));
      toast({ title: 'Room updated successfully' });
    } else {
      const newRoom: Room = {
        id: `room-${Date.now()}`,
        ...formData,
        amenities: ['WiFi', 'TV', 'AC'],
        hotelId: 'hotel-1',
      };
      setRooms([...rooms, newRoom]);
      toast({ title: 'Room added successfully' });
    }
    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (selectedRoom) {
      setRooms(rooms.filter((r) => r.id !== selectedRoom.id));
      toast({ title: 'Room deleted successfully' });
    }
    setIsDeleteOpen(false);
  };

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
        searchKey="number"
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
                value={formData.number}
                onChange={(e) => setFormData({ ...formData, number: e.target.value })}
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
                value={formData.type}
                onValueChange={(value: RoomType) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Single</SelectItem>
                  <SelectItem value="double">Double</SelectItem>
                  <SelectItem value="suite">Suite</SelectItem>
                  <SelectItem value="deluxe">Deluxe</SelectItem>
                  <SelectItem value="presidential">Presidential</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: RoomStatus) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="occupied">Occupied</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="reserved">Reserved</SelectItem>
                  <SelectItem value="cleaning">Cleaning</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Price per Night (₹)</Label>
              <Input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>Capacity</Label>
              <Input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Room description..."
            />
          </div>
        </div>
      </ModalForm>

      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Room"
        description={`Are you sure you want to delete Room ${selectedRoom?.number}? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        confirmLabel="Delete"
        variant="destructive"
      />
    </div>
  );
}