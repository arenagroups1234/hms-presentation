import React, { useState, useEffect } from "react";
import { ArrowLeft, Calendar, Loader2 } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { createBooking, getBookings } from "@/services/bookingService";
import { getRooms, getRoomTypes } from "@/services/roomService";
import apiClient from "@/api/client";

interface Guest { id: string; name: string; email?: string; phone?: string; }
interface RoomOption { id: string; room_number: string; room_type_details?: { name: string; base_price: string | number }; status: string; }

const NewBookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const [guests, setGuests] = useState<Guest[]>([]);
  const [rooms, setRooms] = useState<RoomOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    guest: "",
    room: "",
    check_in_date: "",
    check_out_date: "",
    check_in_time: "",
    check_out_time: "",
    adults: "1",
    children: "0",
    payment_status: "Unpaid",
    total_amount: "",
    paid_amount: "0",
    special_requests: "",
  });

  useEffect(() => {
    if (location.state?.guestId) {
      setFormData(prev => ({ ...prev, guest: location.state.guestId }));
    }
  }, [location.state]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [guestsRes, roomsRes, bookingsRes] = await Promise.all([
          apiClient.get("/pms/guests/"),
          getRooms(),
          getBookings(),
        ]);
        const guestsData = Array.isArray(guestsRes.data) ? guestsRes.data : guestsRes.data?.results ?? [];
        setGuests(guestsData);
        
        // Find room IDs that are currently occupied (have 'checked_in' / 'in-house' status)
        const occupiedRoomIds = (bookingsRes as any[])
          .filter((b: any) => b.status === "checked_in")
          .map((b: any) => b.roomId);

        // Only available rooms that are not currently occupied
        const availableRooms = (roomsRes as any[]).filter((r: any) =>
          r.status?.toLowerCase() === "available" && !occupiedRoomIds.includes(r.id)
        );
        setRooms(availableRooms);
      } catch (err: any) {
        toast({ title: "Failed to load form data", description: err?.response?.data?.detail || "Server error", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Auto-fill total_amount when room changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      if (name === "room") {
        const selected = rooms.find(r => r.id === value);
        if (selected?.room_type_details?.base_price) {
          updated.total_amount = String(selected.room_type_details.base_price);
        }
      }
      return updated;
    });
  };

  const handleSubmit = async () => {
    if (!formData.guest || !formData.room || !formData.check_in_date || !formData.check_out_date || !formData.total_amount) {
      toast({ title: "Validation Error", description: "Guest, Room, Dates, and Amount are required.", variant: "destructive" });
      return;
    }
    if (formData.check_in_date >= formData.check_out_date) {
      toast({ title: "Invalid Dates", description: "Check-out must be after check-in.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      await createBooking({
        guest: formData.guest,
        room: formData.room,
        check_in_date: formData.check_in_date,
        check_out_date: formData.check_out_date,
        check_in_time: formData.check_in_time || undefined,
        check_out_time: formData.check_out_time || undefined,
        status: "Confirmed",
        payment_status: formData.payment_status,
        total_amount: parseFloat(formData.total_amount),
        paid_amount: parseFloat(formData.paid_amount) || 0,
        adults: parseInt(formData.adults) || 1,
        children: parseInt(formData.children) || 0,
        special_requests: formData.special_requests,
      });
      toast({ title: "Booking Created!", description: "Reservation has been confirmed." });
      navigate("/bookings");
    } catch (err: any) {
      const msg = err?.response?.data
        ? Object.entries(err.response.data).map(([k, v]) => `${k}: ${v}`).join(" | ")
        : "Failed to create booking.";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const labelCls = "block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500";
  const inputCls = "w-full h-14 rounded-2xl border border-slate-300 px-4 text-base bg-white focus:outline-none focus:ring-2 focus:ring-blue-500";
  const selectCls = "w-full h-14 rounded-2xl border border-slate-300 px-4 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500";

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-100 dark:bg-slate-950/50 p-4">
      <div className="max-w-5xl mx-auto">
        <button onClick={() => navigate("/bookings")} className="flex items-center gap-2 text-slate-800 hover:text-black mb-6">
          <ArrowLeft size={18} /> Back To Bookings
        </button>

        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border overflow-hidden">
          <div className="px-6 py-4 border-b">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">New Reservation</h1>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mt-0.5">Provide guest details and room allocation</p>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-6">
            {/* Guest */}
            <div>
              <label className={labelCls}>Guest *</label>
              <select name="guest" value={formData.guest} onChange={handleChange} className={selectCls}>
                <option value="">Select Guest</option>
                {guests.map(g => (
                  <option key={g.id} value={g.id}>{g.name} {g.email ? `(${g.email})` : ''}</option>
                ))}
              </select>
              {guests.length === 0 && (
                <p className="text-xs text-amber-600 mt-1 font-semibold">
                  No guests found. <span className="underline cursor-pointer" onClick={() => navigate("/guests/new")}>Add a guest first →</span>
                </p>
              )}
            </div>

            {/* Room */}
            <div>
              <label className={labelCls}>Available Room *</label>
              <select name="room" value={formData.room} onChange={handleChange} className={selectCls}>
                <option value="">Select Room</option>
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>
                    Room {r.room_number} — {r.room_type_details?.name ?? 'Standard'} (₹{r.room_type_details?.base_price ?? '—'}/night)
                  </option>
                ))}
              </select>
              {rooms.length === 0 && (
                <p className="text-xs text-amber-600 mt-1 font-semibold">No available rooms found.</p>
              )}
            </div>

            {/* Dates */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Check-In Date *</label>
                <input type="date" name="check_in_date" value={formData.check_in_date} onChange={handleChange} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Check-Out Date *</label>
                <input type="date" name="check_out_date" value={formData.check_out_date} onChange={handleChange} className={inputCls} />
              </div>
            </div>

            {/* Times */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Check-In Time</label>
                <input type="time" name="check_in_time" value={formData.check_in_time} onChange={handleChange} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Check-Out Time</label>
                <input type="time" name="check_out_time" value={formData.check_out_time} onChange={handleChange} className={inputCls} />
              </div>
            </div>

            {/* Adults / Children */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Adults</label>
                <input type="number" name="adults" value={formData.adults} min="1" onChange={handleChange} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Children</label>
                <input type="number" name="children" value={formData.children} min="0" onChange={handleChange} className={inputCls} />
              </div>
            </div>

            {/* Amounts */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Total Amount (₹) *</label>
                <input type="number" name="total_amount" value={formData.total_amount} onChange={handleChange} placeholder="e.g. 4500" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Paid Amount (₹)</label>
                <input type="number" name="paid_amount" value={formData.paid_amount} onChange={handleChange} placeholder="0" className={inputCls} />
              </div>
            </div>

            {/* Payment Status */}
            <div>
              <label className={labelCls}>Payment Status</label>
              <select name="payment_status" value={formData.payment_status} onChange={handleChange} className={selectCls}>
                <option value="Unpaid">Unpaid</option>
                <option value="Paid">Paid</option>
                <option value="PartiallyPaid">Partially Paid</option>
              </select>
            </div>

            {/* Special Requests */}
            <div>
              <label className={labelCls}>Special Requests</label>
              <textarea name="special_requests" value={formData.special_requests} onChange={handleChange}
                placeholder="Any special requirements..." rows={3}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-base bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>

            {/* Submit */}
            <div className="flex gap-4 pt-2">
              <button onClick={handleSubmit} disabled={submitting}
                className="flex-1 h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-60">
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Calendar className="w-5 h-5" />}
                {submitting ? "Creating..." : "Confirm Reservation"}
              </button>
              <button onClick={() => navigate("/bookings")} disabled={submitting}
                className="px-8 h-14 rounded-2xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewBookingPage;
