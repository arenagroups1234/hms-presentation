import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  History, 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  LayoutGrid, 
  Calendar, 
  Check, 
  List, 
  LayoutDashboard, 
  Loader2,
  UtensilsCrossed
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { StatCard } from '@/components/common/StatCard';
import { 
  getTables, 
  getTableReservations, 
  cancelReservation, 
  checkInReservation, 
  createTable,
  updateTable,
  createReservation,
  updateReservation,
  type Table, 
  type TableReservation 
} from '@/services/restaurantAdminTableService';

export default function TablesManagement() {
  const [tables, setTables] = useState<Table[]>([]);
  const [reservations, setReservations] = useState<TableReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const [isResModalOpen, setIsResModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [selectedRes, setSelectedRes] = useState<TableReservation | null>(null);
  const { toast } = useToast();

  const [tableFormData, setTableFormData] = useState<Partial<Table>>({
    table_number: '',
    capacity: 4,
    status: 'AVAILABLE'
  });

  const [resFormData, setResFormData] = useState<Partial<TableReservation>>({
    customer_name: '',
    customer_phone: '',
    table: '',
    reservation_time: '',
    number_of_guests: 2,
    status: 'CONFIRMED'
  });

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
          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleEditTable(table)}>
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

  const handleEditTable = (table: Table) => {
    setSelectedTable(table);
    setTableFormData({
      table_number: table.table_number,
      capacity: table.capacity,
      status: table.status
    });
    setIsTableModalOpen(true);
  };

  const handleAddTable = () => {
    setSelectedTable(null);
    setTableFormData({
      table_number: '',
      capacity: 4,
      status: 'AVAILABLE'
    });
    setIsTableModalOpen(true);
  };

  const handleEditRes = (res: TableReservation) => {
    setSelectedRes(res);
    setResFormData({
      customer_name: res.customer_name,
      customer_phone: res.customer_phone,
      table: res.table,
      reservation_time: res.reservation_time,
      number_of_guests: res.number_of_guests,
      status: res.status
    });
    setIsResModalOpen(true);
  };

  const handleAddRes = () => {
    setSelectedRes(null);
    setResFormData({
      customer_name: '',
      customer_phone: '',
      table: '',
      reservation_time: '',
      number_of_guests: 2,
      status: 'CONFIRMED'
    });
    setIsResModalOpen(true);
  };

  const handleTableSubmit = async () => {
    try {
      if (selectedTable?.id) {
        await updateTable(selectedTable.id, tableFormData);
        toast({ title: 'Success', description: 'Table updated successfully' });
      } else {
        await createTable(tableFormData);
        toast({ title: 'Success', description: 'Table added successfully' });
      }
      setIsTableModalOpen(false);
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save table', variant: 'destructive' });
    }
  };

  const handleResSubmit = async () => {
    try {
      if (selectedRes?.id) {
        await updateReservation(selectedRes.id, resFormData);
        toast({ title: 'Success', description: 'Reservation updated successfully' });
      } else {
        await createReservation(resFormData);
        toast({ title: 'Success', description: 'Reservation created successfully' });
      }
      setIsResModalOpen(false);
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save reservation', variant: 'destructive' });
    }
  };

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
          <Button className="gap-2" onClick={handleAddRes}>
            <Plus className="h-4 w-4" />
            New Booking
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard title="Total Tables" value={tables.length} icon={<LayoutGrid className="h-5 w-5 text-primary" />} />
        <StatCard title="Active Reservations" value={reservations.filter(r => r.status?.toUpperCase() === 'CONFIRMED').length} icon={<Calendar className="h-5 w-5 text-info" />} />
        <StatCard title="Available Tables" value={tables.filter(t => t.status?.toUpperCase() === 'AVAILABLE').length} icon={<Check className="h-5 w-5 text-success" />} />
      </div>

      <Tabs defaultValue="reservations">
        <TabsList className='bg-muted w-full sm:w-max justify-start gap-1 p-1 overflow-x-auto flex-nowrap scrollbar-hide'>
          <TabsTrigger value="reservations" className="gap-2">
            <Calendar className="h-4 w-4" />
            Reservations
          </TabsTrigger>
          <TabsTrigger value="tables" className="gap-2">
            <List className="h-4 w-4" />
            Table List
          </TabsTrigger>
          <TabsTrigger value="layout" className="gap-2">
            <LayoutDashboard className="h-4 w-4" />
            Visual Layout
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tables" className="space-y-4 pt-4">
          <div className="flex justify-end">
            <Button className="flex items-center gap-2" onClick={handleAddTable}>
              <Plus className="h-4 w-4" /> Add Table
            </Button>
          </div>
          <DataTable data={tables} columns={tableColumns} searchKey="table_number" searchPlaceholder="Search tables..." />
        </TabsContent>

        <TabsContent value="reservations" className="space-y-4 pt-4">
          <div className="flex justify-end">
            <Button className="flex items-center gap-2" onClick={handleAddRes}>
              <Calendar className="h-4 w-4" /> New Reservation
            </Button>
          </div>
          <DataTable data={reservations} columns={resColumns} searchKey="customer_name" searchPlaceholder="Search customer..." />
        </TabsContent>
        
        <TabsContent value="layout" className="pt-4">
          <div className="p-12 text-center border-2 border-dashed rounded-xl bg-muted/30">
            <UtensilsCrossed className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold">Visual Floor Plan</h3>
            <p className="text-muted-foreground">Interactive floor plan management is currently under development.</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Table Modal */}
      <ModalForm
        open={isTableModalOpen}
        onOpenChange={setIsTableModalOpen}
        title={selectedTable ? 'Edit Table' : 'Add New Table'}
        description="Table configuration for floor plan"
        onSubmit={handleTableSubmit}
        submitLabel={selectedTable ? 'Update' : 'Add Table'}
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Table Number</Label>
            <Input 
              value={tableFormData.table_number} 
              onChange={(e) => setTableFormData({ ...tableFormData, table_number: e.target.value })} 
              placeholder="e.g. 12" 
            />
          </div>
          <div className="space-y-2">
            <Label>Capacity</Label>
            <Input 
              type="number" 
              value={tableFormData.capacity} 
              onChange={(e) => setTableFormData({ ...tableFormData, capacity: Number(e.target.value) })} 
              placeholder="e.g. 4" 
            />
          </div>
        </div>
      </ModalForm>

      {/* Reservation Modal */}
      <ModalForm
        open={isResModalOpen}
        onOpenChange={setIsResModalOpen}
        title={selectedRes ? 'Edit Reservation' : 'New Reservation'}
        description="Create a guest booking"
        onSubmit={handleResSubmit}
        submitLabel={selectedRes ? 'Update' : 'Confirm Reservation'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Customer Name</Label>
              <Input 
                value={resFormData.customer_name} 
                onChange={(e) => setResFormData({ ...resFormData, customer_name: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 50) })} 
                placeholder="Guest Name" 
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input 
                value={resFormData.customer_phone} 
                maxLength={10}
                onChange={(e) => setResFormData({ ...resFormData, customer_phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} 
                placeholder="10 digit mobile number" 
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Table</Label>
              <Input 
                value={resFormData.table} 
                onChange={(e) => setResFormData({ ...resFormData, table: e.target.value })} 
                placeholder="Table Number" 
              />
            </div>
            <div className="space-y-2">
              <Label>Date & Time</Label>
              <Input 
                type="datetime-local" 
                value={resFormData.reservation_time} 
                onChange={(e) => setResFormData({ ...resFormData, reservation_time: e.target.value })} 
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Number of Guests</Label>
            <Input 
              type="number" 
              value={resFormData.number_of_guests} 
              onChange={(e) => setResFormData({ ...resFormData, number_of_guests: Number(e.target.value) })} 
              placeholder="4" 
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}

