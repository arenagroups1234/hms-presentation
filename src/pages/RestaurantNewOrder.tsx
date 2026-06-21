import { ArrowLeft,ShoppingCart , Search, Plus, Trash2 } from "lucide-react";
import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
 
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";


export default function RestaurantNewOrder() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

const [cart, setCart] = useState<any[]>([]);

const menuItems = [
  {
    id: 1,
    name: "Signature Burger",
    price: 250,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200",
  },
  {
    id: 2,
    name: "Avocado Toast",
    price: 450,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200",
  },
  {
    id: 3,
    name: "Dragon Roll",
    price: 950,
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=200",
  },
  {
    id: 4,
    name: "Garden Pizza",
    price: 800,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200",
  },
  {
    id: 5,
    name: "Paneer Tikka",
    price: 550,
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=200",
  },
  {
    id: 6,
    name: "Cheesecake",
    price: 300,
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=200",
  },
];
const addToCart = (item: any) => {
  const exist = cart.find((x) => x.id === item.id);

  if (exist) {
    setCart(
      cart.map((x) =>
        x.id === item.id
          ? { ...x, quantity: x.quantity + 1 }
          : x
      )
    );
  } else {
    setCart([...cart, { ...item, quantity: 1 }]);
  }
};

const removeFromCart = (id: number) => {
  setCart(cart.filter((item) => item.id !== id));
};

const filteredMenu = useMemo(() => {
  return menuItems.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );
}, [search]);

const subtotal = cart.reduce(
  (sum, item) => sum + item.price * item.quantity,
  0
);

const gst = subtotal * 0.05;
const grandTotal = subtotal + gst;

 const handlePlaceOrder = () => {
  if (!cart.length) {
    alert("Please add menu items first");
    return;
  }

  const orderData = {
    items: cart,
    subtotal,
    gst,
    total: grandTotal,
    createdAt: new Date(),
  };

  console.log("ORDER:", orderData);

  alert("Order Placed Successfully ✅");

  setCart([]);

  navigate("/restaurant-orders");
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

        <Button
          variant="outline"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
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

    {filteredMenu.map((item) => (
      <div
        key={item.id}
        className="flex items-center justify-between p-3 rounded-xl border hover:border-blue-500 cursor-pointer hover:bg-blue-50 transition"
      >
        <div className="flex items-center gap-3">
          <img
            src={item.image}
            alt={item.name}
            className="w-14 h-14 rounded-xl object-cover"
          />

          <div>
            <p className="font-bold">{item.name}</p>
            <p className="text-xs text-slate-500">
              ₹{item.price}
            </p>
          </div>
        </div>

        <Button
          size="icon"
          onClick={() => addToCart(item)}
          className="rounded-full"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>
    ))}

  </div>
</ScrollArea>
        </div>

        {/* Right Side */}
        <div className="bg-white rounded-3xl p-6 border shadow-sm">

          <h4 className="font-black text-xs uppercase tracking-widest text-slate-400 mb-6">
            Order Specifications
          </h4>

          <div className="space-y-4">

            <div>
              <Label>Customer Name</Label>
              <Input placeholder="John Wick" />
            </div>

            <div className="grid grid-cols-2 gap-4">

              <div>
                <Label>Service Type</Label>

                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="dine_in">
                      Dine In
                    </SelectItem>

                    <SelectItem value="room_service">
                      Room Service
                    </SelectItem>

                    <SelectItem value="takeaway">
                      Takeaway
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Table / Room</Label>
                <Input placeholder="101" />
              </div>

            </div>

            <div className="grid grid-cols-2 gap-4">

              <div>
                <Label>Payment Method</Label>

                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Cash" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="cash">
                      Cash
                    </SelectItem>
                    <SelectItem value="upi">
                      UPI
                    </SelectItem>
                    <SelectItem value="card">
                      Card
                    </SelectItem>
                    <SelectItem value="room_charge">
                      Room Charge
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Payment Status</Label>

                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Pending" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="pending">
                      Pending
                    </SelectItem>
                    <SelectItem value="paid">
                      Paid
                    </SelectItem>
                    <SelectItem value="failed">
                      Failed
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

            </div>

            <div>
              <Label>Special Notes</Label>

              <Input placeholder="Extra cheese..." />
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
  disabled={cart.length === 0}
>
  Place Order
</Button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}