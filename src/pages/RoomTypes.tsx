import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  Layers, Plus, Search, Filter, Eye, Edit2, Trash2, 
  IndianRupee, Users, Maximize, CheckCircle2, AlertCircle,
  TrendingUp, BarChart3, Image as ImageIcon, Sparkles,
  Download, FileText, ChevronRight, Zap, ArrowUpRight, Loader2, Printer
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter 
} from '@/components/ui/dialog';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { getRoomTypes, createRoomType, updateRoomType, deleteRoomType } from '@/services/roomService';
import { RoomType } from '@/types';
import { cn, exportToCSV } from '@/lib/utils';

const RoomTypesPage = () => {
  const { toast } = useToast();
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<RoomType | null>(null);
  const [editingType, setEditingType] = useState<RoomType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<RoomType>>({
    name: '',
    code: '',
    capacity: 2,
    base_price: 0,
    extra_bed_allowed: false,
    extra_bed_price: 0,
    description: '',
    total_rooms: 0,
    available_rooms: 0,
    amenities: []
  });

  const fetchRoomTypes = async () => {
    setLoading(true);
    try {
      const data = await getRoomTypes();
      setRoomTypes(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch room categories', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoomTypes();
  }, []);

  const filteredTypes = useMemo(() => {
    return roomTypes.filter(t => 
      t.name.toLowerCase().includes(search.toLowerCase()) || 
      t.code.toLowerCase().includes(search.toLowerCase())
    );
  }, [roomTypes, search]);

  const handlePrintReport = () => {
    if (filteredTypes.length === 0) {
      toast({ title: 'No data to print', variant: 'destructive' });
      return;
    }

    const typeRows = filteredTypes.map(t => `
      <tr>
        <td>
          <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${t.name}</div>
          <div style="font-size: 9px; color: #64748b; font-weight: 600;">Code: ${t.code}</div>
        </td>
        <td style="font-weight: 700; color: #475569; font-size: 11px;">${t.capacity} Adults ${t.extra_bed_allowed ? '(+1 Extra)' : ''}</td>
        <td style="font-weight: 600; color: #475569; font-size: 11px;">${t.room_size || '450 SQFT'}</td>
        <td style="text-align: center; font-weight: 800; color: #0f172a;">${t.available_rooms} / ${t.total_rooms}</td>
        <td style="text-align: right; font-weight: 800; color: #16a34a;">₹${t.base_price}</td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Room Categories Inventory Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body { font-family: 'Outfit', sans-serif; color: #1e293b; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo h1 { font-size: 22px; font-weight: 900; color: #059669; margin: 0; text-transform: uppercase; letter-spacing: -0.5px; }
            .logo p { font-size: 10px; font-weight: 700; color: #94a3b8; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title h2 { font-size: 18px; font-weight: 800; color: #10b981; margin: 0; text-transform: uppercase; text-align: right; }
            .stats { display: grid; grid-template-cols: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
            .stat-card { background: #f0fdf4; border: 1px solid #dcfce7; border-radius: 12px; padding: 15px; text-align: center; }
            .stat-card p { font-size: 9px; font-weight: 800; color: #166534; margin: 0 0 5px 0; text-transform: uppercase; }
            .stat-card h3 { font-size: 18px; font-weight: 900; color: #0f172a; margin: 0; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #f8fafc; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
            .footer { text-align: center; margin-top: 40px; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 10px; color: #94a3b8; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo"><h1>NP Digital Solutions</h1><p>Inventory Strategy Matrix</p></div>
            <div class="title"><h2>Global Room Types Report</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Total Categories</p><h3>${filteredTypes.length}</h3></div>
            <div class="stat-card"><p>Total Room Stock</p><h3 style="color: #059669">${filteredTypes.reduce((acc, curr) => acc + (curr.total_rooms || 0), 0)}</h3></div>
            <div class="stat-card"><p>Avg Tariff</p><h3 style="color: #10b981">₹6,450</h3></div>
            <div class="stat-card"><p>Stock Health</p><h3 style="color: #0ea5e9">94%</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Category Identity</th>
                <th>Occupancy Matrix</th>
                <th>Physical Area</th>
                <th style="text-align: center;">Stock Available</th>
                <th style="text-align: right;">Base Tariff</th>
              </tr>
            </thead>
            <tbody>${typeRows}</tbody>
          </table>
          <div class="footer">NP Digital Solutions • Inventory Configuration Audit • Generated by HMS AI</div>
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
    const exportData = filteredTypes.map(t => ({
      'Category ID': t.id,
      'Name': t.name,
      'Code': t.code,
      'Capacity': t.capacity,
      'Base Price (₹)': t.base_price,
      'Room Size': t.room_size || '450 SQFT',
      'Available Rooms': t.available_rooms,
      'Total Rooms': t.total_rooms
    }));
    exportToCSV(exportData, 'Room_Categories');
    toast({ title: 'Success', description: 'Room categories exported as CSV' });
  };

  const handleAddClick = () => {
    setEditingType(null);
    setFormData({
      name: '',
      code: '',
      capacity: 2,
      base_price: 0,
      extra_bed_allowed: false,
      extra_bed_price: 0,
      description: '',
      total_rooms: 0,
      available_rooms: 0,
      amenities: []
    });
    setIsModalOpen(true);
  };

  const handleEditClick = (type: RoomType) => {
    setEditingType(type);
    setFormData(type);
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id: string) => {
    if (confirm('Are you sure you want to delete this room category?')) {
      try {
        await deleteRoomType(id);
        setRoomTypes(prev => prev.filter(t => t.id !== id));
        toast({ title: 'Deleted', description: 'Room category removed successfully.' });
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete room category', variant: 'destructive' });
      }
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      if (editingType) {
        const updated = await updateRoomType(editingType.id, formData);
        setRoomTypes(prev => prev.map(t => t.id === updated.id ? updated : t));
        toast({ title: 'Updated', description: 'Category updated successfully.' });
      } else {
        const created = await createRoomType(formData);
        setRoomTypes(prev => [created, ...prev]);
        toast({ title: 'Created', description: 'New category established.' });
      }
      setIsModalOpen(false);
    } catch (error) {
      toast({ title: 'Error', description: 'Action failed', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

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
  const columns: Column<RoomType>[] = [
    {
      key: 'name',
      header: 'Category Identity',
      cell: (t) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center border border-emerald-100 shadow-sm group-hover:scale-110 transition-transform">
            <Layers className="h-6 w-6 text-emerald-600" />
          </div>
          <div>
            <p className="font-black text-slate-800 uppercase tracking-tighter leading-none mb-1">{t.name}</p>
            <div className="flex items-center gap-1.5">
               <span className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded font-black uppercase text-slate-500 tracking-widest">{t.code}</span>
               {t.extra_bed_allowed && <Badge className="bg-emerald-500 text-white text-[8px] h-4 font-black">EXTRA BED</Badge>}
            </div>
          </div>
        </div>
      ),
    },
    { 
      key: 'capacity', 
      header: 'Max Occupancy', 
      cell: (item: RoomTypeDetail) => (
        <div className="flex items-center gap-1.5 font-bold text-slate-600 dark:text-slate-300">
           <Users className="w-4 h-4 text-blue-500" /> {item.capacity} Adults
           {item.extra_bed_allowed && <span className="text-[10px] text-slate-400 dark:text-slate-500">(+1 Extra)</span>}
    {
      key: 'capacity',
      header: 'Occupancy',
      cell: (t) => (
        <div className="flex items-center gap-2">
          <Users className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-xs font-bold text-slate-600 uppercase tracking-tight">{t.capacity} Adults</span>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Base Tariff',
      cell: (t) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-900 dark:text-slate-100">₹{item.base_price}/nt</span>
          <span className="text-[10px] font-bold text-emerald-600 uppercase">Avg. Yield: 84%</span>
          <span className="font-black text-slate-900">₹{t.base_price.toLocaleString()}</span>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">per night</span>
        </div>
      ),
    },
    {
      key: 'inventory',
      header: 'Live Stock',
      cell: (t) => (
        <div className="space-y-1.5 w-32">
          <div className="flex justify-between items-center text-[10px] font-black text-slate-500 dark:text-slate-400">
            <span>{item.available_rooms} AVAILABLE</span>
            <span>{item.total_rooms} TOTAL</span>
          </div>
          <Progress 
            value={(item.available_rooms! / item.total_rooms!) * 100} 
            className="h-1.5 bg-slate-100 dark:bg-slate-800" 
          />
          <div className="flex justify-between items-center text-[10px] font-black text-slate-500">
            <span>STOCK</span>
            <span>{t.available_rooms}/{t.total_rooms}</span>
          </div>
          <Progress value={((t.available_rooms || 0) / (t.total_rooms || 1)) * 100} className="h-1.5 bg-slate-100" />
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (item: RoomTypeDetail) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleViewClick(item)}><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleEditClick(item)}><Edit2 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-xl transition-all hover:scale-110" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4" /></Button>
      header: 'Control',
      cell: (t) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all hover:scale-110" onClick={() => { setSelectedType(t); setIsViewOpen(true); }}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-100 transition-all hover:scale-110" onClick={() => handleEditClick(t)}>
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-all hover:scale-110" onClick={() => handleDeleteClick(t.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-36',
    },
  ];

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 dark:bg-slate-950/50 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 dark:bg-slate-900/40 p-8 rounded-[2.5rem] border border-white dark:border-slate-800 shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Room Types Management" 
          description="Define luxury standards, set base pricing strategies, and manage room inventory categories."
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader
          title="Inventory Strategy"
          description="Global room classification, pricing matrix and inventory yield management"
          icon={Layers}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-lg font-black shadow-xl shadow-emerald-200 rounded-2xl transition-all active:scale-[0.98]" onClick={handleAddClick}>
            <Plus className="w-6 h-6 mr-2" /> Add Room Type
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:text-blue-600 text-lg font-black shadow-lg rounded-2xl transition-all dark:text-slate-200 dark:hover:text-blue-400" onClick={handleExport}>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handlePrintReport}>
            <Printer className="w-5 h-5 mr-2" /> Print Inventory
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
         {[
           { label: 'Total Categories', value: roomTypes.length, icon: Layers, color: 'text-blue-500', bg: 'bg-blue-50', progress: 100 },
           { label: 'Total Inventory', value: roomTypes.reduce((acc, curr) => acc + (curr.total_rooms || 0), 0), icon: ImageIcon, color: 'text-emerald-500', bg: 'bg-emerald-50', progress: 85 },
           { label: 'Avg Base Tariff', value: '₹6,450', icon: IndianRupee, color: 'text-amber-500', bg: 'bg-amber-50', progress: 70 },
           { label: 'Inventory Yield', value: '94%', icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-50', progress: 94 },
         ].map((stat) => (
           <Card key={stat.label} className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
              <CardContent className="p-5">
                 <div className={cn("p-2.5 w-10 h-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform", stat.bg)}>
                    <stat.icon className={cn("w-5 h-5", stat.color)} />
                 </div>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                 <h3 className="text-2xl font-black mt-1 text-slate-800">{stat.value}</h3>
                 <Progress value={stat.progress} className="h-1 mt-3 bg-slate-100" />
              </CardContent>
           </Card>
         ))}
      </div>

      <div className="space-y-6">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
               <div className="relative group">
                  <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                  <Input 
                    placeholder="Search by name or code..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-12 h-12 w-80 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-primary transition-all font-bold" 
                  />
               </div>
               <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl"><Filter className="w-5 h-5 text-slate-400" /></Button>
            </div>
         </div>

         <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
            <CardContent className="p-0">
                <DataTable
                  data={filteredTypes}
                  columns={columns}
                  className="border-none"
                />
            </CardContent>
         </Card>
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingType ? 'Update Strategy Identity' : 'Authorize New Room Tier'}
        description="Establish baseline pricing, capacity and stock parameters for global inventory."
        onSubmit={handleSubmit}
        submitLabel={editingType ? 'Update Records' : 'Authorize Node'}
        isLoading={isSubmitting}
        className="max-w-2xl rounded-[2rem]"
      >
        <div className="grid gap-6 py-2">
           <div className="grid grid-cols-2 gap-6">
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Category Label *</Label>
               <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g., Ultra Deluxe Suite" className="h-12 rounded-xl bg-muted/30 border-slate-100" />
             </div>
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Strategy Code *</Label>
               <Input value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} placeholder="UDS-001" className="h-12 rounded-xl bg-muted/30 border-slate-100" />
             </div>
           </div>
           <div className="grid grid-cols-3 gap-6">
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Base Occupancy</Label>
               <Input type="number" value={formData.capacity} onChange={e => setFormData({...formData, capacity: parseInt(e.target.value)})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
             </div>
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Base Tariff (₹)</Label>
               <Input type="number" value={formData.base_price} onChange={e => setFormData({...formData, base_price: parseFloat(e.target.value)})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
             </div>
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Inventory Size</Label>
               <Input type="number" value={formData.total_rooms} onChange={e => setFormData({...formData, total_rooms: parseInt(e.target.value), available_rooms: parseInt(e.target.value)})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
             </div>
           </div>
           <div className="space-y-2">
             <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Strategic Narrative</Label>
             <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Define unique selling propositions for this category..." className="bg-muted/30 rounded-xl resize-none h-28 border-slate-100" />
           </div>
        </div>
      </ModalForm>

      {/* Advanced Details Modal (EYE BUTTON) */}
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
        <DialogContent className="max-w-2xl rounded-[2.5rem] border-none shadow-2xl overflow-hidden p-0 bg-white/95 backdrop-blur-xl">
          <DialogHeader className="p-8 pb-4 border-b bg-slate-50/50">
            <div className="flex items-center gap-5">
              <div className="h-16 w-16 rounded-[1.25rem] bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-lg border border-white">
                <Layers className="h-8 w-8" />
              </div>
              <div className="flex-1">
                <DialogTitle className="text-2xl font-black text-slate-800 tracking-tighter uppercase leading-none mb-1">{selectedType?.name}</DialogTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px] font-black bg-emerald-50 text-emerald-600 border-emerald-100 px-2 py-0.5 rounded-full tracking-widest">
                    CODE: {selectedType?.code}
                  </Badge>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Maximize className="w-3 h-3" /> {selectedType?.room_size || '450 SQFT'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 text-center">Baseline Tariff</p>
                <p className="text-2xl font-black text-emerald-600 tracking-tighter">₹{selectedType?.base_price.toLocaleString()}</p>
              </div>
            </div>
          </DialogHeader>

          <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto no-scrollbar">
            {/* Occupancy Grid */}
            <div className="p-6 rounded-[2rem] bg-slate-50 border border-slate-100">
              <h5 className="font-extrabold text-[10px] text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Occupancy Matrix
              </h5>
              <div className="grid grid-cols-2 gap-3 text-sm font-semibold text-slate-600">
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
