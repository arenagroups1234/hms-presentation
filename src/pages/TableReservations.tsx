import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { CalendarCheck, QrCode } from "lucide-react";
import { useNavigate,useLocation  } from 'react-router-dom'; 
import { QRCodeSVG } from "qrcode.react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Utensils, Plus, Layout, List, Eye, Edit2, Trash2,  Pencil,CheckCircle,
  XCircle,
  Users, MapPin, CheckCircle2, Clock, AlertCircle, 
  Image as ImageIcon, Info, Search, Filter, Layers
} from 'lucide-react';
 
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getTables, createTable, deleteTable } from '@/services/restaurantAdminTableService';
import { RestaurantTable } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ModalForm } from '@/components/common/ModalForm';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const TableReservations = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const getChairColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-emerald-400 dark:bg-emerald-600 shadow-emerald-100/50';
      case 'occupied': return 'bg-red-400 dark:bg-red-600 shadow-red-100/50';
      case 'reserved': return 'bg-blue-400 dark:bg-blue-600 shadow-blue-100/50';
      case 'maintenance': return 'bg-orange-400 dark:bg-orange-600 shadow-orange-100/50';
      default: return 'bg-slate-400 dark:bg-slate-600';
    }
  };
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
const [qrTableNumber, setQrTableNumber] = useState("");
const handleViewQR = (tableNumber: string) => {
  setQrTableNumber(tableNumber);
  setIsQRModalOpen(true);
};

