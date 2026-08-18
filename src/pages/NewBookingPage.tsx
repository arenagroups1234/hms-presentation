import React, { useState, useEffect, useMemo } from "react";
import { ArrowLeft, Calendar, Loader2, CheckCircle2, Clock } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { createBooking, getBookings } from "@/services/bookingService";
import { getRooms } from "@/services/roomService";
import { validate30MinCleaningBuffer } from "@/utils/bookingRules";
import { Booking } from "@/types";
import apiClient from "@/api/client";

interface Guest { id: string; name: string; email?: string; phone?: string; }
interface RoomOption { id: string; room_number: string; room_type_details?: { name: string; base_price: string | number }; status: string; }

const NewBookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const [guests, setGuests] = useState<Guest[]>([]);
  const [allRooms, setAllRooms] = useState<RoomOption[]>([]);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const getTodayStr = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getTomorrowStr = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getCurrentTimeStr = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const [formData, setFormData] = useState({
    guest: "",
    room: "",
    check_in_date: getTodayStr(),
    check_out_date: getTomorrowStr(),
    check_in_time: getCurrentTimeStr(),
    check_out_time: getCurrentTimeStr(),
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
        setAllRooms(Array.isArray(roomsRes) ? roomsRes : []);
        setAllBookings(Array.isArray(bookingsRes) ? bookingsRes : []);
      } catch (err: any) {
        toast({ title: "Failed to load form data", description: err?.response?.data?.detail || "Server error", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Dynamically calculate available rooms based on requested dates & times
  const availableRoomsForDates = useMemo(() => {
    if (!formData.check_in_date || !formData.check_out_date) {
      return [];
    }

    return allRooms.filter((r) => {
      // Exclude structural maintenance rooms
      if (r.status?.toLowerCase() === 'maintenance') return false;

      // Validate 30-min cleaning buffer & booking overlaps for requested dates
      const bufferCheck = validate30MinCleaningBuffer(
        r.id || r.room_number,
        formData.check_in_date,
        formData.check_out_date,
        formData.check_in_time,
        formData.check_out_time,
        allBookings
      );

      return bufferCheck.valid;
    });
  }, [allRooms, allBookings, formData.check_in_date, formData.check_out_date, formData.check_in_time, formData.check_out_time]);

  // Auto-fill price when selected room changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      if (name === "room") {
        const selected = allRooms.find(r => r.id === value || r.room_number === value);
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
      // Rule: Final validation check against 30-Minute Housekeeping Cleaning Buffer
      const existingBookings = await getBookings();
      const bufferCheck = validate30MinCleaningBuffer(
        formData.room,
        formData.check_in_date,
        formData.check_out_date,
        formData.check_in_time,
        formData.check_out_time,
        existingBookings
      );

      if (!bufferCheck.valid) {
        toast({
          title: "30-Minute Cleaning Buffer Required",
          description: bufferCheck.reason,
          variant: "destructive"
        });
        setSubmitting(false);
        return;
      }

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
  const inputCls = "w-full h-14 rounded-2xl border border-slate-300 px-4 text-base bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium";
  const selectCls = "w-full h-14 rounded-2xl border border-slate-300 px-4 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium";

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-50 dark:bg-slate-950/50 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate("/bookings")} className="flex items-center gap-2 text-slate-700 hover:text-black mb-6 font-bold text-sm">
          <ArrowLeft size={18} /> Back To Bookings
        </button>

        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900">New Reservation</h1>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-0.5">Select stay dates first to view dynamically available rooms</p>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-8">
            {/* STEP 1: Select Guest */}
            <div>
              <label className={labelCls}>1. Select Guest *</label>
              <select name="guest" value={formData.guest} onChange={handleChange} className={selectCls}>
                <option value="">-- Choose Guest Profile --</option>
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

            {/* STEP 2: Select Dates & Times FIRST */}
            <div className="p-6 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-4">
              <span className="text-xs font-black uppercase tracking-widest text-blue-700 block">
                2. Select Stay Dates & Times
              </span>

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
            </div>

            {/* STEP 3: Available Rooms calculated for those dates */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={labelCls}>3. Select Available Room *</label>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {availableRoomsForDates.length} Room(s) Free for Selected Dates
                </span>
              </div>

              <select name="room" value={formData.room} onChange={handleChange} className={selectCls}>
                <option value="">-- Choose Available Room --</option>
                {availableRoomsForDates.map(r => (
                  <option key={r.id} value={r.id}>
                    Room {r.room_number} — {r.room_type_details?.name ?? 'Standard'} (₹{r.room_type_details?.base_price ?? '—'}/night)
                  </option>
                ))}
              </select>

              {availableRoomsForDates.length === 0 ? (
                <p className="text-xs text-amber-600 mt-2 font-semibold flex items-center gap-1">
                  ⚠️ No rooms available for the selected dates/times. Please adjust stay dates.
                </p>
              ) : (
                <p className="text-xs text-emerald-600 mt-2 font-semibold flex items-center gap-1">
                  <CheckCircle2 size={14} /> Showing rooms verified free from booking conflicts and 30-min cleaning buffer.
                </p>
              )}
            </div>

            {/* STEP 4: Occupancy & Pricing */}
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

            <div>
              <label className={labelCls}>Payment Status</label>
              <select name="payment_status" value={formData.payment_status} onChange={handleChange} className={selectCls}>
                <option value="Unpaid">Unpaid</option>
                <option value="Paid">Paid</option>
                <option value="PartiallyPaid">Partially Paid</option>
              </select>
            </div>

            <div>
              <label className={labelCls}>Special Requests</label>
              <textarea name="special_requests" value={formData.special_requests} onChange={handleChange}
                placeholder="Any special requirements..." rows={3}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-base bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-medium" />
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-base shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Calendar className="w-5 h-5" />}
                Confirm Reservation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewBookingPage;
