import { StatCard } from '@/components/common/StatCard';
import { 
  BedDouble, 
  LogIn, 
  LogOut, 
  CalendarCheck,
  AlertCircle,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getRooms } from '@/services/roomService';
import { getGuests } from '@/services/hotelAdminGuestService';
import { getBookings, createBooking } from '@/services/bookingService';
import { useToast } from '@/hooks/use-toast';

export default function ReceptionistDashboard() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [guests, setGuests] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGuestId, setSelectedGuestId] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [checkInDate, setCheckInDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkOutDate, setCheckOutDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const { toast } = useToast();

  const loadData = async () => {
    try {
      const [r, g, b] = await Promise.all([getRooms(), getGuests(), getBookings()]);
      setRooms(r);
      setGuests(g);
      setBookings(b);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];
  const availableRooms = rooms.filter((r) => (r.status || '').toLowerCase() === 'available');
  const todayCheckIns = bookings.filter((b) => b.checkIn === todayStr && b.status !== 'cancelled').length;
  const todayCheckOuts = bookings.filter((b) => b.checkOut === todayStr && b.status !== 'cancelled').length;
  const pendingPayments = bookings
    .filter((b) => b.status !== 'cancelled' && b.paymentStatus !== 'paid')
    .reduce((sum, b) => sum + Math.max(0, (b.totalAmount || 0) - (b.paidAmount || 0)), 0);

  const handleSubmit = async () => {
    if (!selectedGuestId || !selectedRoomId || !checkInDate || !checkOutDate) {
      toast({ title: 'Validation Error', description: 'Please select guest, room, and dates.', variant: 'destructive' });
      return;
    }
    const roomObj = rooms.find((r) => r.id === selectedRoomId);
    const price = Number(roomObj?.price_per_night || roomObj?.price || 4500);
    await createBooking({
      guest: selectedGuestId,
      room: selectedRoomId,
      check_in_date: checkInDate,
      check_out_date: checkOutDate,
      total_amount: price,
      status: 'Confirmed',
      payment_status: 'Unpaid',
    });
    toast({ title: 'Booking created successfully' });
    setIsModalOpen(false);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Quick Summary</h2>
        <Button onClick={() => setIsModalOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Booking
        </Button> 
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Available Rooms"
          value={availableRooms.length}
          icon={<BedDouble className="h-5 w-5 text-success" />}
          variant="success"
        />
        <StatCard
          title="Today Check-ins"
          value={todayCheckIns}
          icon={<LogIn className="h-5 w-5 text-info" />}
          variant="info"
        />
        <StatCard
          title="Today Check-outs"
          value={todayCheckOuts}
          icon={<LogOut className="h-5 w-5 text-warning" />}
          variant="warning"
        />
        <StatCard
          title="Today Total Bookings"
          value={bookings.length}
          icon={<CalendarCheck className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Pending Payments"
          value={`₹${pendingPayments.toLocaleString()}`}
          icon={<AlertCircle className="h-5 w-5 text-destructive" />}
        />
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Quick Reservation"
        description="Create a new guest booking"
        onSubmit={handleSubmit}
        submitLabel="Create Booking"
        size="lg"
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Guest</Label>
              <Select value={selectedGuestId} onValueChange={setSelectedGuestId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select guest" />
                </SelectTrigger>
                <SelectContent>
                  {guests.map((guest) => (
                    <SelectItem key={guest.id} value={guest.id}>
                      {guest.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Room</Label>
              <Select value={selectedRoomId} onValueChange={setSelectedRoomId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  {availableRooms.map((room) => (
                    <SelectItem key={room.id} value={room.id}>
                      Room {room.room_number || room.number} - {room.room_type_detail?.name || room.type || 'Room'} (₹{room.price_per_night || room.price}/night)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Check-in Date</Label>
              <Input type="date" value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Check-out Date</Label>
              <Input type="date" value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
