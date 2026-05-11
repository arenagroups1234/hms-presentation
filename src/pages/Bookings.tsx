 // Bookings.tsx

import {
  useState,
  useMemo,
  useEffect,
} from 'react';

import { useLocation } from 'react-router-dom';

import { PageHeader } from '@/components/common/PageHeader';

import {
  DataTable,
  Column,
} from '@/components/common/DataTable';

import { StatusBadge } from '@/components/common/StatusBadge';

import { ModalForm } from '@/components/common/ModalForm';

import {
  getBookings,
  createBooking,
  updateBooking,
  deleteBooking,
  bookingCheckIn,
  bookingCheckOut,
  type Booking as BookingType,
} from '@/services/bookingService';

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
  Calendar,
  IndianRupee,
  Users,
  Loader2,
  Trash2,
  Pencil,
  Building2,
} from 'lucide-react';

import { useToast } from '@/hooks/use-toast';

import { StatCard } from '@/components/common/StatCard';

import {
  getRooms,
  getRoomTypes,
  type Room,
  type RoomType,
} from '@/services/roomService';

export default function Bookings() {
  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<BookingType | null>(null);
  const { toast } = useToast();

  const initialFormData = {
    guest: {
      first_name: '',
      last_name: '',
      phone: '',
      email: '',
      id_type: 'aadhaar' as any,
      id_number: '',
      address: '',
      is_deleted: false,
    },
    booking_rooms: [
      {
        room: '',
        price_per_night: 0,
        nights: 1,
        total_price: 0,
        is_deleted: false,
      },
    ],
    check_in_date: '',
    check_out_date: '',
    adults: 1,
    children: 0,
    status: 'reserved' as any,
    total_amount: 0,
    remarks: '',
    is_deleted: false,
  };

  const [formData, setFormData] = useState(initialFormData);

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const [bookingData, roomData, roomTypeData] = await Promise.all([
        getBookings(),
        getRooms(),
        getRoomTypes(),
      ]);
      setBookings(bookingData);
      setRooms(roomData);
      setRoomTypes(roomTypeData);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast({
        title: 'Error',
        description: 'Failed to load bookings',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const calculateNights = (checkIn: string, checkOut: string) => {
    if (!checkIn || !checkOut) return 1;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const handleRoomSelect = (roomId: string) => {
    const selectedRoom = rooms.find(r => r.id === roomId);
    if (selectedRoom) {
      const roomType = roomTypes.find(rt => rt.id === selectedRoom.room_type || rt.name === selectedRoom.room_type);
      const price = roomType?.base_price || 0;
      
      const nights = calculateNights(formData.check_in_date, formData.check_out_date);
      const totalPrice = price * nights;

      setFormData({
        ...formData,
        booking_rooms: [
          {
            ...formData.booking_rooms[0],
            room: roomId,
            price_per_night: price,
            nights: nights,
            total_price: totalPrice
          }
        ],
        total_amount: totalPrice
      });
    }
  };

  useEffect(() => {
    if (formData.check_in_date && formData.check_out_date && formData.booking_rooms[0].room) {
      const nights = calculateNights(formData.check_in_date, formData.check_out_date);
      const price = formData.booking_rooms[0].price_per_night;
      const totalPrice = price * nights;
      
      setFormData(prev => ({
        ...prev,
        booking_rooms: [
          {
            ...prev.booking_rooms[0],
            nights: nights,
            total_price: totalPrice
          }
        ],
        total_amount: totalPrice
      }));
    }
  }, [formData.check_in_date, formData.check_out_date]);

  const handleCheckIn = async (id: string) => {
    try {
      await bookingCheckIn(id);
      toast({ title: 'Success', description: 'Guest checked in successfully' });
      fetchBookings();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to check in', variant: 'destructive' });
    }
  };

  const handleCheckOut = async (id: string) => {
    try {
      await bookingCheckOut(id);
      toast({ title: 'Success', description: 'Guest checked out successfully' });
      fetchBookings();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to check out', variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBooking(id);
      toast({ title: 'Success', description: 'Booking deleted successfully' });
      fetchBookings();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete booking', variant: 'destructive' });
    }
  };

  const handleEdit = (booking: BookingType) => {
    setSelectedBooking(booking);
    setFormData({
      guest: {
        first_name: booking.guest?.first_name || '',
        last_name: booking.guest?.last_name || '',
        phone: booking.guest?.phone || '',
        email: booking.guest?.email || '',
        id_type: booking.guest?.id_type || 'aadhaar',
        id_number: booking.guest?.id_number || '',
        address: booking.guest?.address || '',
        is_deleted: false,
      },
      booking_rooms: booking.booking_rooms?.length > 0 ? booking.booking_rooms.map(br => ({
        room: br.room,
        price_per_night: br.price_per_night,
        nights: br.nights,
        total_price: br.total_price,
        is_deleted: false,
      })) : [
        {
          room: '',
          price_per_night: 0,
          nights: 1,
          total_price: 0,
          is_deleted: false,
        }
      ],
      check_in_date: booking.check_in_date || '',
      check_out_date: booking.check_out_date || '',
      adults: booking.adults || 1,
      children: booking.children || 0,
      status: booking.status || 'reserved',
      total_amount: booking.total_amount || 0,
      remarks: booking.remarks || '',
      is_deleted: false,
    });
    setIsModalOpen(true);
  };

  const columns: Column<BookingType>[] = [
    {
      key: 'id',
      header: 'Booking ID',
      cell: (booking) => (
        <span className="font-mono text-sm">
          {booking.id?.substring(0, 8).toUpperCase()}
        </span>
      ),
    },
    {
      key: 'guest',
      header: 'Guest',
      cell: (booking) => (
        <span>{booking.guest?.first_name} {booking.guest?.last_name}</span>
      ),
    },
    {
      key: 'room',
      header: 'Room',
      cell: (booking) => (
        <span>Room {booking.booking_rooms?.[0]?.room}</span>
      ),
    },
    {
      key: 'dates',
      header: 'Dates',
      cell: (booking) => (
        <div className="text-sm">
          <p>{booking.check_in_date}</p>
          <p className="text-muted-foreground">{booking.check_out_date}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      cell: (booking) => (
        <span>₹{booking.total_amount}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (booking) => (
        <StatusBadge status={booking.status} />
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (booking) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={() => handleEdit(booking)}>
            <Pencil className="h-4 w-4" />
          </Button>
          {booking.status === 'reserved' && booking.id && (
            <Button size="sm" onClick={() => handleCheckIn(booking.id!)}>Check In</Button>
          )}
          {booking.status === 'checked_in' && booking.id && (
            <Button size="sm" variant="outline" onClick={() => handleCheckOut(booking.id!)}>Check Out</Button>
          )}
          <Button variant="destructive" size="icon" onClick={() => handleDelete(booking.id!)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const handleSubmit = async () => {
    try {
      if (!formData.guest.first_name || !formData.guest.last_name || !formData.guest.email) {
        toast({ title: 'Validation Error', description: 'Guest name and email are required', variant: 'destructive' });
        return;
      }
      if (!formData.check_in_date || !formData.check_out_date) {
        toast({ title: 'Validation Error', description: 'Dates are required', variant: 'destructive' });
        return;
      }
      if (!formData.booking_rooms[0]?.room) {
        toast({ title: 'Validation Error', description: 'Please select a room', variant: 'destructive' });
        return;
      }

      const payload = {
        ...formData,
        booking_rooms: formData.booking_rooms.map(br => ({
          room: br.room,
          price_per_night: br.price_per_night,
          nights: br.nights,
          total_price: br.total_price,
        })),
      };

      if (selectedBooking?.id) {
        await updateBooking(selectedBooking.id, payload);
        toast({ title: 'Success', description: 'Booking updated successfully' });
      } else {
        await createBooking(payload);
        toast({ title: 'Success', description: 'Booking created successfully' });
      }
      setIsModalOpen(false);
      fetchBookings();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error?.response?.data ? JSON.stringify(error.response.data) : 'Failed to save booking',
        variant: 'destructive',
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

  const stats = {
    total: bookings.length,
    reserved: bookings.filter(b => b.status === 'reserved').length,
    checkedIn: bookings.filter(b => b.status === 'checked_in').length,
    checkedOut: bookings.filter(b => b.status === 'checked_out').length,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        description="Manage hotel bookings"
        action={{ label: 'New Booking', onClick: () => { setSelectedBooking(null); setFormData(initialFormData); setIsModalOpen(true); } }}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Total" value={stats.total} icon={<Calendar className="h-5 w-5 text-primary" />} />
        <StatCard title="Reserved" value={stats.reserved} icon={<Calendar className="h-5 w-5 text-success" />} />
        <StatCard title="Checked In" value={stats.checkedIn} icon={<Users className="h-5 w-5 text-info" />} />
        <StatCard title="Checked Out" value={stats.checkedOut} icon={<IndianRupee className="h-5 w-5 text-warning" />} />
      </div>

      <DataTable data={bookings} columns={columns} searchPlaceholder="Search booking..." searchKey="id" />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedBooking ? 'Update Booking' : 'New Booking'}
        onSubmit={handleSubmit}
        size="lg"
      >
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>First Name</Label>
              <Input value={formData.guest.first_name} onChange={(e) => setFormData({ ...formData, guest: { ...formData.guest, first_name: e.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label>Last Name</Label>
              <Input value={formData.guest.last_name} onChange={(e) => setFormData({ ...formData, guest: { ...formData.guest, last_name: e.target.value } })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={formData.guest.phone} onChange={(e) => setFormData({ ...formData, guest: { ...formData.guest, phone: e.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={formData.guest.email} onChange={(e) => setFormData({ ...formData, guest: { ...formData.guest, email: e.target.value } })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Room</Label>
            <Select value={formData.booking_rooms[0].room} onValueChange={handleRoomSelect}>
              <SelectTrigger><SelectValue placeholder="Select room" /></SelectTrigger>
              <SelectContent>
                {rooms.map((room) => (
                  <SelectItem key={room.id} value={room.id || ''} disabled={room.status?.toUpperCase() !== 'AVAILABLE' && selectedBooking?.booking_rooms?.[0]?.room !== room.id}>
                    {room.room_number} ({room.status})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Check In</Label>
              <Input type="date" value={formData.check_in_date} onChange={(e) => setFormData({ ...formData, check_in_date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Check Out</Label>
              <Input type="date" value={formData.check_out_date} onChange={(e) => setFormData({ ...formData, check_out_date: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Total Amount</Label>
              <Input type="number" value={formData.total_amount} onChange={(e) => setFormData({ ...formData, total_amount: Number(e.target.value) || 0 })} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(val) => setFormData({ ...formData, status: val as any })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="reserved">Reserved</SelectItem>
                  <SelectItem value="checked_in">Checked In</SelectItem>
                  <SelectItem value="checked_out">Checked Out</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Remarks</Label>
            <Textarea value={formData.remarks} onChange={(e) => setFormData({ ...formData, remarks: e.target.value })} />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
