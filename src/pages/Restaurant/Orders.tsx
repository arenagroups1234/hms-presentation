import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { mockOrders } from '@/data/mockData';
import { Order } from '@/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Check, X, Printer, ChefHat, Smartphone, Globe, LayoutGrid, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

export default function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // Sync active tab with the URL path
  useEffect(() => {
    if (location.pathname === '/restaurant/history') {
      setActiveTab('completed');
    } else if (location.pathname === '/restaurant/orders') {
      // If we come back to Management, reset to all or pending
      setActiveTab('all');
    }
  }, [location.pathname]);

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(orders.map((o) => o.id === orderId ? { ...o, status: newStatus } : o));
    toast({ title: `Order ${orderId.split('-')[1]} updated to ${newStatus.replace('_', ' ')}` });
  };

  const orderColumns: Column<Order>[] = [
    {
      key: 'id',
      header: 'Order ID',
      cell: (order) => (
        <div className="flex flex-col">
          <span className="font-mono font-bold">#{order.id.split('-')[1].toUpperCase()}</span>
          <span className="text-[10px] text-muted-foreground">{new Date(order.createdAt).toLocaleTimeString()}</span>
        </div>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      cell: (order) => (
        <div className="flex items-center gap-1">
          {order.source === 'zomato' && <div className="w-2 h-2 rounded-full bg-red-500" />}
          {order.source === 'swiggy' && <div className="w-2 h-2 rounded-full bg-orange-500" />}
          {!order.source && <div className="w-2 h-2 rounded-full bg-primary" />}
          <span className="capitalize text-xs">{order.source || 'In-House'}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      cell: (order) => (
        <Badge variant="outline" className="text-[10px] capitalize">
          {order.type.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'table',
      header: 'Customer/Table',
      cell: (order) => (
        <div className="flex flex-col">
          <span className="font-medium text-sm">{order.customerName || 'Walk-in Guest'}</span>
          <span className="text-xs text-muted-foreground">{order.tableNumber || `Room ${order.roomNumber}` || 'Takeaway'}</span>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      cell: (order) => (
        <div className="flex flex-col max-w-[200px]">
          {order.items.map((item, idx) => (
            <span key={idx} className="text-xs truncate">
              {item.quantity}x {item.name}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      cell: (order) => (
        <div className="flex flex-col">
          <span className="font-bold text-sm">₹{order.totalAmount.toFixed(2)}</span>
          <span className="text-[10px] text-muted-foreground capitalize">{order.paymentStatus}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (order) => <StatusBadge status={order.status} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (order) => (
        <div className="flex gap-2 justify-end">
          {order.status === 'pending' && (
            <Button size="sm" variant="outline" className="h-8 gap-1 text-info border-info/20 hover:bg-info/10" onClick={() => updateOrderStatus(order.id, 'preparing')}>
              <ChefHat className="h-3.5 w-3.5" />
              Kitchen
            </Button>
          )}
          {order.status === 'preparing' && (
            <Button size="sm" variant="outline" className="h-8 gap-1 text-success border-success/20 hover:bg-success/10" onClick={() => updateOrderStatus(order.id, 'ready')}>
              <Check className="h-3.5 w-3.5" />
              Ready
            </Button>
          )}
          {order.status === 'ready' && (
            <Button size="sm" variant="outline" className="h-8 gap-1 text-primary border-primary/20 hover:bg-primary/10" onClick={() => updateOrderStatus(order.id, 'served')}>
              <Printer className="h-3.5 w-3.5" />
              Serve
            </Button>
          )}
          {order.status !== 'served' && order.status !== 'completed' && order.status !== 'cancelled' && (
             <Button size="icon" variant="outline" className="h-8 w-8 text-destructive border-destructive/20 hover:bg-destructive/10" onClick={() => updateOrderStatus(order.id, 'cancelled')}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const stats = [
    { label: 'Active', value: orders.filter(o => !['served', 'completed', 'cancelled'].includes(o.status)).length, icon: Clock, color: 'text-primary' },
    { label: 'Kitchen', value: orders.filter(o => o.status === 'preparing').length, icon: ChefHat, color: 'text-warning' },
    { label: 'Ready', value: orders.filter(o => o.status === 'ready').length, icon: Check, color: 'text-success' },
    { label: 'Online', value: orders.filter(o => o.source).length, icon: Globe, color: 'text-info' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Order Management"
          description="Monitor and process all restaurant orders in real-time"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="shadow-sm border-none bg-muted/30">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
              <div className={`p-2 rounded-lg bg-background ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs 
        value={activeTab} 
        onValueChange={(val) => {
          setActiveTab(val);
          // Optional: Update URL when tab changes manually
          if (val === 'completed') navigate('/restaurant/history');
          else navigate('/restaurant/orders');
        }} 
        className="w-full"
      >
        <div className="flex items-center justify-between mb-4 overflow-x-auto">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="preparing">In Kitchen</TabsTrigger>
            <TabsTrigger value="ready">Ready</TabsTrigger>
            <TabsTrigger value="online">Online</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="all" className="mt-0">
          <DataTable data={orders} columns={orderColumns} searchPlaceholder="Search Order ID or Customer..." searchKey="customerName" />
        </TabsContent>
        <TabsContent value="pending" className="mt-0">
          <DataTable data={orders.filter(o => o.status === 'pending')} columns={orderColumns} />
        </TabsContent>
        <TabsContent value="preparing" className="mt-0">
          <DataTable data={orders.filter(o => o.status === 'preparing')} columns={orderColumns} />
        </TabsContent>
        <TabsContent value="ready" className="mt-0">
          <DataTable data={orders.filter(o => o.status === 'ready')} columns={orderColumns} />
        </TabsContent>
        <TabsContent value="online" className="mt-0">
          <DataTable data={orders.filter(o => o.source)} columns={orderColumns} />
        </TabsContent>
        <TabsContent value="completed" className="mt-0">
          <DataTable data={orders.filter(o => o.status === 'completed')} columns={orderColumns} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
