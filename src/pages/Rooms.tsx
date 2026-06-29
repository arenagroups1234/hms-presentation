import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  BedDouble, Plus, Search, Filter, Eye, Edit2, Trash2, 
  Calendar, Clock, User, ArrowUpRight, Download, Printer,
  RefreshCw, CheckCircle2, AlertCircle, LayoutGrid, Info,
  Layers, MapPin, IndianRupee, Users, TrendingUp, BarChart3, ChevronRight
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
import { getRooms, createRoom, deleteRoom, updateRoom, getRoomTypes } from '@/services/roomService';
import { Room, RoomTypeDetail } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { ModalForm } from '@/components/common/ModalForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode } from 'lucide-react';

const RoomsPage = () => {
  const { toast } = useToast();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomTypeDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Modal States
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [qrRoomNumber, setQrRoomNumber] = useState('');
  const [qrHotelId, setQrHotelId] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formState, setFormState] = useState({
    room_number: '',
    floor: '1',
    room_type: '',
    status: 'available',
    is_smoking: 'false',
    is_active: 'true',
    remarks: '',
    price_per_night: '',
  });

  const handleAddOpen = () => {
    setSelectedRoom(null);
    setFormState({
      room_number: '',
      floor: '1',
      room_type: roomTypes[0]?.id || '',
      status: 'available',
      is_smoking: 'false',
      is_active: 'true',
      remarks: '',
      price_per_night: roomTypes[0]?.base_price || '0',
    });
    setIsAddEditModalOpen(true);
  };

  const handleEditOpen = (room: Room) => {
    setSelectedRoom(room);
    setFormState({
      room_number: room.room_number,
      floor: String(room.floor),
      room_type: room.room_type,
      status: room.status,
      is_smoking: String(room.is_smoking),
      is_active: String(room.is_active),
      remarks: room.remarks || '',
      price_per_night: String(room.price_per_night || room.room_type_detail?.base_price || '0'),
    });
    setIsAddEditModalOpen(true);
  };

  const handleViewOpen = (room: Room) => {
    setSelectedRoom(room);
    setIsViewModalOpen(true);
  };

  const handleViewQR = (roomNumber: string, hotelId: string) => {
    setQrRoomNumber(roomNumber);
    setQrHotelId(hotelId);
    setIsQRModalOpen(true);
  };

  const handleChange = (key: string, value: any) => {
    setFormState(prev => ({ ...prev, [key]: value }));
  };

  const handleExport = () => {
    if (filteredRooms.length === 0) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }
    const headers = ['Room ID', 'Room Number', 'Floor', 'Room Type', 'Price per Night', 'Status', 'Current Guest', 'Check-Out'];
    const csvContent = [
      headers.join(','),
      ...filteredRooms.map(r => [
        r.id, 
        r.room_number, 
        r.floor, 
        r.room_type_detail?.name || r.room_type, 
        r.price_per_night || r.room_type_detail?.base_price || 0,
        r.status, 
        r.current_guest || 'Vacant', 
        r.check_out || 'N/A'
      ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Rooms_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: 'Export Successful', description: 'Your data has been downloaded as CSV.' });
  };

  const handlePrint = () => {
    const roomsRows = filteredRooms.map(r => `
      <tr>
        <td>Room ${r.room_number}</td>
        <td>${r.room_type_detail?.name || r.room_type}</td>
        <td style="text-align: center;">Floor ${r.floor}</td>
        <td style="text-align: right;">₹${(r.price_per_night || r.room_type_detail?.base_price || 0).toLocaleString()}</td>
        <td style="text-align: center;">
          <span class="status-badge ${r.status}">
            ${r.status.toUpperCase()}
          </span>
        </td>
        <td>${r.current_guest || 'Vacant'}</td>
        <td style="text-align: center;">${r.is_smoking ? '🚬 Yes' : '🚭 No'}</td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Room Inventory Status Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body {
              font-family: 'Outfit', sans-serif;
              color: #1e293b;
              margin: 0;
              padding: 40px;
              background-color: #ffffff;
            }
            .report-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 2px solid #f1f5f9;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo-section h1 {
              font-size: 22px;
              font-weight: 900;
              color: #0f172a;
              margin: 0;
              text-transform: uppercase;
              letter-spacing: -0.5px;
            }
            .logo-section p {
              font-size: 10px;
              font-weight: 700;
              color: #94a3b8;
              margin: 5px 0 0 0;
              text-transform: uppercase;
              letter-spacing: 2px;
            }
            .report-title h2 {
              font-size: 20px;
              font-weight: 800;
              color: #1e3a8a;
              margin: 0;
              text-transform: uppercase;
              text-align: right;
            }
            .report-title p {
              font-size: 11px;
              font-weight: 600;
              color: #64748b;
              margin: 5px 0 0 0;
              text-align: right;
            }
            .stats-grid {
              display: grid;
              grid-template-cols: repeat(4, 1fr);
              gap: 20px;
              margin-bottom: 30px;
            }
            .stat-card {
              background-color: #f8fafc;
              border: 1px solid #f1f5f9;
              border-radius: 12px;
              padding: 15px;
              text-align: center;
            }
            .stat-card p {
              font-size: 9px;
              font-weight: 800;
              color: #64748b;
              margin: 0 0 5px 0;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .stat-card h3 {
              font-size: 20px;
              font-weight: 900;
              color: #0f172a;
              margin: 0;
            }
            .report-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 30px;
            }
            .report-table th {
              background-color: #f8fafc;
              font-size: 10px;
              font-weight: 800;
              color: #64748b;
              text-transform: uppercase;
              letter-spacing: 1px;
              padding: 12px 14px;
              text-align: left;
              border-bottom: 2px solid #e2e8f0;
            }
            .report-table td {
              padding: 14px;
              font-size: 13px;
              font-weight: 600;
              border-bottom: 1px solid #f1f5f9;
            }
            .status-badge {
              font-size: 9px;
              font-weight: 900;
              padding: 4px 10px;
              border-radius: 9999px;
              text-transform: uppercase;
              display: inline-block;
            }
            .status-badge.available {
              background-color: #d1fae5;
              color: #065f46;
            }
            .status-badge.booked {
              background-color: #dbeafe;
              color: #1e40af;
            }
            .status-badge.cleaning {
              background-color: #fef3c7;
              color: #92400e;
            }
            .status-badge.maintenance {
              background-color: #fee2e2;
              color: #991b1b;
            }
            .status-badge.reserved {
              background-color: #f3e8ff;
              color: #6b21a8;
            }
            .footer {
              text-align: center;
              margin-top: 40px;
              border-top: 1px solid #f1f5f9;
              padding-top: 20px;
              font-size: 11px;
              color: #94a3b8;
              font-weight: 600;
            }
            @media print {
              body {
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="report-header">
            <div class="logo-section">
              <h1>HotelMind Solutions</h1>
              <p>Hotel Management Systems</p>
            </div>
            <div class="report-title">
              <h2>Room Inventory Status</h2>
              <p>Printed on ${new Date().toLocaleString()}</p>
            </div>
          </div>

          <div class="stats-grid">
            <div class="stat-card">
              <p>Total Rooms</p>
              <h3>${filteredRooms.length}</h3>
            </div>
            <div class="stat-card">
              <p>Available</p>
              <h3 style="color: #059669;">${filteredRooms.filter(r => r.status === 'available').length}</h3>
            </div>
            <div class="stat-card">
              <p>Occupied</p>
              <h3 style="color: #2563eb;">${filteredRooms.filter(r => r.status === 'booked').length}</h3>
            </div>
            <div class="stat-card">
              <p>Maintenance</p>
              <h3 style="color: #dc2626;">${filteredRooms.filter(r => r.status === 'maintenance').length}</h3>
            </div>
          </div>

          <table class="report-table">
            <thead>
              <tr>
                <th>Room #</th>
                <th>Category</th>
                <th style="text-align: center;">Floor</th>
                <th style="text-align: right;">Price/Night</th>
                <th style="text-align: center;">Status</th>
                <th>Guest Info</th>
                <th style="text-align: center;">Smoking</th>
              </tr>
            </thead>
            <tbody>
              ${roomsRows}
            </tbody>
          </table>

          <div class="footer">
            <p>HotelMind Solutions • Rooms Inventory Status Confidential Report</p>
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(reportHtml);
      doc.close();

      setTimeout(() => {
        if (iframe.contentWindow) {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
        }
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 500);
      }, 500);
    }
  };

  const handleSubmit = async () => {
    if (!formState.room_number.trim()) {
      toast({ title: 'Validation Error', description: 'Room number is required.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedType = roomTypes.find(t => t.id === formState.room_type) || roomTypes[0];
      const parsedPrice = parseFloat(formState.price_per_night) || parseFloat(selectedType?.base_price) || 0;
      
      const statusMap: Record<string, string> = {
        available: 'Available',
        booked: 'Occupied',
        cleaning: 'Dirty',
        maintenance: 'Maintenance',
        reserved: 'Occupied',
      };

      const roomPayload: any = {
        room_number: formState.room_number.trim(),
        floor: parseInt(formState.floor) || 1,
        room_type: formState.room_type,
        status: statusMap[formState.status] || 'Available',
        is_smoking: formState.is_smoking === 'true',
        remarks: formState.remarks || '',
        price_per_night: parsedPrice,
      };

      if (selectedRoom) {
        // Edit Mode
        const updated = await updateRoom(selectedRoom.id, roomPayload);
        setRooms(prev => prev.map(r => r.id === selectedRoom.id ? { ...r, ...updated, status: updated.status?.toLowerCase(), room_type_detail: selectedType } as Room : r));
        toast({ title: 'Room Updated', description: `Room ${roomPayload.room_number} has been updated.` });
      } else {
        // Create Mode
        const created = await createRoom(roomPayload);
        setRooms(prev => [{ ...created, status: created.status?.toLowerCase(), room_type_detail: selectedType } as Room, ...prev]);
        toast({ title: 'Room Created', description: `Room ${roomPayload.room_number} has been added.` });
        
        // Open QR modal for newly created room
        setQrRoomNumber(created.room_number);
        setQrHotelId(created.hotel);
        setIsQRModalOpen(true);
      }
      setIsAddEditModalOpen(false);
    } catch (error) {
      console.error(error);
      toast({ title: 'Operation Failed', description: 'Something went wrong.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [roomsData, typesData] = await Promise.all([
          getRooms(),
          getRoomTypes()
        ]);
        const mappedRooms = roomsData.map((r: any) => {
          const typeDetail = typesData.find((t: any) => t.id === r.room_type || t.code === r.room_type);
          return {
            ...r,
            room_type_detail: r.room_type_detail || typeDetail
          };
        });
        setRooms(mappedRooms);
        setRoomTypes(typesData);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredRooms = useMemo(() => {
    return rooms.filter(room => {
      const matchesSearch = room.room_number.toLowerCase().includes(search.toLowerCase()) || 
                           room.current_guest?.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || room.status === statusFilter || (statusFilter === 'occupied' && room.status === 'booked');
      const matchesType = typeFilter === 'all' || room.room_type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [rooms, search, statusFilter, typeFilter]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available': return <Badge className="bg-emerald-500 hover:bg-emerald-600 border-none px-3 py-1 shadow-sm shadow-emerald-100 uppercase text-[10px] font-black tracking-widest"><CheckCircle2 className="w-3 h-3 mr-1" /> Available</Badge>;
      case 'booked':
      case 'occupied': return <Badge className="bg-blue-500 hover:bg-blue-600 border-none px-3 py-1 shadow-sm shadow-blue-100 uppercase text-[10px] font-black tracking-widest"><User className="w-3 h-3 mr-1" /> Occupied</Badge>;
      case 'cleaning':
      case 'dirty': return <Badge className="bg-amber-500 hover:bg-amber-600 border-none px-3 py-1 shadow-sm shadow-amber-100 uppercase text-[10px] font-black tracking-widest"><RefreshCw className="w-3 h-3 mr-1 animate-spin-slow" /> Cleaning</Badge>;
      case 'maintenance': return <Badge className="bg-red-500 hover:bg-red-600 border-none px-3 py-1 shadow-sm shadow-red-100 uppercase text-[10px] font-black tracking-widest"><AlertCircle className="w-3 h-3 mr-1" /> Repair</Badge>;
      case 'reserved': return <Badge className="bg-indigo-500 hover:bg-indigo-600 border-none px-3 py-1 shadow-sm shadow-indigo-100 uppercase text-[10px] font-black tracking-widest"><Clock className="w-3 h-3 mr-1" /> Reserved</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const columns = useMemo(() => [
    { 
      key: 'room_number', 
      header: 'Room', 
      cell: (item: Room) => (
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shadow-inner ${
            item.status === 'available' ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400' : 
            item.status === 'booked' ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
          }`}>
            {item.room_number}
          </div>
          <div>
            <div className="font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-tighter">{item.room_type_detail?.name}</div>
            <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1">
               <MapPin className="w-2.5 h-2.5" /> Floor {item.floor}
            </div>
          </div>
        </div>
      )
    },
    { 
      key: 'capacity', 
      header: 'Specs', 
      cell: (item: Room) => (
        <div className="flex flex-col gap-1">
           <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
              <Users className="w-3.5 h-3.5" /> {item.room_type_detail?.capacity} Pax
           </div>
           <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
              <Layers className="w-3.5 h-3.5" /> {item.room_type_detail?.room_size || '350 sqft'}
           </div>
        </div>
      )
    },
    { 
      key: 'price', 
      header: 'Pricing', 
      cell: (item: Room) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-900 dark:text-slate-100">₹{item.price_per_night || item.room_type_detail?.base_price || 0}/nt</span>
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-tighter">Flex Rate Active</span>
        </div>
      )
    },
    { 
      key: 'status', 
      header: 'Live Status', 
      cell: (item: Room) => getStatusBadge(item.status)
    },
    { 
      key: 'guest', 
      header: 'Guest Info', 
      cell: (item: Room) => (
        item.current_guest ? (
          <div className="flex flex-col">
            <span className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase">{item.current_guest}</span>
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Out: {item.check_out}</span>
          </div>
        ) : <span className="text-xs font-bold text-slate-300 dark:text-slate-600 italic uppercase">Vacant</span>
      )
    },
    {
      key: 'actions',
      header: 'Control',
      cell: (item: Room) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleViewQR(item.room_number, item.hotel)} title="View QR"><QrCode className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleViewOpen(item)}><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleEditOpen(item)}><Edit2 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4" /></Button>
        </div>
      )
    }
  ], [rooms, roomTypes]);

  const handleDelete = async (id: string) => {
    await deleteRoom(id);
    setRooms(rooms.filter(r => r.id !== id));
    toast({ title: "Room Removed", description: "The room has been archived from system." });
  };

  if (loading) return <div className="p-12 flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" /></div>;

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 dark:bg-slate-950/50 min-h-screen pb-20">
      {/* Premium Glass Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 dark:bg-slate-900/40 p-8 rounded-[2.5rem] border border-white dark:border-slate-800 shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Rooms Management" 
          description="Manage hotel rooms, occupancy, availability, and pricing with a modern dashboard."
          icon={BedDouble}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-lg font-black shadow-xl shadow-blue-200 rounded-2xl transition-all active:scale-[0.98]" onClick={handleAddOpen}>
            <Plus className="w-6 h-6 mr-2" /> Add Room
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all dark:text-slate-200 dark:hover:text-emerald-400" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Real-time Occupancy Intelligence */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Rooms', value: rooms.length, icon: BedDouble, color: 'blue' },
          { label: 'Available', value: filteredRooms.filter(r => r.status === 'available').length, icon: CheckCircle2, color: 'emerald' },
          { label: 'Occupied', value: filteredRooms.filter(r => r.status === 'occupied' || r.status === 'booked').length, icon: User, color: 'indigo' },
          { label: 'In Cleaning', value: filteredRooms.filter(r => r.status === 'dirty' || r.status === 'cleaning').length, icon: RefreshCw, color: 'amber' },
          { label: 'Maintenance', value: filteredRooms.filter(r => r.status === 'maintenance').length, icon: AlertCircle, color: 'red' },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
             <CardContent className="p-5">
                <div className={`p-2 w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                   <stat.icon className={`w-5 h-5 text-slate-600 dark:text-slate-300`} />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                   <h3 className="text-2xl font-black mt-1 text-slate-800 dark:text-slate-100">{stat.value}</h3>
                   <span className="text-[10px] font-black text-slate-300">/ {rooms.length}</span>
                </div>
                <Progress 
                  value={(stat.value / rooms.length) * 100} 
                  className={`h-1 mt-3 bg-slate-100 dark:bg-slate-800`} 
                />
             </CardContent>
          </Card>
        ))}
      </div>

      {/* Advanced Control Console */}
      <div className="space-y-6">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-2 border-white dark:border-slate-800 p-1.5 rounded-2xl shadow-xl overflow-x-auto no-scrollbar">
              <Button 
                variant={statusFilter === 'all' ? 'default' : 'ghost'} 
                onClick={() => setStatusFilter('all')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${statusFilter === 'all' ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg' : 'text-slate-500 dark:text-slate-400 dark:hover:text-slate-200'}`}
              >
                All Inventory
              </Button>
              {['available', 'occupied', 'cleaning', 'maintenance'].map(status => (
                <Button 
                  key={status}
                  variant={statusFilter === status ? 'default' : 'ghost'} 
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 capitalize ${statusFilter === status ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg' : 'text-slate-500 dark:text-slate-400 dark:hover:text-slate-200'}`}
                >
                  {status}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-3">
               <div className="relative group">
                  <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <Input 
                    placeholder="Search by Room # or Guest..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-12 h-12 w-72 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-2xl shadow-xl focus:border-blue-500 transition-all font-bold dark:text-slate-100" 
                  />
               </div>
               <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="h-12 w-48 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-2xl shadow-xl font-bold dark:text-slate-100">
                    <div className="flex items-center gap-2">
                       <Filter className="w-4 h-4 text-slate-400" />
                       <SelectValue placeholder="Room Type" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-none shadow-2xl">
                    <SelectItem value="all">All Types</SelectItem>
                    {roomTypes.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
               </Select>
               <Button variant="outline" className="h-12 w-12 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-2xl shadow-xl dark:text-slate-200 dark:hover:bg-slate-800" onClick={handlePrint}><Printer className="w-5 h-5" /></Button>
            </div>
         </div>

         <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 dark:bg-slate-900/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
            <CardContent className="p-0">
                <DataTable 
                  columns={columns}
                  data={filteredRooms}
                  searchPlaceholder="Live filtering..."
                />
            </CardContent>
         </Card>
      </div>

      {/* Intelligence Module */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <Card className="border-none shadow-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-[2.5rem] overflow-hidden group">
            <CardContent className="p-10 relative">
               <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500"><TrendingUp className="w-32 h-32" /></div>
               <div className="flex items-center gap-3 mb-8">
                  <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10"><BarChart3 className="w-6 h-6 text-blue-400" /></div>
                  <div>
                     <h4 className="font-black text-lg uppercase tracking-tighter">Revenue Forecast</h4>
                     <p className="text-xs text-slate-400 font-bold tracking-widest">NEXT 24 HOURS</p>
                  </div>
               </div>
               <div className="space-y-6">
                  <div className="flex justify-between items-end">
                     <div className="space-y-1">
                        <span className="text-4xl font-black italic">₹1,24,500</span>
                        <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                           <ArrowUpRight className="w-3 h-3" /> 14% Above Average
                        </p>
                     </div>
                     <div className="text-right">
                        <span className="text-xs font-black text-slate-400 block uppercase mb-1">Expected ADR</span>
                        <span className="text-xl font-bold">₹4,850</span>
                     </div>
                  </div>
               </div>
            </CardContent>
         </Card>

         <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden group">
            <CardContent className="p-10 flex flex-col justify-between h-full">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                     <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 rounded-2xl"><Info className="w-6 h-6 text-indigo-600 dark:text-indigo-400" /></div>
                     <h4 className="font-black text-lg text-slate-800 dark:text-slate-100 uppercase tracking-tighter">Operational Alert</h4>
                  </div>
                  <Badge className="bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 border-none px-3 font-black text-[10px]">3 URGENT</Badge>
               </div>
               <div className="space-y-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border-2 border-white dark:border-slate-800 shadow-sm flex items-center gap-4 group-hover:bg-slate-100 dark:group-hover:bg-slate-900 transition-colors">
                     <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                     <p className="text-xs font-bold text-slate-600 dark:text-slate-300">3 Deluxe Rooms require immediate maintenance for AC leak.</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border-2 border-white dark:border-slate-800 shadow-sm flex items-center gap-4 group-hover:bg-slate-100 dark:group-hover:bg-slate-900 transition-colors">
                     <div className="w-2 h-2 rounded-full bg-amber-500" />
                     <p className="text-xs font-bold text-slate-600 dark:text-slate-300">Housekeeping turnaround time is 8 minutes above KPI.</p>
                  </div>
               </div>
               <Button variant="link" className="text-indigo-600 dark:text-indigo-400 font-black uppercase text-[10px] tracking-widest mt-6 p-0 h-auto">View Operational Dashboard <ChevronRight className="w-3 h-3 ml-1" /></Button>
            </CardContent>
         </Card>
      </div>

      {/* Add / Edit Room Modal */}
      <ModalForm
        open={isAddEditModalOpen}
        onOpenChange={setIsAddEditModalOpen}
        title={selectedRoom ? `Edit Room ${selectedRoom.room_number}` : 'Add New Room'}
        description={selectedRoom ? 'Update room information, status, and pricing.' : 'Create a new room in the hotel inventory.'}
        onSubmit={handleSubmit}
        submitLabel={selectedRoom ? 'Update Room' : 'Create Room'}
        isLoading={isSubmitting}
        size="md"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="room_number">Room Number</Label>
              <Input
                id="room_number"
                value={formState.room_number}
                onChange={(e) => handleChange('room_number', e.target.value)}
                placeholder="e.g. 101"
                className="rounded-xl border-slate-200"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="floor">Floor</Label>
              <Input
                id="floor"
                type="number"
                value={formState.floor}
                onChange={(e) => handleChange('floor', e.target.value)}
                placeholder="e.g. 1"
                className="rounded-xl border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="room_type">Room Type</Label>
              <Select
                value={formState.room_type}
                onValueChange={(val) => {
                  handleChange('room_type', val);
                  const selectedType = roomTypes.find(t => t.id === val);
                  if (selectedType) {
                    handleChange('price_per_night', selectedType.base_price);
                  }
                }}
              >
                <SelectTrigger id="room_type" className="rounded-xl border-slate-200">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  {roomTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="price_per_night">Price per Night (₹)</Label>
              <Input
                id="price_per_night"
                type="number"
                value={formState.price_per_night}
                onChange={(e) => handleChange('price_per_night', e.target.value)}
                placeholder="e.g. 4500"
                className="rounded-xl border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2 col-span-1">
              <Label htmlFor="status">Live Status</Label>
              <Select
                value={formState.status}
                onValueChange={(val) => handleChange('status', val)}
              >
                <SelectTrigger id="status" className="rounded-xl border-slate-200">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="booked">Occupied</SelectItem>
                  <SelectItem value="cleaning">Cleaning</SelectItem>
                  <SelectItem value="maintenance">Repair</SelectItem>
                  <SelectItem value="reserved">Reserved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 col-span-1">
              <Label htmlFor="is_smoking">Smoking Allowed</Label>
              <Select
                value={formState.is_smoking}
                onValueChange={(val) => handleChange('is_smoking', val)}
              >
                <SelectTrigger id="is_smoking" className="rounded-xl border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="false">No (Non-Smoking)</SelectItem>
                  <SelectItem value="true">Yes (Smoking)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 col-span-1">
              <Label htmlFor="is_active">Operational Status</Label>
              <Select
                value={formState.is_active}
                onValueChange={(val) => handleChange('is_active', val)}
              >
                <SelectTrigger id="is_active" className="rounded-xl border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="true">Active</SelectItem>
                  <SelectItem value="false">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="remarks">Internal Remarks</Label>
            <Textarea
              id="remarks"
              value={formState.remarks}
              onChange={(e) => handleChange('remarks', e.target.value)}
              placeholder="e.g. AC remote needs batteries, ocean view suite, etc."
              className="rounded-xl border-slate-200 min-h-[80px]"
            />
          </div>
        </div>
      </ModalForm>

      {/* View Room Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="w-full max-w-lg rounded-[2rem] border-none shadow-2xl overflow-hidden p-0">
          <DialogHeader className="p-6 pb-4 border-b dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-lg shadow-inner">
                {selectedRoom?.room_number}
              </div>
              <div>
                <DialogTitle className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">Room Details</DialogTitle>
                <DialogDescription className="text-xs text-slate-400 dark:text-slate-500 font-medium">Floor {selectedRoom?.floor} • Room {selectedRoom?.room_number}</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Status & Pricing */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Live Status</span>
                <div>
                  {selectedRoom && getStatusBadge(selectedRoom.status)}
                </div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Pricing / Night</span>
                <span className="text-lg font-black text-slate-900 dark:text-slate-100">₹{selectedRoom?.price_per_night || selectedRoom?.room_type_detail?.base_price}</span>
              </div>
            </div>
 
            {/* Room Specifications */}
            <div className="space-y-3">
              <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-wider">Specifications</h5>
              <div className="grid grid-cols-2 gap-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400" />
                  <span>Capacity: {selectedRoom?.room_type_detail?.capacity} Pax</span>
                </div>
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-slate-400" />
                  <span>Size: {selectedRoom?.room_type_detail?.room_size || '350 sqft'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <BedDouble className="w-4 h-4 text-slate-400" />
                  <span>Type: {selectedRoom?.room_type_detail?.name} ({selectedRoom?.room_type_detail?.code})</span>
                </div>
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-slate-400" />
                  <span>Smoking: {selectedRoom?.is_smoking ? 'Allowed' : 'Prohibited'}</span>
                </div>
              </div>
            </div>
 
            {/* Guest Info if Occupied */}
            {selectedRoom?.current_guest && (
              <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 rounded-2xl border border-blue-100/50 dark:border-blue-900/30 space-y-2">
                <h5 className="font-extrabold text-[10px] text-blue-700 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" /> Guest Information
                </h5>
                <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  <div className="font-extrabold text-blue-900 dark:text-blue-300">{selectedRoom.current_guest}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Expected Check-Out: {selectedRoom.check_out}</div>
                </div>
              </div>
            )}
 
            {/* Remarks */}
            {selectedRoom?.remarks && (
              <div className="space-y-2">
                <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-wider">Internal Remarks</h5>
                <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 font-medium">{selectedRoom.remarks}</p>
              </div>
            )}
 
            {/* Amenities */}
            {selectedRoom?.room_type_detail?.amenities && selectedRoom.room_type_detail.amenities.length > 0 && (
              <div className="space-y-3">
                <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-wider">Room Amenities</h5>
                <div className="flex flex-wrap gap-2">
                  {selectedRoom.room_type_detail.amenities.map(a => (
                    <Badge key={a.id} variant="secondary" className="px-2.5 py-1 text-slate-600 dark:text-slate-300 font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 border-none hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                      {a.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
 
          <DialogFooter className="p-6 pt-4 border-t dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30">
            <Button
              type="button"
              onClick={() => setIsViewModalOpen(false)}
              className="rounded-xl px-6 w-full md:w-auto"
            >
              Close Details
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* QR Code Modal */}
      <Dialog open={isQRModalOpen} onOpenChange={setIsQRModalOpen}>
        <DialogContent className="w-full max-w-md rounded-[2.5rem] border-none shadow-2xl overflow-hidden p-0 bg-white dark:bg-slate-900">
          <DialogHeader className="p-8 pb-4 text-center">
            <DialogTitle className="text-2xl font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight">Room QR Code</DialogTitle>
            <DialogDescription className="font-bold text-slate-500 dark:text-slate-400">Scan to initialize restaurant orders for Room {qrRoomNumber}</DialogDescription>
          </DialogHeader>

          <div className="p-10 flex flex-col items-center justify-center space-y-8">
            <div className="p-6 bg-white rounded-[2rem] shadow-2xl border-4 border-slate-50 relative group">
              <QRCodeSVG 
                value={`http://localhost:8080/restaurant/new-order-public?room_number=${qrRoomNumber}&hotel_id=${qrHotelId}`}
                size={200}
                level="H"
                includeMargin={true}
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 rounded-[2rem]">
                 <QrCode className="w-12 h-12 text-blue-600 animate-pulse" />
              </div>
            </div>

            <div className="w-full space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-2xl border-2 border-blue-100 dark:border-blue-800 text-center">
                <p className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1">Target URL</p>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300 break-all">/restaurant/new-order-public?room_number={qrRoomNumber}&hotel_id={qrHotelId}</p>
              </div>
              
              <Button 
                onClick={() => {
                  const svg = document.querySelector('.p-10 svg');
                  if (svg) {
                    const svgData = new XMLSerializer().serializeToString(svg);
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    const img = new Image();
                    img.onload = () => {
                      canvas.width = img.width;
                      canvas.height = img.height;
                      ctx?.drawImage(img, 0, 0);
                      const pngFile = canvas.toDataURL('image/png');
                      const downloadLink = document.createElement('a');
                      downloadLink.download = `Room_${qrRoomNumber}_QR.png`;
                      downloadLink.href = pngFile;
                      downloadLink.click();
                    };
                    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
                  }
                }}
                className="w-full h-14 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-black rounded-2xl hover:scale-[1.02] transition-transform"
              >
                Download QR Code
              </Button>
            </div>
          </div>

          <DialogFooter className="p-6 bg-slate-50/50 dark:bg-slate-900/50">
            <Button variant="ghost" onClick={() => setIsQRModalOpen(false)} className="w-full font-bold text-slate-500 uppercase tracking-widest text-[10px]">Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RoomsPage;
