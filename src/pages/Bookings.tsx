import { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { getBookings, type Booking as BookingType, bookingCheckIn, bookingCheckOut } from '@/services/bookingService';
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
import { Eye, Calendar, IndianRupee, Users, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { StatCard } from '@/components/common/StatCard';

export default function Bookings() {
  const location = useLocation();
  const path = location.pathname;
  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<BookingType | null>(null);
  const { toast } = useToast();

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const data = await getBookings();
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast({ title: 'Error', description: 'Failed to load bookings', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const filteredBookings = useMemo(() => {
    if (path === '/check-in') {
      return bookings.filter(b => b.status === 'CONFIRMED' || b.status === 'PENDING');
    }
    if (path === '/check-out') {
      return bookings.filter(b => b.status === 'CHECKED_IN');
    }
    if (path === '/payments') {
      return bookings.filter(b => b.payment_status !== 'PAID');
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

  const stats = {
    total: filteredBookings.length,
    confirmed: filteredBookings.filter((b) => b.status === 'CONFIRMED').length,
    checkedIn: filteredBookings.filter((b) => b.status === 'CHECKED_IN').length,
    pending: filteredBookings.filter((b) => b.status === 'PENDING').length,
  };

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

  const columns: Column<BookingType>[] = [
    {
      key: 'id',
      header: 'Booking ID',
      cell: (booking) => (
        <span className="font-mono text-sm">{booking.id?.substring(0, 8).toUpperCase()}</span>
      ),
    },
    {
      key: 'guest',
      header: 'Guest',
      cell: (booking) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-xs font-medium text-primary">
              {booking.guest?.substring(0, 2).toUpperCase() || 'G'}
            </span>
          </div>
          <span className="font-medium">{booking.guest || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'room',
      header: 'Room',
      cell: (booking) => <span>Room {booking.room || 'N/A'}</span>,
    },
    {
      key: 'dates',
      header: 'Check-in / Check-out',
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
        <div>
          <p className="font-medium">₹{booking.total_amount}</p>
          <p className="text-xs text-muted-foreground">
            Paid: ₹{booking.paid_amount}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (booking) => (
        <div className="space-y-1">
          <StatusBadge status={booking.status?.toLowerCase()} />
          <StatusBadge status={booking.payment_status?.toLowerCase()} />
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (booking) => (
        <div className="flex gap-2">
           {path === '/check-in' && booking.status !== 'CHECKED_IN' && booking.id && (
             <Button size="sm" onClick={() => handleCheckIn(booking.id!)}>Check In</Button>
           )}
           {path === '/check-out' && booking.status === 'CHECKED_IN' && booking.id && (
             <Button size="sm" variant="outline" onClick={() => handleCheckOut(booking.id!)}>Check Out</Button>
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

  const handleView = (booking: BookingType) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: 'Booking saved successfully' });
    setIsModalOpen(false);
    fetchBookings();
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
        title={pageTitle}
        description="Manage reservations and guest bookings"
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
        searchPlaceholder="Search by guest..."
        searchKey="guest"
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
              <Input defaultValue={selectedBooking?.guest} readOnly={!!selectedBooking} />
            </div>
            <div className="space-y-2">
              <Label>Room</Label>
              <Input defaultValue={selectedBooking?.room} readOnly={!!selectedBooking} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Check-in Date</Label>
              <Input type="date" defaultValue={selectedBooking?.check_in_date} />
            </div>
            <div className="space-y-2">
              <Label>Check-out Date</Label>
              <Input type="date" defaultValue={selectedBooking?.check_out_date} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Total Amount</Label>
              <Input type="number" defaultValue={selectedBooking?.total_amount} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select defaultValue={selectedBooking?.status || 'PENDING'}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                  <SelectItem value="CHECKED_IN">Checked In</SelectItem>
                  <SelectItem value="CHECKED_OUT">Checked Out</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
