import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRoom, getRoomTypes } from "@/services/roomService";
import { useToast } from "@/hooks/use-toast";

const AddSuiteRoomPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    roomNumber: "",
    floor: "4",
    suiteCategory: "Executive Suite",
    price: "15000",
    liveStatus: "Available",
    smokingAllowed: "No",
    operationalStatus: "Active",
    remarks: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    if (!formData.roomNumber.trim()) {
      toast({ title: "Room number is required", variant: "destructive" });
      return;
    }
    const types = await getRoomTypes();
    const suiteType = types.find((t) => t.name.toLowerCase().includes("suite")) || types[2] || types[0];
    await createRoom({
      room_number: formData.roomNumber.trim(),
      floor: Number(formData.floor) || 4,
      room_type: suiteType?.id || "rt-exe",
      price_per_night: Number(formData.price) || 15000,
      status: formData.liveStatus,
      is_smoking: formData.smokingAllowed === "Yes",
      is_active: formData.operationalStatus === "Active",
      remarks: formData.remarks,
    });
    toast({ title: "Suite Room Created", description: `Room ${formData.roomNumber} added successfully.` });
    navigate("/suites");
  };

  return (
 <div className="min-h-screen bg-blue-100 dark:bg-slate-950/50 ">
      <div className="max-w-5xl mx-auto  bg-blue-100 dark:bg-slate-950/50  shadow-lg border overflow-hidden">
        {/* Header */}
        <div className="px-8 py-6 border-b">
          <h1 className="text-2xl font-bold">
            Add New Suite
          </h1>

          <p className="text-slate-500 mt-2">
            Create a new suite in the hotel inventory.
          </p>
        </div>

        {/* Form */}
        <div className="p-8">

          <div className="grid md:grid-cols-2 gap-5">

            <div>
              <label className="block mb-2 text-sm font-medium">
                Room Number
              </label>

              <input
                type="text"
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                placeholder="e.g. 501"
                className="w-full h-12 rounded-xl border px-4"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium">
                Floor
              </label>

              <input
                type="text"
                name="floor"
                value={formData.floor}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium">
                Suite Category
              </label>

              <select
                name="suiteCategory"
                value={formData.suiteCategory}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              >
                <option>Executive Suite</option>
                <option>Luxury Suite</option>
                <option>Presidential Suite</option>
                <option>Royal Suite</option>
                <option>Family Suite</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium">
                Price per Night (₹)
              </label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              />
            </div>

          </div>

          <div className="grid md:grid-cols-3 gap-5 mt-6">

            <div>
              <label className="block mb-2 text-sm font-medium">
                Live Status
              </label>

              <select
                name="liveStatus"
                value={formData.liveStatus}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              >
                <option>Available</option>
                <option>Occupied</option>
                <option>Reserved</option>
                <option>Maintenance</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium">
                Smoking Allowed
              </label>

              <select
                name="smokingAllowed"
                value={formData.smokingAllowed}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              >
                <option>No</option>
                <option>Yes</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium">
                Operational Status
              </label>

              <select
                name="operationalStatus"
                value={formData.operationalStatus}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

          </div>

          <div className="mt-6">
            <label className="block mb-2 text-sm font-medium">
              Internal Remarks
            </label>

            <textarea
              rows={5}
              name="remarks"
              value={formData.remarks}
              onChange={handleChange}
              placeholder="Internal notes..."
              className="w-full rounded-2xl border p-4 resize-none"
            />
          </div>

        </div>

        {/* Footer */}
        <div className="border-t px-8 py-5 flex justify-end gap-3 bg-slate-50">

          <button
            onClick={() => navigate("/suites")}
            className="px-6 h-11 rounded-xl border font-medium"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="px-8 h-11 rounded-xl bg-black text-white font-medium hover:bg-slate-800"
          >
            Create Suite
          </button>

        </div>
      </div>
    </div>
  );
};

export default AddSuiteRoomPage;