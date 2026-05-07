import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UtensilsCrossed, Calendar, Users, Plus, Edit, Trash2, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getTables, getTableReservations, cancelReservation, checkInReservation, type Table, type TableReservation } from '@/services/restaurantAdminTableService';

export default function TablesManagement() {
  const [tables, setTables] = useState<Table[]>([]);
  const [reservations, setReservations] = useState<TableReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const [isResModalOpen, setIsResModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [selectedRes, setSelectedRes] = useState<TableReservation | null>(null);
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tableData, resData] = await Promise.all([
        getTables(),
        getTableReservations()
      ]);
      setTables(tableData);
      setReservations(resData);
    } catch (error) {
      console.error('Error fetching table data:', error);
      toast({ title: 'Error', description: 'Failed to load tables data', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const tableColumns: Column<Table>[] = [
    {
      key: 'table_number',
      header: 'Table Number',
      cell: (table) => <span className="font-bold">Table {table.table_number}</span>,
    },
    {
      key: 'capacity',
      header: 'Capacity',
      cell: (table) => (
        <div className="flex items-center gap-1">
          <Users className="h-3 w-3 text-muted-foreground" />
          {table.capacity} Persons
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (table) => <StatusBadge status={table.status?.toLowerCase()} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (table) => (
        <div className="flex gap-2">
          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setSelectedTable(table); setIsTableModalOpen(true); }}>
            <Edit className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const resColumns: Column<TableReservation>[] = [
    {
      key: 'customer_name',
      header: 'Customer',
      cell: (res) => (
        <div>
          <p className="font-medium">{res.customer_name}</p>
          <p className="text-xs text-muted-foreground">{res.customer_phone}</p>
        </div>
      ),
    },
    {
      key: 'table',
      header: 'Table',
      cell: (res) => <span>Table {res.table}</span>,
    },
    {
      key: 'reservation_time',
      header: 'Time',
    },
    {
      key: 'number_of_guests',
      header: 'Guests',
    },
    {
      key: 'status',
      header: 'Status',
      cell: (res) => <StatusBadge status={res.status?.toLowerCase()} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (res) => (
        <div className="flex gap-2">
          {res.status === 'CONFIRMED' && res.id && (
            <>
              <Button size="sm" variant="outline" className="text-success border-success" onClick={() => handleCheckIn(res.id!)}>
                Check In
              </Button>
              <Button size="sm" variant="outline" className="text-destructive border-destructive" onClick={() => handleCancel(res.id!)}>
                Cancel
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const handleCheckIn = async (id: string) => {
    try {
      await checkInReservation(id);
      toast({ title: 'Checked in successfully' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Check-in failed', variant: 'destructive' });
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await cancelReservation(id);
      toast({ title: 'Reservation cancelled' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Cancellation failed', variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Table & Reservations"
          description="Manage restaurant floor plan and table bookings"
        />
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <History className="h-4 w-4" />
            History
          </Button>
          <Button className="gap-2" onClick={handleAddBooking}>
            <Plus className="h-4 w-4" />
            New Booking
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard title="Total Tables" value={tables.length} icon={<LayoutGrid className="h-5 w-5 text-primary" />} />
        <StatCard title="Active Reservations" value={reservations.filter(r => r.status === 'confirmed').length} icon={<Calendar className="h-5 w-5 text-info" />} />
        <StatCard title="Available Tables" value={tables.filter(t => t.status === 'available').length} icon={<Check className="h-5 w-5 text-success" />} />
      </div>

      <Tabs defaultValue="layout">
        <TabsList className='bg-muted w-full sm:w-max justify-start gap-1 p-1 overflow-x-auto flex-nowrap scrollbar-hide'>
          <TabsTrigger value="layout" className="gap-2">
            <LayoutDashboard className="h-4 w-4" />
            Visual Layout
          </TabsTrigger>
          <TabsTrigger value="reservations" className="gap-2">
            <Calendar className="h-4 w-4" />
            Reservations
          </TabsTrigger>
          <TabsTrigger value="tables" className="gap-2">
            <List className="h-4 w-4" />
            Table List
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tables" className="space-y-4 pt-4">
          <div className="flex justify-end">
            <Button className="flex items-center gap-2" onClick={() => { setSelectedTable(null); setIsTableModalOpen(true); }}>
              <Plus className="h-4 w-4" /> Add Table
            </Button>
          </div>
          <DataTable data={tables} columns={tableColumns} searchKey="table_number" searchPlaceholder="Search tables..." />
        </TabsContent>

        <TabsContent value="reservations" className="space-y-4 pt-4">
          <div className="flex justify-end">
            <Button className="flex items-center gap-2" onClick={() => { setSelectedRes(null); setIsResModalOpen(true); }}>
              <Calendar className="h-4 w-4" /> New Reservation
            </Button>
          </div>
          <DataTable data={reservations} columns={resColumns} searchKey="customer_name" searchPlaceholder="Search customer..." />
        </TabsContent>
      </Tabs>

      {/* Table Modal */}
      <ModalForm
        open={isTableModalOpen}
        onOpenChange={setIsTableModalOpen}
        title={selectedTable ? 'Edit Table' : 'Add New Table'}
        description="Table configuration for floor plan"
        onSubmit={() => { setIsTableModalOpen(false); fetchData(); }}
        submitLabel={selectedTable ? 'Update' : 'Add Table'}
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Table Number</Label>
            <Input defaultValue={selectedTable?.table_number} placeholder="e.g. 12" />
          </div>
          <div className="space-y-2">
            <Label>Capacity</Label>
            <Input type="number" defaultValue={selectedTable?.capacity} placeholder="e.g. 4" />
          </div>
        </div>
      </ModalForm>

      {/* Reservation Modal */}
      <ModalForm
        open={isResModalOpen}
        onOpenChange={setIsResModalOpen}
        title="New Reservation"
        description="Create a guest booking"
        onSubmit={() => { setIsResModalOpen(false); fetchData(); }}
        submitLabel="Confirm Reservation"
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Customer Name</Label>
              <Input placeholder="Guest Name" />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input placeholder="Mobile number" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Table</Label>
              <Input placeholder="Table Number" />
            </div>
            <div className="space-y-2">
              <Label>Date & Time</Label>
              <Input type="datetime-local" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Number of Guests</Label>
            <Input type="number" placeholder="4" />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
