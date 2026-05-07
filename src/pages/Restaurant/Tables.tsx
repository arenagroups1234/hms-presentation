import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { mockTables, mockReservations } from '@/data/mockData';
import { RestaurantTable, Reservation } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  Plus, 
  Calendar, 
  Clock, 
  LayoutDashboard, 
  List, 
  CheckCircle2, 
  XCircle,
  MoreVertical,
  History,
  LayoutGrid,
  Check
} from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { useToast } from '@/hooks/use-toast';
import { StatCard } from '@/components/common/StatCard';

export default function TableManagement() {
  const [tables, setTables] = useState<RestaurantTable[]>(mockTables);
  const [reservations, setReservations] = useState<Reservation[]>(mockReservations);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const { toast } = useToast();

  const getStatusColor = (status: RestaurantTable['status']) => {
    switch (status) {
      case 'available': return 'bg-success/10 text-success border-success/20';
      case 'occupied': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'reserved': return 'bg-info/10 text-info border-info/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const reservationColumns: Column<Reservation>[] = [
    {
      key: 'customerName',
      header: 'Customer',
      cell: (res) => (
        <div className="flex flex-col">
          <span className="font-medium">{res.customerName}</span>
          <span className="text-xs text-muted-foreground">{res.customerPhone}</span>
        </div>
      ),
    },
    {
      key: 'dateTime',
      header: 'Date & Time',
      cell: (res) => (
        <div className="flex flex-col text-xs">
          <span className="font-medium">{new Date(res.dateTime).toLocaleDateString()}</span>
          <span className="text-muted-foreground">{new Date(res.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      ),
    },
    {
      key: 'table',
      header: 'Table',
      cell: (res) => <Badge variant="outline">Table {res.tableNumber}</Badge>,
    },
    {
      key: 'guests',
      header: 'Guests',
      cell: (res) => (
        <div className="flex items-center gap-1 text-xs">
          <Users className="h-3 w-3" />
          {res.numberOfGuests}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (res) => <StatusBadge status={res.status} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (res) => (
        <div className="flex gap-1 justify-end">
          {res.status === 'pending' && (
            <Button size="icon" variant="ghost" className="h-8 w-8 text-success" onClick={() => toast({ title: 'Confirmed' })}>
              <CheckCircle2 className="h-4 w-4" />
            </Button>
          )}
          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => toast({ title: 'Cancelled' })}>
            <XCircle className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const handleAddTable = () => {
    setSelectedTable(null);
    setIsTableModalOpen(true);
  };

  const handleEditTable = (table: RestaurantTable) => {
    setSelectedTable(table);
    setIsTableModalOpen(true);
  };

  const handleAddBooking = () => {
    setSelectedReservation(null);
    setIsBookingModalOpen(true);
  };

  const handleEditBooking = (res: Reservation) => {
    setSelectedReservation(res);
    setIsBookingModalOpen(true);
  };

  const handleTableSubmit = () => {
    toast({ title: `Table ${selectedTable ? 'updated' : 'added'} successfully` });
    setIsTableModalOpen(false);
  };

  const handleBookingSubmit = () => {
    toast({ title: `Reservation ${selectedReservation ? 'updated' : 'added'} successfully` });
    setIsBookingModalOpen(false);
  };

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

        <TabsContent value="layout" className="mt-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 p-6 bg-muted/20 rounded-2xl border-2 border-dashed min-h-[400px]">
            {tables.map((table) => (
              <Card 
                key={table.id} 
                className={`relative group cursor-pointer transition-all hover:ring-2 hover:ring-primary/50 ${
                  table.status === 'occupied' ? 'opacity-90' : ''
                }`}
              >
                <CardContent className="p-4 flex flex-col items-center justify-center gap-3">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border-2 ${
                    table.status === 'available' ? 'border-success/30 bg-success/5 text-success' :
                    table.status === 'occupied' ? 'border-destructive/30 bg-destructive/5 text-destructive' :
                    'border-info/30 bg-info/5 text-info'
                  }`}>
                    <span className="text-xl font-bold">{table.number}</span>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-medium uppercase text-muted-foreground">{table.capacity} Seats</p>
                    <Badge variant="outline" className={`mt-2 text-[10px] capitalize font-semibold ${getStatusColor(table.status)}`}>
                      {table.status}
                    </Badge>
                  </div>
                  
                  {table.status === 'occupied' && (
                    <div className="mt-1 text-[10px] font-bold text-destructive flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      45m
                    </div>
                  )}

                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <MoreVertical className="h-3 w-3" />
                  </Button>
                </CardContent>
              </Card>
            ))}
            
            <Button 
              variant="outline" 
              className="h-full min-h-[160px] border-dashed flex flex-col gap-2 hover:bg-primary/5 hover:border-primary/50"
              onClick={handleAddTable}
            >
              <Plus className="h-6 w-6 text-muted-foreground" />
              <span className="text-xs font-medium">Add Table</span>
            </Button>
          </div>
          
          <div className="mt-6 flex gap-6 p-4 bg-muted/30 rounded-xl w-fit">
            <div className="flex items-center gap-2 text-xs font-medium">
              <div className="w-3 h-3 rounded-full bg-success" /> Available
            </div>
            <div className="flex items-center gap-2 text-xs font-medium">
              <div className="w-3 h-3 rounded-full bg-destructive" /> Occupied
            </div>
            <div className="flex items-center gap-2 text-xs font-medium">
              <div className="w-3 h-3 rounded-full bg-info" /> Reserved
            </div>
          </div>
        </TabsContent>

        <TabsContent value="reservations" className="mt-6">
          <DataTable data={reservations} columns={reservationColumns} searchKey="customerName" searchPlaceholder="Search by name..." />
        </TabsContent>

        <TabsContent value="tables" className="mt-6">
          <DataTable 
            data={tables} 
            columns={[
              { key: 'number', header: 'Table Number', cell: (t) => <span className="font-medium">{t.number}</span> },
              { key: 'capacity', header: 'Capacity', cell: (t) => `${t.capacity} Persons` },
              { key: 'status', header: 'Status', cell: (t) => <StatusBadge status={t.status} /> },
              { key: 'actions', header: '', cell: (t) => <Button variant="outline" size="sm" onClick={() => handleEditTable(t)}>Edit</Button> }
            ]} 
          />
        </TabsContent>
      </Tabs>

      <ModalForm
        open={isTableModalOpen}
        onOpenChange={setIsTableModalOpen}
        title={selectedTable ? 'Edit Table' : 'Add New Table'}
        description="Enter the details for the restaurant table"
        onSubmit={handleTableSubmit}
        submitLabel={selectedTable ? 'Update Table' : 'Add Table'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Table Number</Label>
              <Input defaultValue={selectedTable?.number} placeholder="e.g. T-10" />
            </div>
            <div className="space-y-2">
              <Label>Capacity</Label>
              <Input type="number" defaultValue={selectedTable?.capacity} placeholder="4" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select defaultValue={selectedTable?.status || 'available'}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="occupied">Occupied</SelectItem>
                <SelectItem value="reserved">Reserved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </ModalForm>

      <ModalForm
        open={isBookingModalOpen}
        onOpenChange={setIsBookingModalOpen}
        title={selectedReservation ? 'Edit Reservation' : 'New Table Booking'}
        description="Enter the details for the table reservation"
        onSubmit={handleBookingSubmit}
        submitLabel={selectedReservation ? 'Update Reservation' : 'Create Booking'}
        size="lg"
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Customer Name</Label>
              <Input defaultValue={selectedReservation?.customerName} placeholder="Guest Name" />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input defaultValue={selectedReservation?.customerPhone} placeholder="+91 ..." />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Select Table</Label>
              <Select defaultValue={selectedReservation?.tableId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a table" />
                </SelectTrigger>
                <SelectContent>
                  {tables.map(t => (
                    <SelectItem key={t.id} value={t.id}>Table {t.number} ({t.capacity} Seats)</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Number of Guests</Label>
              <Input type="number" defaultValue={selectedReservation?.numberOfGuests} placeholder="2" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Date & Time</Label>
              <Input type="datetime-local" defaultValue={selectedReservation?.dateTime ? new Date(selectedReservation.dateTime).toISOString().slice(0, 16) : ''} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select defaultValue={selectedReservation?.status || 'pending'}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes (Optional)</Label>
            <Input defaultValue={selectedReservation?.notes} placeholder="Any special requests..." />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
