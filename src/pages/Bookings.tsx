import { useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { mockBookings, mockRooms, mockGuests } from '@/data/mockData';
import { Booking } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Eye, Calendar, IndianRupee, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatCard } from '@/components/common/StatCard';

export default function Bookings() {
  const location = useLocation();
  const path = location.pathname;
  const [bookings, setBookings] = useState<Booking[]>(mockBookings);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const { toast } = useToast();

  const filteredBookings = useMemo(() => {
    if (path === '/check-in') {
      return bookings.filter(b => b.status === 'confirmed' || b.status === 'pending');
    }
    if (path === '/check-out') {
      return bookings.filter(b => b.status === 'checked_in');
    }
    if (path === '/payments') {
      return bookings.filter(b => b.paymentStatus !== 'paid');
    }
    return bookings;
  }, [bookings, path]);

  const pageTitle = useMemo(() => {
    if (path === '/check-in') return 'Check-in Management';
    if (path === '/check-out') return 'Check-out Management';
    if (path === '/payments') return 'Payment Management';
    if (path === '/bookings/new') return 'New Reservations';
    return 'Bookings';
  }, [path]);

  const pageDescription = useMemo(() => {
    if (path === '/check-in') return 'Process arriving guests and assign rooms';
    if (path === '/check-out') return 'Handle guest departures and final billing';
    if (path === '/payments') return 'Track pending payments and collect dues';
    if (path === '/bookings/new') return 'Create and manage new guest reservations';
    return 'Manage reservations and guest bookings';
  }, [path]);

  const stats = {
    total: filteredBookings.length,
    confirmed: filteredBookings.filter((b) => b.status === 'confirmed').length,
    checkedIn: filteredBookings.filter((b) => b.status === 'checked_in').length,
    pending: filteredBookings.filter((b) => b.status === 'pending').length,
  };

  const columns: Column<Booking>[] = [
    {
      key: 'id',
      header: 'Booking ID',
      cell: (booking) => (
        <span className="font-mono text-sm">{booking.id.toUpperCase()}</span>
      ),
    },
    {
      key: 'guest',
      header: 'Guest',
      cell: (booking) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-xs font-medium text-primary">
              {booking.guestName.split(' ').map((n) => n[0]).join('')}
            </span>
          </div>
          <span className="font-medium">{booking.guestName}</span>
        </div>
      ),
    },
    {
      key: 'room',
      header: 'Room',
      cell: (booking) => <span>Room {booking.roomNumber}</span>,
    },
    {
      key: 'dates',
      header: 'Check-in / Check-out',
      cell: (booking) => (
        <div className="text-sm">
          <p>{booking.checkIn}</p>
          <p className="text-muted-foreground">{booking.checkOut}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      cell: (booking) => (
        <div>
          <p className="font-medium">₹{booking.totalAmount}</p>
          <p className="text-xs text-muted-foreground">
            Paid: ₹{booking.paidAmount}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (booking) => (
        <div className="space-y-1">
          <StatusBadge status={booking.status} />
          <StatusBadge status={booking.paymentStatus} />
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (booking) => (
        <div className="flex gap-2">
           {path === '/check-in' && booking.status !== 'checked_in' && (
             <Button size="sm" onClick={() => toast({ title: 'Guest Checked In' })}>Check In</Button>
           )}
           {path === '/check-out' && booking.status === 'checked_in' && (
             <Button size="sm" variant="outline" onClick={() => toast({ title: 'Guest Checked Out' })}>Check Out</Button>
           )}
           {path === '/payments' && (
             <Button size="sm" variant="success" onClick={() => toast({ title: 'Payment Collected' })}>Collect</Button>
           )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleView(booking)}
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-32',
    },
  ];

  const handleAdd = () => {
    setSelectedBooking(null);
    setIsModalOpen(true);
  };

  const handleView = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: 'Booking saved successfully' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={pageTitle}
        description={pageDescription}
        action={(path === '/bookings' || path === '/bookings/new') ? { label: 'New Booking', onClick: handleAdd } : undefined}
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Matches Found"
          value={stats.total}
          icon={<Calendar className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Confirmed"
          value={stats.confirmed}
          icon={<Calendar className="h-5 w-5 text-success" />}
        />
        <StatCard
          title="Checked In"
          value={stats.checkedIn}
          icon={<Users className="h-5 w-5 text-info" />}
        />
        <StatCard
          title="Pending Actions"
          value={stats.pending}
          icon={<IndianRupee className="h-5 w-5 text-warning" />}
        />
      </div>

      <DataTable
        data={filteredBookings}
        columns={columns}
        searchPlaceholder="Search by guest name..."
        searchKey="guestName"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedBooking ? 'Booking Details' : 'New Booking'}
        description={selectedBooking ? `Booking ID: ${selectedBooking.id}` : 'Create a new reservation'}
        onSubmit={handleSubmit}
        submitLabel={selectedBooking ? 'Update' : 'Create Booking'}
        size="lg"
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Guest</Label>
              <Select defaultValue={selectedBooking?.guestId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select guest" />
                </SelectTrigger>
                <SelectContent>
                  {mockGuests.map((guest) => (
                    <SelectItem key={guest.id} value={guest.id}>
                      {guest.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Room</Label>
              <Select defaultValue={selectedBooking?.roomId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  {mockRooms
                    .filter((r) => r.status === 'available' || r.id === selectedBooking?.roomId)
                    .map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        Room {room.number} - {room.type} (₹{room.price}/night)
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Check-in Date</Label>
              <Input type="date" defaultValue={selectedBooking?.checkIn} />
            </div>
            <div className="space-y-2">
              <Label>Check-out Date</Label>
              <Input type="date" defaultValue={selectedBooking?.checkOut} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Adults</Label>
              <Input type="number" defaultValue={selectedBooking?.adults || 1} min={1} />
            </div>
            <div className="space-y-2">
              <Label>Children</Label>
              <Input type="number" defaultValue={selectedBooking?.children || 0} min={0} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select defaultValue={selectedBooking?.status || 'pending'}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="checked_in">Checked In</SelectItem>
                  <SelectItem value="checked_out">Checked Out</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {selectedBooking && (
            <Card className="mt-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Payment Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Total Amount</span>
                    <span className="font-medium">₹{selectedBooking.totalAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Paid Amount</span>
                    <span className="font-medium text-success">₹{selectedBooking.paidAmount}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span>Balance Due</span>
                    <span className="font-medium text-warning">
                      ₹{selectedBooking.totalAmount - selectedBooking.paidAmount}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </ModalForm>
    </div>
  );
}
