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
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handlePrintReport}>
            <Printer className="w-5 h-5 mr-2" /> Print Inventory
          </Button>
        </div>
      </div>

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
            <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50 space-y-3">
              <h5 className="font-extrabold text-[10px] text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Inventory Distribution
              </h5>
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                  <span>Available: {selectedType?.available_rooms} Rooms</span>
                  <span>Total: {selectedType?.total_rooms} Rooms</span>
                </div>
                <Progress 
                  value={selectedType?.total_rooms ? (selectedType.available_rooms! / selectedType.total_rooms!) * 100 : 0} 
                  className="h-2 bg-emerald-100" 
                />
              </div>
            </div>

            {/* Description */}
            {selectedType?.description && (
              <div className="space-y-2">
                <h5 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Description</h5>
                <p className="text-sm text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100 font-medium leading-relaxed">{selectedType.description}</p>
              </div>
            )}

            {/* Amenities */}
            {selectedType?.amenities && selectedType.amenities.length > 0 && (
              <div className="space-y-3">
                <h5 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Category Amenities</h5>
                <div className="flex flex-wrap gap-2">
                  {selectedType.amenities.map(a => (
                    <Badge key={a.id} variant="secondary" className="px-2.5 py-1 text-slate-600 font-semibold rounded-lg bg-slate-100 border-none hover:bg-slate-200 transition-colors">
                      {a.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="p-6 pt-4 border-t bg-slate-50/30">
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
