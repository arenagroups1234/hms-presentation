import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { StatCard } from '@/components/common/StatCard';
import { mockMenuItems, mockOrders } from '@/data/mockData';
import { MenuItem, Order } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UtensilsCrossed, ShoppingCart, IndianRupee, Clock, Plus, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export default function Restaurant() {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [cart, setCart] = useState<{ item: MenuItem; quantity: number }[]>([]);
  const { toast } = useToast();

  const pendingOrders = orders.filter((o) => o.status === 'pending').length;
  const preparingOrders = orders.filter((o) => o.status === 'preparing').length;
  const todayRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  const menuColumns: Column<MenuItem>[] = [
    {
      key: 'name',
      header: 'Item',
      cell: (item) => (
        <div>
          <p className="font-medium">{item.name}</p>
          <p className="text-sm text-muted-foreground">{item.category}</p>
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      cell: (item) => (
        <span className="text-sm text-muted-foreground max-w-xs truncate block">
          {item.description}
        </span>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      cell: (item) => <span className="font-medium">₹{item.price}</span>,
    },
    {
      key: 'time',
      header: 'Prep Time',
      cell: (item) => <span>{item.preparationTime} min</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (item) => (
        <Badge variant={item.available ? 'default' : 'secondary'}>
          {item.available ? 'Available' : 'Unavailable'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (item) => (
        <Button
          size="sm"
          disabled={!item.available}
          onClick={() => addToCart(item)}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add
        </Button>
      ),
      className: 'w-24',
    },
  ];

  const orderColumns: Column<Order>[] = [
    {
      key: 'id',
      header: 'Order ID',
      cell: (order) => <span className="font-mono">{order.id.toUpperCase()}</span>,
    },
    {
      key: 'type',
      header: 'Type',
      cell: (order) => (
        <Badge variant="outline">
          {order.type === 'room_service' ? `Room ${order.roomNumber}` : `Table ${order.tableNumber}`}
        </Badge>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      cell: (order) => (
        <span>{order.items.length} items</span>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      cell: (order) => <span className="font-medium">₹{order.totalAmount.toFixed(2)}</span>,
    },
    {
      key: 'time',
      header: 'Time',
      cell: (order) => (
        <span className="text-muted-foreground">
          {new Date(order.createdAt).toLocaleTimeString()}
        </span>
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
        order.status !== 'delivered' && (
          <Button size="sm" variant="outline" onClick={() => updateOrderStatus(order)}>
            <Check className="h-4 w-4 mr-1" />
            Update
          </Button>
        )
      ),
      className: 'w-28',
    },
  ];

  const addToCart = (item: MenuItem) => {
    const existing = cart.find((c) => c.item.id === item.id);
    if (existing) {
      setCart(cart.map((c) => c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { item, quantity: 1 }]);
    }
    toast({ title: `Added ${item.name} to cart` });
  };

  const updateOrderStatus = (order: Order) => {
    const statusFlow: Record<string, string> = {
      pending: 'preparing',
      preparing: 'ready',
      ready: 'delivered',
    };
    const newStatus = statusFlow[order.status] as Order['status'];
    setOrders(orders.map((o) => o.id === order.id ? { ...o, status: newStatus } : o));
    toast({ title: `Order ${order.id} updated to ${newStatus}` });
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Restaurant / POS"
        description="Manage menu items and orders"
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Menu Items"
          value={mockMenuItems.length}
          icon={<UtensilsCrossed className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Pending Orders"
          value={pendingOrders}
          icon={<Clock className="h-5 w-5 text-warning" />}
        />
        <StatCard
          title="Preparing"
          value={preparingOrders}
          icon={<ShoppingCart className="h-5 w-5 text-info" />}
        />
        <StatCard
          title="Today's Revenue"
          value={`₹${todayRevenue.toFixed(2)}`}
          icon={<IndianRupee className="h-5 w-5 text-success" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Tabs defaultValue="menu">
            <TabsList>
              <TabsTrigger value="menu">Menu</TabsTrigger>
              <TabsTrigger value="orders">Active Orders</TabsTrigger>
            </TabsList>
            <TabsContent value="menu" className="mt-4">
              <DataTable
                data={mockMenuItems}
                columns={menuColumns}
                searchPlaceholder="Search menu..."
                searchKey="name"
              />
            </TabsContent>
            <TabsContent value="orders" className="mt-4">
              <DataTable
                data={orders}
                columns={orderColumns}
                searchPlaceholder="Search orders..."
                searchKey="id"
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Cart */}
        <Card className="shadow-card h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Current Order
            </CardTitle>
          </CardHeader>
          <CardContent>
            {cart.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No items in cart
              </p>
            ) : (
              <div className="space-y-4">
                {cart.map((c) => (
                  <div key={c.item.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{c.item.name}</p>
                      <p className="text-sm text-muted-foreground">x{c.quantity}</p>
                    </div>
                    <span className="font-medium">₹{(c.item.price * c.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="border-t pt-4 mt-4">
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>₹{cartTotal.toFixed(2)}</span>
                  </div>
                </div>
                <Button className="w-full" onClick={() => {
                  toast({ title: 'Order placed successfully!' });
                  setCart([]);
                }}>
                  Place Order
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}