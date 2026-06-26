import React, { useEffect, useState } from "react";
import { useNavigate, useParams,useLocation } from "react-router-dom";
import { ArrowLeft, Image as ImageIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const EditTable = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
const tableData = location.state?.table;

  const [formData, setFormData] = useState({
    number: "",
    name: "",
    capacity: "2",
    type: "indoor",
    floorZone: "",
    status: "available",
    notes: "",
  });

  useEffect(() => {
  if (tableData) {
    setFormData({
      number: tableData.number || "",
      name: tableData.name || "",
      capacity: String(tableData.capacity || "2"),
      type: tableData.type || "indoor",
      floorZone: tableData.floorZone || "",
      status: tableData.status || "available",
      notes: tableData.notes || "",
    });
  }
}, [tableData]);

  const handleUpdate = () => {
    console.log(formData);

    // Update API

    navigate("/table-reservations");
  };

  return (
        <div className="min-h-screen   bg-blue-100 dark:bg-slate-950/50 p-6">
      <div className="max-w-5xl mx-auto">

        <div className="flex items-center gap-3 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/table-reservations")}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>

          <div>
            <h1 className="text-2xl font-black">
              Edit Table Settings
            </h1>

            <p className="text-slate-500">
              Modify specifications for the selected table.
            </p>
          </div>
        </div>

        <Card className="border-0 shadow-xl rounded-3xl">
          <CardContent className="p-8 space-y-6">

            <div className="grid md:grid-cols-2 gap-5">

              <div>
                <label className="text-sm font-semibold mb-2 block">
                  Table Number
                </label>

                <Input
                  value={formData.number}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      number: e.target.value,
                    })
                  }
                  className="h-12 rounded-xl"
                />
              </div>

              <div>
                <label className="text-sm font-semibold mb-2 block">
                  Table Name
                </label>

                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  className="h-12 rounded-xl"
                />
              </div>

            </div>

            <div className="grid md:grid-cols-2 gap-5">

              <div>
                <label className="text-sm font-semibold mb-2 block">
                  Capacity
                </label>

                <Select
                  value={formData.capacity}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      capacity: value,
                    })
                  }
                >
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="2">2 Persons</SelectItem>
                    <SelectItem value="4">4 Persons</SelectItem>
                    <SelectItem value="6">6 Persons</SelectItem>
                    <SelectItem value="8">8 Persons</SelectItem>
                    <SelectItem value="10">10 Persons</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-semibold mb-2 block">
                  Table Type
                </label>

                <Select
                  value={formData.type}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      type: value,
                    })
                  }
                >
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="indoor">
                      Indoor
                    </SelectItem>

                    <SelectItem value="outdoor">
                      Outdoor
                    </SelectItem>

                    <SelectItem value="vip">
                      VIP Lounge
                    </SelectItem>

                    <SelectItem value="family">
                      Family Section
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">
                Floor / Zone
              </label>

              <Select
                value={formData.floorZone}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    floorZone: value,
                  })
                }
              >
                <SelectTrigger className="h-12 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="Ground Floor - Main Hall">
                    Ground Floor - Main Hall
                  </SelectItem>

                  <SelectItem value="VIP Hall">
                    VIP Hall
                  </SelectItem>

                  <SelectItem value="Outdoor Deck">
                    Outdoor Deck
                  </SelectItem>

                  <SelectItem value="Rooftop">
                    Rooftop Garden
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">
                Table Status
              </label>

              <Select
                value={formData.status}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    status: value,
                  })
                }
              >
                <SelectTrigger className="h-12 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="available">
                    Available
                  </SelectItem>

                  <SelectItem value="maintenance">
                    Maintenance
                  </SelectItem>

                  <SelectItem value="reserved">
                    Reserved
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">
                Table Image (Optional)
              </label>

              <div className="border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer">

                <div className="w-14 h-14 rounded-full bg-slate-100 mx-auto flex items-center justify-center mb-3">
                  <ImageIcon className="w-6 h-6 text-slate-500" />
                </div>

                <p className="font-medium">
                  Click to upload photo
                </p>

                <p className="text-sm text-slate-500">
                  PNG, JPG up to 5MB
                </p>

              </div>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">
                Special Notes
              </label>

              <Textarea
                rows={4}
                placeholder="e.g. Near window, extra chair access..."
                value={formData.notes}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    notes: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">

              <Button
                variant="outline"
                onClick={() =>
                  navigate("/table-reservations")
                }
              >
                Cancel
              </Button>

              <Button
                onClick={handleUpdate}
                className="bg-black hover:bg-black/90 px-8"
              >
                Update Table
              </Button>

            </div>

          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default EditTable;