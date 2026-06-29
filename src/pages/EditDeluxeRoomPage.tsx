 import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { getRooms, partialUpdateRoom } from "@/services/roomService";

const EditDeluxeRoomPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    roomNumber: "",
    floor: "",
    roomType: "",
    price: "",
    liveStatus: "",
    smokingAllowed: "",
    operationalStatus: "",
    remarks: "",
  });

  useEffect(() => {
    loadRoom();
  }, [id]);

  const loadRoom = async () => {
    try {
      const rooms = await getRooms();

      const room = rooms.find(
        (r: any) => String(r.id) === String(id)
      );

      if (room) {
        setFormData({
          roomNumber: room.room_number || "",
          floor: String(room.floor || ""),
          roomType:
            room.room_type_detail?.name || "Deluxe Room",
          price: String(
            room.price_per_night ||
              room.room_type_detail?.base_price ||
              ""
          ),
          liveStatus: room.status || "available",
          smokingAllowed: room.is_smoking
            ? "true"
            : "false",
          operationalStatus: room.is_active
            ? "true"
            : "false",
          remarks: room.remarks || "",
        });
      }
    } catch (error) {
      console.error("Room Load Error", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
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
        booked: 'Occupied',
        cleaning: 'Dirty',
        maintenance: 'Maintenance',
        reserved: 'Occupied',
      };

      await partialUpdateRoom(id as string, {
        room_number: formData.roomNumber,
        floor: Number(formData.floor),
        status: statusMap[formData.liveStatus] || 'Available',
        is_smoking:
          formData.smokingAllowed === "true",
        remarks: formData.remarks,
        price_per_night: Number(formData.price),
      });

      navigate("/deluxe-rooms");
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center">
        Loading Room...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-100 dark:bg-slate-950/50 flex items-center justify-center">
      <div className="w-full max-w-5xl  bg-blue-100 dark:bg-slate-950/50 rounded-xl shadow-2xl overflow-hidden">

        <div className="flex items-start justify-between px-8 py-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Edit Room {formData.roomNumber}
            </h2>

            <p className="text-slate-500 mt-1">
              Update room information and status.
            </p>
          </div>

          <button
            onClick={() => navigate("/deluxe-rooms")}
            className="text-slate-500 hover:text-red-500"
          >
            <X size={22} />
          </button>
        </div>

        <div className="p-8">

          <div className="grid md:grid-cols-2 gap-5">

            <div>
              <label className="block mb-2 font-medium">
                Room Number
              </label>

              <input
                type="text"
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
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
              <label className="block mb-2 font-medium">
                Room Type
              </label>

              <input
                type="text"
                value={formData.roomType}
                disabled
                className="w-full h-12 rounded-xl border bg-slate-100 px-4"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Price Per Night (₹)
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
              <label className="block mb-2 font-medium">
                Live Status
              </label>

              <select
                name="liveStatus"
                value={formData.liveStatus}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              >
                <option value="available">
                  Available
                </option>
                <option value="booked">
                  Occupied
                </option>
                <option value="reserved">
                  Reserved
                </option>
                <option value="maintenance">
                  Maintenance
                </option>
              </select>
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Smoking Allowed
              </label>

              <select
                name="smokingAllowed"
                value={formData.smokingAllowed}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              >
                <option value="true">
                  Yes (Smoking)
                </option>
                <option value="false">
                  No (Non Smoking)
                </option>
              </select>
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Operational Status
              </label>

              <select
                name="operationalStatus"
                value={formData.operationalStatus}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border px-4"
              >
                <option value="true">
                  Active
                </option>
                <option value="false">
                  Inactive
                </option>
              </select>
            </div>

          </div>

          <div className="mt-6">
            <label className="block mb-2 font-medium">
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

        <div className="border-t bg-slate-50 px-8 py-5 flex justify-end gap-3">

          <button
            onClick={() => navigate("/deluxe-rooms")}
            className="h-12 px-6 rounded-xl border"
          >
            Cancel
          </button>

          <button
            onClick={handleUpdate}
            className="h-12 px-8 rounded-xl bg-black text-white"
          >
            Update Room
          </button>

        </div>

      </div>
    </div>
  );
};

export default EditDeluxeRoomPage;