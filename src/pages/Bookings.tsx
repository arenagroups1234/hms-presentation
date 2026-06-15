import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  Calendar, Plus, Search, Filter, Eye, Edit2, XCircle, 
  CheckCircle2, Printer, Download, Clock, User, 
  CreditCard, Hotel, Globe, MoreVertical, ChevronRight,
  TrendingUp, BarChart3, ShoppingBag, Zap, History,
  LogOut, LogIn, FileText
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getBookings, updateBooking } from '@/services/bookingService';
import { getRoomTypes } from '@/services/roomService';
import { Booking, RoomTypeDetail } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

const BookingsPage = () => {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomTypeDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [bookingsData, typesData] = await Promise.all([
          getBookings(),
          getRoomTypes()
        ]);
        setBookings(bookingsData);
        setRoomTypes(typesData);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpdateStatus = async (id: string, status: Booking['status']) => {
    await updateBooking(id, { status });
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    toast({ 
      title: "Booking Updated", 
      description: `Status changed to ${status.toUpperCase()}` 
    });
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      const matchesSearch = 
        b.guestName.toLowerCase().includes(search.toLowerCase()) || 
        b.id.toLowerCase().includes(search.toLowerCase()) ||
        b.roomNumber.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed': return <Badge className="bg-emerald-500 shadow-sm shadow-emerald-100">CONFIRMED</Badge>;
      case 'checked_in': return <Badge className="bg-blue-500 shadow-sm shadow-blue-100">IN-HOUSE</Badge>;
      case 'checked_out': return <Badge className="bg-slate-400">CHECKED-OUT</Badge>;
      case 'cancelled': return <Badge className="bg-red-500 shadow-sm shadow-red-100">CANCELLED</Badge>;
      case 'pending': return <Badge className="bg-amber-500 shadow-sm shadow-amber-100">PENDING</Badge>;
      default: return <Badge>{status.toUpperCase()}</Badge>;
    }
  };

  const columns = useMemo(() => [
    { 
      key: 'id', 
      header: 'Reservation', 
      cell: (item: Booking) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-500 text-[10px] shadow-inner">
            #{item.id.slice(-4).toUpperCase()}
          </div>
          <div>
            <div className="font-extrabold text-slate-800 text-sm uppercase">{item.guestName}</div>
            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
               <Globe className="w-2.5 h-2.5" /> Direct Booking
            </div>
          </div>
        </div>
      )
    },
    { 
      key: 'room', 
      header: 'Stay Details', 
      cell: (item: Booking) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-700 text-xs">Room {item.roomNumber}</span>
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
            {new Date(item.checkIn).toLocaleDateString()} - {new Date(item.checkOut).toLocaleDateString()}
          </span>
        </div>
      )
    },
    { 
      key: 'amount', 
      header: 'Financials', 
      cell: (item: Booking) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-900">₹{item.totalAmount.toLocaleString()}</span>
          <Badge variant="outline" className={`text-[8px] h-4 font-black border-none p-0 ${item.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-orange-500'}`}>
            {item.paymentStatus.toUpperCase()}
          </Badge>
        </div>
      )
    },
    { 
      key: 'status', 
      header: 'Status', 
      cell: (item: Booking) => getStatusBadge(item.status)
    },
    {
      key: 'actions',
      header: 'Control',
      cell: (item: Booking) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 hover:bg-blue-50 rounded-xl transition-all hover:scale-110"><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-600 hover:bg-slate-50 rounded-xl transition-all hover:scale-110"><Printer className="w-4 h-4" /></Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:bg-slate-50 rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-xl border-none shadow-2xl">
              {item.status === 'confirmed' && <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'checked_in')} className="font-bold text-xs"><LogIn className="w-4 h-4 mr-2 text-blue-600" /> Check-In</DropdownMenuItem>}
              {item.status === 'checked_in' && <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'checked_out')} className="font-bold text-xs"><LogOut className="w-4 h-4 mr-2 text-orange-600" /> Check-Out</DropdownMenuItem>}
              <DropdownMenuItem className="font-bold text-xs"><Edit2 className="w-4 h-4 mr-2" /> Edit Stay</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'cancelled')} className="font-bold text-xs text-red-600"><XCircle className="w-4 h-4 mr-2" /> Cancel</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    }
  ], [bookings]);

  if (loading) return <div className="p-12 flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" /></div>;

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Booking Management" 
          description="Manage hotel reservations, check-ins, check-outs, and booking status with a modern dashboard."
          icon={Calendar}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-lg font-black shadow-xl shadow-blue-200 rounded-2xl transition-all active:scale-[0.98]">
            <Plus className="w-6 h-6 mr-2" /> New Booking
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all">
            <Download className="w-5 h-5 mr-2" /> Export Data
          </Button>
        </div>
      </div>

      {/* Booking Intelligence Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Bookings', value: bookings.length, icon: Calendar, color: 'blue' },
          { label: 'Today Check-Ins', value: 8, icon: LogIn, color: 'emerald' },
          { label: 'Today Check-Outs', value: 5, icon: LogOut, color: 'orange' },
          { label: 'Confirmed', value: bookings.filter(b => b.status === 'confirmed').length, icon: CheckCircle2, color: 'indigo' },
          { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, icon: Clock, color: 'amber' },
          { label: 'Cancelled', value: bookings.filter(b => b.status === 'cancelled').length, icon: XCircle, color: 'red' },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
             <CardContent className="p-5">
                <div className={`p-2 w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                   <stat.icon className={`w-5 h-5 text-slate-600`} />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <h3 className="text-xl font-black mt-1 text-slate-800">{stat.value}</h3>
                <Progress value={(stat.value / bookings.length) * 100} className="h-1 mt-3" />
             </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-6">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-white/80 backdrop-blur-md border-2 border-white p-1.5 rounded-2xl shadow-xl overflow-x-auto no-scrollbar">
              <Button 
                variant={statusFilter === 'all' ? 'default' : 'ghost'} 
                onClick={() => setStatusFilter('all')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${statusFilter === 'all' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                All Bookings
              </Button>
              {['confirmed', 'checked_in', 'pending', 'cancelled'].map(status => (
                <Button 
                  key={status}
                  variant={statusFilter === status ? 'default' : 'ghost'} 
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 capitalize ${statusFilter === status ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
                >
                  {status.replace('_', ' ')}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-3">
               <div className="relative group">
                  <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <Input 
                    placeholder="Search by ID, Guest or Room..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-12 h-12 w-80 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-blue-500 transition-all font-bold" 
                  />
               </div>
               <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl"><Filter className="w-5 h-5" /></Button>
            </div>
         </div>

         <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
            <CardContent className="p-0">
                <DataTable 
                  columns={columns}
                  data={filteredBookings}
                  searchPlaceholder="Live filtering..."
                />
            </CardContent>
         </Card>
      </div>
    </div>
  );
};

export default BookingsPage;
