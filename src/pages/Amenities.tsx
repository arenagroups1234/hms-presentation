import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  Sparkles, Plus, Search, Filter, Edit2, Trash2, 
  Wifi, Waves, Dumbbell, Coffee, Tv, Car, Shield, 
  Layers, Download, ChevronRight, Zap, ArrowUpRight, Loader2, Printer, Info, TrendingUp, CheckCircle2, RotateCcw,
  Heart, Clock, GripVertical
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { getAmenities, createAmenity, updateAmenity, deleteAmenity } from '@/services/amenityService';
import { Amenity } from '@/types';
import { cn, exportToCSV } from '@/lib/utils';

const AmenitiesPage = () => {
  const { toast } = useToast();
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('priority-asc');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAmenity, setEditingAmenity] = useState<Amenity | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<Amenity>>({
    name: '',
    category: 'basic',
    icon: 'Wifi',
    status: 'active',
    description: '',
    displayOrder: 1
  });

  const fetchAmenities = async () => {
    setLoading(true);
    try {
      const data = await getAmenities();
      setAmenities(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch amenities', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAmenities();
  }, []);

  const filteredAmenities = useMemo(() => {
    let filtered = amenities.filter(a => 
      (a.name.toLowerCase().includes(search.toLowerCase())) &&
      (categoryFilter === 'all' || a.category === categoryFilter)
    );

    return filtered.sort((a, b) => {
      if (sortBy === 'priority-asc') return (a.displayOrder || 0) - (b.displayOrder || 0);
      if (sortBy === 'priority-desc') return (b.displayOrder || 0) - (a.displayOrder || 0);
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      return 0;
    });
  }, [amenities, search, categoryFilter, sortBy]);

  const handlePrint = () => {
    if (filteredAmenities.length === 0) {
      toast({ title: 'No data to print', variant: 'destructive' });
      return;
    }

    const amenityRows = filteredAmenities.map(a => `
      <tr>
        <td>
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border-radius: 8px; background: #fef3c7; display: flex; align-items: center; justify-center; font-weight: 800; font-size: 14px; color: #d97706; border: 1px solid #fde68a;">
              ★
            </div>
            <div>
              <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${a.name}</div>
              <div style="font-size: 9px; color: #64748b; font-weight: 600;">ID: ${a.id}</div>
            </div>
          </div>
        </td>
        <td style="font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase;">${a.category}</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${a.status === 'active' ? 'background: #d1fae5; color: #065f46;' : 'background: #f1f5f9; color: #475569;'}">
            ${a.status}
          </span>
        </td>
        <td style="text-align: center; font-weight: 800; color: #0f172a;">${a.displayOrder}</td>
        <td style="font-size: 10px; color: #64748b; max-width: 250px;">${a.description || 'No description provided.'}</td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Amenities Configuration Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body { font-family: 'Outfit', sans-serif; color: #1e293b; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo h1 { font-size: 22px; font-weight: 900; color: #0f172a; margin: 0; text-transform: uppercase; letter-spacing: -0.5px; }
            .logo p { font-size: 10px; font-weight: 700; color: #94a3b8; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title h2 { font-size: 18px; font-weight: 800; color: #d97706; margin: 0; text-transform: uppercase; text-align: right; }
            .stats { display: grid; grid-template-cols: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
            .stat-card { background: #fffcf2; border: 1px solid #fde68a; border-radius: 12px; padding: 15px; text-align: center; }
            .stat-card p { font-size: 9px; font-weight: 800; color: #92400e; margin: 0 0 5px 0; text-transform: uppercase; }
            .stat-card h3 { font-size: 18px; font-weight: 900; color: #0f172a; margin: 0; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #f8fafc; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
            .footer { text-align: center; margin-top: 40px; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 10px; color: #94a3b8; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo"><h1>NP Digital Solutions</h1><p>Facility Service Intelligence</p></div>
            <div class="title"><h2>Global Amenities Report</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Total Services</p><h3>${amenities.length}</h3></div>
            <div class="stat-card"><p>Luxury Tier</p><h3 style="color: #92400e">${amenities.filter(a => a.category === 'luxury').length}</h3></div>
            <div class="stat-card"><p>Active Services</p><h3 style="color: #059669">${amenities.filter(a => a.status === 'active').length}</h3></div>
            <div class="stat-card"><p>System Status</p><h3 style="color: #0ea5e9">OPTIMAL</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Amenity Service</th>
                <th>Classification</th>
                <th style="text-align: center;">Status</th>
                <th style="text-align: center;">Priority</th>
                <th>Technical Details</th>
              </tr>
            </thead>
            <tbody>${amenityRows}</tbody>
          </table>
          <div class="footer">NP Digital Solutions • Amenity Asset Configuration Audit • Generated by HMS Intelligence</div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(reportHtml);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        document.body.removeChild(iframe);
      }, 500);
    }
  };

  const handleExport = () => {
    const exportData = filteredAmenities.map(a => ({
      'ID': a.id,
      'Name': a.name,
      'Category': a.category,
      'Status': a.status,
      'Display Order': a.displayOrder,
      'Description': a.description || ''
    }));
    exportToCSV(exportData, 'Amenities_Inventory');
    toast({ title: 'Success', description: 'Amenities list exported as CSV' });
  };

  const handleAddClick = () => {
    setEditingAmenity(null);
    setFormData({
      name: '',
      category: 'basic',
      icon: 'Wifi',
      status: 'active',
      description: '',
      displayOrder: amenities.length + 1
    });
    setIsModalOpen(true);
  };

  const handleEditClick = (amenity: Amenity) => {
    setEditingAmenity(amenity);
    setFormData(amenity);
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id: string) => {
    if (confirm('Are you sure you want to remove this amenity?')) {
      try {
        await deleteAmenity(id);
        setAmenities(prev => prev.filter(a => a.id !== id));
        toast({ title: 'Removed', description: 'Amenity deleted successfully.' });
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete amenity', variant: 'destructive' });
      }
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      if (editingAmenity) {
        const updated = await updateAmenity(editingAmenity.id, formData);
        setAmenities(prev => prev.map(a => a.id === updated.id ? updated : a));
        toast({ title: 'Updated', description: 'Amenity updated successfully.' });
      } else {
        const created = await createAmenity(formData);
        setAmenities(prev => [created, ...prev]);
        toast({ title: 'Created', description: 'New amenity service added.' });
      }
      setIsModalOpen(false);
    } catch (error) {
      toast({ title: 'Error', description: 'Action failed', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getAmenityIcon = (iconName: string) => {
    const icons: any = { Wifi, Waves, Dumbbell, Coffee, Tv, Car, Shield, Sparkles, Clock, Zap, Heart };
    const IconComp = icons[iconName] || Sparkles;
    return <IconComp className="w-5 h-5" />;
  };

  const columns: Column<Amenity>[] = [
    {
      key: 'name',
      header: 'Amenity Service',
      cell: (a) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center border border-amber-100 dark:border-amber-900 shadow-sm group-hover:scale-110 transition-transform">
             <div className="text-amber-600 dark:text-amber-400">
               {getAmenityIcon(a.icon)}
             </div>
          </div>
          <div>
            <p className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-tighter leading-none mb-1">{a.name}</p>
            <span className="text-[9px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-black uppercase text-slate-500 tracking-widest">{a.category}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (item: Amenity) => (
        <Badge variant="outline" className={cn("capitalize font-black text-[9px] px-2 py-0.5 rounded-full tracking-widest", item.status === 'active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-200')}>
          {item.status}
        </Badge>
      ),
    },
    {
      key: 'order',
      header: 'Priority',
      cell: (a) => (
        <div className="flex items-center gap-2">
           <GripVertical className="w-3 h-3 text-slate-300" />
           <span className="font-black text-slate-400 text-xs">#{a.displayOrder}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Control',
      cell: (a) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-100 transition-all hover:scale-110" onClick={() => handleEditClick(item)}>
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-all hover:scale-110" onClick={() => handleDeleteClick(item.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-36',
    },
  ];

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-slate-50/50 dark:bg-slate-950/50">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-amber-500" />
        <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Synchronizing Facility Matrix...</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 dark:bg-slate-950/50 min-h-screen pb-20 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 dark:bg-slate-900/40 p-8 rounded-[2.5rem] border border-white dark:border-slate-800 shadow-2xl backdrop-blur-xl">
        <PageHeader
          title="Service Matrix"
          description="Global amenity catalog, service classification and guest experience enhancement hub"
          icon={Sparkles}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-lg font-black shadow-xl shadow-amber-200 rounded-2xl transition-all active:scale-[0.98]" onClick={handleAddClick}>
            <Plus className="w-6 h-6 mr-2" /> Add Amenity
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:text-amber-600 text-lg font-black shadow-lg rounded-2xl transition-all dark:text-slate-200" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:text-amber-600 text-lg font-black shadow-lg rounded-2xl transition-all dark:text-slate-200" onClick={handlePrint}>
            <Printer className="w-5 h-5 mr-2" /> Print Report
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

      <div className="space-y-6">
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
                    <SelectContent className="rounded-2xl border-none shadow-2xl bg-white dark:bg-slate-900">
                       <SelectItem value="priority-asc">Priority: Low to High</SelectItem>
                       <SelectItem value="priority-desc">Priority: High to Low</SelectItem>
                       <SelectItem value="name-asc">Alphabetical: A to Z</SelectItem>
                       <SelectItem value="name-desc">Alphabetical: Z to A</SelectItem>
                    </SelectContent>
                 </Select>
                 <Button variant="outline" className="h-12 w-12 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-2xl shadow-xl dark:text-slate-200" onClick={() => { setSearch(''); setCategoryFilter('all'); setSortBy('priority-asc'); }}><RotateCcw className="w-5 h-5 text-slate-400" /></Button>
              </div>
           </div>

           <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 dark:bg-slate-900/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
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

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingAmenity ? 'Update Service Protocol' : 'Authorize New Amenity'}
        description="Configure service identity, classification and display hierarchy."
        onSubmit={handleSubmit}
        submitLabel={editingAmenity ? 'Update Protocol' : 'Authorize Service'}
        isLoading={isSubmitting}
        className="max-w-2xl rounded-[2rem]"
      >
        <div className="grid gap-6 py-2">
           <div className="grid grid-cols-2 gap-6">
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Service Designation *</Label>
               <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g., Mini Bar" className="h-12 rounded-xl bg-muted/30 border-slate-100 dark:border-slate-800" />
             </div>
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Classification *</Label>
               <Select value={formData.category} onValueChange={val => setFormData({...formData, category: val as any})}>
                  <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100 dark:border-slate-800">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl">
                    <SelectItem value="basic">Basic</SelectItem>
                    <SelectItem value="luxury">Luxury</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="bathroom">Bathroom</SelectItem>
                    <SelectItem value="outdoor">Outdoor</SelectItem>
                  </SelectContent>
               </Select>
             </div>
           </div>
           <div className="grid grid-cols-2 gap-6">
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Icon Identity</Label>
               <Select value={formData.icon} onValueChange={val => setFormData({...formData, icon: val})}>
                  <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100 dark:border-slate-800">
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
               <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Display Hierarchy</Label>
               <Input type="number" value={formData.displayOrder} onChange={e => setFormData({...formData, displayOrder: parseInt(e.target.value)})} className="h-12 rounded-xl bg-muted/30 border-slate-100 dark:border-slate-800" />
             </div>
           </div>
           <div className="space-y-2">
             <div className="flex items-center justify-between">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Operational Status</Label>
                <div className="flex items-center gap-2">
                   <Label className="text-[9px] font-black uppercase text-slate-400">Active</Label>
                   <button
                     type="button"
                     onClick={() => setFormData(prev => ({ ...prev, status: prev.status === 'active' ? 'inactive' : 'active' }))}
                     className={`w-10 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${formData.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'}`}
                   >
                     <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${formData.status === 'active' ? 'translate-x-4' : 'translate-x-0'}`} />
                   </button>
                </div>
             </div>
           </div>
           <div className="space-y-2">
             <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Service Description</Label>
             <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Define service parameters and guest benefits..." className="bg-muted/30 rounded-xl resize-none h-28 border-slate-100 dark:border-slate-800" />
           </div>
        </div>
      </ModalForm>
    </div>
  );
};

export default AmenitiesPage;
