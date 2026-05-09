import { useMemo, useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatCard } from '@/components/common/StatCard';
import { ModalForm } from '@/components/common/ModalForm';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Eye, Loader2 } from 'lucide-react';
import { getOrders, updateOrderStatus, type RestaurantOrder } from '@/services/restaurantAdminOrderService';
import { useToast } from '@/hooks/use-toast';

export default function RestaurantOrders() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RestaurantOrder['status']>('all');
  const [orders, setOrders] = useState<RestaurantOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<RestaurantOrder | null>(null);
  const { toast } = useToast();

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const data = await getOrders();
      setOrders(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to load orders', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (id: string, status: RestaurantOrder['status']) => {
    try {
      await updateOrderStatus(id, status);
      toast({ title: 'Success', description: 'Order status updated' });
      fetchOrders();
    } catch (error) {
      toast({ title: 'Error', description: 'Update failed', variant: 'destructive' });
    }
  };

  const filteredOrders = useMemo(
    () => orders.filter((order) => {
      const matchesSearch = 
        order.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
        order.id?.toString().toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    }),
    [orders, search, statusFilter]
  );

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((order) => order.status === 'PENDING').length;
  const completedOrders = orders.filter((order) => order.status === 'SERVED').length;
  const revenueToday = orders.reduce((sum, order) => sum + order.total_amount, 0);

  const columns: Column<RestaurantOrder>[] = [
    {
      key: 'id',
      header: 'Order ID',
      cell: (order) => <span className="font-medium">#{order.id?.toString().slice(-4)}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      cell: (order) => <span>{order.customer_name || 'Walk-in'}</span>,
    },
    {
      key: 'table',
      header: 'Table',
      cell: (order) => <span>Table {order.table || 'N/A'}</span>,
    },
    {
      key: 'totalAmount',
      header: 'Total Amount',
      cell: (order) => <span>₹{order.total_amount}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (order) => <StatusBadge status={order.status?.toLowerCase()} />,
    },
    {
      key: 'time',
      header: 'Time',
      cell: (order) => <span>{order.created_at ? new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</span>,
    },
    {
      key: 'actions',
      header: '',
      cell: (order) => (
        <div className="flex items-center gap-2">
          {order.status === 'PENDING' && order.id && (
            <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(order.id!, 'PREPARING')}>
              Start Preparing
            </Button>
          )}
          {order.status === 'PREPARING' && order.id && (
            <Button size="sm" variant="outline" className="text-success border-success" onClick={() => handleUpdateStatus(order.id!, 'READY')}>
              Ready
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedOrder(order);
              setIsModalOpen(true);
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-48',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Restaurant Orders"
        description="Monitor kitchen orders, update status, and review daily revenue."
        action={{ label: 'Add Order', onClick: () => setIsModalOpen(true), icon: <Plus className="h-4 w-4" /> }}
      />

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <StatCard title="Total Orders" value={totalOrders} variant="default" />
        <StatCard title="Pending Orders" value={pendingOrders} variant="warning" />
        <StatCard title="Completed Orders" value={completedOrders} variant="success" />
        <StatCard title="Revenue Today" value={`₹${revenueToday}`} variant="info" />
      </div>

      <div className="grid gap-4 md:grid-cols-3 items-end">
        <div className="md:col-span-2">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders by customer or order id..."
            className="w-full"
          />
        </div>
        <div>
          <Label>Status Filter</Label>
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="PREPARING">Preparing</SelectItem>
              <SelectItem value="READY">Ready</SelectItem>
              <SelectItem value="SERVED">Served</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        data={filteredOrders}
        columns={columns}
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedOrder ? 'Order Details' : 'New Order'}
        description={selectedOrder ? `Order #${selectedOrder.id}` : 'Create a new kitchen order'}
        onSubmit={() => setIsModalOpen(false)}
        submitLabel={selectedOrder ? 'Close' : 'Create Order'}
      >
        <div className="space-y-4">
          {selectedOrder && (
             <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <Label className="text-xs text-muted-foreground">Customer</Label>
                      <p className="font-bold">{selectedOrder.customer_name || 'Walk-in'}</p>
                   </div>
                   <div>
                      <Label className="text-xs text-muted-foreground">Table</Label>
                      <p className="font-bold">{selectedOrder.table || 'N/A'}</p>
                   </div>
                </div>
                <div>
                   <Label className="text-xs text-muted-foreground">Status</Label>
                   <div className="mt-1"><StatusBadge status={selectedOrder.status?.toLowerCase()} /></div>
                </div>
                <div className="border-t pt-4">
                   <Label className="text-xs text-muted-foreground mb-2 block">Order Items</Label>
                   <div className="space-y-2">
                      {selectedOrder.items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                           <span>{item.quantity}x Item ID: {item.menu_item}</span>
                           <span className="font-mono">₹{item.unit_price * item.quantity}</span>
                        </div>
                      ))}
                   </div>
                   <div className="flex justify-between items-center mt-4 pt-4 border-t font-black text-lg">
                      <span>Total</span>
                      <span>₹{selectedOrder.total_amount}</span>
                   </div>
                </div>
             </div>
          )}
          {!selectedOrder && (
             <p className="text-center py-10 text-muted-foreground">Order creation is currently handled via POS interface.</p>
          )}
        </div>
      </ModalForm>
    </div>
  );
}
