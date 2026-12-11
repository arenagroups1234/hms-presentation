import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRoom, getRoomTypes } from "@/services/roomService";
import { useToast } from "@/hooks/use-toast";

const AddDeluxeRoomPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    roomNumber: "",
    floor: "3",
    roomType: "Deluxe Room",
    price: "7500",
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
    const dlxType = types.find((t) => t.name.toLowerCase().includes("deluxe")) || types[1] || types[0];
    await createRoom({
      room_number: formData.roomNumber.trim(),
      floor: Number(formData.floor) || 3,
      room_type: dlxType?.id || "rt-dlx",
      price_per_night: Number(formData.price) || 7500,
      status: formData.liveStatus,
      is_smoking: formData.smokingAllowed === "Yes",
      is_active: formData.operationalStatus === "Active",
      remarks: formData.remarks,
    });
    toast({ title: "Deluxe Room Created", description: `Room ${formData.roomNumber} added successfully.` });
    navigate("/deluxe-rooms");
  };

  return (
    <div className="min-h-screen bg-blue-100 dark:bg-slate-950/50 ">
      <div className="max-w-5xl mx-auto  bg-blue-100 dark:bg-slate-950/50  shadow-lg border overflow-hidden">

        <div className="px-8 py-6 border-b">
          <h1 className="text-2xl font-bold">
            Add New Deluxe Room
          </h1>

          <p className="text-slate-500 mt-2">
            Create a new deluxe room in the hotel inventory.
          </p>
        </div>

        <div className="p-8">
          <div className="grid md:grid-cols-2 gap-5">

            <div>
              <label className="text-sm font-medium mb-2 block">
                Room Number
              </label>

              <input
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                placeholder="e.g. 301"
                className="w-full h-12 rounded-xl border px-4"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Floor
              </label>

              <input
                name="floor"
                value={formData.floor}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Room Type
              </label>

              <input
                disabled
                value={formData.roomType}
                className="w-full h-12 rounded-xl border bg-slate-100 px-4"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Price per Night (₹)
              </label>

              <input
                name="price"
                value={formData.price}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-5 mt-6">
            <div>
              <label className="text-sm font-medium mb-2 block">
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
              <label className="text-sm font-medium mb-2 block">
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
              <label className="text-sm font-medium mb-2 block">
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
            <label className="text-sm font-medium mb-2 block">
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

        <div className="border-t px-8 py-5 flex justify-end gap-3 bg-slate-50">
          <button
            onClick={() => navigate("/deluxe-rooms")}
            className="px-6 h-11 rounded-xl border font-medium"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="px-8 h-11 rounded-xl bg-black text-white font-medium hover:bg-slate-800"
          >
            Create Room
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddDeluxeRoomPage;