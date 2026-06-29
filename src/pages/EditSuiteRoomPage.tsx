import React, { useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { partialUpdateRoom } from "@/services/roomService";

const EditSuiteRoomPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const room = location.state?.room;

  const [formData, setFormData] = useState({
    roomNumber: room?.room_number || "",
    floor: String(room?.floor || ""),
    suiteCategory: room?.room_type_detail?.name || "Executive Suite",
    price: String(room?.price_per_night || ""),
    liveStatus: room?.status || "available",
    smokingAllowed: room?.is_smoking ? "Yes" : "No",
    operationalStatus: room?.is_active ? "Active" : "Inactive",
    remarks: room?.remarks || "",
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

  const handleUpdate = () => {
    console.log("Updating Suite:", id, formData);

    // API Call

    navigate("/suites");
  };

  return (
    <div className="min-h-screen  bg-blue-100 dark:bg-slate-950/50 ">
      <div className="max-w-5xl mx-auto   bg-blue-100 dark:bg-slate-950/50 rounded-xl shadow-lg border overflow-hidden">

        <div className="px-8 py-6 border-b">
          <h1 className="text-2xl font-bold">
            Edit Suite {formData.roomNumber}
          </h1>

          <p className="text-slate-500 mt-2">
            Update suite information and status.
          </p>
        </div>

        <div className="p-8">

          <div className="grid md:grid-cols-2 gap-5">

            <div>
              <label className="block mb-2 text-sm font-medium">
                Room Number
              </label>

              <input
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium">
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

        <div className="border-t px-8 py-5 flex justify-end gap-3 bg-slate-50">

          <button
            onClick={() => navigate("/suites")}
            className="px-6 h-11 rounded-xl border font-medium"
          >
            Cancel
          </button>

          <button
            onClick={handleUpdate}
            className="px-8 h-11 rounded-xl bg-black text-white font-medium hover:bg-slate-800"
          >
            Update Suite
          </button>

        </div>

      </div>
    </div>
  );
};

export default EditSuiteRoomPage;