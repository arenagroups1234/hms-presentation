import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  Layers, Plus, Search, Filter, Eye, Edit2, Trash2, 
  IndianRupee, Users, Maximize, CheckCircle2, AlertCircle,
  TrendingUp, BarChart3, Image as ImageIcon, Sparkles,
  Download, FileText, ChevronRight, Zap, ArrowUpRight, Loader2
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
import { getRoomTypes, createRoomType, deleteRoomType, updateRoomType } from '@/services/roomService';
import { RoomTypeDetail } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';

const RoomTypesPage = () => {
  const { toast } = useToast();
  const [roomTypes, setRoomTypes] = useState<RoomTypeDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Filter States
  const [filters, setFilters] = useState({
    capacity: 'all',
    minPrice: '',
    maxPrice: '',
    extraBed: 'all',
    onlyAvailable: false,
  });

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.capacity !== 'all') count++;
    if (filters.minPrice !== '') count++;
    if (filters.maxPrice !== '') count++;
    if (filters.extraBed !== 'all') count++;
    if (filters.onlyAvailable) count++;
    return count;
  }, [filters]);

  const handleResetFilters = () => {
    setFilters({
      capacity: 'all',
      minPrice: '',
      maxPrice: '',
      extraBed: 'all',
      onlyAvailable: false,
    });
  };

  // Modal and Edit States
  const [editingType, setEditingType] = useState<RoomTypeDetail | null>(null);
  const [selectedType, setSelectedType] = useState<RoomTypeDetail | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formState, setFormState] = useState({
    name: '',
    code: '',
    base_price: '',
    capacity: '2',
    room_size: '32m²',
    description: '',
  });

  const handleAddClick = () => {
    setEditingType(null);
    setFormState({
      name: '',
      code: '',
      base_price: '',
      capacity: '2',
      room_size: '32m²',
      description: '',
    });
    // Focus the name input
    const input = document.getElementById('category_name');
    if (input) {
      input.focus();
      input.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleEditClick = (type: RoomTypeDetail) => {
    setEditingType(type);
    setFormState({
      name: type.name,
      code: type.code,
      base_price: type.base_price,
      capacity: String(type.capacity),
      room_size: type.room_size || '32m²',
      description: type.description || '',
    });
    // Scroll form into view
    const formContainer = document.getElementById('category_form');
    if (formContainer) {
      formContainer.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleViewClick = (type: RoomTypeDetail) => {
    setSelectedType(type);
    setIsViewOpen(true);
  };

  const handleFormChange = (key: string, value: any) => {
    setFormState(prev => ({ ...prev, [key]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.code.trim() || !formState.base_price.trim()) {
      toast({ title: 'Validation Error', description: 'Name, code, and price are required.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: formState.name.trim(),
        code: formState.code.trim().toUpperCase(),
        base_price: formState.base_price,
        capacity: parseInt(formState.capacity) || 2,
        room_size: formState.room_size.trim(),
        description: formState.description.trim(),
        extra_bed_allowed: parseInt(formState.capacity) > 2,
        extra_bed_price: '1500',
        total_rooms: 10,
        available_rooms: 10,
        is_active: true,
        amenities: [],
        images: [],
        hotel: 'hotel-1',
      };

      if (editingType) {
        // Update
        const updated = await updateRoomType(editingType.id, payload);
        setRoomTypes(prev => prev.map(t => t.id === editingType.id ? { ...t, ...updated } : t));
        toast({ title: 'Category Updated', description: `Room type ${payload.name} has been updated successfully.` });
        setEditingType(null);
      } else {
        // Create
        const created = await createRoomType(payload);
        setRoomTypes(prev => [...prev, created]);
        toast({ title: 'Category Created', description: `Room type ${payload.name} has been created successfully.` });
      }

      // Reset Form
      setFormState({
        name: '',
        code: '',
        base_price: '',
        capacity: '2',
        room_size: '32m²',
        description: '',
      });
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Operation failed.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingType(null);
    setFormState({
      name: '',
      code: '',
      base_price: '',
      capacity: '2',
      room_size: '32m²',
      description: '',
    });
  };

  const handleExport = () => {
    if (filteredTypes.length === 0) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }
    const headers = ['Category ID', 'Name', 'Code', 'Capacity', 'Base Price (₹)', 'Room Size', 'Available Rooms', 'Total Rooms'];
    const csvContent = [
      headers.join(','),
      ...filteredTypes.map(t => [
        t.id,
        t.name,
        t.code,
        t.capacity,
        t.base_price,
        t.room_size || '32m²',
        t.available_rooms || 0,
        t.total_rooms || 0,
      ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Room_Types_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: 'Export Successful', description: 'Room types exported successfully.' });
  };

  const handlePrint = () => {
    window.print();
  };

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
    return roomTypes.filter(type => {
      const matchesSearch = 
        type.name.toLowerCase().includes(search.toLowerCase()) || 
        type.code.toLowerCase().includes(search.toLowerCase());
      
      if (!matchesSearch) return false;

      // Capacity filter
      if (filters.capacity !== 'all') {
        if (filters.capacity === '4') {
          if (type.capacity < 4) return false;
        } else {
          if (type.capacity !== parseInt(filters.capacity)) return false;
        }
      }

      // Price filter
      const price = parseFloat(type.base_price);
      if (filters.minPrice !== '') {
        const min = parseFloat(filters.minPrice);
        if (!isNaN(min) && price < min) return false;
      }
      if (filters.maxPrice !== '') {
        const max = parseFloat(filters.maxPrice);
        if (!isNaN(max) && price > max) return false;
      }

      // Extra bed filter
      if (filters.extraBed !== 'all') {
        const extraBedBool = filters.extraBed === 'true';
        if (!!type.extra_bed_allowed !== extraBedBool) return false;
      }

      // Availability filter
      if (filters.onlyAvailable) {
        if ((type.available_rooms || 0) <= 0) return false;
      }

      return true;
    });
  }, [roomTypes, search, filters]);

  const columns = useMemo(() => [
    { 
      key: 'name', 
      header: 'Room Category', 
      cell: (item: RoomTypeDetail) => (
        <div className="flex items-center gap-4">
          <div className="w-16 h-12 rounded-xl overflow-hidden shadow-md border border-white dark:border-slate-800">
            <img src={item.images[0]?.image || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=500&q=80'} alt={item.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-tighter flex items-center gap-2">
              {item.name}
              {item.is_active && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />}
            </div>
            <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-widest">{item.code} • {item.room_size || '450 SQFT'}</div>
          </div>
        </div>
      )
    },
    { 
      key: 'capacity', 
      header: 'Max Occupancy', 
      cell: (item: RoomTypeDetail) => (
        <div className="flex items-center gap-1.5 font-bold text-slate-600 dark:text-slate-300">
           <Users className="w-4 h-4 text-blue-500" /> {item.capacity} Adults
           {item.extra_bed_allowed && <span className="text-[10px] text-slate-400 dark:text-slate-500">(+1 Extra)</span>}
        </div>
      )
    },
    { 
      key: 'base_price', 
      header: 'Base Tariff', 
      cell: (item: RoomTypeDetail) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-900 dark:text-slate-100">₹{item.base_price}/nt</span>
          <span className="text-[10px] font-bold text-emerald-600 uppercase">Avg. Yield: 84%</span>
        </div>
      )
    },
    { 
      key: 'inventory', 
      header: 'Inventory', 
      cell: (item: RoomTypeDetail) => (
        <div className="space-y-1.5 w-32">
          <div className="flex justify-between items-center text-[10px] font-black text-slate-500 dark:text-slate-400">
            <span>{item.available_rooms} AVAILABLE</span>
            <span>{item.total_rooms} TOTAL</span>
          </div>
          <Progress 
            value={(item.available_rooms! / item.total_rooms!) * 100} 
            className="h-1.5 bg-slate-100 dark:bg-slate-800" 
          />
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (item: RoomTypeDetail) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleViewClick(item)}><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleEditClick(item)}><Edit2 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4" /></Button>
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
    <div className="p-6 space-y-8 bg-slate-50/50 dark:bg-slate-950/50 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 dark:bg-slate-900/40 p-8 rounded-[2.5rem] border border-white dark:border-slate-800 shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Room Types Management" 
          description="Define luxury standards, set base pricing strategies, and manage room inventory categories."
          icon={Layers}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-lg font-black shadow-xl shadow-emerald-200 rounded-2xl transition-all active:scale-[0.98]" onClick={handleAddClick}>
            <Plus className="w-6 h-6 mr-2" /> Add Room Type
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:text-blue-600 text-lg font-black shadow-lg rounded-2xl transition-all dark:text-slate-200 dark:hover:text-blue-400" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Intelligence Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Layers className="w-20 h-20 text-emerald-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Total Categories</p>
            <h3 className="text-4xl font-black text-slate-800 dark:text-slate-100">{roomTypes.length}</h3>
            <p className="text-[10px] text-emerald-500 mt-2 font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> All active in market</p>
          </CardContent>
        </Card>
 
        <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Zap className="w-20 h-20 text-amber-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Avg. Base Rate</p>
            <h3 className="text-4xl font-black text-slate-800 dark:text-slate-100">₹6,450</h3>
            <p className="text-[10px] text-slate-400 mt-2 font-bold">+12.5% vs last season</p>
          </CardContent>
        </Card>
 
        <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Sparkles className="w-20 h-20 text-blue-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Top Performer</p>
            <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 leading-tight">Executive Suite</h3>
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
        <Card id="category_form" className="xl:col-span-4 border-none shadow-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl overflow-hidden h-fit sticky top-6 border-t-8 border-emerald-500">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3 text-2xl font-black text-slate-800 dark:text-slate-100">
              <Plus className="w-8 h-8 p-1.5 bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-200" /> 
              {editingType ? 'Edit Category' : 'New Category'}
            </CardTitle>
            <CardDescription className="text-xs font-bold text-slate-400 uppercase tracking-widest">Global standard definition module</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleFormSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Category Name</label>
                  <Input 
                    id="category_name"
                    value={formState.name}
                    onChange={(e) => handleFormChange('name', e.target.value)}
                    placeholder="e.g., Ultra Deluxe" 
                    className="h-12 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-bold dark:text-slate-100" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Short Code</label>
                  <Input 
                    value={formState.code}
                    onChange={(e) => handleFormChange('code', e.target.value)}
                    placeholder="e.g., UDLX" 
                    className="h-12 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-bold dark:text-slate-100" 
                  />
                </div>
              </div>
 
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Base Price (₹)</label>
                  <Input 
                    type="number"
                    value={formState.base_price}
                    onChange={(e) => handleFormChange('base_price', e.target.value)}
                    placeholder="4500" 
                    className="h-12 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-black dark:text-slate-100" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Max Guests</label>
                  <Select 
                    value={formState.capacity}
                    onValueChange={(val) => handleFormChange('capacity', val)}
                  >
                    <SelectTrigger className="h-12 bg-white dark:bg-slate-950 font-bold border-slate-200 dark:border-slate-800 dark:text-slate-100">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-none shadow-2xl">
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
                 <div className="border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-3xl p-10 text-center hover:border-emerald-300 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20 transition-all duration-300 cursor-pointer group">
                    <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl group-hover:scale-110 transition-transform">
                      <ImageIcon className="w-8 h-8 text-slate-300 dark:text-slate-500 group-hover:text-emerald-500 transition-colors" />
                    </div>
                    <p className="text-xs font-black text-slate-600 dark:text-slate-400">UPLOAD LUXURY VISUALS</p>
                 </div>
              </div>
 
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Category Description</label>
                <Textarea 
                  value={formState.description}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  placeholder="Define the luxury level, key features, and unique selling points..." 
                  rows={4}
                  className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-2xl font-medium text-slate-600 dark:text-slate-300 p-4 resize-none"
                />
              </div>

              <div className="space-y-3 pt-2">
                <Button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-14 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-lg font-black tracking-widest shadow-2xl shadow-emerald-200 transition-all active:scale-[0.98] rounded-2xl uppercase"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                  ) : (
                    <>
                      {editingType ? 'UPDATE CATEGORY' : 'COMMIT TO SYSTEM'}
                      <ChevronRight className="w-6 h-6 ml-2" />
                    </>
                  )}
                </Button>

                {editingType && (
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={handleCancelEdit}
                    className="w-full h-12 border-2 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-600 dark:text-slate-300 font-bold rounded-2xl transition-all"
                  >
                    CANCEL EDIT
                  </Button>
                )}
              </div>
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
                      className="pl-12 h-12 w-80 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-2xl shadow-xl focus:border-emerald-500 transition-all font-bold dark:text-slate-100" 
                    />
                 </div>
                 <Popover>
                   <PopoverTrigger asChild>
                     <Button variant="outline" className="h-12 w-12 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-2xl shadow-xl relative flex items-center justify-center transition-all hover:scale-105 active:scale-95 dark:text-slate-200">
                       <Filter className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                       {activeFiltersCount > 0 && (
                         <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white font-bold text-[10px] flex items-center justify-center border-2 border-white dark:border-slate-900 animate-scale-in">
                           {activeFiltersCount}
                         </span>
                       )}
                     </Button>
                   </PopoverTrigger>
                   <PopoverContent className="w-80 rounded-2xl border-none shadow-2xl p-5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md space-y-4">
                     <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                       <h4 className="font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider text-xs flex items-center gap-2">
                         <Filter className="w-4 h-4 text-emerald-500" /> Filter Criteria
                       </h4>
                       {activeFiltersCount > 0 && (
                         <Button 
                           variant="ghost" 
                           size="sm" 
                           onClick={handleResetFilters}
                           className="h-8 px-2 text-red-500 hover:text-red-600 hover:bg-red-50 font-black text-[10px] uppercase tracking-wider rounded-lg"
                         >
                           Reset All
                         </Button>
                       )}
                     </div>

                     {/* Capacity */}
                     <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Max Occupancy</label>
                       <Select 
                         value={filters.capacity}
                         onValueChange={(val) => setFilters(prev => ({ ...prev, capacity: val }))}
                       >
                         <SelectTrigger className="h-10 bg-slate-50/50 dark:bg-slate-950/50 font-bold border-slate-200 dark:border-slate-800 rounded-xl dark:text-slate-100">
                           <SelectValue placeholder="Any Capacity" />
                         </SelectTrigger>
                         <SelectContent className="rounded-xl border-none shadow-2xl">
                           <SelectItem value="all">Any Capacity</SelectItem>
                           <SelectItem value="1">1 Person</SelectItem>
                           <SelectItem value="2">2 Persons</SelectItem>
                           <SelectItem value="3">3 Persons</SelectItem>
                           <SelectItem value="4">4+ Persons</SelectItem>
                         </SelectContent>
                       </Select>
                     </div>

                     {/* Price Range */}
                     <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Price Range (₹)</label>
                       <div className="grid grid-cols-2 gap-2">
                         <Input 
                           type="number"
                           placeholder="Min"
                           value={filters.minPrice}
                           onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                           className="h-10 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-slate-100"
                         />
                         <Input 
                           type="number"
                           placeholder="Max"
                           value={filters.maxPrice}
                           onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                           className="h-10 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-slate-100"
                         />
                       </div>
                     </div>

                     {/* Extra Bed */}
                     <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Extra Bed</label>
                       <Select 
                         value={filters.extraBed}
                         onValueChange={(val) => setFilters(prev => ({ ...prev, extraBed: val }))}
                       >
                         <SelectTrigger className="h-10 bg-slate-50/50 dark:bg-slate-950/50 font-bold border-slate-200 dark:border-slate-800 rounded-xl dark:text-slate-100">
                           <SelectValue placeholder="Any option" />
                         </SelectTrigger>
                         <SelectContent className="rounded-xl border-none shadow-2xl">
                           <SelectItem value="all">Any Option</SelectItem>
                           <SelectItem value="true">Allowed</SelectItem>
                           <SelectItem value="false">Not Allowed</SelectItem>
                         </SelectContent>
                       </Select>
                     </div>

                     {/* Availability Switch/Checkbox */}
                     <div className="flex items-center justify-between p-3 bg-slate-50/50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 mt-2">
                       <div className="flex flex-col">
                         <span className="text-[11px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">Only Available Rooms</span>
                         <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500">Exclude categories with zero availability</span>
                       </div>
                       <button
                         type="button"
                         onClick={() => setFilters(prev => ({ ...prev, onlyAvailable: !prev.onlyAvailable }))}
                         className={`w-10 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${filters.onlyAvailable ? 'bg-emerald-500' : 'bg-slate-300'}`}
                       >
                         <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${filters.onlyAvailable ? 'translate-x-4' : 'translate-x-0'}`} />
                       </button>
                     </div>
                   </PopoverContent>
                 </Popover>
              </div>
              <div className="flex gap-2">
                 <Button variant="ghost" className="h-12 rounded-xl font-bold text-xs uppercase text-slate-500 dark:text-slate-400 dark:hover:bg-slate-900" onClick={handlePrint}><FileText className="w-4 h-4 mr-2" /> PDF Report</Button>
                 <Button variant="ghost" className="h-12 rounded-xl font-bold text-xs uppercase text-slate-500 dark:text-slate-400 dark:hover:bg-slate-900" onClick={handleExport}><Download className="w-4 h-4 mr-2" /> CSV Data</Button>
              </div>
           </div>

           <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 dark:bg-slate-900/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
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

      {/* View Room Type Modal */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="w-full max-w-lg rounded-[2rem] border-none shadow-2xl overflow-hidden p-0 dark:bg-slate-900">
          <DialogHeader className="p-6 pb-4 border-b dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-4">
              <div className="w-16 h-12 rounded-xl overflow-hidden shadow-md border border-white dark:border-slate-800">
                <img 
                  src={selectedType?.images[0]?.image || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=500&q=80'} 
                  alt={selectedType?.name} 
                  className="w-full h-full object-cover" 
                />
              </div>
              <div>
                <DialogTitle className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">{selectedType?.name}</DialogTitle>
                <DialogDescription className="text-xs text-slate-400 dark:text-slate-500 font-medium">Category Code: {selectedType?.code}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
 
          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Pricing & Size */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Base Price</span>
                <span className="text-lg font-black text-slate-900 dark:text-slate-100">₹{selectedType?.base_price}/night</span>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Room Size</span>
                <span className="text-lg font-black text-slate-955 dark:text-slate-100">{selectedType?.room_size || '350 sqft'}</span>
              </div>
            </div>
 
            {/* Occupancy and Configuration */}
            <div className="space-y-3">
              <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-wider">Configuration</h5>
              <div className="grid grid-cols-2 gap-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400" />
                  <span>Capacity: {selectedType?.capacity} Persons</span>
                </div>
                <div className="flex items-center gap-2">
                  <Maximize className="w-4 h-4 text-slate-400" />
                  <span>Extra Bed: {selectedType?.extra_bed_allowed ? 'Allowed' : 'Not Allowed'}</span>
                </div>
                {selectedType?.extra_bed_allowed && (
                  <div className="flex items-center gap-2 col-span-2">
                    <IndianRupee className="w-4 h-4 text-slate-400" />
                    <span>Extra Bed Charge: ₹{selectedType?.extra_bed_price || '1500'}/night</span>
                  </div>
                )}
              </div>
            </div>

            {/* Inventory Details */}
            <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-100/50 dark:border-emerald-900/30 space-y-3">
              <h5 className="font-extrabold text-[10px] text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Inventory Distribution
              </h5>
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-300">
                  <span>Available: {selectedType?.available_rooms} Rooms</span>
                  <span>Total: {selectedType?.total_rooms} Rooms</span>
                </div>
                <Progress 
                  value={selectedType?.total_rooms ? (selectedType.available_rooms! / selectedType.total_rooms!) * 100 : 0} 
                  className="h-2 bg-emerald-100 dark:bg-emerald-900/50" 
                />
              </div>
            </div>

            {/* Description */}
            {selectedType?.description && (
              <div className="space-y-2">
                <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-wider">Description</h5>
                <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 font-medium leading-relaxed">{selectedType.description}</p>
              </div>
            )}
 
            {/* Amenities */}
            {selectedType?.amenities && selectedType.amenities.length > 0 && (
              <div className="space-y-3">
                <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-wider">Category Amenities</h5>
                <div className="flex flex-wrap gap-2">
                  {selectedType.amenities.map(a => (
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
              onClick={() => setIsViewOpen(false)}
              className="rounded-xl px-6 w-full md:w-auto"
            >
              Close details
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RoomTypesPage;
