import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  Layers, Plus, Search, Filter, Eye, Edit2, Trash2, 
  IndianRupee, Users, Maximize, CheckCircle2, AlertCircle,
  TrendingUp, BarChart3, Image as ImageIcon, Sparkles,
  Download, FileText, ChevronRight, Zap, ArrowUpRight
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
import { getRoomTypes, createRoomType, deleteRoomType } from '@/services/roomService';
import { RoomTypeDetail } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

const RoomTypesPage = () => {
  const { toast } = useToast();
  const [roomTypes, setRoomTypes] = useState<RoomTypeDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getRoomTypes();
        setRoomTypes(data);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredTypes = useMemo(() => {
    return roomTypes.filter(type => 
      type.name.toLowerCase().includes(search.toLowerCase()) || 
      type.code.toLowerCase().includes(search.toLowerCase())
    );
  }, [roomTypes, search]);

  const columns = useMemo(() => [
    { 
      key: 'name', 
      header: 'Room Category', 
      cell: (item: RoomTypeDetail) => (
        <div className="flex items-center gap-4">
          <div className="w-16 h-12 rounded-xl overflow-hidden shadow-md border border-white">
            <img src={item.images[0]?.image || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=500&q=80'} alt={item.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">
              {item.name}
              {item.is_active && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />}
            </div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.code} • {item.room_size || '450 SQFT'}</div>
          </div>
        </div>
      )
    },
    { 
      key: 'capacity', 
      header: 'Max Occupancy', 
      cell: (item: RoomTypeDetail) => (
        <div className="flex items-center gap-1.5 font-bold text-slate-600">
           <Users className="w-4 h-4 text-blue-500" /> {item.capacity} Adults
           {item.extra_bed_allowed && <span className="text-[10px] text-slate-400">(+1 Extra)</span>}
        </div>
      )
    },
    { 
      key: 'base_price', 
      header: 'Base Tariff', 
      cell: (item: RoomTypeDetail) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-900">₹{item.base_price}/nt</span>
          <span className="text-[10px] font-bold text-emerald-600 uppercase">Avg. Yield: 84%</span>
        </div>
      )
    },
    { 
      key: 'inventory', 
      header: 'Inventory', 
      cell: (item: RoomTypeDetail) => (
        <div className="space-y-1.5 w-32">
          <div className="flex justify-between items-center text-[10px] font-black text-slate-500">
            <span>{item.available_rooms} AVAILABLE</span>
            <span>{item.total_rooms} TOTAL</span>
          </div>
          <Progress 
            value={(item.available_rooms! / item.total_rooms!) * 100} 
            className="h-1.5 bg-slate-100" 
          />
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (item: RoomTypeDetail) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 hover:bg-blue-50 rounded-xl transition-all hover:scale-110"><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all hover:scale-110"><Edit2 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-red-600 hover:bg-red-50 rounded-xl transition-all hover:scale-110" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4" /></Button>
        </div>
      )
    }
  ], [roomTypes]);

  const handleDelete = async (id: string) => {
    await deleteRoomType(id);
    setRoomTypes(roomTypes.filter(t => t.id !== id));
    toast({ title: "Type Removed", description: "Category and associated rules archived." });
  };

  if (loading) return <div className="p-12 flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" /></div>;

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Room Types Management" 
          description="Define luxury standards, set base pricing strategies, and manage room inventory categories."
          icon={Layers}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-lg font-black shadow-xl shadow-emerald-200 rounded-2xl transition-all active:scale-[0.98]">
            <Plus className="w-6 h-6 mr-2" /> Add Room Type
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-blue-500 hover:text-blue-600 text-lg font-black shadow-lg rounded-2xl transition-all">
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Intelligence Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Layers className="w-20 h-20 text-emerald-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Total Categories</p>
            <h3 className="text-4xl font-black text-slate-800">{roomTypes.length}</h3>
            <p className="text-[10px] text-emerald-500 mt-2 font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> All active in market</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Zap className="w-20 h-20 text-amber-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Avg. Base Rate</p>
            <h3 className="text-4xl font-black text-slate-800">₹6,450</h3>
            <p className="text-[10px] text-slate-400 mt-2 font-bold">+12.5% vs last season</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Sparkles className="w-20 h-20 text-blue-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Top Performer</p>
            <h3 className="text-xl font-black text-slate-800 leading-tight">Executive Suite</h3>
            <p className="text-[10px] text-blue-500 mt-2 font-black uppercase tracking-tighter italic">98% Occupancy Rate</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl bg-gradient-to-br from-indigo-600 to-blue-800 text-white overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-20"><TrendingUp className="w-20 h-20" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-blue-200 uppercase tracking-widest mb-2">RevPAR Goal</p>
            <h3 className="text-4xl font-black">₹4,200</h3>
            <p className="text-[10px] text-blue-100 mt-2 font-bold uppercase tracking-widest flex items-center gap-1"><ArrowUpRight className="w-3 h-3" /> 8% to Target</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        {/* Creation Suite */}
        <Card className="xl:col-span-4 border-none shadow-2xl bg-white/90 backdrop-blur-2xl overflow-hidden h-fit sticky top-6 border-t-8 border-emerald-500">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3 text-2xl font-black text-slate-800">
              <Plus className="w-8 h-8 p-1.5 bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-200" /> New Category
            </CardTitle>
            <CardDescription className="text-xs font-bold text-slate-400 uppercase tracking-widest">Global standard definition module</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Category Name</label>
                  <Input placeholder="e.g., Ultra Deluxe" className="h-12 bg-white border-slate-200 font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Short Code</label>
                  <Input placeholder="e.g., UDLX" className="h-12 bg-white border-slate-200 font-bold" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Base Price (₹)</label>
                  <Input type="number" placeholder="4500" className="h-12 bg-white border-slate-200 font-black" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Max Guests</label>
                  <Select defaultValue="2">
                    <SelectTrigger className="h-12 bg-white font-bold border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Person</SelectItem>
                      <SelectItem value="2">2 Persons</SelectItem>
                      <SelectItem value="3">3 Persons</SelectItem>
                      <SelectItem value="4">4+ Persons</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Default Media Asset</label>
                 <div className="border-4 border-dashed border-slate-100 rounded-3xl p-10 text-center hover:border-emerald-300 hover:bg-emerald-50/30 transition-all duration-300 cursor-pointer group">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl group-hover:scale-110 transition-transform">
                      <ImageIcon className="w-8 h-8 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                    </div>
                    <p className="text-xs font-black text-slate-600">UPLOAD LUXURY VISUALS</p>
                 </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Category Description</label>
                <Textarea 
                  placeholder="Define the luxury level, key features, and unique selling points..." 
                  rows={4}
                  className="bg-white border-slate-200 rounded-2xl font-medium text-slate-600 p-4 resize-none"
                />
              </div>

              <Button className="w-full h-14 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-lg font-black tracking-widest shadow-2xl shadow-emerald-200 transition-all active:scale-[0.98] rounded-2xl uppercase">
                COMMIT TO SYSTEM
                <ChevronRight className="w-6 h-6 ml-2" />
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Categories Console */}
        <div className="xl:col-span-8 space-y-8">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                 <div className="relative group">
                    <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    <Input 
                      placeholder="Search category or code..." 
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-12 h-12 w-80 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-emerald-500 transition-all font-bold" 
                    />
                 </div>
                 <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl"><Filter className="w-5 h-5" /></Button>
              </div>
              <div className="flex gap-2">
                 <Button variant="ghost" className="h-12 rounded-xl font-bold text-xs uppercase text-slate-500"><FileText className="w-4 h-4 mr-2" /> PDF Report</Button>
                 <Button variant="ghost" className="h-12 rounded-xl font-bold text-xs uppercase text-slate-500"><Download className="w-4 h-4 mr-2" /> CSV Data</Button>
              </div>
           </div>

           <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
              <CardContent className="p-0">
                  <DataTable 
                    columns={columns}
                    data={filteredTypes}
                    searchPlaceholder="Instant filtering..."
                  />
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
};

export default RoomTypesPage;
