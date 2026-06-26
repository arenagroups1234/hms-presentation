
import React, { useState } from "react";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const NewGuestPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    city: "",
    phone: "",
    identityType: "Passport",
    identityNumber: "",
    stays: 1,
    totalSpent: 0,
    vipTier: "Regular Member",
    checkInDate: "2026-06-20",
    checkInTime: "12:00 PM",
    checkOutDate: "2026-06-21",
    checkOutTime: "11:00 AM",
    address: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = () => {
    console.log("Guest Data:", formData);
    navigate("/guests");
  };

  const inputClass =
    "w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-black/10";

  return (
    <div className="p-6  bg-blue-100 dark:bg-slate-950/50">
      <div className="max-w-7xl mx-auto  bg-blue-100 dark:bg-slate-950/50 rounded-xl border shadow-xl overflow-hidden">

        {/* Header */}
        <div className="p-4 border-b flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Add New Guest Profile
            </h1>

            <p className="text-slate-500 mt-2">
              Register a new guest profile details in the CRM loyalty databases.
            </p>
          </div>

          <button
            onClick={() => navigate("/guests")}
            className="text-slate-500 hover:text-red-500"
          >
            <X size={22} />
          </button>
        </div>

        {/* Form */}
        <div className="p-8">

          <div className="grid md:grid-cols-2 gap-6">

            <div>
              <label className="block mb-2 font-medium">
                Full Name
              </label>

              <input
                name="fullName"
                placeholder="e.g. John Doe"
                value={formData.fullName}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                City
              </label>

              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            

            <div>
              <label className="block mb-2 font-medium">
                Phone Number
              </label>

              <input
                name="phone"
                placeholder="e.g. +1555-0101"
                value={formData.phone}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Identity Proof Card
              </label>

              <select
                name="identityType"
                value={formData.identityType}
                onChange={handleChange}
                className={inputClass}
              >
                <option>Passport</option>
                <option>Aadhar Card</option>
                <option>Driving License</option>
                <option>Voter ID</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Identity Number
              </label>

              <input
                name="identityNumber"
                placeholder="e.g. N98765432"
                value={formData.identityNumber}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-6 mt-6">

            <div>
              <label className="block mb-2 font-medium">
                Stays (Bookings)
              </label>

              <input
                name="stays"
                value={formData.stays}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Total Spent (₹)
              </label>

              <input
                name="totalSpent"
                value={formData.totalSpent}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                VIP Loyalty Tier
              </label>

              <select
                name="vipTier"
                value={formData.vipTier}
                onChange={handleChange}
                className={inputClass}
              >
                <option>Regular Member</option>
                <option>Silver VIP</option>
                <option>Gold VIP</option>
                <option>Premium VIP</option>
              </select>
            </div>

          </div>

          {/* Dates */}
          <div className="grid md:grid-cols-4 gap-6 mt-6">

            <div>
              <label className="block mb-2 font-medium">
                Check-In Date
              </label>

              <input
                type="date"
                name="checkInDate"
                value={formData.checkInDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Time
              </label>

              <input
                name="checkInTime"
                value={formData.checkInTime}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Check-Out Date
              </label>

              <input
                type="date"
                name="checkOutDate"
                value={formData.checkOutDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Time
              </label>

              <input
                name="checkOutTime"
                value={formData.checkOutTime}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

          </div>

          {/* Address */}
          <div className="mt-6">
            <label className="block mb-2 font-medium">
              Registered Home Address
            </label>

            <input
              name="address"
              placeholder="e.g. 123 Luxury Ave, Beverly Hills, CA"
              value={formData.address}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-slate-50 flex justify-end gap-3">

          <button
            onClick={() => navigate("/guests")}
            className="px-8 h-12 border rounded-xl font-medium"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="px-8 h-12 bg-black text-white rounded-xl font-medium hover:bg-slate-800"
          >
            Register Guest
          </button>

        </div>

      </div>
    </div>
  );
};

export default NewGuestPage;

