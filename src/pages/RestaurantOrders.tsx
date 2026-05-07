import { useMemo, useState } from 'react';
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
import { Plus, Eye, Edit3 } from 'lucide-react';

type OrderStatus = 'pending' | 'preparing' | 'completed' | 'cancelled';

interface RestaurantOrder {
  id: string;
  customer: string;
  tableNo: string;
  itemsCount: number;
  totalAmount: number;
  status: OrderStatus;
  time: string;
}

const defaultOrder: Partial<RestaurantOrder> = {
  customer: '',
  tableNo: '',
  itemsCount: 1,
  totalAmount: 0,
  status: 'pending',
  time: new Date().toISOString().slice(0, 16),
};

export default function RestaurantOrders() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [orders, setOrders] = useState<RestaurantOrder[]>([
    {
      id: 'ORD-1001',
      customer: 'Amit Sharma',
      tableNo: '12',
      itemsCount: 3,
      totalAmount: 1280,
      status: 'pending',
      time: '11:20 AM',
    },
    {
      id: 'ORD-1002',
      customer: 'Pooja Singh',
      tableNo: '5',
      itemsCount: 2,
      totalAmount: 620,
      status: 'preparing',
      time: '11:40 AM',
    },
    {
      id: 'ORD-1003',
      customer: 'Rahul Verma',
      tableNo: '3',
      itemsCount: 4,
      totalAmount: 1760,
      status: 'completed',
      time: '10:50 AM',
    },
    {
      id: 'ORD-1004',
      customer: 'Neha Patel',
      tableNo: '8',
      itemsCount: 1,
      totalAmount: 320,
      status: 'cancelled',
      time: '11:05 AM',
    },
  ]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<RestaurantOrder | null>(null);
  const [orderForm, setOrderForm] = useState<Partial<RestaurantOrder>>(defaultOrder);

  const filteredOrders = useMemo(
    () => orders.filter((order) => {
      const matchesSearch = order.customer.toLowerCase().includes(search.toLowerCase()) ||
        order.id.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    }),
    [orders, search, statusFilter]
  );

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((order) => order.status === 'pending').length;
  const completedOrders = orders.filter((order) => order.status === 'completed').length;
  const revenueToday = orders.reduce((sum, order) => sum + order.totalAmount, 0);

  const columns: Column<RestaurantOrder>[] = [
    {
      key: 'id',
      header: 'Order ID',
      cell: (order) => <span className="font-medium">{order.id}</span>,
    },
    {
      key: 'customer',
      header: 'Customer Name',
      cell: (order) => <span>{order.customer}</span>,
    },
    {
      key: 'tableNo',
      header: 'Table No',
      cell: (order) => <span>{order.tableNo}</span>,
    },
    {
      key: 'itemsCount',
      header: 'Items Count',
      cell: (order) => <span>{order.itemsCount}</span>,
    },
    {
      key: 'totalAmount',
      header: 'Total Amount',
      cell: (order) => <span>₹{order.totalAmount}</span>,
    },
    {
      key: 'status',
      header: 'Order Status',
      cell: (order) => <StatusBadge status={order.status} />,
    },
    {
      key: 'time',
      header: 'Time',
      cell: (order) => <span>{order.time}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (order) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedOrder(order);
              setOrderForm(order);
              setIsModalOpen(true);
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedOrder(order);
              setOrderForm(order);
              setIsModalOpen(true);
            }}
          >
            <Edit3 className="mr-2 h-4 w-4" />
            Update Status
          </Button>
        </div>
      ),
      className: 'w-48',
    },
  ];

  const openAddOrder = () => {
    setSelectedOrder(null);
    setOrderForm({ ...defaultOrder, time: new Date().toISOString().slice(0, 16) });
    setIsModalOpen(true);
  };

  const handleSubmitOrder = () => {
    if (!orderForm.customer || !orderForm.tableNo) {
      return;
    }

    if (selectedOrder) {
      setOrders((prev) => prev.map((order) =>
        order.id === selectedOrder.id
          ? { ...order, ...orderForm } as RestaurantOrder
          : order
      ));
    } else {
      const nextId = `ORD-${Math.max(...orders.map((order) => Number(order.id.replace('ORD-', ''))), 1000) + 1}`;
      setOrders((prev) => [
        {
          id: nextId,
          customer: orderForm.customer || '',
          tableNo: orderForm.tableNo || '0',
          itemsCount: orderForm.itemsCount || 1,
          totalAmount: orderForm.totalAmount || 0,
          status: orderForm.status || 'pending',
          time: orderForm.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev,
      ]);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Restaurant Orders"
        description="Monitor kitchen orders, update status, and review daily revenue."
        action={{ label: 'Add Order', onClick: openAddOrder, icon: <Plus className="h-4 w-4" /> }}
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
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as 'all' | OrderStatus)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="preparing">Preparing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        data={filteredOrders}
        columns={columns}
        // searchPlaceholder="Search orders..."
        // searchKey="customer"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedOrder ? 'Update Order' : 'Add Order'}
        description={selectedOrder ? 'Update order details or status.' : 'Add a new restaurant order manually.'}
        onSubmit={handleSubmitOrder}
        submitLabel={selectedOrder ? 'Update Order' : 'Create Order'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Customer Name</Label>
              <Input
                value={orderForm.customer || ''}
                onChange={(e) => setOrderForm({ ...orderForm, customer: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Table No</Label>
              <Input
                value={orderForm.tableNo || ''}
                onChange={(e) => setOrderForm({ ...orderForm, tableNo: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Items Count</Label>
              <Input
                type="number"
                min={1}
                value={orderForm.itemsCount || 1}
                onChange={(e) => setOrderForm({ ...orderForm, itemsCount: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>Total Amount</Label>
              <Input
                type="number"
                min={0}
                value={orderForm.totalAmount || 0}
                onChange={(e) => setOrderForm({ ...orderForm, totalAmount: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>Order Status</Label>
              <Select
                value={orderForm.status || 'pending'}
                onValueChange={(value) => setOrderForm({ ...orderForm, status: value as OrderStatus })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="preparing">Preparing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Order Time</Label>
            <Input
              type="text"
              value={orderForm.time || ''}
              onChange={(e) => setOrderForm({ ...orderForm, time: e.target.value })}
              placeholder="e.g. 12:30 PM"
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