const qrUrl = `/restaurant/new-order?table_number=${qrTableNumber}`;

  const renderChairs = (capacity: number, isRound: boolean, status: RestaurantTable['status']) => {
    const chairsCount = Math.min(capacity, 10);
    const chairs = [];
    const chairColorClass = getChairColor(status);
    
    if (isRound) {
      for (let i = 0; i < chairsCount; i++) {
        const angle = (i * 360) / chairsCount;
        const radius = 46; // Distance in pixels from the center
        const x = Math.cos((angle * Math.PI) / 180) * radius;
        const y = Math.sin((angle * Math.PI) / 180) * radius;
        
        chairs.push(
          <div 
            key={i}
            style={{
              transform: `translate(${x}px, ${y}px)`,
            }}
            className={cn(
              "absolute w-3.5 h-3.5 rounded-full border border-white dark:border-slate-800 shadow-sm top-[44%] left-[44%] transition-all duration-300",
              chairColorClass
            )}
          />
        );
      }
    } else {
      // Rectangular table chairs layout
      const topBottomCount = Math.max(2, Math.floor(chairsCount * 0.75));
      const leftRightCount = Math.max(0, chairsCount - topBottomCount);

      // Top Edge Chairs
      const topCount = Math.ceil(topBottomCount / 2);
      for (let i = 0; i < topCount; i++) {
        const leftPercent = topCount === 1 ? 50 : 20 + (i * 60) / (topCount - 1);
        chairs.push(
          <div 
            key={`top-${i}`} 
            style={{ left: `${leftPercent}%` }}
            className={cn(
              "absolute w-3.5 h-3.5 rounded-sm border border-white dark:border-slate-800 shadow-sm -top-1.5 transform -translate-x-1/2 transition-all duration-300",
              chairColorClass
            )} 
          />
        );
      }

      // Bottom Edge Chairs
      const bottomCount = Math.floor(topBottomCount / 2);
      for (let i = 0; i < bottomCount; i++) {
        const leftPercent = bottomCount === 1 ? 50 : 20 + (i * 60) / (bottomCount - 1);
        chairs.push(
          <div 
            key={`bottom-${i}`} 
            style={{ left: `${leftPercent}%` }}
            className={cn(
              "absolute w-3.5 h-3.5 rounded-sm border border-white dark:border-slate-800 shadow-sm -bottom-1.5 transform -translate-x-1/2 transition-all duration-300",
              chairColorClass
            )} 
          />
        );
      }

      // Left Edge Chairs
      const leftCount = Math.ceil(leftRightCount / 2);
      for (let i = 0; i < leftCount; i++) {
        const topPercent = leftCount === 1 ? 50 : 25 + (i * 50) / (leftCount - 1);
        chairs.push(
          <div 
            key={`left-${i}`} 
            style={{ top: `${topPercent}%` }}
            className={cn(
              "absolute w-3.5 h-3.5 rounded-sm border border-white dark:border-slate-800 shadow-sm -left-1.5 transform -translate-y-1/2 transition-all duration-300",
              chairColorClass
            )} 
          />
        );
      }

      // Right Edge Chairs
      const rightCount = Math.floor(leftRightCount / 2);
      for (let i = 0; i < rightCount; i++) {
        const topPercent = rightCount === 1 ? 50 : 25 + (i * 50) / (rightCount - 1);
        chairs.push(
          <div 
            key={`right-${i}`} 
            style={{ top: `${topPercent}%` }}
            className={cn(
              "absolute w-3.5 h-3.5 rounded-sm border border-white dark:border-slate-800 shadow-sm -right-1.5 transform -translate-y-1/2 transition-all duration-300",
              chairColorClass
            )} 
          />
        );
      }
    }
    return chairs;
  };

  const handleMouseDown = (e: React.MouseEvent, tableId: string) => {
    // Stop dragging if clicking on hover overlay buttons
    if ((e.target as HTMLElement).closest('.action-button')) {
      return;
    }
    
    e.preventDefault();
    const element = e.currentTarget as HTMLDivElement;
    
    const startX = e.clientX;
    const startY = e.clientY;
    const initialLeft = element.offsetLeft;
    const initialTop = element.offsetTop;
    
    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;
      
      const containerWidth = element.parentElement?.clientWidth || 800;
      const containerHeight = element.parentElement?.clientHeight || 500;
      
      const newLeft = Math.max(0, Math.min(containerWidth - 112, initialLeft + deltaX));
      const newTop = Math.max(0, Math.min(containerHeight - 112, initialTop + deltaY));
      
      element.style.left = `${newLeft}px`;
      element.style.top = `${newTop}px`;
    };
    
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      
      const finalLeft = element.offsetLeft;
      const finalTop = element.offsetTop;
      
      setTables(prev => prev.map(t => t.id === tableId ? {
        ...t,
        position: { x: finalLeft, y: finalTop }
      } : t));
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [reservations, setReservations] = useState([
  {
    id: 1,
    guestName: "Rahul Sharma",
    mobile: "9876543210",
    email: "rahul@gmail.com",
    tableNumber: "101",
    guests: 2,
    date: "2026-06-22",
    time: "07:30 PM",
    occasion: "Birthday",
    specialRequest: "Window Seat",
    status: "Confirmed",
  },
  {
    id: 2,
    guestName: "Priya Verma",
    mobile: "9876543211",
    email: "priya@gmail.com",
    tableNumber: "102",
    guests: 4,
    date: "2026-06-22",
    time: "08:00 PM",
    occasion: "Anniversary",
    specialRequest: "Cake Arrangement",
    status: "Confirmed",
  },
  {
    id: 3,
    guestName: "Amit Singh",
    mobile: "9876543212",
    email: "amit@gmail.com",
    tableNumber: "103",
    guests: 6,
    date: "2026-06-23",
    time: "01:00 PM",
    occasion: "Business Meeting",
    specialRequest: "Quiet Area",
    status: "Confirmed",
  },
  {
    id: 4,
    guestName: "Neha Sharma",
    mobile: "9876543213",
    email: "neha@gmail.com",
    tableNumber: "104",
    guests: 3,
    date: "2026-06-23",
    time: "07:00 PM",
    occasion: "Family Dinner",
    specialRequest: "Baby Chair",
    status: "Pending",
  },
  {
    id: 5,
    guestName: "Rohit Gupta",
    mobile: "9876543214",
    email: "rohit@gmail.com",
    tableNumber: "105",
    guests: 8,
    date: "2026-06-24",
    time: "08:30 PM",
    occasion: "Birthday Party",
    specialRequest: "Decoration",
    status: "Confirmed",
  },
  {
    id: 6,
    guestName: "Karan Mehta",
    mobile: "9876543215",
    email: "karan@gmail.com",
    tableNumber: "106",
    guests: 2,
    date: "2026-06-24",
    time: "06:30 PM",
    occasion: "Date Night",
    specialRequest: "Corner Table",
    status: "Confirmed",
  },
  {
    id: 7,
    guestName: "Sneha Jain",
    mobile: "9876543216",
    email: "sneha@gmail.com",
    tableNumber: "107",
    guests: 5,
    date: "2026-06-25",
    time: "07:45 PM",
    occasion: "Friends Gathering",
    specialRequest: "Extra Chairs",
    status: "Confirmed",
  },
  {
    id: 8,
    guestName: "Vikas Yadav",
    mobile: "9876543217",
    email: "vikas@gmail.com",
    tableNumber: "108",
    guests: 4,
    date: "2026-06-25",
    time: "09:00 PM",
    occasion: "Corporate Dinner",
    specialRequest: "Projector Setup",
    status: "Pending",
  },
  {
    id: 9,
    guestName: "Anjali Sharma",
    mobile: "9876543218",
    email: "anjali@gmail.com",
    tableNumber: "109",
    guests: 2,
    date: "2026-06-26",
    time: "07:00 PM",
    occasion: "Anniversary",
    specialRequest: "Rose Decoration",
    status: "Confirmed",
  },
  {
    id: 10,
    guestName: "Deepak Kumar",
    mobile: "9876543219",
    email: "deepak@gmail.com",
    tableNumber: "110",
    guests: 10,
    date: "2026-06-26",
    time: "08:00 PM",
    occasion: "Team Party",
    specialRequest: "Large Table Setup",
    status: "Confirmed",
  },
]);

  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('list');

  // Form State
  const [number, setNumber] = useState('');
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('2');
  const [type, setType] = useState('indoor');
  const [floorZone, setFloorZone] = useState('Ground Floor');
  const [status, setStatus] = useState('available');
  const [notes, setNotes] = useState('');

  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);
  
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setSelectedTable(null);
    setNumber('');
    setName('');
    setCapacity('2');
    setType('indoor');
    setFloorZone('Ground Floor');
    setStatus('available');
    setNotes('');
  };
  
  useEffect(() => {
    const fetchTables = async () => {
      const data = await getTables();
      setTables(data);
      setLoading(false);
    };
    fetchTables();
  }, []);

  const handleAddTable = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!number || !name) {
      toast({ title: "Validation Error", description: "Table number and name are required", variant: "destructive" });
      return;
    }
    setIsAdding(true);
    try {
      if (isEditMode && selectedTable) {
         // Perform Update
         const updatedTable = {
            ...selectedTable,
            number,
            name,
            capacity: parseInt(capacity),
            type: type as any,
            floorZone,
            status: status as any,
            notes
         };
         setTables(prev => prev.map(t => t.id === selectedTable.id ? updatedTable : t));
         toast({ title: "Table Updated!", description: `Table ${number} has been updated successfully.` });
      } else {
        const newTable = await createTable({ 
          number, 
          name, 
          capacity: parseInt(capacity), 
          type: type as any, 
          floorZone, 
          status: status as any, 
          notes,
          position: { x: (tables.length % 5) * 120 + 50, y: Math.floor(tables.length / 5) * 120 + 50 }
        });
        setTables(prev => [newTable, ...prev]);
        toast({ title: "Table Added!", description: `Table ${number} has been registered successfully.` });
      }
      // Reset form
      setNumber('');
      setName('');
      setNotes('');
      setIsEditMode(false);
      setSelectedTable(null);
      setIsFormOpen(false);
    } finally {
      setIsAdding(false);
    }
  };

  const handleEditClick = (table: RestaurantTable) => {
     setIsEditMode(true);
     setSelectedTable(table);
     setNumber(table.number);
     setName(table.name || '');
     setCapacity(String(table.capacity));
     setType(table.type);
     setFloorZone(table.floorZone);
     setStatus(table.status);
     setNotes(table.notes || '');
     
     setIsFormOpen(true);
  };

  const handleViewClick = (table: RestaurantTable) => {
    setSelectedTable(table);
    setIsViewModalOpen(true);
  };

  const handleSaveConfig = () => {
    toast({ title: "Configuration Saved", description: "All table positions and settings have been committed." });
  };

  const filteredTables = useMemo(() => {
    return tables.filter(t => {
      const matchSearch = t.number.toLowerCase().includes(search.toLowerCase()) || 
                          t.name?.toLowerCase().includes(search.toLowerCase()) ||
                          t.floorZone.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'all' || t.type === typeFilter;
      const matchStatus = statusFilter === 'all' || t.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    });
  }, [tables, search, typeFilter, statusFilter]);

  const handleDelete = async (id: string) => {
    await deleteTable(id);
    setTables(tables.filter(t => t.id !== id));
    toast({ title: "Deleted", description: "Table has been removed from management." });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available': return <Badge className="bg-emerald-500 hover:bg-emerald-600 border-none px-3 py-1 shadow-sm shadow-emerald-100"><CheckCircle2 className="w-3 h-3 mr-1" /> Available</Badge>;
      case 'occupied': return <Badge className="bg-red-500 hover:bg-red-600 border-none px-3 py-1 shadow-sm shadow-red-100"><Users className="w-3 h-3 mr-1" /> Occupied</Badge>;
      case 'reserved': return <Badge className="bg-blue-500 hover:bg-blue-600 border-none px-3 py-1 shadow-sm shadow-blue-100"><Clock className="w-3 h-3 mr-1" /> Reserved</Badge>;
      case 'maintenance': return <Badge className="bg-orange-500 hover:bg-orange-600 border-none px-3 py-1 shadow-sm shadow-orange-100"><AlertCircle className="w-3 h-3 mr-1" /> Maintenance</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };
  const updateReservationStatus = (
  id: number,
  status: string
) => {
  setReservations((prev) =>
    prev.map((reservation) =>
      reservation.id === id
        ? { ...reservation, status }
        : reservation
    )
  );
};

