 import React, { useState } from "react";
import { ArrowLeft, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";

const NewBookingPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    guestName: "",
    roomType: "",
    roomNumber: "",
    checkInDate: "2026-06-20",
    checkOutDate: "2026-06-21",
    adults: 1,
    children: 0,
    payment: "Pending",
    totalAmount: "",
    paidAmount: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = () => {
    console.log(formData);

    // API Call Here

    navigate("/bookings");
  };

  return (
    <div className="min-h-screen   bg-blue-100 dark:bg-slate-950/50 p-4">
      <div className="max-w-5xl mx-auto">

        {/* Back Button */}
        <button
          onClick={() => navigate("/bookings")}
          className="flex items-center gap-2 text-slate-800 hover:text-black mb-6"
        >
          <ArrowLeft size={18} />
          Back To Bookings
        </button>

        {/* Card */}
        <div className=" bg-blue-100 dark:bg-slate-950/50 rounded-xl shadow-xl border overflow-hidden">

          {/* Header */}
          <div className="px-4 py-3 border-b">
            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>

              <div>
                <h1 className="text-3xl font-bold text-slate-900">
                  New Reservation
                </h1>

                <p className="text-sm font-semibold uppercase tracking-wider text-slate-400 mt-1">
                  Provide guest details and room allocation parameters
                </p>
              </div>

            </div>
          </div>

          {/* Form */}
          <div className="p-8">

            {/* Guest Name */}
            <div className="mb-6">
              <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Guest Name
              </label>

              <input
                type="text"
                name="guestName"
                value={formData.guestName}
                onChange={handleChange}
                placeholder="e.g., Jane Doe"
                className="w-full h-14 rounded-2xl border border-slate-300 px-4 text-lg"
              />
            </div>

            {/* Room Type & Room Number */}
            <div className="grid md:grid-cols-2 gap-5 mb-6">

              <div>
                <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Room Type
                </label>

                <select
                  name="roomType"
                  value={formData.roomType}
                  onChange={handleChange}
                  className="w-full h-14 rounded-2xl border border-slate-300 px-4"
                >
                  <option value="">Select Type</option>
                  <option>Standard Room (₹4500)</option>
                  <option>Deluxe Room (₹7500)</option>
                  <option>Suite Room (₹15000)</option>
                </select>
              </div>

              <div>
                <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Room Number
                </label>

                <select
                  name="roomNumber"
                  value={formData.roomNumber}
                  onChange={handleChange}
                  className="w-full h-14 rounded-2xl border border-slate-300 px-4"
                >
                  <option value="">Select Room</option>
                  <option>Room 101</option>
                  <option>Room 102</option>
                  <option>Room 201</option>
                  <option>Room 301</option>
                </select>
              </div>

            </div>

            {/* Dates */}
            <div className="grid md:grid-cols-2 gap-5 mb-6">

              <div>
                <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Check-In Date
                </label>

                <input
                  type="date"
                  name="checkInDate"
                  value={formData.checkInDate}
                  onChange={handleChange}
                  className="w-full h-14 rounded-2xl border border-slate-300 px-4"
                />
              </div>

              <div>
                <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Check-Out Date
                </label>

                <input
                  type="date"
                  name="checkOutDate"
                  value={formData.checkOutDate}
                  onChange={handleChange}
                  className="w-full h-14 rounded-2xl border border-slate-300 px-4"
                />
              </div>

            </div>

            {/* Adults / Children / Payment */}
            <div className="grid md:grid-cols-3 gap-5 mb-6">

              <div>
                <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Adults
                </label>

                <input
                  type="number"
                  name="adults"
                  value={formData.adults}
                  onChange={handleChange}
                  className="w-full h-14 rounded-2xl border border-slate-300 px-4"
                />
              </div>

              <div>
                <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Children
                </label>

                <input
                  type="number"
                  name="children"
                  value={formData.children}
                  onChange={handleChange}
                  className="w-full h-14 rounded-2xl border border-slate-300 px-4"
                />
              </div>

              <div>
                <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Payment
                </label>

                <select
                  name="payment"
                  value={formData.payment}
                  onChange={handleChange}
                  className="w-full h-14 rounded-2xl border border-slate-300 px-4"
                >
                  <option>Pending</option>
                  <option>Partial</option>
                  <option>Paid</option>
                </select>
              </div>

            </div>

            {/* Amounts */}
            <div className="grid md:grid-cols-2 gap-5">

              <div>
                <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Total Amount (₹)
                </label>

                <input
                  type="number"
                  name="totalAmount"
                  value={formData.totalAmount}
                  onChange={handleChange}
                  className="w-full h-14 rounded-2xl border border-slate-300 px-4"
                />
              </div>

              <div>
                <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Paid Amount (₹)
                </label>

                <input
                  type="number"
                  name="paidAmount"
                  value={formData.paidAmount}
                  onChange={handleChange}
                  className="w-full h-14 rounded-2xl border border-slate-300 px-4"
                />
              </div>

            </div>

          </div>

          {/* Footer */}
          <div className="border-t px-8 py-5 flex justify-end gap-3 bg-slate-50">

            <button
              onClick={() => navigate("/bookings")}
              className="h-12 px-8 rounded-xl border border-slate-300 font-medium"
            >
              Cancel
            </button>

            <button
              onClick={handleSubmit}
              className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            >
              Confirm Booking
            </button>

          </div>

        </div>
      </div>
    </div>
  );
};

export default NewBookingPage;