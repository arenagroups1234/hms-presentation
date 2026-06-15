import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  UtensilsCrossed, Plus, Search, Filter, Eye, Printer, ChefHat, 
  Clock, CheckCircle2, AlertCircle, TrendingUp, BarChart3, 
  ShoppingBag, Zap, CreditCard, Hotel, Truck, MoreVertical,
  ChevronRight, ArrowUpRight, History, Calendar
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getOrders, updateOrderStatus } from '@/services/restaurantAdminOrderService';
import { Order } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

const RestaurantOrders = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await getOrders();
      setOrders(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (id: string, status: Order['status']) => {
    await updateOrderStatus(id, status);
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    toast({ 
      title: "Status Updated", 
      description: `Order is now ${status.toUpperCase()}` 
    });
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = 
        o.customerName?.toLowerCase().includes(search.toLowerCase()) || 
        o.kotNumber.toLowerCase().includes(search.toLowerCase());
      
      const matchesTab = activeTab === 'all' || o.type === activeTab;
      
      return matchesSearch && matchesTab;
    });
  }, [orders, search, activeTab]);

  const getOrderTypeIcon = (type: Order['type']) => {
    switch (type) {
      case 'dine_in': return <UtensilsCrossed className="w-3 h-3" />;
      case 'room_service': return <Hotel className="w-3 h-3" />;
      case 'takeaway': return <ShoppingBag className="w-3 h-3" />;
      case 'online': return <Truck className="w-3 h-3" />;
      default: return null;
    }
  };

  const columns = useMemo(() => [
    { 
      key: 'id', 
      header: 'Order Details', 
      cell: (item: Order) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-500 text-xs shadow-inner">
            #{item.kotNumber.split('-')[1]}
          </div>
          <div>
            <div className="font-extrabold text-slate-800 flex items-center gap-2 text-sm uppercase">
              {item.customerName || 'Walk-in'}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
               {getOrderTypeIcon(item.type)} {item.type.replace('_', ' ').toUpperCase()}
               {item.tableNumber && <span> • TABLE {item.tableNumber}</span>}
               {item.roomNumber && <span> • ROOM {item.roomNumber}</span>}
            </div>
          </div>
        </div>
      )
    },
    { 
      key: 'items', 
      header: 'Order Items', 
      cell: (item: Order) => (
        <div className="max-w-[200px]">
          <p className="text-xs font-bold text-slate-600 truncate">
            {item.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
          </p>
          <span className="text-[10px] text-slate-400 font-medium italic">{item.items[0]?.notes || 'No special instructions'}</span>
        </div>
      )
    },
    { 
      key: 'totalAmount', 
      header: 'Amount', 
      cell: (item: Order) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-900">₹{item.totalAmount}</span>
          <Badge variant="outline" className={`text-[8px] h-4 font-black border-none p-0 ${item.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-orange-500'}`}>
            {item.paymentStatus.toUpperCase()}
          </Badge>
        </div>
      )
    },
    { 
      key: 'status', 
      header: 'Order Status', 
      cell: (item: Order) => (
        <Badge className={`
          px-3 py-1 rounded-lg border-none shadow-sm font-black text-[10px] uppercase
          ${item.status === 'pending' ? 'bg-orange-100 text-orange-600' : ''}
          ${item.status === 'preparing' ? 'bg-blue-100 text-blue-600 animate-pulse' : ''}
          ${item.status === 'ready' ? 'bg-emerald-100 text-emerald-600' : ''}
          ${item.status === 'completed' ? 'bg-slate-100 text-slate-600' : ''}
          ${item.status === 'cancelled' ? 'bg-red-100 text-red-600' : ''}
        `}>
          {item.status}
        </Badge>
      )
    },
    { 
      key: 'createdAt', 
      header: 'Time Info', 
      cell: (item: Order) => (
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-600">{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <div className="flex items-center gap-1 text-[9px] font-black text-slate-400">
             <Clock className="w-2.5 h-2.5" /> {item.estimatedTime} MIN EST.
          </div>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Control',
      cell: (item: Order) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 hover:bg-blue-50 rounded-xl transition-all hover:scale-110"><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-600 hover:bg-slate-50 rounded-xl transition-all hover:scale-110"><Printer className="w-4 h-4" /></Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:bg-slate-50 rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-xl border-none shadow-2xl">
              <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'preparing')} className="font-bold text-xs"><ChefHat className="w-4 h-4 mr-2" /> Start Prep</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'ready')} className="font-bold text-xs"><CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500" /> Mark Ready</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'completed')} className="font-bold text-xs text-blue-600">Serve Order</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'cancelled')} className="font-bold text-xs text-red-600">Cancel Order</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    }
  ], [orders]);

  if (loading) return <div className="p-12 flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" /></div>;

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Restaurant Orders Management" 
          description="Track kitchen operations, manage customer orders, and monitor daily restaurant revenue from a single dashboard."
          icon={UtensilsCrossed}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button 
            onClick={() => toast({ title: "POS Interface Required", description: "Direct order entry is handled via the terminal." })}
            className="h-14 px-8 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-lg font-black shadow-xl shadow-blue-200 rounded-2xl transition-all active:scale-[0.98]"
          >
            <Plus className="w-6 h-6 mr-2" /> New Order
          </Button>
          <Button 
            variant="outline" 
            onClick={() => toast({ title: "Generating Report...", description: "Compiling today's kitchen performance data." })}
            className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-blue-500 hover:text-blue-600 text-lg font-black shadow-lg rounded-2xl transition-all"
          >
            <History className="w-5 h-5 mr-2" /> View Reports
          </Button>
        </div>
      </div>

      {/* Real-time Tracking Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'blue' },
          { label: 'Pending', value: orders.filter(o => o.status === 'pending').length, icon: Clock, color: 'orange' },
          { label: 'Preparing', value: orders.filter(o => o.status === 'preparing').length, icon: ChefHat, color: 'indigo' },
          { label: 'Ready', value: orders.filter(o => o.status === 'ready').length, icon: CheckCircle2, color: 'emerald' },
          { label: 'Completed', value: orders.filter(o => o.status === 'completed').length, icon: UtensilsCrossed, color: 'slate' },
          { label: 'Daily Revenue', value: `₹${orders.reduce((s, o) => s + o.totalAmount, 0).toLocaleString()}`, icon: TrendingUp, color: 'emerald', isRevenue: true },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
             <CardContent className="p-5">
                <div className={`p-2 w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                   <stat.icon className={`w-5 h-5 text-slate-600`} />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <h3 className={`text-xl font-black mt-1 ${stat.isRevenue ? 'text-emerald-600' : 'text-slate-800'}`}>{stat.value}</h3>
             </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        {/* Orders Console */}
        <div className="xl:col-span-8 space-y-8">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
                <TabsList className="bg-white/80 backdrop-blur-md border-2 border-white p-1.5 rounded-2xl shadow-xl h-14 overflow-x-auto min-w-max no-scrollbar">
                  <TabsTrigger value="all" className="rounded-xl px-8 font-black text-xs uppercase data-[state=active]:bg-slate-900 data-[state=active]:text-white">Live Monitor</TabsTrigger>
                  <TabsTrigger value="dine_in" className="rounded-xl px-8 font-black text-xs uppercase data-[state=active]:bg-slate-900 data-[state=active]:text-white flex gap-2"><UtensilsCrossed className="w-3.5 h-3.5" /> Dine-In</TabsTrigger>
                  <TabsTrigger value="room_service" className="rounded-xl px-8 font-black text-xs uppercase data-[state=active]:bg-slate-900 data-[state=active]:text-white flex gap-2"><Hotel className="w-3.5 h-3.5" /> Room Svc</TabsTrigger>
                  <TabsTrigger value="takeaway" className="rounded-xl px-8 font-black text-xs uppercase data-[state=active]:bg-slate-900 data-[state=active]:text-white flex gap-2"><ShoppingBag className="w-3.5 h-3.5" /> Takeaway</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="flex items-center gap-3">
                 <div className="relative group">
                    <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                    <Input 
                      placeholder="Search KOT / Customer..." 
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-12 h-12 w-64 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-blue-500 transition-all font-bold" 
                    />
                 </div>
                 <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl"><Filter className="w-5 h-5" /></Button>
              </div>
           </div>

           <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
              <CardContent className="p-0">
                  <DataTable 
                    columns={columns}
                    data={filteredOrders}
                    searchPlaceholder="Filter live orders..."
                  />
              </CardContent>
           </Card>
        </div>

        {/* Kitchen KOT Panel */}
        <div className="xl:col-span-4 space-y-6">
           <Card className="border-none shadow-2xl bg-slate-900 text-white overflow-hidden rounded-[2.5rem]">
              <CardHeader className="bg-white/5 border-b border-white/5 pb-4">
                 <div className="flex items-center justify-between">
                    <CardTitle className="text-xl font-black flex items-center gap-3">
                       <Zap className="w-6 h-6 text-orange-400 fill-orange-400" /> KOT WORKFLOW
                    </CardTitle>
                    <Badge className="bg-orange-500 text-white border-none font-black text-[10px]">LIVE FEED</Badge>
                 </div>
              </CardHeader>
              <CardContent className="p-0 max-h-[700px] overflow-y-auto scrollbar-hide">
                 <div className="divide-y divide-white/5">
                    {orders.filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).slice(0, 8).map((kot) => (
                       <div key={kot.id} className="p-5 hover:bg-white/5 transition-colors cursor-pointer group">
                          <div className="flex justify-between items-start mb-3">
                             <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                   <span className="font-black text-xs text-orange-400">{kot.kotNumber}</span>
                                   <span className="text-[10px] font-bold text-slate-500">EST. {kot.estimatedTime}M</span>
                                </div>
                                <h4 className="font-black text-sm uppercase">{kot.customerName}</h4>
                             </div>
                             <div className="flex flex-col items-end">
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${kot.status === 'ready' ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-300'}`}>
                                   {kot.status.toUpperCase()}
                                </span>
                                <span className="text-[9px] font-bold text-slate-500 mt-1">{new Date(kot.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                             </div>
                          </div>
                          
                          <div className="space-y-1.5 mb-4">
                             {kot.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between text-xs font-bold text-slate-400 group-hover:text-slate-200">
                                   <span>{item.quantity}x {item.name}</span>
                                   {item.notes && <span className="text-orange-400/80 text-[10px] italic">★ {item.notes}</span>}
                                </div>
                             ))}
                          </div>

                          <div className="flex gap-2">
                             <Button size="sm" className="flex-1 h-8 bg-blue-600 hover:bg-blue-700 text-[10px] font-black uppercase rounded-lg">Update Prep</Button>
                             <Button size="sm" variant="outline" className="h-8 border-white/10 hover:bg-white/10 text-[10px] font-black uppercase rounded-lg">Details</Button>
                          </div>
                       </div>
                    ))}
                 </div>
              </CardContent>
              <div className="p-6 bg-white/5 border-t border-white/5">
                  <Button className="w-full h-12 bg-white text-slate-900 hover:bg-slate-100 font-black rounded-xl uppercase tracking-widest text-xs">
                     View Kitchen Dashboard <ArrowUpRight className="w-4 h-4 ml-2" />
                  </Button>
              </div>
           </Card>

           {/* Quick Analytics Card */}
           <Card className="border-none shadow-2xl bg-gradient-to-br from-emerald-600 to-teal-800 text-white rounded-[2.5rem] overflow-hidden">
              <CardContent className="p-8">
                 <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md"><BarChart3 className="w-6 h-6" /></div>
                    <div>
                       <h4 className="font-black text-sm uppercase tracking-tighter">Kitchen Efficiency</h4>
                       <p className="text-[10px] text-emerald-100 font-bold">AVG. PREP TIME: 14.2 MIN</p>
                    </div>
                 </div>
                 <div className="space-y-4">
                    <div className="space-y-2">
                       <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                          <span>Peak Period Prep</span>
                          <span>85%</span>
                       </div>
                       <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-white shadow-[0_0_10px_white]" style={{ width: '85%' }} />
                       </div>
                    </div>
                    <p className="text-[10px] font-medium leading-relaxed opacity-80 italic text-center pt-2">
                       "Order volume is 12% higher than yesterday. Kitchen performance remains optimal."
                    </p>
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
};

export default RestaurantOrders;
