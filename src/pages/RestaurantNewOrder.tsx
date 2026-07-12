import { ArrowLeft, ShoppingCart, Search, Plus, Trash2, Loader2 } from "lucide-react";
import React, { useMemo, useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { getMenuItems } from "@/services/restaurantAdminMenuService";
import { createOrder } from "@/services/restaurantAdminOrderService";
import { MenuItem } from "@/types";
import { playNotificationSound } from "@/stores/notificationStore";


export default function RestaurantNewOrder() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const isRoomQrOrder = !!searchParams.get('room_number');
  const isTableQrOrder = !!searchParams.get('table_number');
  const isPublicQrOrder = isRoomQrOrder || isTableQrOrder;

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Order form state
  const [customerName, setCustomerName] = useState('');
  const [customerNameError, setCustomerNameError] = useState(false);
  const [serviceType, setServiceType] = useState('dine_in');
  const [tableRoom, setTableRoom] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [specialNotes, setSpecialNotes] = useState('');

  // Auto-fill room/table number if coming from QR
  useEffect(() => {
    const roomNumber = searchParams.get('room_number');
    const tableNumber = searchParams.get('table_number');
    if (roomNumber) {
      setServiceType('room_service');
      setTableRoom(roomNumber);
      setCustomerName(`Guest Room ${roomNumber}`);
    } else if (tableNumber) {
      setServiceType('dine_in');
      setTableRoom(tableNumber);
      setCustomerName(`Guest Table ${tableNumber}`);
    }
  }, [searchParams]);

  // Fetch available menu items from backend
  useEffect(() => {
    const load = async () => {
      setLoadingMenu(true);
      try {
        const hotelId = searchParams.get('hotel_id');
        const roomNumber = searchParams.get('room_number');
        const tableNumber = searchParams.get('table_number');
        const params: any = {};
        if (hotelId) params.hotel_id = hotelId;
        if (roomNumber) params.room_number = roomNumber;
        if (tableNumber) params.table_number = tableNumber;

        const items = await getMenuItems(params);
        setMenuItems(items.filter(i => i.available));
      } catch {
        toast({ title: 'Failed to load menu', variant: 'destructive' });
      } finally {
        setLoadingMenu(false);
      }
    };
    load();
  }, [searchParams]);

  const addToCart = (item: MenuItem) => {
    const exist = cart.find((x) => x.id === item.id);
    const sellingPrice = item.discountPrice && item.discountPrice < item.price ? item.discountPrice : item.price;
    if (exist) {
      setCart(cart.map((x) => x.id === item.id ? { ...x, quantity: x.quantity + 1 } : x));
    } else {
      setCart([...cart, { ...item, price: sellingPrice, quantity: 1 }]);
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const filteredMenu = useMemo(() =>
    menuItems.filter((item) => item.name.toLowerCase().includes(search.toLowerCase())),
    [search, menuItems]
  );

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gst = subtotal * 0.05;
  const grandTotal = subtotal + gst;

  const handlePlaceOrder = async () => {
  if (!cart.length) {
    toast({ title: "Add Items", description: "Please add menu items first.", variant: "destructive" });
    return;
  }
  if (customerName.trim() && !/^[a-zA-Z\s]{1,20}$/.test(customerName.trim())) {
    setCustomerNameError(true);
    toast({ title: "Validation Error", description: "Customer Name must contain only alphabets and be max 20 characters.", variant: "destructive" });
    return;
  }
  setCustomerNameError(false);
  setSubmitting(true);
  try {
    const hotelId = searchParams.get('hotel_id');
    const orderData: any = {
      customerName: customerName || 'Walk-in',
      type: serviceType as any,
      tableNumber: serviceType === 'dine_in' ? tableRoom : '',
      roomNumber: serviceType === 'room_service' ? tableRoom : '',
      items: cart.map(i => ({ menuItemId: i.id, name: i.name, quantity: i.quantity, price: i.price, notes: specialNotes || '' })),
      paymentMethod: paymentMethod as any,
      paymentStatus: paymentStatus as any,
      estimatedTime: 20,
    };
    if (hotelId) {
      orderData.hotel = hotelId;
    }
    await createOrder(orderData);
    playNotificationSound();
    toast({ title: "Order Placed!", description: "Order has been sent to the kitchen." });
    setCart([]);
    
    if (isPublicQrOrder) {
      const location = isRoomQrOrder ? 'your room' : 'your table';
      toast({ title: "Success", description: `Your order has been placed! Please wait at ${location}.` });
    } else {
      navigate("/restaurant-orders");
    }
  } catch (err: any) {
    const msg = err?.response?.data
      ? Object.entries(err.response.data).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join(' | ')
      : 'Failed to place order.';
    toast({ title: "Error", description: msg, variant: "destructive" });
  } finally {
    setSubmitting(false);
  }
};

  return (
    <div className="p-6 min-h-screen  bg-blue-100 dark:bg-slate-950/50">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black">
            Create New Order
          </h1>
          <p className="text-slate-500">
            Select items and assign a terminal or room for service.
          </p>
        </div>

        {!isRoomQrOrder && (
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Left Side */}
        <div className="bg-white rounded-3xl p-6 border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-black text-xs uppercase tracking-widest text-slate-400">
              Digital Menu
            </h4>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
               <Input
  placeholder="Find item..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  className="h-9 pl-8 w-52"
/>
            </div>
          </div>

           <ScrollArea className="h-[650px]">
  <div className="space-y-2">
    {loadingMenu ? (
      <div className="flex justify-center py-10">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    ) : filteredMenu.length === 0 ? (
      <div className="text-center py-10 text-slate-400 text-sm font-semibold">
        {search ? 'No items match your search.' : 'No available menu items found.'}
      </div>
    ) : (
      filteredMenu.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between p-3 rounded-xl border hover:border-blue-500 cursor-pointer hover:bg-blue-50 transition"
        >
          <div className="flex items-center gap-3">
            <img
              src={item.image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200'}
              alt={item.name}
              className="w-14 h-14 rounded-xl object-cover"
            />
            <div>
              <p className="font-bold">{item.name}</p>
              <p className="text-xs text-slate-500">
                ₹{item.discountPrice && item.discountPrice < item.price ? item.discountPrice : item.price}
              </p>
            </div>
          </div>
          <Button size="icon" onClick={() => addToCart(item)} className="rounded-full">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      ))
    )}
  </div>
</ScrollArea>
        </div>

        {/* Right Side */}
        <div className="bg-white rounded-3xl p-6 border shadow-sm">

          <h4 className="font-black text-xs uppercase tracking-widest text-slate-400 mb-6">
            Order Specifications
          </h4>

          <ScrollArea className="h-[650px] pr-4">
            <div className="space-y-4 pb-10">

            <div>
              <Label>Customer Name</Label>
              <Input 
                placeholder="John Wick" 
                value={customerName} 
                onChange={e => {
                  setCustomerName(e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20));
                  setCustomerNameError(false);
                }} 
                className={cn("transition-all", customerNameError && "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10")}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">

              <div>
                <Label>Service Type</Label>
                <Select value={serviceType} onValueChange={setServiceType} disabled={isPublicQrOrder}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dine_in">Dine In</SelectItem>
                    <SelectItem value="room_service">Room Service</SelectItem>
                    <SelectItem value="takeaway">Takeaway</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Table / Room</Label>
                <Input 
                  placeholder="101" 
                  value={tableRoom} 
                  onChange={e => setTableRoom(e.target.value)} 
                  disabled={isPublicQrOrder}
                />
              </div>

            </div>

            <div className="grid grid-cols-2 gap-4">

              <div>
                <Label>Payment Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod} disabled={isPublicQrOrder}>
                  <SelectTrigger>
                    <SelectValue placeholder="Cash" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="room_charge">Room Charge</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Payment Status</Label>
                <Select value={paymentStatus} onValueChange={setPaymentStatus} disabled={isPublicQrOrder}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pending" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                  </SelectContent>
                </Select>
              </div>

            </div>

            <div>
              <Label>Special Notes</Label>
              <Input placeholder="Extra cheese..." value={specialNotes} onChange={e => setSpecialNotes(e.target.value)} />
            </div>

            {/* Cart */}

            <div className="pt-6 border-t">
              <p className="font-black text-xs uppercase text-slate-400 mb-4">
                Cart Items
              </p>

              <ScrollArea className="h-[220px]">
                <div className="space-y-2">

                   {cart.length === 0 ? (
  <div className="text-center py-10 text-slate-400">
    No Items Added
  </div>
) : (
  cart.map((item) => (
    <div
      key={item.id}
      className="flex justify-between items-center bg-slate-50 rounded-xl p-3"
    >
      <span>
        {item.quantity}x {item.name}
      </span>

      <div className="flex items-center gap-3">
        <span>
          ₹{item.price * item.quantity}
        </span>

        <Trash2
          onClick={() => removeFromCart(item.id)}
          className="w-4 h-4 text-red-500 cursor-pointer"
        />
      </div>
    </div>
  ))
)}

                </div>
              </ScrollArea>
            </div>

            {/* Total */}
 
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 text-white shadow-xl">
                {cart.length === 0 ? (
  <div className="text-center py-10 text-slate-400">
    No Items Added
  </div>
) : (
  cart.map((item) => (
  <div
    key={item.id}
    className="flex justify-between items-center bg-white/30 backdrop-blur-sm border border-white/10 rounded-xl p-3 mb-2"
  >
    <div>
      <p className="font-semibold text-white">
        {item.quantity}x {item.name}
      </p>
      <p className="text-xs text-slate-300">
        ₹{item.price} each
      </p>
    </div>

    <div className="flex items-center gap-3">
      <span className="font-bold text-white">
        ₹{item.price * item.quantity}
      </span>

      <Trash2
        onClick={() => removeFromCart(item.id)}
        className="w-4 h-4 text-red-400 cursor-pointer hover:text-red-300"
      />
    </div>
  </div>
)))}
              <div className="flex justify-between mb-2">
                  <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between mb-2">
                <span>GST</span>
                 <span>₹{gst.toFixed(2)}</span>
              </div>
                <div className="flex items-center gap-2 mb-4">
  <ShoppingCart className="w-5 h-5" />
  <span className="font-bold">
    {cart.length} Items
  </span>
</div>
              <div className="border-t border-slate-700 my-3" />

              <div className="flex justify-between text-xl font-black">
                <span>Total</span>
                 <span>₹{grandTotal.toFixed(2)}</span>
              </div>

              <Badge className="mt-4 bg-blue-600">
                GST INCLUDED
              </Badge>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => navigate(-1)}
              >
                Cancel
              </Button>

               <Button
  onClick={handlePlaceOrder}
  disabled={cart.length === 0 || submitting}
>
  {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
  {submitting ? 'Placing...' : 'Place Order'}
</Button>
            </div>

            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}