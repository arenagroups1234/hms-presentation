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
  Eye,
  Calendar,
  IndianRupee,
  Users,
  Loader2,
  Trash2,
} from 'lucide-react';

import { useToast } from '@/hooks/use-toast';

import { StatCard } from '@/components/common/StatCard';

import {
  getRooms,
  type Room,
} from '@/services/roomService';

export default function Bookings() {
  const location = useLocation();

  const path = location.pathname;

  const [bookings, setBookings] = useState<
    BookingType[]
  >([]);

  const [rooms, setRooms] = useState<Room[]>(
    []
  );

  const [isLoading, setIsLoading] =
    useState(true);

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [selectedBooking, setSelectedBooking] =
    useState<BookingType | null>(null);

  const { toast } = useToast();

  const [formData, setFormData] = useState({
    guest: {
      first_name: '',
      last_name: '',
      phone: '',
      email: '',

      id_type: 'aadhaar',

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

    status: 'reserved',

    total_amount: 0,

    remarks: '',

    is_deleted: false,
  });

  const fetchBookings = async () => {
    try {
      setIsLoading(true);

      const [bookingData, roomData] =
        await Promise.all([
          getBookings(),
          getRooms(),
        ]);

      setBookings(bookingData);

      setRooms(roomData);
    } catch (error) {
      console.error(
        'Error fetching bookings:',
        error
      );

      toast({
        title: 'Error',

        description:
          'Failed to load bookings',

        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const filteredBookings = useMemo(() => {
    return bookings;
  }, [bookings]);

  const stats = {
    total: filteredBookings.length,

    reserved: filteredBookings.filter(
      (b) => b.status === 'reserved'
    ).length,

    checkedIn: filteredBookings.filter(
      (b) => b.status === 'checked_in'
    ).length,

    checkedOut: filteredBookings.filter(
      (b) => b.status === 'checked_out'
    ).length,
  };

  const handleCheckIn = async (
    id: string
  ) => {
    try {
      await bookingCheckIn(id);

      toast({
        title: 'Success',

        description:
          'Guest checked in successfully',
      });

      fetchBookings();
    } catch (error) {
      toast({
        title: 'Error',

        description:
          'Failed to check in',

        variant: 'destructive',
      });
    }
  };

  const handleCheckOut = async (
    id: string
  ) => {
    try {
      await bookingCheckOut(id);

      toast({
        title: 'Success',

        description:
          'Guest checked out successfully',
      });

      fetchBookings();
    } catch (error) {
      toast({
        title: 'Error',

        description:
          'Failed to check out',

        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (
    id: string
  ) => {
    try {
      await deleteBooking(id);

      toast({
        title: 'Success',

        description:
          'Booking deleted successfully',
      });

      fetchBookings();
    } catch (error) {
      toast({
        title: 'Error',

        description:
          'Failed to delete booking',

        variant: 'destructive',
      });
    }
  };

  const columns: Column<BookingType>[] = [
    {
      key: 'id',

      header: 'Booking ID',

      cell: (booking) => (
        <span className="font-mono text-sm">
          {booking.id
            ?.substring(0, 8)
            .toUpperCase()}
        </span>
      ),
    },

    {
      key: 'guest',

      header: 'Guest',

      cell: (booking) => (
        <span>
          {booking.guest?.first_name}{' '}
          {booking.guest?.last_name}
        </span>
      ),
    },

    {
      key: 'room',

      header: 'Room',

      cell: (booking) => (
        <span>
          Room{' '}
          {
            booking.booking_rooms?.[0]
              ?.room
          }
        </span>
      ),
    },

    {
      key: 'dates',

      header: 'Dates',

      cell: (booking) => (
        <div className="text-sm">
          <p>
            {booking.check_in_date}
          </p>

          <p className="text-muted-foreground">
            {booking.check_out_date}
          </p>
        </div>
      ),
    },

    {
      key: 'amount',

      header: 'Amount',

      cell: (booking) => (
        <span>
          ₹{booking.total_amount}
        </span>
      ),
    },

    {
      key: 'status',

      header: 'Status',

      cell: (booking) => (
        <StatusBadge
          status={booking.status}
        />
      ),
    },

    {
      key: 'actions',

      header: '',

      cell: (booking) => (
        <div className="flex gap-2">
          {booking.status ===
            'reserved' &&
            booking.id && (
              <Button
                size="sm"
                onClick={() =>
                  handleCheckIn(
                    booking.id!
                  )
                }
              >
                Check In
              </Button>
            )}

          {booking.status ===
            'checked_in' &&
            booking.id && (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  handleCheckOut(
                    booking.id!
                  )
                }
              >
                Check Out
              </Button>
            )}

          {booking.id && (
            <Button
              variant="destructive"
              size="icon"
              onClick={() =>
                handleDelete(
                  booking.id!
                )
              }
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const handleAdd = () => {
    setSelectedBooking(null);

    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      // Validation
      if (!formData.guest.first_name || !formData.guest.last_name || !formData.guest.email) {
        toast({
          title: 'Validation Error',
          description: 'Guest name and email are required',
          variant: 'destructive',
        });
        return;
      }

      if (!formData.check_in_date || !formData.check_out_date) {
        toast({
          title: 'Validation Error',
          description: 'Check-in and check-out dates are required',
          variant: 'destructive',
        });
        return;
      }

      if (!formData.booking_rooms[0]?.room) {
        toast({
          title: 'Validation Error',
          description: 'Please select a room',
          variant: 'destructive',
        });
        return;
      }

      const payload = {
        guest: formData.guest,
        check_in_date: formData.check_in_date,
        check_out_date: formData.check_out_date,
        adults: formData.adults,
        children: formData.children,
        status: formData.status,
        total_amount: formData.total_amount,
        remarks: formData.remarks,
         booking_rooms: [
  {
    room: formData.booking_rooms[0]?.room,

    price_per_night:
      formData.booking_rooms[0]
        ?.price_per_night || 0,

    nights:
      formData.booking_rooms[0]
        ?.nights || 1,

    total_price:
      formData.booking_rooms[0]
        ?.total_price || 0,
  },
],
      };

      console.log(
        'BOOKING PAYLOAD =>',
        payload
      );

      if (selectedBooking?.id) {
        await updateBooking(
          selectedBooking.id,
          payload
        );

        toast({
          title: 'Success',

          description:
            'Booking updated successfully',
        });
      } else {
        await createBooking(payload);

        toast({
          title: 'Success',

          description:
            'Booking created successfully',
        });
      }

      setIsModalOpen(false);

      fetchBookings();
    } catch (error: any) {
      console.error(
        'BOOKING ERROR =>',
        error?.response?.data
      );

      toast({
        title: 'Error',

        description:
          error?.response?.data
            ? JSON.stringify(
                error.response.data
              )
            : 'Failed to save booking',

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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        description="Manage hotel bookings"
        action={{
          label: 'New Booking',

          onClick: handleAdd,
        }}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Total"

          value={stats.total}

          icon={
            <Calendar className="h-5 w-5 text-primary" />
          }
        />

        <StatCard
          title="Reserved"

          value={stats.reserved}

          icon={
            <Calendar className="h-5 w-5 text-success" />
          }
        />

        <StatCard
          title="Checked In"

          value={stats.checkedIn}

          icon={
            <Users className="h-5 w-5 text-info" />
          }
        />

        <StatCard
          title="Checked Out"

          value={stats.checkedOut}

          icon={
            <IndianRupee className="h-5 w-5 text-warning" />
          }
        />
      </div>

      <DataTable
        data={filteredBookings}
        columns={columns}
        searchPlaceholder="Search booking..."
        searchKey="id"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={
          selectedBooking
            ? 'Update Booking'
            : 'New Booking'
        }
        description="Create hotel booking"
        onSubmit={handleSubmit}
        submitLabel={
          selectedBooking
            ? 'Update'
            : 'Create Booking'
        }
        size="lg"
      >
        <div className="grid gap-4">

          <div className="grid grid-cols-2 gap-4">

            <div className="space-y-2">
              <Label>
                First Name
              </Label>

              <Input
                value={
                  formData.guest
                    .first_name
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,

                    guest: {
                      ...formData.guest,

                      first_name:
                        e.target.value,
                    },
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>
                Last Name
              </Label>

              <Input
                value={
                  formData.guest
                    .last_name
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,

                    guest: {
                      ...formData.guest,

                      last_name:
                        e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">

            <div className="space-y-2">
              <Label>Phone</Label>

              <Input
                value={
                  formData.guest.phone
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,

                    guest: {
                      ...formData.guest,

                      phone:
                        e.target.value,
                    },
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Email</Label>

              <Input
                value={
                  formData.guest.email
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,

                    guest: {
                      ...formData.guest,

                      email:
                        e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Room</Label>

            <Select
              value={
                formData
                  .booking_rooms[0]
                  .room
              }
              onValueChange={(
                value
              ) =>
                setFormData({
                  ...formData,

                  booking_rooms: [
                    {
                      ...formData
                        .booking_rooms[0],
                         
                      room: value,
                    },
                  ],
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select room" />
              </SelectTrigger>

              <SelectContent>
                {rooms.map((room) => (
                  <SelectItem
                    key={room.id}
                    value={room.id || ''}
                  >
                    {
                      room.room_number
                    }
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">

            <div className="space-y-2">
              <Label>
                Check In
              </Label>

              <Input
                type="date"
                value={
                  formData.check_in_date
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,

                    check_in_date:
                      e.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>
                Check Out
              </Label>

              <Input
                type="date"
                value={
                  formData.check_out_date
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,

                    check_out_date:
                      e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>
              Total Amount
            </Label>

            <Input
              type="number"
              value={
                formData.total_amount
              }
              onChange={(e) =>
                setFormData({
                  ...formData,

                  total_amount:
                    Number(
                      e.target.value
                    ) || 0,
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label>Status</Label>

            <Select
              value={formData.status}
              onValueChange={(
                value
              ) =>
                setFormData({
                  ...formData,

                  status:
                    value as any,
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="reserved">
                  Reserved
                </SelectItem>

                <SelectItem value="checked_in">
                  Checked In
                </SelectItem>

                <SelectItem value="checked_out">
                  Checked Out
                </SelectItem>

                <SelectItem value="cancelled">
                  Cancelled
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>
              Remarks
            </Label>

            <Textarea
              value={
                formData.remarks
              }
              onChange={(e) =>
                setFormData({
                  ...formData,

                  remarks:
                    e.target.value,
                })
              }
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}