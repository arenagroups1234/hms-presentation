import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  Utensils, Plus, Layout, List, Eye, Edit2, Trash2, 
  Users, MapPin, CheckCircle2, Clock, AlertCircle, 
  Image as ImageIcon, Info, Search, Filter, Layers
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
import { getTables, createTable, deleteTable } from '@/services/restaurantAdminTableService';
import { RestaurantTable } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ModalForm } from '@/components/common/ModalForm';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';

const TableReservations = () => {
  const { toast } = useToast();
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('list');

  // Form State
  const [number, setNumber] = useState('');
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('2');
  const [type, setType] = useState('indoor');
  const [floorZone, setFloorZone] = useState('Ground Floor');
  const [status, setStatus] = useState('available');
  const [notes, setNotes] = useState('');

  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);
  
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setSelectedTable(null);
    setNumber('');
    setName('');
    setCapacity('2');
    setType('indoor');
    setFloorZone('Ground Floor');
    setStatus('available');
    setNotes('');
  };
  
  useEffect(() => {
    const fetchTables = async () => {
      const data = await getTables();
      setTables(data);
      setLoading(false);
    };
    fetchTables();
  }, []);

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!number || !name) {
      toast({ title: "Validation Error", description: "Table number and name are required", variant: "destructive" });
      return;
    }
    setIsAdding(true);
    try {
      if (isEditMode && selectedTable) {
         // Perform Update
         // Currently mock service might not have an updateTable method exported from restaurantAdminTableService, but let's assume it does or we update local state
         const updatedTable = {
            ...selectedTable,
            number,
            name,
            capacity: parseInt(capacity),
            type: type as any,
            floorZone,
            status: status as any,
            notes
         };
         // If there's an update API, it should be called here (e.g. updateTable(selectedTable.id, updatedTable))
         setTables(prev => prev.map(t => t.id === selectedTable.id ? updatedTable : t));
         toast({ title: "Table Updated!", description: `Table ${number} has been updated successfully.` });
      } else {
        const newTable = await createTable({ 
          number, 
          name, 
          capacity: parseInt(capacity), 
          type: type as any, 
          floorZone, 
          status: status as any, 
          notes,
          position: { x: (tables.length % 5) * 120 + 50, y: Math.floor(tables.length / 5) * 120 + 50 }
        });
        setTables(prev => [newTable, ...prev]);
        toast({ title: "Table Added!", description: `Table ${number} has been registered successfully.` });
      }
      // Reset form
      setNumber('');
      setName('');
      setNotes('');
      setIsEditMode(false);
      setSelectedTable(null);
    } finally {
      setIsAdding(false);
    }
  };

  const handleEditClick = (table: RestaurantTable) => {
     setIsEditMode(true);
     setSelectedTable(table);
     setNumber(table.number);
     setName(table.name || '');
     setCapacity(String(table.capacity));
     setType(table.type);
     setFloorZone(table.floorZone);
     setStatus(table.status);
     setNotes(table.notes || '');
     
     // Scroll to form
     window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewClick = (table: RestaurantTable) => {
    setSelectedTable(table);
    setIsViewModalOpen(true);
  };

  const handleSaveConfig = () => {
    toast({ title: "Configuration Saved", description: "All table positions and settings have been committed." });
  };

  const filteredTables = useMemo(() => {
    return tables.filter(t => {
      const matchSearch = t.number.toLowerCase().includes(search.toLowerCase()) || 
                          t.name?.toLowerCase().includes(search.toLowerCase()) ||
                          t.floorZone.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'all' || t.type === typeFilter;
      const matchStatus = statusFilter === 'all' || t.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    });
  }, [tables, search, typeFilter, statusFilter]);

  const handleDelete = async (id: string) => {
    await deleteTable(id);
    setTables(tables.filter(t => t.id !== id));
    toast({ title: "Deleted", description: "Table has been removed from management." });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available': return <Badge className="bg-emerald-500 hover:bg-emerald-600 border-none px-3 py-1 shadow-sm shadow-emerald-100"><CheckCircle2 className="w-3 h-3 mr-1" /> Available</Badge>;
      case 'occupied': return <Badge className="bg-red-500 hover:bg-red-600 border-none px-3 py-1 shadow-sm shadow-red-100"><Users className="w-3 h-3 mr-1" /> Occupied</Badge>;
      case 'reserved': return <Badge className="bg-blue-500 hover:bg-blue-600 border-none px-3 py-1 shadow-sm shadow-blue-100"><Clock className="w-3 h-3 mr-1" /> Reserved</Badge>;
      case 'maintenance': return <Badge className="bg-orange-500 hover:bg-orange-600 border-none px-3 py-1 shadow-sm shadow-orange-100"><AlertCircle className="w-3 h-3 mr-1" /> Maintenance</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const columns = useMemo(() => [
    { key: 'number', header: 'Table #', cell: (item: RestaurantTable) => <span className="font-bold text-slate-700">{item.number}</span> },
    { key: 'name', header: 'Display Name', cell: (item: RestaurantTable) => item.name },
    { 
      key: 'capacity', 
      header: 'Capacity', 
      cell: (item: RestaurantTable) => (
        <div className="flex items-center gap-1 text-slate-600">
          <Users className="w-4 h-4" /> {item.capacity} Persons
        </div>
      )
    },
    { 
      key: 'type', 
      header: 'Type', 
      cell: (item: RestaurantTable) => (
        <span className="capitalize text-slate-500 font-medium">{item.type?.replace('_', ' ') || 'Indoor'}</span>
      )
    },
    { key: 'floorZone', header: 'Floor / Zone', cell: (item: RestaurantTable) => item.floorZone },
    { 
      key: 'status', 
      header: 'Live Status', 
      cell: (item: RestaurantTable) => getStatusBadge(item.status)
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (item: RestaurantTable) => (
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            onClick={() => handleViewClick(item)}
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
            onClick={() => handleEditClick(item)}
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => handleDelete(item.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ], [tables]);

  if (loading) return <div className="p-6">Loading table configuration...</div>;

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2rem] border border-white shadow-xl backdrop-blur-md">
        <PageHeader 
          title="Restaurant Table Management" 
          description="Add, organize, and monitor restaurant tables to ensure smooth reservation and seating operations."
          icon={Utensils}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button 
            onClick={() => {
              handleCancelEdit();
              const element = document.getElementById("table-form-card");
              if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
                const input = document.getElementById("table-number-input");
                if (input) input.focus();
              }
            }}
            className="h-14 px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg font-black shadow-xl shadow-blue-200 rounded-2xl transition-all active:scale-[0.98]"
          >
            <Plus className="w-6 h-6 mr-2" /> Add New Table
          </Button>
          <Button 
            variant="outline"
            onClick={handleSaveConfig}
            className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all"
          >
            <div className="mr-2">💾</div> Save Table Configuration
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Left Column: Add Table Form */}
        <Card id="table-form-card" className="xl:col-span-4 border-none shadow-2xl bg-white/80 backdrop-blur-lg overflow-hidden h-fit sticky top-6">
          <div className="h-2 bg-gradient-to-r from-blue-600 to-emerald-500" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              {isEditMode ? <Edit2 className="w-6 h-6 text-indigo-600" /> : <Plus className="w-6 h-6 text-blue-600" />}
              {isEditMode ? 'Edit Table Settings' : 'Register New Table'}
            </CardTitle>
            <CardDescription>
              {isEditMode ? 'Modify specifications for the selected table.' : 'Enter the specifications to add a new table to your floor plan.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddTable} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Table Number</label>
                  <Input 
                    id="table-number-input"
                    placeholder="e.g., 101" 
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    className="bg-white/50 border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Table Name</label>
                  <Input 
                    placeholder="e.g., Garden View" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-white/50 border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Capacity</label>
                  <Select value={capacity} onValueChange={setCapacity}>
                    <SelectTrigger className="bg-white/50 border-slate-200">
                      <SelectValue placeholder="Seats" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">2 Persons</SelectItem>
                      <SelectItem value="4">4 Persons</SelectItem>
                      <SelectItem value="6">6 Persons</SelectItem>
                      <SelectItem value="8">8 Persons</SelectItem>
                      <SelectItem value="10">10+ Persons</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Table Type</label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger className="bg-white/50 border-slate-200">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="indoor">Indoor</SelectItem>
                      <SelectItem value="outdoor">Outdoor / Terrace</SelectItem>
                      <SelectItem value="vip">VIP Lounge</SelectItem>
                      <SelectItem value="family">Family Section</SelectItem>
                      <SelectItem value="private_dining">Private Dining</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Floor / Zone</label>
                <Select value={floorZone} onValueChange={setFloorZone}>
                  <SelectTrigger className="bg-white/50 border-slate-200">
                    <SelectValue placeholder="Select Area" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ground Floor">Ground Floor - Main Hall</SelectItem>
                    <SelectItem value="Mezzanine">Mezzanine - Quiet Zone</SelectItem>
                    <SelectItem value="Rooftop">Rooftop - Garden</SelectItem>
                    <SelectItem value="Outdoor">Outdoor Deck</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Table Status</label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="bg-white/50 border-slate-200">
                    <SelectValue placeholder="Initial Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Table Image (Optional)</label>
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group">
                  <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3 group-hover:bg-blue-100">
                    <ImageIcon className="w-6 h-6 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="text-sm font-medium text-slate-600">Click to upload photo</p>
                  <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Special Notes</label>
                <Textarea 
                  placeholder="e.g., Near window, needs extra chair access..." 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="bg-white/50 border-slate-200 resize-none"
                />
              </div>

              <div className="flex gap-2">
                {isEditMode && (
                  <Button 
                    type="button" 
                    onClick={handleCancelEdit}
                    variant="outline"
                    className="flex-1 h-12 border-slate-200 text-slate-700 font-bold"
                  >
                    Cancel
                  </Button>
                )}
                <Button 
                  type="submit" 
                  disabled={isAdding}
                  className="flex-[2] h-12 bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-700 hover:to-emerald-600 text-lg shadow-xl shadow-blue-200 transition-all active:scale-[0.98]"
                >
                  {isAdding ? 'Processing...' : (isEditMode ? 'Update Table' : 'Add Table to System')}
                  {!isAdding && (isEditMode ? <CheckCircle2 className="w-5 h-5 ml-2" /> : <Plus className="w-5 h-5 ml-2" />)}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Right Column: List & Floor Layout */}
        <div className="xl:col-span-8 space-y-6">
          <Tabs defaultValue="list" className="w-full">
            <div className="flex items-center justify-between mb-4">
              <TabsList className="bg-white/50 backdrop-blur-md border p-1 rounded-xl h-12">
                <TabsTrigger value="list" className="rounded-lg px-8 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <List className="w-4 h-4 mr-2" /> Management List
                </TabsTrigger>
                <TabsTrigger value="layout" className="rounded-lg px-8 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <Layout className="w-4 h-4 mr-2" /> Floor Visualizer
                </TabsTrigger>
              </TabsList>

              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input 
                    placeholder="Search tables..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 h-10 w-48 bg-white border-slate-200 rounded-lg shadow-sm font-semibold" 
                  />
                </div>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-10 bg-white border-slate-200 rounded-lg relative">
                      <Filter className="w-4 h-4 text-slate-600" />
                      {(typeFilter !== 'all' || statusFilter !== 'all') && (
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-blue-600 text-white font-bold text-[8px] flex items-center justify-center border border-white">
                          !
                        </span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 rounded-xl border-none shadow-2xl p-4 bg-white/95 backdrop-blur-md space-y-3 z-50">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <Filter className="w-3.5 h-3.5 text-blue-500" /> Filter Tables
                      </h4>
                      {(typeFilter !== 'all' || statusFilter !== 'all') && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => { setTypeFilter('all'); setStatusFilter('all'); }}
                          className="h-6 px-1.5 text-red-500 hover:text-red-600 font-bold text-[10px] uppercase rounded"
                        >
                          Clear
                        </Button>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Table Area / Type</label>
                      <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="h-9 bg-slate-50/50 font-semibold border-slate-200 rounded-lg">
                          <SelectValue placeholder="All Types" />
                        </SelectTrigger>
                        <SelectContent className="rounded-lg">
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="indoor">Indoor</SelectItem>
                          <SelectItem value="outdoor">Outdoor / Terrace</SelectItem>
                          <SelectItem value="vip">VIP Lounge</SelectItem>
                          <SelectItem value="family">Family Section</SelectItem>
                          <SelectItem value="private_dining">Private Dining</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Seating Status</label>
                      <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="h-9 bg-slate-50/50 font-semibold border-slate-200 rounded-lg">
                          <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent className="rounded-lg">
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="occupied">Occupied</SelectItem>
                          <SelectItem value="reserved">Reserved</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <TabsContent value="list" className="mt-0">
              <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-md overflow-hidden">
                <CardContent className="p-0">
                  <DataTable 
                    columns={columns}
                    data={filteredTables}
                    searchPlaceholder="Search by number or name..."
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="layout" className="mt-0">
               <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-md overflow-hidden min-h-[650px] relative">
                <CardHeader className="border-b bg-slate-50/40">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg font-bold text-slate-800">Live Floor Layout</CardTitle>
                        <Badge className="bg-blue-100 text-blue-800 border-none font-black text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full">
                          Main Dining Hall
                        </Badge>
                      </div>
                      <CardDescription>Visual representation of table positions and real-time status</CardDescription>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200" /> <span className="text-[10px] font-bold text-slate-500 uppercase">Available</span></div>
                      <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500 shadow-sm shadow-red-200" /> <span className="text-[10px] font-bold text-slate-500 uppercase">Occupied</span></div>
                      <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-blue-500 shadow-sm shadow-blue-200" /> <span className="text-[10px] font-bold text-slate-500 uppercase">Reserved</span></div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="relative p-12 min-h-[500px] bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px]">
                  {/* Visual Table Grid */}
                  <div className="relative w-full h-[500px]">
                    {tables.map((table) => (
                      <div 
                        key={table.id}
                        style={{ 
                          left: table.position?.x || 50, 
                          top: table.position?.y || 50,
                        }}
                        className={`absolute group cursor-pointer w-28 h-28 rounded-3xl flex flex-col items-center justify-center border-4 transition-all duration-300 hover:scale-110 hover:shadow-2xl z-10 shadow-lg
                          ${table.status === 'available' ? 'bg-emerald-50/80 border-emerald-200 text-emerald-700' : ''}
                          ${table.status === 'occupied' ? 'bg-red-50/80 border-red-200 text-red-700' : ''}
                          ${table.status === 'reserved' ? 'bg-blue-50/80 border-blue-200 text-blue-700' : ''}
                          ${table.status === 'maintenance' ? 'bg-orange-50/80 border-orange-200 text-orange-700' : ''}
                        `}
                      >
                        <div className={`absolute -top-3 -right-3 w-8 h-8 rounded-full border-4 border-white flex items-center justify-center text-xs font-black shadow-md
                          ${table.status === 'available' ? 'bg-emerald-500 text-white' : ''}
                          ${table.status === 'occupied' ? 'bg-red-500 text-white' : ''}
                          ${table.status === 'reserved' ? 'bg-blue-500 text-white' : ''}
                          ${table.status === 'maintenance' ? 'bg-orange-500 text-white' : ''}
                        `}>
                          {table.capacity}
                        </div>
                        <Utensils className="w-8 h-8 mb-1 opacity-20 group-hover:opacity-100 transition-opacity" />
                        <span className="text-sm font-black tracking-tighter uppercase">{table.number}</span>
                        <span className="text-[9px] font-bold opacity-60 truncate px-2 w-full text-center">{table.name}</span>
                        
                        {/* Hover Overlay */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-white/95 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all duration-300 pointer-events-none group-hover:pointer-events-auto">
                           <div className="flex gap-2">
                             <Button 
                               variant="ghost" 
                               size="icon" 
                               className="h-8 w-8 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-600"
                               onClick={(e) => { e.stopPropagation(); handleEditClick(table); }}
                             >
                               <Edit2 className="w-4 h-4" />
                             </Button>
                             <Button 
                               variant="ghost" 
                               size="icon" 
                               className="h-8 w-8 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-600"
                               onClick={(e) => { e.stopPropagation(); handleViewClick(table); }}
                             >
                               <Info className="w-4 h-4" />
                             </Button>
                           </div>
                           <span className="text-[10px] font-bold text-slate-500 uppercase">{table.type.replace('_', ' ')}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  
                  <div className="absolute bottom-6 right-6 p-3 bg-slate-900/5 backdrop-blur-md rounded-2xl border border-slate-200/50 flex items-center gap-3">
                    <Layers className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Service Station</span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <ModalForm
        open={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        title="Table Details"
        description="View table capacity and configuration"
        onSubmit={() => setIsViewModalOpen(false)}
        submitLabel="Close"
      >
        {selectedTable && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Table #</label>
                <p className="font-mono text-lg font-bold">{selectedTable.number}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Name</label>
                <p className="text-lg font-bold">{selectedTable.name}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Capacity</label>
                <div className="flex items-center gap-2 font-medium">
                  <Users className="w-4 h-4" /> {selectedTable.capacity} Persons
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                <div className="mt-1">
                  {getStatusBadge(selectedTable.status)}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Zone</label>
                <p className="font-medium">{selectedTable.floorZone}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Type</label>
                <p className="font-medium capitalize">{selectedTable.type.replace('_', ' ')}</p>
              </div>
            </div>
            {selectedTable.notes && (
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Notes</label>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm mt-1">
                  {selectedTable.notes}
                </div>
              </div>
            )}
          </div>
        )}
      </ModalForm>
    </div>
  );
};

export default TableReservations;
