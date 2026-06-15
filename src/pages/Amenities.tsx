import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  Sparkles, Plus, Search, Filter, Eye, Edit2, Trash2, 
  Wifi, Waves, Dumbbell, Coffee, Tv, Car, Shield, 
  Clock, CheckCircle2, AlertCircle, TrendingUp, BarChart3,
  Layers, Download, FileText, ChevronRight, GripVertical,
  Zap, Heart, Info, ArrowUpRight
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
import { getAmenities, createAmenity, deleteAmenity } from '@/services/amenityService';
import { Amenity } from '@/types';
import { useToast } from '@/hooks/use-toast';

const AmenitiesPage = () => {
  const { toast } = useToast();
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getAmenities();
        setAmenities(data as Amenity[]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredAmenities = useMemo(() => {
    return amenities.filter(amenity => {
      const matchesSearch = amenity.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || amenity.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [amenities, search, categoryFilter]);

  const getAmenityIcon = (iconName: string) => {
    const icons: any = { Wifi, Waves, Dumbbell, Coffee, Tv, Car, Shield, Sparkles, Clock, Zap, Heart };
    const IconComp = icons[iconName] || Sparkles;
    return <IconComp className="w-5 h-5" />;
  };

  const columns = useMemo(() => [
    { 
      key: 'name', 
      header: 'Amenity Service', 
      cell: (item: Amenity) => (
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-500 shadow-inner border border-white">
            {getAmenityIcon(item.icon)}
          </div>
          <div>
            <div className="font-black text-slate-800 uppercase tracking-tighter">{item.name}</div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.category} Service</div>
          </div>
        </div>
      )
    },
    { 
      key: 'category', 
      header: 'Classification', 
      cell: (item: Amenity) => (
        <Badge variant="outline" className="border-slate-200 text-slate-500 font-bold uppercase text-[9px] px-3">
          {item.category}
        </Badge>
      )
    },
    { 
      key: 'status', 
      header: 'Market Status', 
      cell: (item: Amenity) => (
        <Badge className={item.status === 'active' ? 'bg-emerald-500 shadow-sm shadow-emerald-100' : 'bg-slate-300'}>
          {item.status.toUpperCase()}
        </Badge>
      )
    },
    { 
      key: 'displayOrder', 
      header: 'Priority', 
      cell: (item: Amenity) => (
        <div className="flex items-center gap-2">
           <GripVertical className="w-3 h-3 text-slate-300" />
           <span className="font-black text-slate-600 text-xs">{item.displayOrder}</span>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Control',
      cell: (item: Amenity) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all hover:scale-110"><Edit2 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-red-600 hover:bg-red-50 rounded-xl transition-all hover:scale-110" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4" /></Button>
        </div>
      )
    }
  ], [amenities]);

  const handleDelete = async (id: string) => {
    await deleteAmenity(id);
    setAmenities(amenities.filter(a => a.id !== id));
    toast({ title: "Amenity Removed", description: "Service has been disabled globally." });
  };

  if (loading) return <div className="p-12 flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600" /></div>;

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Amenities Management" 
          description="Global configuration for premium hotel services, luxury offerings, and room-type features."
          icon={Sparkles}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-lg font-black shadow-xl shadow-amber-200 rounded-2xl transition-all active:scale-[0.98]">
            <Plus className="w-6 h-6 mr-2" /> Add Amenity
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-amber-500 hover:text-amber-600 text-lg font-black shadow-lg rounded-2xl transition-all">
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Amenity Intelligence */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Sparkles className="w-20 h-20 text-amber-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Total Services</p>
            <h3 className="text-4xl font-black text-slate-800">{amenities.length}</h3>
            <p className="text-[10px] text-emerald-500 mt-2 font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> 100% System Uptime</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Heart className="w-20 h-20 text-red-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Luxury Tier</p>
            <h3 className="text-4xl font-black text-slate-800">{amenities.filter(a => a.category === 'luxury').length}</h3>
            <p className="text-[10px] text-slate-400 mt-2 font-bold italic">Premium value drivers</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Zap className="w-20 h-20 text-blue-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Business Utility</p>
            <h3 className="text-4xl font-black text-slate-800">{amenities.filter(a => a.category === 'business').length}</h3>
            <p className="text-[10px] text-blue-500 mt-2 font-black uppercase tracking-tighter">Corporate Favored</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-20"><TrendingUp className="w-20 h-20" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-amber-100 uppercase tracking-widest mb-2">Guest Satisfaction</p>
            <h3 className="text-4xl font-black">4.8/5.0</h3>
            <p className="text-[10px] text-amber-50 mt-2 font-bold uppercase tracking-widest flex items-center gap-1"><ArrowUpRight className="w-3 h-3" /> Top in region</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        {/* Registration Module */}
        <Card className="xl:col-span-4 border-none shadow-2xl bg-white/90 backdrop-blur-2xl overflow-hidden h-fit sticky top-6 border-t-8 border-amber-500">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3 text-2xl font-black text-slate-800">
              <Plus className="w-8 h-8 p-1.5 bg-amber-500 text-white rounded-xl shadow-lg shadow-amber-200" /> New Amenity
            </CardTitle>
            <CardDescription className="text-xs font-bold text-slate-400 uppercase tracking-widest">Service definition console</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Service Name</label>
                <Input placeholder="e.g., High-Speed Fiber WiFi" className="h-12 bg-white border-slate-200 font-bold" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Icon Identity</label>
                  <Select defaultValue="Wifi">
                    <SelectTrigger className="h-12 bg-white rounded-xl font-bold border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Wifi">WiFi Signal</SelectItem>
                      <SelectItem value="Waves">Pool / Water</SelectItem>
                      <SelectItem value="Dumbbell">Fitness / Gym</SelectItem>
                      <SelectItem value="Tv">Entertainment</SelectItem>
                      <SelectItem value="Coffee">F&B Service</SelectItem>
                      <SelectItem value="Shield">Security</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Category</label>
                  <Select defaultValue="basic">
                    <SelectTrigger className="h-12 bg-white font-bold border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Basic Standard</SelectItem>
                      <SelectItem value="luxury">Luxury Tier</SelectItem>
                      <SelectItem value="business">Business Class</SelectItem>
                      <SelectItem value="outdoor">Outdoor/Rec</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Display Order</label>
                    <Input type="number" placeholder="1" className="h-12 bg-white border-slate-200 font-black" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Initial Status</label>
                    <Select defaultValue="active">
                      <SelectTrigger className="h-12 bg-white font-bold border-slate-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active Service</SelectItem>
                        <SelectItem value="inactive">Disabled</SelectItem>
                      </SelectContent>
                    </Select>
                 </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Service Description</label>
                <Textarea 
                  placeholder="Detail the technical specs or value proposition of this service..." 
                  rows={4}
                  className="bg-white border-slate-200 rounded-2xl font-medium text-slate-600 p-4 resize-none"
                />
              </div>

              <Button className="w-full h-14 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-lg font-black tracking-widest shadow-2xl shadow-amber-200 transition-all active:scale-[0.98] rounded-2xl uppercase">
                REGISTER SERVICE
                <ChevronRight className="w-6 h-6 ml-2" />
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Global Inventory & List */}
        <div className="xl:col-span-8 space-y-8">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                 <div className="relative group">
                    <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
                    <Input 
                      placeholder="Search services..." 
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-12 h-12 w-80 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-amber-500 transition-all font-bold" 
                    />
                 </div>
                 <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="h-12 w-48 bg-white border-2 border-white rounded-2xl shadow-xl font-bold">
                       <div className="flex items-center gap-2">
                          <Filter className="w-4 h-4 text-slate-400" />
                          <SelectValue placeholder="Category" />
                       </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-none shadow-2xl">
                       <SelectItem value="all">All Categories</SelectItem>
                       <SelectItem value="basic">Basic</SelectItem>
                       <SelectItem value="luxury">Luxury</SelectItem>
                       <SelectItem value="business">Business</SelectItem>
                       <SelectItem value="bathroom">Bathroom</SelectItem>
                       <SelectItem value="outdoor">Outdoor</SelectItem>
                    </SelectContent>
                 </Select>
              </div>
              <div className="flex gap-2">
                 <Button variant="ghost" className="h-12 rounded-xl font-black text-xs uppercase text-slate-500"><Layers className="w-4 h-4 mr-2" /> Sorting Mode</Button>
              </div>
           </div>

           <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
              <CardContent className="p-0">
                  <DataTable 
                    columns={columns}
                    data={filteredAmenities}
                    searchPlaceholder="Quick service lookup..."
                  />
              </CardContent>
           </Card>

           {/* Efficiency Module */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-none shadow-xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-white">
                <CardHeader>
                  <CardTitle className="text-sm font-black flex items-center gap-2 text-amber-800 uppercase tracking-widest"><Info className="w-4 h-4" /> Smart Allocation</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-amber-700 font-bold leading-relaxed">
                    Assigning <span className="text-orange-600">High-Speed WiFi</span> to Standard categories has shown a 22% increase in guest re-booking rates.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-white">
                 <CardHeader>
                  <CardTitle className="text-sm font-black flex items-center gap-2 text-blue-800 uppercase tracking-widest"><TrendingUp className="w-4 h-4" /> Guest Preference</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-blue-700 font-bold leading-relaxed">
                    <span className="text-blue-900 font-black">Breakfast</span> remains the #1 requested amenity across all room types this quarter.
                  </p>
                </CardContent>
              </Card>
           </div>
        </div>
      </div>
    </div>
  );
};

export default AmenitiesPage;
