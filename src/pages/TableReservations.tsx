import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatCard } from '@/components/common/StatCard';
import { ModalForm } from '@/components/common/ModalForm';
import { StatusBadge } from '@/components/common/StatusBadge';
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
import { Plus, CalendarCheck, Edit3 } from 'lucide-react';

type ReservationStatus = 'booked' | 'completed' | 'cancelled';

interface Reservation {
  id: string;
  customer: string;
  dateTime: string;
  guests: number;
  tableNo: string;
  status: ReservationStatus;
}

const defaultReservation: Partial<Reservation> = {
  customer: '',
  dateTime: '',
  guests: 2,
  tableNo: '',
  status: 'booked',
};

export default function TableReservations() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>('all');
  const [reservations, setReservations] = useState<Reservation[]>([
    {
      id: 'RES-001',
      customer: 'Ayesha Khan',
      dateTime: '2024-04-09 19:00',
      guests: 4,
      tableNo: '18',
      status: 'booked',
    },
    {
      id: 'RES-002',
      customer: 'Sunil Nair',
      dateTime: '2024-04-09 20:30',
      guests: 2,
      tableNo: '4',
      status: 'completed',
    },
    {
      id: 'RES-003',
      customer: 'Priya Rao',
      dateTime: '2024-04-10 18:45',
      guests: 3,
      tableNo: '7',
      status: 'cancelled',
    },
  ]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [reservationForm, setReservationForm] = useState<Partial<Reservation>>(defaultReservation);

  const filteredReservations = useMemo(
    () => reservations.filter((reservation) => {
      const matchesSearch = reservation.customer.toLowerCase().includes(search.toLowerCase()) ||
        reservation.id.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || reservation.status === statusFilter;
      return matchesSearch && matchesStatus;
    }),
    [reservations, search, statusFilter]
  );

  const totalReservations = reservations.length;
  const bookedCount = reservations.filter((reservation) => reservation.status === 'booked').length;
  const completedCount = reservations.filter((reservation) => reservation.status === 'completed').length;
  const cancelledCount = reservations.filter((reservation) => reservation.status === 'cancelled').length;

  const columns: Column<Reservation>[] = [
    {
      key: 'customer',
      header: 'Customer Name',
      cell: (reservation) => <span>{reservation.customer}</span>,
    },
    {
      key: 'dateTime',
      header: 'Date & Time',
      cell: (reservation) => <span>{reservation.dateTime}</span>,
    },
    {
      key: 'guests',
      header: 'Guests',
      cell: (reservation) => <span>{reservation.guests}</span>,
    },
    {
      key: 'tableNo',
      header: 'Table No',
      cell: (reservation) => <span>{reservation.tableNo}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (reservation) => <StatusBadge status={reservation.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (reservation) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setSelectedReservation(reservation);
            setReservationForm(reservation);
            setIsModalOpen(true);
          }}
        >
          <Edit3 className="mr-2 h-4 w-4" />
          Manage
        </Button>
      ),
      className: 'w-40',
    },
  ];

  const openAddReservation = () => {
    setSelectedReservation(null);
    setReservationForm({ ...defaultReservation, dateTime: new Date().toISOString().slice(0, 16) });
    setIsModalOpen(true);
  };

  const handleSubmitReservation = () => {
    if (!reservationForm.customer || !reservationForm.dateTime || !reservationForm.tableNo) {
      return;
    }

    if (selectedReservation) {
      setReservations((prev) => prev.map((reservation) =>
        reservation.id === selectedReservation.id
          ? { ...reservation, ...(reservationForm as Reservation) }
          : reservation
      ));
    } else {
      const nextId = `RES-${Math.max(...reservations.map((reservation) => Number(reservation.id.replace('RES-', ''))), 0) + 1}`;
      setReservations((prev) => [
        {
          id: nextId,
          customer: reservationForm.customer || '',
          dateTime: reservationForm.dateTime || '',
          guests: reservationForm.guests || 2,
          tableNo: reservationForm.tableNo || '',
          status: reservationForm.status || 'booked',
        },
        ...prev,
      ]);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Table Reservations"
        description="Manage restaurant reservations and seating with a clear overview."
        action={{ label: 'Add Reservation', onClick: openAddReservation, icon: <Plus className="h-4 w-4" /> }}
      />

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <StatCard title="Total Reservations" value={totalReservations} variant="default" />
        <StatCard title="Booked" value={bookedCount} variant="info" />
        <StatCard title="Completed" value={completedCount} variant="success" />
        <StatCard title="Cancelled" value={cancelledCount} variant="warning" />
      </div>

      <div className="grid gap-4 md:grid-cols-3 items-end">
        <div className="md:col-span-2">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reservations by customer or id..."
            className="w-full"
          />
        </div>
        <div>
          <Label>Status Filter</Label>
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as 'all' | ReservationStatus)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="booked">Booked</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        data={filteredReservations}
        columns={columns}
        // searchPlaceholder="Search reservations..."
        // searchKey="customer"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedReservation ? 'Update Reservation' : 'Add Reservation'}
        description={selectedReservation ? 'Update reservation details.' : 'Create a new table reservation.'}
        onSubmit={handleSubmitReservation}
        submitLabel={selectedReservation ? 'Save Changes' : 'Create Reservation'}
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Customer Name</Label>
            <Input
              value={reservationForm.customer || ''}
              onChange={(e) => setReservationForm({ ...reservationForm, customer: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Date & Time</Label>
            <Input
              type="datetime-local"
              value={reservationForm.dateTime || ''}
              onChange={(e) => setReservationForm({ ...reservationForm, dateTime: e.target.value })}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Guests</Label>
              <Input
                type="number"
                min={1}
                value={reservationForm.guests || 2}
                onChange={(e) => setReservationForm({ ...reservationForm, guests: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>Table No</Label>
              <Input
                value={reservationForm.tableNo || ''}
                onChange={(e) => setReservationForm({ ...reservationForm, tableNo: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={reservationForm.status || 'booked'}
                onValueChange={(value) => setReservationForm({ ...reservationForm, status: value as ReservationStatus })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="booked">Booked</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
