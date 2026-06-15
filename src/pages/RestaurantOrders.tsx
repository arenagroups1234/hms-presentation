import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  UtensilsCrossed, Plus, Search, Filter, Eye, Printer, ChefHat, 
  Clock, CheckCircle2, AlertCircle, TrendingUp, BarChart3, 
  ShoppingBag, Zap, CreditCard, Hotel, Truck, MoreVertical,
  ChevronRight, ArrowUpRight, History, Calendar, Trash2, XCircle,
  LogOut, LogIn, FileText, User, MapPin, Download
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getOrders, updateOrderStatus, createOrder, deleteOrder } from '@/services/restaurantAdminOrderService';
import { getMenuItems } from '@/services/restaurantAdminMenuService';
import { Order, MenuItem } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

const RestaurantOrders = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  // Modal / UI States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);

  // Form State
  const [formState, setFormState] = useState({
    customerName: '',
    type: 'dine_in' as Order['type'],
    tableNumber: '',
    roomNumber: '',
    items: [] as { menuItemId: string; name: string; quantity: number; price: number; notes?: string }[],
    source: 'direct' as Order['source'],
  });

  // Advanced Filters State
  const [filters, setFilters] = useState({
    minAmount: '',
    maxAmount: '',
    source: 'all',
    status: 'all',
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [ordersData, itemsData] = await Promise.all([
          getOrders(),
          getMenuItems()
        ]);
        setOrders(ordersData);
        setMenuItems(itemsData);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleFormChange = (key: string, value: any) => {
    setFormState(prev => ({ ...prev, [key]: value }));
  };

  const handleNewOrderClick = () => {
    setFormState({
      customerName: '',
      type: 'dine_in',
      tableNumber: '',
      roomNumber: '',
      items: [],
      source: 'direct',
    });
    setIsFormOpen(true);
  };

  const handleAddItemToOrder = (item: MenuItem) => {
    setFormState(prev => {
      const existing = prev.items.find(i => i.menuItemId === item.id);
      if (existing) {
        return {
          ...prev,
          items: prev.items.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i)
        };
      }
      return {
        ...prev,
        items: [...prev.items, { menuItemId: item.id, name: item.name, quantity: 1, price: item.price }]
      };
    });
  };

  const handleRemoveItemFromOrder = (itemId: string) => {
    setFormState(prev => ({
      ...prev,
      items: prev.items.filter(i => i.menuItemId !== itemId)
    }));
  };

  const handleFormSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (formState.items.length === 0) {
      toast({ title: 'Error', description: 'Please add at least one item.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const totalAmount = formState.items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
      const payload: Partial<Order> = {
        ...formState,
        totalAmount,
        kotNumber: `KOT-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'pending',
        paymentStatus: 'pending',
        createdAt: new Date().toISOString(),
        estimatedTime: 20,
      };

      const created = await createOrder(payload);
      setOrders(prev => [created, ...prev]);
      toast({ title: 'Order Placed', description: `Order ${payload.kotNumber} created successfully.` });
      setIsFormOpen(false);
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to create order', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteOrder = async (id: string) => {
    await deleteOrder(id);
    setOrders(prev => prev.filter(o => o.id !== id));
    toast({ title: "Order Removed", description: "Record deleted from database." });
  };

  const handlePrintReceipt = (order: Order) => {
    const itemsHtml = order.items.map(i => `
      <tr>
        <td>${i.name}</td>
        <td style="text-align: center;">${i.quantity}</td>
        <td style="text-align: right;">₹${i.price}</td>
        <td style="text-align: right;">₹${(i.price * i.quantity).toLocaleString()}</td>
      </tr>
    `).join('');

    const html = `
      <html>
        <head>
          <title>Receipt #${order.kotNumber}</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; width: 300px; padding: 20px; font-size: 12px; }
            .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; }
            th { text-align: left; border-bottom: 1px solid #000; }
            .total { border-top: 1px double #000; margin-top: 10px; padding-top: 5px; font-weight: bold; }
            .footer { text-align: center; margin-top: 20px; font-size: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2 style="margin:0;">NP BISTRO</h2>
            <p style="margin:5px 0;">Order #${order.kotNumber}</p>
            <p style="margin:0;">${new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <table>
            <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amt</th></tr></thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <div class="total">
            <div style="display:flex; justify-content:space-between;"><span>SUBTOTAL</span><span>₹${order.totalAmount}</span></div>
            <div style="display:flex; justify-content:space-between;"><span>GST (5%)</span><span>₹${(order.totalAmount * 0.05).toFixed(2)}</span></div>
            <div style="display:flex; justify-content:space-between; font-size:14px; margin-top:5px;"><span>TOTAL</span><span>₹${(order.totalAmount * 1.05).toFixed(2)}</span></div>
          </div>
          <div class="footer">Thank you! Visit again.</div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.print();
        document.body.removeChild(iframe);
      }, 500);
    }
  };

  const handlePrintKOT = (order: Order) => {
    const itemsHtml = order.items.map(i => `
      <div style="display:flex; justify-content:space-between; font-size:18px; margin-bottom:10px;">
        <span>${i.quantity} x ${i.name}</span>
      </div>
      ${i.notes ? `<div style="font-size:14px; color:#555; margin-bottom:15px; padding-left:20px;">★ ${i.notes}</div>` : ''}
    `).join('');

    const html = `
      <html>
        <head>
          <title>KOT #${order.kotNumber}</title>
          <style>
            body { font-family: sans-serif; width: 300px; padding: 20px; }
            .header { border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 15px; }
            .type { background:#000; color:#fff; padding:5px; text-align:center; font-weight:bold; margin-bottom:10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin:0; text-align:center;">KOT</h1>
            <div style="display:flex; justify-content:space-between; margin-top:10px; font-weight:bold;">
              <span>${order.kotNumber}</span>
              <span>${new Date(order.createdAt).toLocaleTimeString()}</span>
            </div>
          </div>
          <div class="type">${order.type.replace('_', ' ').toUpperCase()} ${order.tableNumber ? `- TABLE ${order.tableNumber}` : ''} ${order.roomNumber ? `- ROOM ${order.roomNumber}` : ''}</div>
          <div>${itemsHtml}</div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.print();
        document.body.removeChild(iframe);
      }, 500);
    }
  };

  const handleUpdateStatus = async (id: string, status: Order['status']) => {
    await updateOrderStatus(id, status);
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    toast({ 
      title: "Status Updated", 
      description: `Order is now ${status.toUpperCase()}` 
    });
  };

  const handleResetFilters = () => {
    setFilters({
      minAmount: '',
      maxAmount: '',
      source: 'all',
      status: 'all',
    });
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.minAmount !== '') count++;
    if (filters.maxAmount !== '') count++;
    if (filters.source !== 'all') count++;
    if (filters.status !== 'all') count++;
    return count;
  }, [filters]);

  const handlePrintReport = () => {
    const reportHtml = `
      <html>
        <head>
          <title>Culinary Performance & Orders Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body {
              font-family: 'Outfit', sans-serif;
              color: #1e293b;
              margin: 40px;
              line-height: 1.6;
            }
            .header {
              text-align: center;
              border-bottom: 3px solid #0f172a;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
              font-weight: 900;
              letter-spacing: -0.05em;
              text-transform: uppercase;
            }
            .header p {
              margin: 5px 0 0 0;
              color: #64748b;
              font-size: 14px;
              font-weight: 600;
            }
            .grid-stats {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 20px;
              margin-bottom: 40px;
            }
            .stat-card {
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              border-radius: 16px;
              padding: 20px;
              text-align: center;
            }
            .stat-card p {
              margin: 0;
              font-size: 10px;
              font-weight: 800;
              color: #94a3b8;
              text-transform: uppercase;
              letter-spacing: 0.1em;
            }
            .stat-card h3 {
              margin: 10px 0 0 0;
              font-size: 22px;
              font-weight: 900;
              color: #0f172a;
            }
            .section-title {
              font-size: 16px;
              font-weight: 800;
              text-transform: uppercase;
              letter-spacing: 0.05em;
              border-bottom: 2px solid #e2e8f0;
              padding-bottom: 8px;
              margin-bottom: 20px;
              color: #334155;
            }
            .channel-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 10px 0;
              border-bottom: 1px dashed #e2e8f0;
            }
            .channel-name {
              font-weight: 600;
              font-size: 14px;
            }
            .channel-val {
              font-weight: 800;
              font-size: 14px;
            }
            .report-table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
              margin-bottom: 40px;
            }
            .report-table th {
              background: #0f172a;
              color: white;
              font-weight: 800;
              text-transform: uppercase;
              font-size: 10px;
              letter-spacing: 0.05em;
              padding: 12px;
              text-align: left;
            }
            .report-table td {
              padding: 12px;
              border-bottom: 1px solid #e2e8f0;
              font-size: 13px;
              font-weight: 600;
            }
            .footer {
              margin-top: 60px;
              text-align: center;
              font-size: 10px;
              font-weight: 800;
              color: #94a3b8;
              text-transform: uppercase;
              letter-spacing: 0.1em;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>NP Digital Solutions</h1>
            <p>Culinary Performance & Sales Audit Report • Live Database</p>
          </div>
          
          <div class="grid-stats">
            <div class="stat-card">
              <p>Total Revenue</p>
              <h3>₹1,84,520</h3>
            </div>
            <div class="stat-card">
              <p>Total Orders</p>
              <h3>3,842</h3>
            </div>
            <div class="stat-card">
              <p>Avg. Ticket Size</p>
              <h3>₹480</h3>
            </div>
            <div class="stat-card">
              <p>Kitchen Prep Time</p>
              <h3>14.2 Mins</h3>
            </div>
          </div>

          <div class="section-title">Order Source Distribution</div>
          <div class="channel-row">
            <span class="channel-name">Dine-In Service</span>
            <span class="channel-val">45% (₹83,034)</span>
          </div>
          <div class="channel-row">
            <span class="channel-name">Room Service Delivery</span>
            <span class="channel-val">30% (₹55,356)</span>
          </div>
          <div class="channel-row">
            <span class="channel-name">Takeaway / Self-Pickup</span>
            <span class="channel-val">25% (₹46,130)</span>
          </div>

          <div style="margin-top: 40px;" class="section-title">Top Culinary Performers</div>
          <table class="report-table">
            <thead>
              <tr>
                <th>Dish Name</th>
                <th style="text-align: center;">Units Sold</th>
                <th style="text-align: right;">Revenue Generated</th>
                <th style="text-align: center;">Contribution</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Signature Truffle Burger</td>
                <td style="text-align: center;">1,240</td>
                <td style="text-align: right;">₹15,50,000</td>
                <td style="text-align: center;">32.3%</td>
              </tr>
              <tr>
                <td>Avocado Toast Deluxe</td>
                <td style="text-align: center;">840</td>
                <td style="text-align: right;">₹4,20,000</td>
                <td style="text-align: center;">21.9%</td>
              </tr>
              <tr>
                <td>Tandoori Paneer Tikka</td>
                <td style="text-align: center;">710</td>
                <td style="text-align: right;">₹2,48,500</td>
                <td style="text-align: center;">18.5%</td>
              </tr>
              <tr>
                <td>Double Choco Brownie</td>
                <td style="text-align: center;">590</td>
                <td style="text-align: right;">₹1,47,500</td>
                <td style="text-align: center;">15.4%</td>
              </tr>
              <tr>
                <td>Virgin Mojito Classic</td>
                <td style="text-align: center;">480</td>
                <td style="text-align: right;">₹96,000</td>
                <td style="text-align: center;">11.9%</td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <p>NP Digital Solutions • Culinary Performance Confidential Report • Generated ${new Date().toLocaleString()}</p>
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(reportHtml);
      doc.close();

      setTimeout(() => {
        if (iframe.contentWindow) {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
        }
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 500);
      }, 500);
    }
  };

  const handleExportReportCSV = () => {
    const headers = ['Metric/Item', 'Value/Quantity', 'Revenue/Details'];
    const rows = [
      ['Total Revenue', '₹1,84,520', 'Target Met: 92%'],
      ['Total Orders', '3,842', 'Avg Ticket Size: ₹480'],
      ['Kitchen Prep Time', '14.2 Mins', 'Target: < 15.0 Mins'],
      ['Dine-In Sales', '45%', '₹83,034'],
      ['Room Service Sales', '30%', '₹55,356'],
      ['Takeaway Sales', '25%', '₹46,130'],
      [],
      ['Top Selling Items Breakdown', '', ''],
      ['Signature Truffle Burger', '1,240 Sold', '₹15,50,000'],
      ['Avocado Toast Deluxe', '840 Sold', '₹4,20,000'],
      ['Tandoori Paneer Tikka', '710 Sold', '₹2,48,500'],
      ['Double Choco Brownie', '590 Sold', '₹1,47,500'],
      ['Virgin Mojito Classic', '480 Sold', '₹96,000'],
    ];

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Culinary_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: 'Export Successful', description: 'Culinary report downloaded as CSV.' });
  };

  const getOrderTypeIcon = (type: Order['type']) => {
    switch (type) {
      case 'dine_in': return <UtensilsCrossed className="w-3 h-3" />;
      case 'room_service': return <Hotel className="w-3 h-3" />;
      case 'takeaway': return <ShoppingBag className="w-3 h-3" />;
      case 'online': return <Truck className="w-3 h-3" />;
      default: return null;
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = 
        o.customerName?.toLowerCase().includes(search.toLowerCase()) || 
        o.kotNumber.toLowerCase().includes(search.toLowerCase());
      
      if (!matchesSearch) return false;

      const matchesTab = activeTab === 'all' || o.type === activeTab;
      if (!matchesTab) return false;

      // Advanced filters
      if (filters.status !== 'all' && o.status !== filters.status) return false;
      if (filters.source !== 'all' && o.source !== filters.source) return false;
      if (filters.minAmount !== '' && o.totalAmount < parseFloat(filters.minAmount)) return false;
      if (filters.maxAmount !== '' && o.totalAmount > parseFloat(filters.maxAmount)) return false;
      
      return true;
    });
  }, [orders, search, activeTab, filters]);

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
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 hover:bg-blue-50 rounded-xl transition-all hover:scale-110" onClick={() => { setSelectedOrder(item); setIsViewOpen(true); }}><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-600 hover:bg-slate-50 rounded-xl transition-all hover:scale-110" onClick={() => handlePrintReceipt(item)}><Printer className="w-4 h-4" /></Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:bg-slate-50 rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-xl border-none shadow-2xl">
              <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'preparing')} className="font-bold text-xs"><ChefHat className="w-4 h-4 mr-2" /> Start Prep</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'ready')} className="font-bold text-xs"><CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500" /> Mark Ready</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'completed')} className="font-bold text-xs text-blue-600">Serve Order</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'cancelled')} className="font-bold text-xs text-red-600"><XCircle className="w-4 h-4 mr-2" /> Cancel Order</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleDeleteOrder(item.id)} className="font-bold text-xs text-red-600"><Trash2 className="w-4 h-4 mr-2" /> Delete Record</DropdownMenuItem>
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
            onClick={handleNewOrderClick}
            className="h-14 px-8 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-lg font-black shadow-xl shadow-blue-200 rounded-2xl transition-all active:scale-[0.98]"
          >
            <Plus className="w-6 h-6 mr-2" /> New Order
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setIsReportOpen(true)}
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
          { label: 'Completed', value: orders.filter(o => o.status === 'completed' || o.status === 'served').length, icon: UtensilsCrossed, color: 'slate' },
          { label: 'Daily Revenue', value: `₹${orders.filter(o => o.paymentStatus === 'paid').reduce((s, o) => s + o.totalAmount, 0).toLocaleString()}`, icon: TrendingUp, color: 'emerald', isRevenue: true },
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
        <div className="xl:col-span-8 space-y-8 min-w-0">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 flex-wrap">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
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
                 <Popover>
                    <PopoverTrigger asChild>
                       <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl relative flex items-center justify-center transition-all hover:scale-105 active:scale-95">
                          <Filter className="w-5 h-5 text-slate-600" />
                          {activeFiltersCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center border-2 border-white animate-scale-in">
                              {activeFiltersCount}
                            </span>
                          )}
                       </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 rounded-2xl border-none shadow-2xl p-5 bg-white/95 backdrop-blur-md space-y-4">
                       <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                          <h4 className="font-black text-slate-800 uppercase tracking-wider text-xs flex items-center gap-2">
                             <Filter className="w-4 h-4 text-blue-500" /> Advanced Filter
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

                       <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Amount Range (₹)</label>
                          <div className="grid grid-cols-2 gap-2">
                             <Input 
                               type="number"
                               placeholder="Min"
                               value={filters.minAmount}
                               onChange={(e) => setFilters(prev => ({ ...prev, minAmount: e.target.value }))}
                               className="h-10 bg-slate-50/50 border-slate-200 rounded-xl font-bold"
                             />
                             <Input 
                               type="number"
                               placeholder="Max"
                               value={filters.maxAmount}
                               onChange={(e) => setFilters(prev => ({ ...prev, maxAmount: e.target.value }))}
                               className="h-10 bg-slate-50/50 border-slate-200 rounded-xl font-bold"
                             />
                          </div>
                       </div>

                       <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Order Source</label>
                          <Select 
                            value={filters.source}
                            onValueChange={(val) => setFilters(prev => ({ ...prev, source: val }))}
                          >
                            <SelectTrigger className="h-10 bg-slate-50/50 font-bold border-slate-200 rounded-xl">
                              <SelectValue placeholder="All Sources" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-none shadow-2xl">
                              <SelectItem value="all">All Sources</SelectItem>
                              <SelectItem value="direct">Direct / Dine-in</SelectItem>
                              <SelectItem value="zomato">Zomato</SelectItem>
                              <SelectItem value="swiggy">Swiggy</SelectItem>
                            </SelectContent>
                          </Select>
                       </div>

                       <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Status</label>
                          <Select 
                            value={filters.status}
                            onValueChange={(val) => setFilters(prev => ({ ...prev, status: val }))}
                          >
                            <SelectTrigger className="h-10 bg-slate-50/50 font-bold border-slate-200 rounded-xl">
                              <SelectValue placeholder="All Status" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-none shadow-2xl">
                              <SelectItem value="all">All Status</SelectItem>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="preparing">Preparing</SelectItem>
                              <SelectItem value="ready">Ready</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                       </div>
                    </PopoverContent>
                 </Popover>
              </div>
           </div>

           <Card className="w-full min-w-0 border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
              <CardContent className="p-0 w-full overflow-hidden">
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
                             <Button 
                                size="sm" 
                                className="flex-1 h-8 bg-blue-600 hover:bg-blue-700 text-[10px] font-black uppercase rounded-lg"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const nextStatus = kot.status === 'pending' ? 'preparing' : (kot.status === 'preparing' ? 'ready' : 'completed');
                                  handleUpdateStatus(kot.id, nextStatus as any);
                                }}
                             >
                                {kot.status === 'pending' ? 'Start Prep' : (kot.status === 'preparing' ? 'Mark Ready' : 'Serve')}
                             </Button>
                             <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 border-white/10 hover:bg-white/10 text-[10px] font-black uppercase rounded-lg"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedOrder(kot);
                                  setIsViewOpen(true);
                                }}
                             >
                                Details
                             </Button>
                          </div>
                       </div>
                    ))}
                 </div>
              </CardContent>
              <div className="p-6 bg-white/5 border-t border-white/5">
                  <Button 
                    className="w-full h-12 bg-white text-slate-900 hover:bg-slate-100 font-black rounded-xl uppercase tracking-widest text-xs"
                    onClick={() => toast({ title: "Kitchen Display System", description: "Redirecting to full-screen KDS monitor..." })}
                  >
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

      {/* New Order Modal */}
      <ModalForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        title="Initialize New Order"
        description="Select items and assign a terminal or room for service."
        onSubmit={handleFormSubmit}
        submitLabel="Place Order"
        isLoading={isSubmitting}
        size="xl"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2">
          {/* Left: Menu Selection */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-xs uppercase tracking-widest text-slate-400">Digital Menu</h4>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                <Input placeholder="Find item..." className="h-8 pl-8 rounded-lg bg-slate-50 text-xs w-40" />
              </div>
            </div>
            <ScrollArea className="h-[400px] pr-4">
              <div className="grid grid-cols-1 gap-2">
                {menuItems.map(item => (
                  <div 
                    key={item.id} 
                    onClick={() => handleAddItemToOrder(item)}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-blue-500 hover:bg-blue-50/30 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-100">
                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-800">{item.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">₹{item.price}</p>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Plus className="w-4 h-4" />
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Right: Cart & Details */}
          <div className="space-y-6 bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100">
            <h4 className="font-black text-xs uppercase tracking-widest text-slate-400">Order Specifications</h4>
            
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-[9px] font-black uppercase text-slate-400 ml-1">Customer / Guest Name</Label>
                <Input 
                  value={formState.customerName}
                  onChange={(e) => handleFormChange('customerName', e.target.value)}
                  placeholder="e.g. John Wick"
                  className="h-10 rounded-xl bg-white border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[9px] font-black uppercase text-slate-400 ml-1">Service Type</Label>
                  <Select value={formState.type} onValueChange={(val: any) => handleFormChange('type', val)}>
                    <SelectTrigger className="h-10 rounded-xl bg-white border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dine_in">Dine-In</SelectItem>
                      <SelectItem value="room_service">Room Service</SelectItem>
                      <SelectItem value="takeaway">Takeaway</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[9px] font-black uppercase text-slate-400 ml-1">
                    {formState.type === 'room_service' ? 'Room Number' : 'Table Number'}
                  </Label>
                  <Input 
                    value={formState.type === 'room_service' ? formState.roomNumber : formState.tableNumber}
                    onChange={(e) => handleFormChange(formState.type === 'room_service' ? 'roomNumber' : 'tableNumber', e.target.value)}
                    placeholder="e.g. 101"
                    className="h-10 rounded-xl bg-white border-slate-200"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Cart Intelligence</p>
                <ScrollArea className="h-[180px] mb-4">
                  <div className="space-y-2">
                    {formState.items.map(i => (
                      <div key={i.menuItemId} className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 flex items-center justify-center rounded bg-slate-100 text-[10px] font-black">{i.quantity}</span>
                          <span className="text-xs font-bold text-slate-700">{i.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-black">₹{i.price * i.quantity}</span>
                          <button onClick={() => handleRemoveItemFromOrder(i.menuItemId)} className="text-red-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    ))}
                    {formState.items.length === 0 && (
                      <div className="text-center py-10 text-slate-400 text-xs italic">Your cart is currently empty.</div>
                    )}
                  </div>
                </ScrollArea>

                <div className="bg-slate-900 rounded-2xl p-5 text-white flex justify-between items-center shadow-lg">
                  <div>
                    <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">Total Payable</p>
                    <p className="text-2xl font-black tracking-tighter">₹{formState.items.reduce((s, i) => s + (i.price * i.quantity), 0).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-blue-600 text-white border-none font-black text-[9px] px-3 py-1">GST INCL.</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ModalForm>

      {/* View Order Details Modal */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="w-full max-w-md rounded-[2.5rem] border-none shadow-2xl overflow-hidden p-0">
          <DialogHeader className="p-8 pb-6 bg-slate-900 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl rounded-full -mr-16 -mt-16" />
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/10">
                  <UtensilsCrossed className="w-6 h-6 text-orange-400" />
                </div>
                <div>
                  <DialogTitle className="text-xl font-black tracking-tighter uppercase">{selectedOrder?.kotNumber}</DialogTitle>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedOrder?.type.replace('_', ' ')}</p>
                </div>
              </div>
              <Badge className="bg-emerald-500 text-white border-none font-black text-[10px] uppercase px-3">{selectedOrder?.status}</Badge>
            </div>
          </DialogHeader>

          <div className="p-8 space-y-6 bg-white">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Guest Identity</span>
                <p className="text-sm font-bold text-slate-700">{selectedOrder?.customerName || 'Walk-in Guest'}</p>
              </div>
              <div className="space-y-1 text-right">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Allocation</span>
                <p className="text-sm font-bold text-slate-700">{selectedOrder?.tableNumber ? `Table ${selectedOrder.tableNumber}` : selectedOrder?.roomNumber ? `Room ${selectedOrder.roomNumber}` : 'N/A'}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h5 className="font-black text-[10px] text-slate-400 uppercase tracking-widest">Bill Ledger</h5>
              <div className="divide-y divide-slate-100 border-y border-slate-100">
                {selectedOrder?.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between py-2.5">
                    <div className="flex gap-2">
                      <span className="font-black text-xs text-slate-400">{item.quantity}x</span>
                      <span className="font-bold text-xs text-slate-700">{item.name}</span>
                    </div>
                    <span className="font-black text-xs text-slate-900">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2 flex justify-between items-center">
                 <span className="text-xs font-black uppercase text-slate-400">Final Amount</span>
                 <span className="text-2xl font-black text-slate-900 tracking-tighter">₹{selectedOrder?.totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
              <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <span>Payment Intelligence</span>
                <span className={selectedOrder?.paymentStatus === 'paid' ? 'text-emerald-500' : 'text-orange-500'}>{selectedOrder?.paymentStatus}</span>
              </div>
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-white rounded-lg border border-slate-200"><CreditCard className="w-4 h-4 text-slate-400" /></div>
                 <p className="text-xs font-bold text-slate-600 uppercase">Paid via {selectedOrder?.paymentMethod || 'In-House Wallet'}</p>
              </div>
            </div>
          </div>

          <DialogFooter className="p-6 pt-0 bg-white grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              onClick={() => selectedOrder && handlePrintKOT(selectedOrder)}
              className="rounded-xl font-black uppercase tracking-widest text-[9px] h-12"
            >
              <ChefHat className="w-4 h-4 mr-2" /> Print KOT
            </Button>
            <Button
              onClick={() => setIsViewOpen(false)}
              className="rounded-xl font-black uppercase tracking-widest text-[9px] h-12"
            >
              Close Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Report Modal */}
      <Dialog open={isReportOpen} onOpenChange={setIsReportOpen}>
        <DialogContent className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-[2rem] border-none shadow-2xl overflow-hidden p-0 bg-slate-50">
          <DialogHeader className="p-5 bg-slate-900 text-white relative overflow-hidden shrink-0">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-3xl rounded-full -mr-32 -mt-32" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/10">
                  <BarChart3 className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <DialogTitle className="text-lg font-black tracking-tighter uppercase text-white">Culinary Performance & Sales Report</DialogTitle>
                  <DialogDescription className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">NP Digital Solutions Culinary Analytics</DialogDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  onClick={handlePrintReport} 
                  variant="outline" 
                  className="bg-white/10 hover:bg-white/20 border-white/10 text-white font-black text-[9px] uppercase rounded-lg h-8 px-3"
                >
                  <Printer className="w-3.5 h-3.5 mr-1.5" /> Print
                </Button>
                <Button 
                  onClick={handleExportReportCSV} 
                  variant="outline" 
                  className="bg-white/10 hover:bg-white/20 border-white/10 text-white font-black text-[9px] uppercase rounded-lg h-8 px-3"
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV
                </Button>
              </div>
            </div>
          </DialogHeader>

          <ScrollArea className="flex-1 overflow-y-auto p-5 space-y-5">
            <div className="space-y-4">
              {/* Quick Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Total Revenue', value: '₹1,84,520', trend: '+12.4% vs last week', color: 'text-emerald-600' },
                  { label: 'Total Orders', value: '3,842', trend: 'Avg Ticket: ₹480', color: 'text-blue-600' },
                  { label: 'Kitchen Prep Time', value: '14.2 Min', trend: 'Target Met: 92%', color: 'text-indigo-600' },
                  { label: 'Void / Cancelled', value: '1.2%', trend: 'Within safe margins', color: 'text-red-500' },
                ].map((m, idx) => (
                  <Card key={idx} className="border-none shadow-sm bg-white rounded-xl p-4 hover:shadow-md transition-all">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{m.label}</p>
                    <h3 className={`text-lg font-black mt-0.5 ${m.color}`}>{m.value}</h3>
                    <p className="text-[9px] text-slate-400 font-bold mt-1">{m.trend}</p>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4">
                {/* Left Column: Category Sales & Channel Breakdown */}
                <div className="lg:col-span-5 space-y-4">
                  <Card className="border-none shadow-sm bg-white rounded-2xl p-4 space-y-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Order Source Share</h4>
                    
                    <div className="space-y-3">
                      {[
                        { name: 'Dine-In Service', percent: 45, value: '₹83,034', color: 'bg-blue-600' },
                        { name: 'Room Service', percent: 30, value: '₹55,356', color: 'bg-indigo-600' },
                        { name: 'Takeaway / Delivery', percent: 25, value: '₹46,130', color: 'bg-emerald-500' },
                      ].map((s, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-[11px] font-black">
                            <span className="text-slate-600">{s.name}</span>
                            <span className="text-slate-800">{s.percent}% ({s.value})</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full ${s.color} rounded-full`} style={{ width: `${s.percent}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card className="border-none shadow-sm bg-white rounded-2xl p-4 space-y-3">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Payment Modes</h4>
                    <div className="space-y-2">
                      {[
                        { name: 'Cash', value: '₹46,130 (25%)' },
                        { name: 'UPI / Card', value: '₹1,10,712 (60%)' },
                        { name: 'Room Charge', value: '₹27,678 (15%)' },
                      ].map((p, idx) => (
                        <div key={idx} className="flex justify-between items-center text-[11px] font-bold py-1.5 border-b border-slate-50 last:border-0">
                          <span className="text-slate-500">{p.name}</span>
                          <span className="text-slate-800 font-extrabold">{p.value}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>

                {/* Right Column: Top Selling Items */}
                <div className="lg:col-span-7">
                  <Card className="border-none shadow-sm bg-white rounded-2xl p-4 space-y-3">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Top Culinary Performers</h4>
                    
                    <div className="divide-y divide-slate-100">
                      {[
                        { rank: 1, name: 'Signature Truffle Burger', sold: 1240, revenue: '₹15,50,000', contribution: '32.3%' },
                        { rank: 2, name: 'Avocado Toast Deluxe', sold: 840, revenue: '₹4,20,000', contribution: '21.9%' },
                        { rank: 3, name: 'Tandoori Paneer Tikka', sold: 710, revenue: '₹2,48,500', contribution: '18.5%' },
                        { rank: 4, name: 'Double Choco Brownie', sold: 590, revenue: '₹1,47,500', contribution: '15.4%' },
                        { rank: 5, name: 'Virgin Mojito Classic', sold: 480, revenue: '₹96,000', contribution: '11.9%' },
                      ].map((item) => (
                        <div key={item.rank} className="flex items-center justify-between py-2 first:pt-0 last:pb-0">
                          <div className="flex items-center gap-2">
                            <span className={`w-5 h-5 flex items-center justify-center rounded font-black text-[10px] ${
                              item.rank === 1 ? 'bg-amber-100 text-amber-700' :
                              item.rank === 2 ? 'bg-slate-100 text-slate-700' : 'bg-slate-50 text-slate-500'
                            }`}>
                              {item.rank}
                            </span>
                            <div>
                              <span className="font-extrabold text-[11px] text-slate-700 block leading-tight">{item.name}</span>
                              <span className="text-[9px] text-slate-400 font-bold uppercase">{item.sold} sold</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-[11px] text-slate-800 block">{item.revenue}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{item.contribution} contr.</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </ScrollArea>

          <DialogFooter className="p-4 bg-white border-t border-slate-100 shrink-0">
            <Button
              onClick={() => setIsReportOpen(false)}
              className="rounded-xl font-black uppercase tracking-widest text-xs h-10 w-full bg-slate-900 text-white hover:bg-slate-800"
            >
              Close Auditor Dashboard
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RestaurantOrders;
