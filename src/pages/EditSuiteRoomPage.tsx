import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { getRooms, partialUpdateRoom } from "@/services/roomService";
import { X } from "lucide-react";

const EditSuiteRoomPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    roomNumber: "",
    floor: "",
    suiteCategory: "Executive Suite",
    price: "",
    liveStatus: "available",
    smokingAllowed: "false",
    operationalStatus: "true",
    remarks: "",
  });

  useEffect(() => {
    loadRoom();
  }, [id]);

  const loadRoom = async () => {
    try {
      if (location.state?.room) {
        const r = location.state.room;
        setFormData({
          roomNumber: r.room_number || "",
          floor: String(r.floor || ""),
          suiteCategory: r.room_type_detail?.name || "Executive Suite",
          price: String(r.price_per_night || ""),
          liveStatus: (() => {
            const status = (r.status || "available").toLowerCase();
            return status === "booked" ? "occupied" : status;
          })(),
          smokingAllowed: r.is_smoking ? "true" : "false",
          operationalStatus: r.is_active ? "true" : "false",
          remarks: r.remarks || "",
        });
        setLoading(false);
        return;
      }

      const rooms = await getRooms();
      const room = rooms.find((r: any) => String(r.id) === String(id));
      if (room) {
        setFormData({
          roomNumber: room.room_number || "",
          floor: String(room.floor || ""),
          suiteCategory: room.room_type_detail?.name || "Executive Suite",
          price: String(
            room.price_per_night || room.room_type_detail?.base_price || ""
          ),
          liveStatus: (() => {
            const status = (room.status || "available").toLowerCase();
            return status === "booked" ? "occupied" : status;
          })(),
          smokingAllowed: room.is_smoking ? "true" : "false",
          operationalStatus: room.is_active ? "true" : "false",
          remarks: room.remarks || "",
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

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

  const handleUpdate = async () => {
    try {
      const statusMap: Record<string, string> = {
        available: 'Available',
        occupied: 'Occupied',
      };

      await partialUpdateRoom(id as string, {
        room_number: formData.roomNumber,
        floor: Number(formData.floor),
        status: statusMap[formData.liveStatus] || 'Available',
        is_smoking: formData.smokingAllowed === "true",
        is_active: formData.operationalStatus === "true",
        remarks: formData.remarks,
        price_per_night: Number(formData.price),
      });

      navigate("/suites");
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center">
        Loading Suite...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-100 dark:bg-slate-950/50 flex items-center justify-center">
      <div className="w-full max-w-5xl bg-blue-100 dark:bg-slate-950/50 rounded-xl shadow-lg border overflow-hidden">
        <div className="flex items-start justify-between px-8 py-6 border-b">
          <div>
            <h1 className="text-2xl font-bold">
              Edit Suite {formData.roomNumber}
            </h1>
            <p className="text-slate-500 mt-2">
              Update suite information and status.
            </p>
          </div>
          <button onClick={() => navigate("/suites")}>
            <X size={22} />
          </button>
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
              <input
                value={formData.suiteCategory}
                disabled
                className="w-full h-12 rounded-xl border bg-slate-100 px-4"
              />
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
                <option value="available">Available</option>
                <option value="occupied">Occupied</option>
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
                <option value="false">No (Non-Smoking)</option>
                <option value="true">Yes (Smoking)</option>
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
                <option value="true">Active</option>
                <option value="false">Inactive</option>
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