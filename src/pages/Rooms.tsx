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

const RoomsPage = () => {
  const { toast } = useToast();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomTypeDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [roomsData, typesData] = await Promise.all([
          getRooms(),
          getRoomTypes()
        ]);
        setRooms(roomsData);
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
      const matchesStatus = statusFilter === 'all' || room.status === statusFilter;
      const matchesType = typeFilter === 'all' || room.room_type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [rooms, search, statusFilter, typeFilter]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available': return <Badge className="bg-emerald-500 hover:bg-emerald-600 border-none px-3 py-1 shadow-sm shadow-emerald-100 uppercase text-[10px] font-black tracking-widest"><CheckCircle2 className="w-3 h-3 mr-1" /> Available</Badge>;
      case 'booked': return <Badge className="bg-blue-500 hover:bg-blue-600 border-none px-3 py-1 shadow-sm shadow-blue-100 uppercase text-[10px] font-black tracking-widest"><User className="w-3 h-3 mr-1" /> Occupied</Badge>;
      case 'cleaning': return <Badge className="bg-amber-500 hover:bg-amber-600 border-none px-3 py-1 shadow-sm shadow-amber-100 uppercase text-[10px] font-black tracking-widest"><RefreshCw className="w-3 h-3 mr-1 animate-spin-slow" /> Cleaning</Badge>;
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
            item.status === 'available' ? 'bg-emerald-50 text-emerald-600' : 
            item.status === 'booked' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'
          }`}>
            {item.room_number}
          </div>
          <div>
            <div className="font-extrabold text-slate-800 uppercase tracking-tighter">{item.room_type_detail?.name}</div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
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
           <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Users className="w-3.5 h-3.5" /> {item.room_type_detail?.capacity} Pax
           </div>
           <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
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
          <span className="font-black text-slate-900">₹{item.room_type_detail?.base_price}/nt</span>
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">Flex Rate Active</span>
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
            <span className="text-xs font-black text-slate-800 uppercase">{item.current_guest}</span>
            <span className="text-[9px] font-bold text-slate-400 uppercase">Out: {item.check_out}</span>
          </div>
        ) : <span className="text-xs font-bold text-slate-300 italic uppercase">Vacant</span>
      )
    },
    {
      key: 'actions',
      header: 'Control',
      cell: (item: Room) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 hover:bg-blue-50 rounded-xl transition-all hover:scale-110"><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all hover:scale-110"><Edit2 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-red-600 hover:bg-red-50 rounded-xl transition-all hover:scale-110" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4" /></Button>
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
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20">
      {/* Premium Glass Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Rooms Management" 
          description="Manage hotel rooms, occupancy, availability, and pricing with a modern dashboard."
          icon={BedDouble}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-lg font-black shadow-xl shadow-blue-200 rounded-2xl transition-all active:scale-[0.98]">
            <Plus className="w-6 h-6 mr-2" /> Add Room
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all">
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Real-time Occupancy Intelligence */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Rooms', value: rooms.length, icon: BedDouble, color: 'blue' },
          { label: 'Available', value: rooms.filter(r => r.status === 'available').length, icon: CheckCircle2, color: 'emerald' },
          { label: 'Occupied', value: rooms.filter(r => r.status === 'booked').length, icon: User, color: 'indigo' },
          { label: 'In Cleaning', value: rooms.filter(r => r.status === 'cleaning').length, icon: RefreshCw, color: 'amber' },
          { label: 'Maintenance', value: rooms.filter(r => r.status === 'maintenance').length, icon: AlertCircle, color: 'red' },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
             <CardContent className="p-5">
                <div className={`p-2 w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                   <stat.icon className={`w-5 h-5 text-slate-600`} />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                   <h3 className="text-2xl font-black mt-1 text-slate-800">{stat.value}</h3>
                   <span className="text-[10px] font-black text-slate-300">/ {rooms.length}</span>
                </div>
                <Progress 
                  value={(stat.value / rooms.length) * 100} 
                  className={`h-1 mt-3 bg-slate-100`} 
                />
             </CardContent>
          </Card>
        ))}
      </div>

      {/* Advanced Control Console */}
      <div className="space-y-6">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-white/80 backdrop-blur-md border-2 border-white p-1.5 rounded-2xl shadow-xl overflow-x-auto no-scrollbar">
              <Button 
                variant={statusFilter === 'all' ? 'default' : 'ghost'} 
                onClick={() => setStatusFilter('all')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${statusFilter === 'all' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                All Inventory
              </Button>
              {['available', 'booked', 'cleaning', 'maintenance'].map(status => (
                <Button 
                  key={status}
                  variant={statusFilter === status ? 'default' : 'ghost'} 
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 capitalize ${statusFilter === status ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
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
                    className="pl-12 h-12 w-72 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-blue-500 transition-all font-bold" 
                  />
               </div>
               <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="h-12 w-48 bg-white border-2 border-white rounded-2xl shadow-xl font-bold">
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
               <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl"><Printer className="w-5 h-5" /></Button>
            </div>
         </div>

         <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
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

         <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden group">
            <CardContent className="p-10 flex flex-col justify-between h-full">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                     <div className="p-3 bg-indigo-50 rounded-2xl"><Info className="w-6 h-6 text-indigo-600" /></div>
                     <h4 className="font-black text-lg text-slate-800 uppercase tracking-tighter">Operational Alert</h4>
                  </div>
                  <Badge className="bg-red-100 text-red-600 border-none px-3 font-black text-[10px]">3 URGENT</Badge>
               </div>
               <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border-2 border-white shadow-sm flex items-center gap-4 group-hover:bg-slate-100 transition-colors">
                     <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                     <p className="text-xs font-bold text-slate-600">3 Deluxe Rooms require immediate maintenance for AC leak.</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border-2 border-white shadow-sm flex items-center gap-4 group-hover:bg-slate-100 transition-colors">
                     <div className="w-2 h-2 rounded-full bg-amber-500" />
                     <p className="text-xs font-bold text-slate-600">Housekeeping turnaround time is 8 minutes above KPI.</p>
                  </div>
               </div>
               <Button variant="link" className="text-indigo-600 font-black uppercase text-[10px] tracking-widest mt-6 p-0 h-auto">View Operational Dashboard <ChevronRight className="w-3 h-3 ml-1" /></Button>
            </CardContent>
         </Card>
      </div>
    </div>
  );
};

export default RoomsPage;