const deleteReservation = (id: number) => {
  if (window.confirm("Delete this reservation?")) {
    setReservations((prev) =>
      prev.filter(
        (reservation) => reservation.id !== id
      )
    );
  }
};

const handleEditReservation = (item: any) => {
  navigate(`/edit-reservation/${item.id}`, {
    state: {
      reservation: item,
    },
  });
};

  const columns = useMemo(() => [
    { key: 'number', header: 'Table #', cell: (item: RestaurantTable) => <span className="font-bold text-slate-700">{item.number}</span> },
    { key: 'name', header: 'Display Name', cell: (item: RestaurantTable) => item.name },
    { 
      key: 'capacity', 
      header: 'Capacity', 
      cell: (item: RestaurantTable) => (
        <div className="flex items-center gap-1 text-slate-600">
          <Users className="w-4 h-4" /> {item.capacity} Persons
        </div>
      )
    },
    { 
      key: 'type', 
      header: 'Type', 
      cell: (item: RestaurantTable) => (
        <span className="capitalize text-slate-500 font-medium">{item.type?.replace('_', ' ') || 'Indoor'}</span>
      )
    },
    { key: 'floorZone', header: 'Floor / Zone', cell: (item: RestaurantTable) => item.floorZone },
    { 
      key: 'status', 
      header: 'Live Status', 
      cell: (item: RestaurantTable) => getStatusBadge(item.status)
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (item: RestaurantTable) => (
        <div className="flex items-center gap-2">
          <Button
  variant="ghost"
  size="icon"
  className="h-8 w-8 text-emerald-600 hover:bg-emerald-50"
  onClick={() => handleViewQR(item.number)}
>
  <QrCode className="w-4 h-4" />
</Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            onClick={() => handleViewClick(item)}
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
              onClick={() =>
                        navigate(`/edit-table/${item.id}`, {
                      state: { table: item },
                  })
              }
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => handleDelete(item.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ], [tables]);
  const reservationColumns = [
  {
    key: "guestName",
    header: "Customer Name",
    cell: (item: any) => item.guestName,
  },
  {
    key: "mobile",
    header: "Mobile",
    cell: (item: any) => item.mobile,
  },
  {
    key: "tableNumber",
    header: "Table No",
    cell: (item: any) => item.tableNumber,
  },
  {
    key: "guests",
    header: "Guests",
    cell: (item: any) => item.guests,
  },
  {
    key: "date",
    header: "Reservation Date",
    cell: (item: any) => item.date,
  },
  {
    key: "time",
    header: "Reservation Time",
    cell: (item: any) => item.time,
  },
  {
    key: "occasion",
    header: "Occasion",
    cell: (item: any) => item.occasion,
  },
   {
  key: "status",
  header: "Status",
  cell: (item: any) => {
    const statusStyles = {
      Confirmed: "bg-green-100 text-green-700 border-green-200",
      Pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
      Cancelled: "bg-red-100 text-red-700 border-red-200",
      Completed: "bg-blue-100 text-blue-700 border-blue-200",
    };

    return (
      <Badge
        className={`rounded-full px-3 py-1 border ${
          statusStyles[item.status as keyof typeof statusStyles]
        }`}
      >
        {item.status}
      </Badge>
    );
  },
},
{
  key: "actions",
  header: "Actions",
  cell: (item: any) => (
    <div className="flex items-center gap-2">

       

      <Button
        variant="ghost"
        size="icon"
        className="text-green-600"
        onClick={() => updateReservationStatus(item.id, "Confirmed")}
      >
        <CheckCircle className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="text-orange-600"
        onClick={() => updateReservationStatus(item.id, "Pending")}
      >
        <XCircle className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="text-red-600"
        onClick={() => deleteReservation(item.id)}
      >
        <Trash2 className="w-4 h-4" />
      </Button>

    </div>
  ),
}
];

  if (loading) return <div className="p-6">Loading table configuration...</div>;

  return (
    <div className="p-6 space-y-8  bg-blue-100 dark:bg-slate-950/50 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-4 rounded-[0.5rem] border border-white shadow-xl backdrop-blur-md">
        <PageHeader 
          title="Restaurant Table Management" 
          description="Add, organize, and monitor restaurant tables to ensure smooth reservation and seating operations."
          icon={Utensils}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
            <Button
    onClick={() => navigate("/table-reservation")}
    className="h-10 px-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-lg font-black shadow-xl rounded-2xl transition-all active:scale-[0.98]"
  >
    <CalendarCheck className="w-6 h-6 mr-2" />
    Reserve Table
  </Button>
          <Button 
            onClick={() => navigate("/add-table")}
            className="h-10 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg font-black  rounded-2xl transition-all active:scale-[0.98]"
          >
            <Plus className="w-6 h-6 mr-2" /> Add New Table
          </Button>
          <Button 
            variant="outline"
            onClick={handleSaveConfig}
            className="h-10 px-6 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all"
          >
            <div className="mr-2">💾</div> Save Table Configuration
          </Button>
        </div>
      </div>

      <div className="w-full">
        {/* Full-Width List & Floor Layout */}
        <div className="w-full space-y-6">
          <Tabs defaultValue="list" className="w-full">
            <div className="flex items-center justify-between mb-4">
              <TabsList className="bg-white/50 backdrop-blur-md border p-1 rounded-xl h-12">
                <TabsTrigger value="list" className="rounded-lg px-8 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <List className="w-4 h-4 mr-2" /> Management List
                </TabsTrigger>
                <TabsTrigger value="reserved">
                  <CalendarCheck className="w-4 h-4 mr-2" />
                      Reserved Tables
                </TabsTrigger>
                <TabsTrigger value="layout" className="rounded-lg px-8 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <Layout className="w-4 h-4 mr-2" /> Floor Visualizer
                </TabsTrigger>
              </TabsList>

              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input 
                    placeholder="Search tables..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 h-10 w-48 bg-white border-slate-200 rounded-lg shadow-sm font-semibold" 
                  />
                </div>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-10 bg-white border-slate-200 rounded-lg relative">
                      <Filter className="w-4 h-4 text-slate-600" />
                      {(typeFilter !== 'all' || statusFilter !== 'all') && (
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-blue-600 text-white font-bold text-[8px] flex items-center justify-center border border-white">
                          !
                        </span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 rounded-xl border-none shadow-2xl p-4 bg-white/95 backdrop-blur-md space-y-3 z-50">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <Filter className="w-3.5 h-3.5 text-blue-500" /> Filter Tables
                      </h4>
                      {(typeFilter !== 'all' || statusFilter !== 'all') && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => { setTypeFilter('all'); setStatusFilter('all'); }}
                          className="h-6 px-1.5 text-red-500 hover:text-red-600 font-bold text-[10px] uppercase rounded"
                        >
                          Clear
                        </Button>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Table Area / Type</label>
                      <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="h-9 bg-slate-50/50 font-semibold border-slate-200 rounded-lg">
                          <SelectValue placeholder="All Types" />
                        </SelectTrigger>
                        <SelectContent className="rounded-lg">
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="indoor">Indoor</SelectItem>
                          <SelectItem value="outdoor">Outdoor / Terrace</SelectItem>
                          <SelectItem value="vip">VIP Lounge</SelectItem>
                          <SelectItem value="family">Family Section</SelectItem>
                          <SelectItem value="private_dining">Private Dining</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Seating Status</label>
                      <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="h-9 bg-slate-50/50 font-semibold border-slate-200 rounded-lg">
                          <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent className="rounded-lg">
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="occupied">Occupied</SelectItem>
                          <SelectItem value="reserved">Reserved</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <TabsContent value="list" className="mt-0">
              <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-md overflow-hidden">
                <CardContent className="p-0">
                  <DataTable 
                    columns={columns}
                    data={filteredTables}
                    searchPlaceholder="Search by number or name..."
                  />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="reserved">
  <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-md">
    <CardHeader>
      <CardTitle>
        Reserved Tables
      </CardTitle>

      <CardDescription>
        Customer reservations with booking details
      </CardDescription>
    </CardHeader>

    <CardContent>
      <DataTable
        columns={reservationColumns}
        data={reservations}
      />
    </CardContent>
  </Card>
</TabsContent>

            <TabsContent value="layout" className="mt-0">
               <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-md overflow-hidden min-h-[650px] relative">
                <CardHeader className="border-b bg-slate-50/40">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg font-bold text-slate-800">Live Floor Layout</CardTitle>
                        <Badge className="bg-blue-100 text-blue-800 border-none font-black text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full">
                          Main Dining Hall
                        </Badge>
                      </div>
                      <CardDescription>Visual representation of table positions and real-time status</CardDescription>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200" /> <span className="text-[10px] font-bold text-slate-500 uppercase">Available</span></div>
                      <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500 shadow-sm shadow-red-200" /> <span className="text-[10px] font-bold text-slate-500 uppercase">Occupied</span></div>
                      <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-blue-500 shadow-sm shadow-blue-200" /> <span className="text-[10px] font-bold text-slate-500 uppercase">Reserved</span></div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="relative p-12 min-h-[500px] bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px]">
                  {/* Visual Table Grid */}
                  <div className="relative w-full h-[500px]">
                    {tables.map((table) => {
                      const isRoundTable = table.type === 'indoor' || table.type === 'outdoor';
                      return (
                        <div 
                          key={table.id}
                          style={{ 
                            left: table.position?.x || 50, 
                            top: table.position?.y || 50,
                          }}
                          onMouseDown={(e) => handleMouseDown(e, table.id)}
                          className="absolute flex items-center justify-center select-none cursor-move transition-all duration-300 z-10"
                        >
                          <div className="relative w-28 h-28 flex items-center justify-center group">
                            
                            {/* Visual Chairs around the table */}
                            {renderChairs(table.capacity, isRoundTable, table.status)}

                            {/* Center Table Surface */}
                            <div className={cn(
                              "flex flex-col items-center justify-center shadow-lg border-2 transition-all duration-300 z-20",
                              isRoundTable ? "w-18 h-18 rounded-full" : "w-24 h-18 rounded-xl",
                              table.status === 'available' && "bg-gradient-to-br from-emerald-50 to-emerald-100/40 border-emerald-400 text-emerald-800 shadow-emerald-100/20 dark:from-emerald-950/40 dark:to-emerald-900/10 dark:border-emerald-800 dark:text-emerald-300",
                              table.status === 'occupied' && "bg-gradient-to-br from-rose-50 to-rose-100/40 border-rose-400 text-rose-800 shadow-rose-100/20 dark:from-rose-950/40 dark:to-rose-900/10 dark:border-rose-800 dark:text-rose-300",
                              table.status === 'reserved' && "bg-gradient-to-br from-blue-50 to-blue-100/40 border-blue-400 text-blue-800 shadow-blue-100/20 dark:from-blue-950/40 dark:to-blue-900/10 dark:border-blue-800 dark:text-blue-300",
                              table.status === 'maintenance' && "bg-gradient-to-br from-amber-50 to-amber-100/40 border-amber-400 text-amber-800 shadow-amber-100/20 dark:from-amber-950/40 dark:to-amber-900/10 dark:border-amber-800 dark:text-amber-300"
                            )}>
                              <Utensils className="w-4 h-4 mb-0.5 opacity-30 dark:opacity-40" />
                              <span className="text-xs font-black tracking-tight">{table.number}</span>
                              <span className="text-[8px] font-bold opacity-75 truncate max-w-[50px] text-center px-0.5">{table.name}</span>
                            </div>

                            {/* Capacity Tag */}
                            <div className={cn(
                              "absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full border border-white dark:border-slate-800 flex items-center justify-center text-[9px] font-black shadow-md z-30",
                              table.status === 'available' && "bg-emerald-500 text-white",
                              table.status === 'occupied' && "bg-rose-500 text-white",
                              table.status === 'reserved' && "bg-blue-500 text-white",
                              table.status === 'maintenance' && "bg-amber-500 text-white"
                            )}>
                              {table.capacity}
                            </div>
                            
                            {/* Hover Actions Menu */}
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-white/95 dark:bg-slate-900/95 border dark:border-slate-800 rounded-3xl flex flex-col items-center justify-center gap-1.5 transition-all duration-300 pointer-events-none group-hover:pointer-events-auto z-40 shadow-2xl">
                               <div className="flex gap-1.5">
                                 <Button 
                                   variant="ghost" 
                                   size="icon" 
                                   className="h-7 w-7 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-950 dark:hover:bg-blue-900 action-button"
                                   onMouseDown={(e) => e.stopPropagation()}
                                  onClick={() =>
  navigate(`/edit-table/${table.id}`, {
    state: {
      table: table,
    },
  })
}
                                 >
                                   <Edit2 className="w-3.5 h-3.5" />
                                 </Button>
                                 <Button 
                                   variant="ghost" 
                                   size="icon" 
                                   className="h-7 w-7 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:hover:bg-emerald-900 action-button"
                                   onMouseDown={(e) => e.stopPropagation()}
                                   onClick={(e) => { e.stopPropagation(); handleViewClick(table); }}
                                 >
                                   <Info className="w-3.5 h-3.5" />
                                 </Button>
                               </div>
                               <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{table.type.replace('_', ' ')}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  
                  <div className="absolute bottom-6 right-6 p-3 bg-slate-900/5 backdrop-blur-md rounded-2xl border border-slate-200/50 flex items-center gap-3">
                    <Layers className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Service Station</span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <ModalForm
        open={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        title="Table Details"
        description="View table capacity and configuration"
        onSubmit={() => setIsViewModalOpen(false)}
        submitLabel="Close"
      >
        {selectedTable && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Table #</label>
                <p className="font-mono text-lg font-bold">{selectedTable.number}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Name</label>
                <p className="text-lg font-bold">{selectedTable.name}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Capacity</label>
                <div className="flex items-center gap-2 font-medium">
                  <Users className="w-4 h-4" /> {selectedTable.capacity} Persons
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                <div className="mt-1">
                  {getStatusBadge(selectedTable.status)}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Zone</label>
                <p className="font-medium">{selectedTable.floorZone}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Type</label>
                <p className="font-medium capitalize">{selectedTable.type.replace('_', ' ')}</p>
              </div>
            </div>
            {selectedTable.notes && (
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Notes</label>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm mt-1">
                  {selectedTable.notes}
                </div>
              </div>
            )}
          </div>
        )}
      </ModalForm>

      <ModalForm
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) handleCancelEdit();
        }}
        title={isEditMode ? 'Edit Table Settings' : 'Register New Table'}
        description={isEditMode ? 'Modify specifications for the selected table.' : 'Enter the specifications to add a new table to your floor plan.'}
        onSubmit={() => handleAddTable()}
        submitLabel={isAdding ? 'Processing...' : (isEditMode ? 'Update Table' : 'Add Table')}
        isLoading={isAdding}
      >
        <div className="space-y-5 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Table Number</label>
              <Input 
                id="table-number-input"
                placeholder="e.g., 101" 
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className="bg-white/50 border-slate-200 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Table Name</label>
              <Input 
                placeholder="e.g., Garden View" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-white/50 border-slate-200 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Capacity</label>
              <Select value={capacity} onValueChange={setCapacity}>
                <SelectTrigger className="bg-white/50 border-slate-200">
                  <SelectValue placeholder="Seats" />
                </SelectTrigger>
                <SelectContent className="z-[100]">
                  <SelectItem value="2">2 Persons</SelectItem>
                  <SelectItem value="4">4 Persons</SelectItem>
                  <SelectItem value="6">6 Persons</SelectItem>
                  <SelectItem value="8">8 Persons</SelectItem>
                  <SelectItem value="10">10+ Persons</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Table Type</label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="bg-white/50 border-slate-200">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent className="z-[100]">
                  <SelectItem value="indoor">Indoor</SelectItem>
                  <SelectItem value="outdoor">Outdoor / Terrace</SelectItem>
                  <SelectItem value="vip">VIP Lounge</SelectItem>
                  <SelectItem value="family">Family Section</SelectItem>
                  <SelectItem value="private_dining">Private Dining</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Floor / Zone</label>
            <Select value={floorZone} onValueChange={setFloorZone}>
              <SelectTrigger className="bg-white/50 border-slate-200">
                <SelectValue placeholder="Select Area" />
              </SelectTrigger>
              <SelectContent className="z-[100]">
                <SelectItem value="Ground Floor">Ground Floor - Main Hall</SelectItem>
                <SelectItem value="Mezzanine">Mezzanine - Quiet Zone</SelectItem>
                <SelectItem value="Rooftop">Rooftop - Garden</SelectItem>
                <SelectItem value="Outdoor">Outdoor Deck</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Table Status</label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="bg-white/50 border-slate-200">
                <SelectValue placeholder="Initial Status" />
              </SelectTrigger>
              <SelectContent className="z-[100]">
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Table Image (Optional)</label>
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group">
              <div className="mx-auto w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mb-2 group-hover:bg-blue-100">
                <ImageIcon className="w-5 h-5 text-slate-400 group-hover:text-blue-600" />
              </div>
              <p className="text-sm font-medium text-slate-600">Click to upload photo</p>
              <p className="text-xs text-slate-400 mt-0.5">PNG, JPG up to 5MB</p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Special Notes</label>
            <Textarea 
              placeholder="e.g., Near window, needs extra chair access..." 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="bg-white/50 border-slate-200 resize-none"
            />
          </div>
        </div>
      </ModalForm>
      <Dialog open={isQRModalOpen} onOpenChange={setIsQRModalOpen}>
  <DialogContent className="max-w-md rounded-3xl">
    <DialogHeader>
      <DialogTitle className="text-2xl font-black">
        TABLE QR CODE
      </DialogTitle>
    </DialogHeader>

    <div className="flex flex-col items-center gap-6 py-4">
      <div className="p-6 bg-white rounded-3xl shadow-lg">
        <QRCodeSVG
          value={`/restaurant/new-order?table_number=${qrTableNumber}`}
          size={220}
        />
      </div>

      <div className="w-full p-4 rounded-2xl bg-blue-50 border">
        <p className="text-xs font-bold text-center text-blue-600">
          TARGET URL
        </p>
        <p className="text-center font-semibold">
          /restaurant/new-order?table_number={qrTableNumber}
        </p>
      </div>
    </div>
  </DialogContent>
</Dialog>
    </div>
  );
};

export default TableReservations;
