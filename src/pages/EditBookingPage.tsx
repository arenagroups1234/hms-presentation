import React, { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams, useLocation} from "react-router-dom";
import { getRoomTypes, getRooms } from "@/services/roomService";
import { partialUpdateBooking } from "@/services/bookingService";
import { useToast } from "@/hooks/use-toast";
import { Room, RoomTypeDetail } from "@/types";

const EditBookingPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { toast } = useToast();
const [roomTypes, setRoomTypes] = useState<RoomTypeDetail[]>([]);
const [rooms, setRooms] = useState<Room[]>([]);
  const [booking, setBooking] = useState({
  guestName: "",
  roomType: "",
  roomNumber: "",
  checkIn: "",
  checkOut: "",
  adults: 1,
  children: 0,
  paymentStatus: "pending",
  totalAmount: "",
  paidAmount: "",
});
useEffect(() => {
  const loadData = async () => {
    const [types, roomList] = await Promise.all([
      getRoomTypes(),
      getRooms(),
    ]);

    setRoomTypes(types);
    setRooms(roomList);
  };

  loadData();
}, []);

  useEffect(() => {
  if (!location.state?.booking) return;

  const data = location.state.booking;

  const selectedRoom = rooms.find(
    (r) =>
      String(r.room_number) === String(data.roomNumber)
  );

  const selectedRoomType = roomTypes.find(
    (t) => t.id === selectedRoom?.room_type
  );

  setBooking({
    guestName: data.guestName || "",

    roomType:
      data.roomType ||
      selectedRoomType?.name ||
      "Standard Room",

    roomNumber: data.roomNumber || "",

    checkIn: data.checkIn || "",

    checkOut: data.checkOut || "",

    adults: data.adults || 1,

    children: data.children || 0,

    paymentStatus: data.paymentStatus || "pending",

    totalAmount: String(data.totalAmount || ""),

    paidAmount: String(data.paidAmount || ""),
  });
}, [location, rooms, roomTypes]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    setBooking({
      ...booking,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async () => {
    if (!id) return;
    try {
      const paymentStatusMap: Record<string, string> = {
        paid: "Paid",
        pending: "Unpaid",
        partial: "PartiallyPaid"
      };

      const payload = {
        payment_status: paymentStatusMap[booking.paymentStatus] || "Unpaid",
        total_amount: Number(booking.totalAmount),
        paid_amount: Number(booking.paidAmount),
        check_in_date: booking.checkIn,
        check_out_date: booking.checkOut,
      };

      await partialUpdateBooking(id, payload);
      toast({ title: "Booking Updated", description: "Successfully updated the booking details." });
      navigate("/bookings");
    } catch (err: any) {
      toast({ title: "Update Failed", description: err?.response?.data?.detail || "Server error", variant: "destructive" });
    }
  };

  return (
    <div className="p-4  bg-blue-100 dark:bg-slate-950/50">
      <div className="max-w-6xl mx-auto">

        <button
          onClick={() => navigate("/bookings")}
          className="flex items-center gap-2 mb-6 text-slate-800 hover:text-black"
        >
          <ArrowLeft size={18} />
          Back To Bookings
        </button>

        <div className=" bg-blue-100 dark:bg-slate-950/50 rounded-xl shadow-xl border overflow-hidden">

          <div className="p-4 border-b">
            <h1 className="text-2xl font-bold">
              Edit Reservation
            </h1>

            <p className="text-slate-500 mt-2">
              Update guest details and room allocation.
            </p>
          </div>

          <div className="p-8">

            <div className="grid md:grid-cols-2 gap-6">

              <div>
                <label className="block mb-2 font-medium">
                  Guest Name
                </label>

                <input
                  name="guestName"
                  value={booking.guestName}
                  onChange={handleChange}
                  className="w-full h-12 border rounded-xl px-4"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Room Type
                </label>

                 <select
  name="roomType"
  value={booking.roomType}
  onChange={handleChange}
  className="w-full h-12 border rounded-xl px-4 bg-white"
>
  <option value="">Select Room Type</option>

  <option value="Standard Room">
    Standard Room
  </option>

  <option value="Deluxe Room">
    Deluxe Room
  </option>

  <option value="Suite Room">
    Suite Room
  </option>
</select>
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Room Number
                </label>

                <input
                  name="roomNumber"
                  value={booking.roomNumber}
                  onChange={handleChange}
                  className="w-full h-12 border rounded-xl px-4"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Payment Status
                </label>

                <select
                  name="paymentStatus"
                  value={booking.paymentStatus}
                  onChange={handleChange}
                  className="w-full h-12 border rounded-xl px-4"
                >
                  <option value="paid">Paid</option>
                  <option value="partial">Partial</option>
                  <option value="pending">Pending</option>
                </select>
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Check-In
                </label>

                <input
                  type="date"
                  name="checkIn"
                  value={booking.checkIn}
                  onChange={handleChange}
                  className="w-full h-12 border rounded-xl px-4"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Check-Out
                </label>

                <input
                  type="date"
                  name="checkOut"
                  value={booking.checkOut}
                  onChange={handleChange}
                  className="w-full h-12 border rounded-xl px-4"
                />
              </div>

            </div>

            <div className="grid md:grid-cols-2 gap-6 mt-6">

              <div>
                <label className="block mb-2 font-medium">
                  Total Amount
                </label>

                <input
                  name="totalAmount"
                  value={booking.totalAmount}
                  onChange={handleChange}
                  className="w-full h-12 border rounded-xl px-4"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Paid Amount
                </label>

                <input
                  name="paidAmount"
                  value={booking.paidAmount}
                  onChange={handleChange}
                  className="w-full h-12 border rounded-xl px-4"
                />
              </div>

            </div>

          </div>

          <div className="p-6 border-t flex justify-end gap-3 bg-slate-50">

            <button
              onClick={() => navigate("/bookings")}
              className="h-12 px-6 rounded-xl border"
            >
              Cancel
            </button>

            <button
              onClick={handleUpdate}
              className="h-12 px-8 rounded-xl bg-blue-600 text-white"
            >
              Save Changes
            </button>

          </div>

        </div>
      </div>
    </div>
  );
};

export default EditBookingPage;