import React, { useEffect, useState } from "react";
import { useNavigate, useParams,useLocation } from "react-router-dom";
import { ArrowLeft, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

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
import { useToast } from "@/hooks/use-toast";
import { getTables, updateTable } from "@/services/restaurantAdminTableService";

const EditTable = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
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
    const loadTable = async () => {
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
        return;
      }

      if (id) {
        setLoading(true);
        try {
          const allTables = await getTables();
          const match = allTables.find(t => t.id === id);
          if (match) {
            setFormData({
              number: match.number || "",
              name: match.name || "",
              capacity: String(match.capacity || "2"),
              type: match.type || "indoor",
              floorZone: match.floorZone || "",
              status: match.status || "available",
              notes: match.notes || "",
            });
          }
        } catch (error) {
          console.error(error);
          toast({
            title: "Error",
            description: "Failed to load table details.",
            variant: "destructive",
          });
        } finally {
          setLoading(false);
        }
      }
    };

    loadTable();
  }, [id, tableData]);

  const handleUpdate = async () => {
    const newErrors: Record<string, boolean> = {};

    if (!formData.number || !/^\d{1,5}$/.test(formData.number.trim())) {
      newErrors.number = true;
    }
    if (!formData.name || !/^[a-zA-Z\s]{1,20}$/.test(formData.name.trim())) {
      newErrors.name = true;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast({
        title: "Validation Error",
        description: "Please correct the highlighted fields in red",
        variant: "destructive",
      });
      return;
    }

    setErrors({});

    if (!id) return;

    setIsSubmitting(true);
    try {
      await updateTable(id, {
        number: formData.number,
        name: formData.name,
        capacity: parseInt(formData.capacity),
        type: formData.type as any,
        floorZone: formData.floorZone,
        status: formData.status as any,
        notes: formData.notes,
      } as any);

      toast({
        title: "Table Updated!",
        description: `Table ${formData.number} has been updated successfully.`,
      });
      navigate("/table-reservations");
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to update table.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500" />
      </div>
    );
  }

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
                  Table Number *
                </label>

                <Input
                  value={formData.number}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      number: e.target.value.replace(/\D/g, '').slice(0, 5),
                    });
                    setErrors(prev => ({ ...prev, number: false }));
                  }}
                  className={cn("h-12 rounded-xl transition-all", errors.number ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "")}
                />
              </div>

              <div>
                <label className="text-sm font-semibold mb-2 block">
                  Table Name *
                </label>

                <Input
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      name: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20),
                    });
                    setErrors(prev => ({ ...prev, name: false }));
                  }}
                  className={cn("h-12 rounded-xl transition-all", errors.name ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "")}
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
                disabled={isSubmitting}
              >
                Cancel
              </Button>

              <Button
                onClick={handleUpdate}
                disabled={isSubmitting}
                className="bg-black hover:bg-black/90 px-8"
              >
                {isSubmitting ? "Updating..." : "Update Table"}
              </Button>

            </div>

          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default EditTable;