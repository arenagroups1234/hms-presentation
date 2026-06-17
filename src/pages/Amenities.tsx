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
import { getAmenities, createAmenity, deleteAmenity, updateAmenity } from '@/services/amenityService';
import { Amenity } from '@/types';
import { useToast } from '@/hooks/use-toast';

const AmenitiesPage = () => {
  const { toast } = useToast();
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('priority-asc');

  // Form State
  const [editingAmenity, setEditingAmenity] = useState<Amenity | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    icon: 'Wifi',
    category: 'basic',
    displayOrder: '1',
    status: 'active',
    description: '',
  });

  const handleFormChange = (key: string, value: any) => {
    setFormState(prev => ({ ...prev, [key]: value }));
  };

  const handleCancelEdit = () => {
    setEditingAmenity(null);
    setFormState({
      name: '',
      icon: 'Wifi',
      category: 'basic',
      displayOrder: '1',
      status: 'active',
      description: '',
    });
  };

  const handleAddClick = () => {
    setEditingAmenity(null);
    setFormState({
      name: '',
      icon: 'Wifi',
      category: 'basic',
      displayOrder: '1',
      status: 'active',
      description: '',
    });
    // Focus the name input
    const input = document.getElementById('amenity_name');
    if (input) {
      input.focus();
      input.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleEditClick = (item: Amenity) => {
    setEditingAmenity(item);
    setFormState({
      name: item.name,
      icon: item.icon || 'Wifi',
      category: item.category || 'basic',
      displayOrder: String(item.displayOrder || 1),
      status: item.status || 'active',
      description: item.description || '',
    });
    // Scroll form into view
    const formContainer = document.getElementById('amenity_form');
    if (formContainer) {
      formContainer.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) {
      toast({ title: 'Validation Error', description: 'Amenity service name is required.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: formState.name.trim(),
        icon: formState.icon,
        category: formState.category as any,
        displayOrder: parseInt(formState.displayOrder) || 1,
        status: formState.status as any,
        description: formState.description.trim(),
        createdAt: new Date().toISOString(),
      };

      if (editingAmenity) {
        // Update
        const updated = await updateAmenity(editingAmenity.id!, payload);
        setAmenities(prev => prev.map(a => a.id === editingAmenity.id ? { ...a, ...updated } : a));
        toast({ title: 'Service Updated', description: `Amenity ${payload.name} has been updated successfully.` });
        setEditingAmenity(null);
      } else {
        // Create
        const created = await createAmenity(payload);
        setAmenities(prev => [...prev, created]);
        toast({ title: 'Service Created', description: `Amenity ${payload.name} has been registered successfully.` });
      }

      // Reset
      setFormState({
        name: '',
        icon: 'Wifi',
        category: 'basic',
        displayOrder: '1',
        status: 'active',
        description: '',
      });
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Operation failed.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExport = () => {
    if (sortedAmenities.length === 0) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }
    const headers = ['Amenity ID', 'Service Name', 'Classification', 'Icon Identity', 'Status', 'Priority', 'Description'];
    const csvContent = [
      headers.join(','),
      ...sortedAmenities.map(a => [
        a.id,
        a.name,
        a.category,
        a.icon,
        a.status,
        a.displayOrder,
        a.description || '',
      ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Amenities_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: 'Export Successful', description: 'Amenities exported successfully.' });
  };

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

  const sortedAmenities = useMemo(() => {
    const sorted = [...filteredAmenities];
    if (sortBy === 'priority-asc') {
      sorted.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    } else if (sortBy === 'priority-desc') {
      sorted.sort((a, b) => (b.displayOrder || 0) - (a.displayOrder || 0));
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'name-desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    }
    return sorted;
  }, [filteredAmenities, sortBy]);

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
          <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-500 dark:text-slate-400 shadow-inner border border-white dark:border-slate-800">
            {getAmenityIcon(item.icon)}
          </div>
          <div>
            <div className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-tighter">{item.name}</div>
            <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{item.category} Service</div>
          </div>
        </div>
      )
    },
    { 
      key: 'category', 
      header: 'Classification', 
      cell: (item: Amenity) => (
        <Badge variant="outline" className="border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[9px] px-3">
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
           <span className="font-black text-slate-600 dark:text-slate-300 text-xs">{item.displayOrder}</span>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Control',
      cell: (item: Amenity) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleEditClick(item)}><Edit2 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4" /></Button>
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
    <div className="p-6 space-y-8 bg-slate-50/50 dark:bg-slate-950/50 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 dark:bg-slate-900/40 p-8 rounded-[2.5rem] border border-white dark:border-slate-800 shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Amenities Management" 
          description="Global configuration for premium hotel services, luxury offerings, and room-type features."
          icon={Sparkles}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-lg font-black shadow-xl shadow-amber-200 rounded-2xl transition-all active:scale-[0.98]" onClick={handleAddClick}>
            <Plus className="w-6 h-6 mr-2" /> Add Amenity
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:text-amber-600 text-lg font-black shadow-lg rounded-2xl transition-all dark:text-slate-200 dark:hover:text-amber-400" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Amenity Intelligence */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Sparkles className="w-20 h-20 text-amber-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Total Services</p>
            <h3 className="text-4xl font-black text-slate-800 dark:text-slate-100">{amenities.length}</h3>
            <p className="text-[10px] text-emerald-500 mt-2 font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> 100% System Uptime</p>
          </CardContent>
        </Card>
 
        <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Heart className="w-20 h-20 text-red-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Luxury Tier</p>
            <h3 className="text-4xl font-black text-slate-800 dark:text-slate-100">{amenities.filter(a => a.category === 'luxury').length}</h3>
            <p className="text-[10px] text-slate-400 mt-2 font-bold italic">Premium value drivers</p>
          </CardContent>
        </Card>
 
        <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Zap className="w-20 h-20 text-blue-500" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Business Utility</p>
            <h3 className="text-4xl font-black text-slate-800 dark:text-slate-100">{amenities.filter(a => a.category === 'business').length}</h3>
            <p className="text-[10px] text-blue-500 mt-2 font-black uppercase tracking-tighter">Corporate Favored</p>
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
        {/* Registration Module */}
        <Card id="amenity_form" className="xl:col-span-4 border-none shadow-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl overflow-hidden h-fit sticky top-6 border-t-8 border-amber-500">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3 text-2xl font-black text-slate-800 dark:text-slate-100">
              <Plus className="w-8 h-8 p-1.5 bg-amber-500 text-white rounded-xl shadow-lg shadow-amber-200" /> 
              {editingAmenity ? 'Edit Amenity' : 'New Amenity'}
            </CardTitle>
            <CardDescription className="text-xs font-bold text-slate-400 uppercase tracking-widest">Service definition console</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleFormSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Service Name</label>
                <Input 
                  id="amenity_name"
                  placeholder="e.g., High-Speed Fiber WiFi" 
                  value={formState.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  className="h-12 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-bold dark:text-slate-100" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Icon Identity</label>
                  <Select 
                    value={formState.icon}
                    onValueChange={(val) => handleFormChange('icon', val)}
                  >
                    <SelectTrigger className="h-12 bg-white dark:bg-slate-950 rounded-xl font-bold border-slate-200 dark:border-slate-800 dark:text-slate-100">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-none shadow-2xl">
                      <SelectItem value="Wifi">WiFi Signal</SelectItem>
                      <SelectItem value="Waves">Pool / Water</SelectItem>
                      <SelectItem value="Dumbbell">Fitness / Gym</SelectItem>
                      <SelectItem value="Tv">Entertainment</SelectItem>
                      <SelectItem value="Coffee">F&B Service</SelectItem>
                      <SelectItem value="Shield">Security</SelectItem>
                      <SelectItem value="Car">Car/Parking</SelectItem>
                      <SelectItem value="Clock">Clock/24h</SelectItem>
                      <SelectItem value="Zap">Zap/Power</SelectItem>
                      <SelectItem value="Heart">Heart/Wellness</SelectItem>
                      <SelectItem value="Sparkles">Sparkles/Special</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Category</label>
                  <Select 
                    value={formState.category}
                    onValueChange={(val) => handleFormChange('category', val)}
                  >
                    <SelectTrigger className="h-12 bg-white dark:bg-slate-950 font-bold border-slate-200 dark:border-slate-800 dark:text-slate-100">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-none shadow-2xl">
                      <SelectItem value="basic">Basic Standard</SelectItem>
                      <SelectItem value="luxury">Luxury Tier</SelectItem>
                      <SelectItem value="business">Business Class</SelectItem>
                      <SelectItem value="bathroom">Bathroom</SelectItem>
                      <SelectItem value="outdoor">Outdoor/Rec</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Display Order</label>
                    <Input 
                      type="number" 
                      placeholder="1" 
                      value={formState.displayOrder}
                      onChange={(e) => handleFormChange('displayOrder', e.target.value)}
                      className="h-12 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-black dark:text-slate-100" 
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Initial Status</label>
                    <Select 
                      value={formState.status}
                      onValueChange={(val) => handleFormChange('status', val)}
                    >
                      <SelectTrigger className="h-12 bg-white dark:bg-slate-950 font-bold border-slate-200 dark:border-slate-800 dark:text-slate-100">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-none shadow-2xl">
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
                  value={formState.description}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-2xl font-medium text-slate-600 dark:text-slate-350 p-4 resize-none"
                />
              </div>

              <div className="space-y-3 pt-2">
                <Button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-14 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-lg font-black tracking-widest shadow-2xl shadow-amber-200 transition-all active:scale-[0.98] rounded-2xl uppercase"
                >
                  {isSubmitting ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mx-auto" />
                  ) : (
                    <>
                      {editingAmenity ? 'UPDATE SERVICE' : 'REGISTER SERVICE'}
                      <ChevronRight className="w-6 h-6 ml-2" />
                    </>
                  )}
                </Button>
                {editingAmenity && (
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
                      className="pl-12 h-12 w-80 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-2xl shadow-xl focus:border-amber-500 transition-all font-bold dark:text-slate-100" 
                    />
                 </div>
                 <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="h-12 w-48 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-2xl shadow-xl font-bold dark:text-slate-100">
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
                 <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="h-12 border-none bg-transparent hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl font-black text-xs uppercase text-slate-500 dark:text-slate-400 flex items-center gap-2 focus:ring-0 focus:ring-offset-0 px-4">
                       <Layers className="w-4 h-4 text-slate-400" />
                       <SelectValue placeholder="Sorting Mode" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-none shadow-2xl bg-white">
                       <SelectItem value="priority-asc">Priority: Low to High</SelectItem>
                       <SelectItem value="priority-desc">Priority: High to Low</SelectItem>
                       <SelectItem value="name-asc">Alphabetical: A to Z</SelectItem>
                       <SelectItem value="name-desc">Alphabetical: Z to A</SelectItem>
                    </SelectContent>
                 </Select>
              </div>
           </div>

           <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 dark:bg-slate-900/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
              <CardContent className="p-0">
                  <DataTable 
                    columns={columns}
                    data={sortedAmenities}
                    searchPlaceholder="Quick service lookup..."
                  />
              </CardContent>
           </Card>

           {/* Efficiency Module */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-none shadow-xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border-2 border-white dark:border-slate-800">
                <CardHeader>
                  <CardTitle className="text-sm font-black flex items-center gap-2 text-amber-800 dark:text-amber-400 uppercase tracking-widest"><Info className="w-4 h-4" /> Smart Allocation</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-amber-700 dark:text-amber-500 font-bold leading-relaxed">
                    Assigning <span className="text-orange-600 dark:text-orange-400">High-Speed WiFi</span> to Standard categories has shown a 22% increase in guest re-booking rates.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-2 border-white dark:border-slate-800">
                 <CardHeader>
                  <CardTitle className="text-sm font-black flex items-center gap-2 text-blue-800 dark:text-blue-400 uppercase tracking-widest"><TrendingUp className="w-4 h-4" /> Guest Preference</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-blue-700 dark:text-blue-500 font-bold leading-relaxed">
                    <span className="text-blue-900 dark:text-blue-300 font-black">Breakfast</span> remains the #1 requested amenity across all room types this quarter.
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
