import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { 
  getOrders, 
  partialUpdateOrder, 
  type RestaurantOrder 
} from '@/services/restaurantAdminOrderService';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Check, X, Printer, ChefHat, Smartphone, Globe, LayoutGrid, Clock, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

export default function OrderManagement() {
  const [orders, setOrders] = useState<RestaurantOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await getOrders();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast({ title: 'Error', description: 'Failed to load orders', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Sync active tab with the URL path
  useEffect(() => {
    if (location.pathname === '/restaurant/history') {
      setActiveTab('completed');
    } else if (location.pathname === '/restaurant/orders') {
      setActiveTab('all');
    }
  }, [location.pathname]);

  const updateStatus = async (orderId: string, newStatus: RestaurantOrder['status']) => {
    try {
      await partialUpdateOrder(orderId, { status: newStatus });
      toast({ title: `Order updated to ${newStatus}` });
      fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      toast({ title: 'Error', description: 'Failed to update order status', variant: 'destructive' });
    }
  };

  const orderColumns: Column<RestaurantOrder>[] = [
    {
      key: 'id',
      header: 'Order ID',
      cell: (order) => (
        <div className="flex flex-col">
          <span className="font-mono font-bold">#{order.id?.substring(0, 8).toUpperCase()}</span>
          <span className="text-[10px] text-muted-foreground">
            {order.created_at ? new Date(order.created_at).toLocaleTimeString() : '-'}
          </span>
        </div>
      ),
    },
    {
      key: 'table',
      header: 'Table / Customer',
      cell: (order) => (
        <div className="flex flex-col">
          <span className="font-medium text-sm">{order.customer_name || 'Guest'}</span>
          <span className="text-xs text-muted-foreground">{order.table || 'Takeaway'}</span>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      cell: (order) => (
        <div className="flex flex-col max-w-[200px]">
          {order.items?.map((item, idx) => (
            <span key={idx} className="text-xs truncate">
              {item.quantity}x {item.menu_item}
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
          <span className="font-bold text-sm">₹{order.total_amount}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (order) => <StatusBadge status={order.status?.toLowerCase()} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (order) => (
        <div className="flex gap-2 justify-end">
          {order.status === 'PENDING' && (
            <Button size="sm" variant="outline" className="h-8 gap-1 text-info border-info/20 hover:bg-info/10" onClick={() => updateStatus(order.id!, 'PREPARING')}>
              <ChefHat className="h-3.5 w-3.5" />
              Kitchen
            </Button>
          )}
          {order.status === 'PREPARING' && (
            <Button size="sm" variant="outline" className="h-8 gap-1 text-success border-success/20 hover:bg-success/10" onClick={() => updateStatus(order.id!, 'READY')}>
              <Check className="h-3.5 w-3.5" />
              Ready
            </Button>
          )}
          {order.status === 'READY' && (
            <Button size="sm" variant="outline" className="h-8 gap-1 text-primary border-primary/20 hover:bg-primary/10" onClick={() => updateStatus(order.id!, 'SERVED')}>
              <Printer className="h-3.5 w-3.5" />
              Serve
            </Button>
          )}
          {order.status !== 'SERVED' && order.status !== 'CANCELLED' && (
             <Button size="icon" variant="outline" className="h-8 w-8 text-destructive border-destructive/20 hover:bg-destructive/10" onClick={() => updateStatus(order.id!, 'CANCELLED')}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const stats = [
    { label: 'Active', value: orders.filter(o => !['SERVED', 'CANCELLED'].includes(o.status)).length, icon: Clock, color: 'text-primary' },
    { label: 'Kitchen', value: orders.filter(o => o.status === 'PREPARING').length, icon: ChefHat, color: 'text-warning' },
    { label: 'Ready', value: orders.filter(o => o.status === 'READY').length, icon: Check, color: 'text-success' },
    { label: 'Pending', value: orders.filter(o => o.status === 'PENDING').length, icon: Clock, color: 'text-info' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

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
          if (val === 'completed') navigate('/restaurant/history');
          else navigate('/restaurant/orders');
        }} 
        className="w-full"
      >
        <div className="flex items-center justify-between mb-4 overflow-x-auto">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="PENDING">Pending</TabsTrigger>
            <TabsTrigger value="PREPARING">In Kitchen</TabsTrigger>
            <TabsTrigger value="READY">Ready</TabsTrigger>
            <TabsTrigger value="SERVED">Served</TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="all" className="mt-0">
          <DataTable data={orders} columns={orderColumns} searchPlaceholder="Search Customer..." searchKey="customer_name" />
        </TabsContent>
        <TabsContent value="PENDING" className="mt-0">
          <DataTable data={orders.filter(o => o.status === 'PENDING')} columns={orderColumns} />
        </TabsContent>
        <TabsContent value="PREPARING" className="mt-0">
          <DataTable data={orders.filter(o => o.status === 'PREPARING')} columns={orderColumns} />
        </TabsContent>
        <TabsContent value="READY" className="mt-0">
          <DataTable data={orders.filter(o => o.status === 'READY')} columns={orderColumns} />
        </TabsContent>
        <TabsContent value="SERVED" className="mt-0">
          <DataTable data={orders.filter(o => o.status === 'SERVED')} columns={orderColumns} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
