// src/pages/restaurant/AddTable.tsx

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Image as ImageIcon,
  Sparkles,
  MapPin,
  Users,
  LayoutGrid,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { createTable } from "@/services/restaurantAdminTableService";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const AddTable = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const [formData, setFormData] = useState({
    tableNumber: "",
    tableName: "",
    capacity: "2",
    shape: "round",
    tableType: "indoor",
    floorZone: "Ground Floor",
    status: "available",
    minimumSpend: "",
    nearWindow: false,
    featuredTable: false,
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, boolean> = {};

    if (!formData.tableNumber || !/^\d{1,5}$/.test(formData.tableNumber.trim())) {
      newErrors.tableNumber = true;
    }
    if (!formData.tableName || !/^[a-zA-Z\s]{1,20}$/.test(formData.tableName.trim())) {
      newErrors.tableName = true;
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

    setIsSubmitting(true);
    try {
      await createTable({
        number: formData.tableNumber,
        name: formData.tableName,
        capacity: parseInt(formData.capacity),
        type: formData.tableType as any,
        floorZone: formData.floorZone,
        status: formData.status as any,
        notes: formData.notes,
        position: { x: 0, y: 0 }
      } as any);

      toast({
        title: "Table Added!",
        description: `Table ${formData.tableNumber} has been added successfully.`,
      });
      navigate("/table-reservations");
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to add table. Please check if table number is unique.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen  bg-blue-100 dark:bg-slate-950/50 p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}

        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/table-reservations")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div>
            <h1 className="text-2xl font-black text-slate-900">
              Register New Table
            </h1>

            <p className="text-slate-500">
              Add a new table to your restaurant floor plan.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          <Card className="border-0 shadow-xl rounded-3xl">
            <CardContent className="p-8 space-y-8">

              {/* Basic Information */}

              <div>
                <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
                  <LayoutGrid className="w-5 h-5 text-blue-600" />
                  Table Information
                </h2>

                <div className="grid md:grid-cols-2 gap-5">

                  <div className="space-y-2">
                    <Label>Table Number *</Label>
                    <Input
                      placeholder="e.g. 101"
                      value={formData.tableNumber}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          tableNumber: e.target.value.replace(/\D/g, '').slice(0, 5),
                        });
                        setErrors(prev => ({ ...prev, tableNumber: false }));
                      }}
                      className={cn("h-12 rounded-xl transition-all", errors.tableNumber ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Table Name *</Label>
                    <Input
                      placeholder="e.g. Family Corner"
                      value={formData.tableName}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          tableName: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20),
                        });
                        setErrors(prev => ({ ...prev, tableName: false }));
                      }}
                      className={cn("h-12 rounded-xl transition-all", errors.tableName ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "")}
                    />
                  </div>

                </div>
              </div>

              {/* Configuration */}

              <div>
                <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-600" />
                  Seating Configuration
                </h2>

                <div className="grid md:grid-cols-3 gap-5">

                  <div className="space-y-2">
                    <Label>Capacity</Label>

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

                  <div className="space-y-2">
                    <Label>Table Shape</Label>

                    <Select
                      value={formData.shape}
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          shape: value,
                        })
                      }
                    >
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="round">Round</SelectItem>
                        <SelectItem value="square">Square</SelectItem>
                        <SelectItem value="rectangle">Rectangle</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Table Type</Label>

                    <Select
                      value={formData.tableType}
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          tableType: value,
                        })
                      }
                    >
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="indoor">Indoor</SelectItem>
                        <SelectItem value="outdoor">Outdoor</SelectItem>
                        <SelectItem value="vip">VIP Lounge</SelectItem>
                        <SelectItem value="family">Family Area</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                </div>
              </div>

              {/* Location */}

              <div>
                <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-purple-600" />
                  Location Details
                </h2>

                <div className="grid md:grid-cols-2 gap-5">

                  <div className="space-y-2">
                    <Label>Floor / Zone</Label>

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
                        <SelectItem value="Ground Floor">
                          Ground Floor
                        </SelectItem>

                        <SelectItem value="Rooftop">
                          Rooftop Garden
                        </SelectItem>

                        <SelectItem value="VIP Hall">
                          VIP Hall
                        </SelectItem>

                        <SelectItem value="Outdoor">
                          Outdoor Seating
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Table Status</Label>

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

                </div>
              </div>

              {/* Finance */}

              <div className="space-y-2">
                <Label>Minimum Spend (₹)</Label>

                <Input
                  type="number"
                  placeholder="500"
                  className="h-12 rounded-xl"
                  value={formData.minimumSpend}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      minimumSpend: e.target.value,
                    })
                  }
                />
              </div>

              {/* Features */}

              <div className="space-y-4">

                <div className="border rounded-2xl p-5 flex items-center justify-between bg-blue-50">
                  <div>
                    <h4 className="font-bold">
                      Near Window
                    </h4>

                    <p className="text-sm text-slate-500">
                      Mark this table as window seating
                    </p>
                  </div>

                  <Switch
                    checked={formData.nearWindow}
                    onCheckedChange={(value) =>
                      setFormData({
                        ...formData,
                        nearWindow: value,
                      })
                    }
                  />
                </div>

                <div className="border rounded-2xl p-5 flex items-center justify-between bg-orange-50">
                  <div>
                    <h4 className="font-bold flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-orange-500" />
                      Featured Table
                    </h4>

                    <p className="text-sm text-slate-500">
                      Highlight this table in reservations
                    </p>
                  </div>

                  <Switch
                    checked={formData.featuredTable}
                    onCheckedChange={(value) =>
                      setFormData({
                        ...formData,
                        featuredTable: value,
                      })
                    }
                  />
                </div>

              </div>

              {/* Upload */}

              <div>
                <Label>Table Image</Label>

                <div className="mt-2 border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer hover:bg-slate-50">

                  <div className="w-14 h-14 rounded-full bg-slate-100 mx-auto flex items-center justify-center mb-3">
                    <ImageIcon className="w-7 h-7 text-slate-500" />
                  </div>

                  <p className="font-medium">
                    Click to Upload Table Photo
                  </p>

                  <p className="text-sm text-slate-500">
                    PNG, JPG up to 5 MB
                  </p>

                </div>
              </div>

              {/* Notes */}

              <div>
                <Label>Special Notes</Label>

                <Textarea
                  rows={5}
                  className="rounded-2xl"
                  placeholder="Write notes here..."
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      notes: e.target.value,
                    })
                  }
                />
              </div>

              {/* Footer */}

              <div className="flex justify-end gap-3 pt-4">

                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    navigate("/table-reservations")
                  }
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  className="px-8"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Adding..." : "Add Table"}
                </Button>

              </div>

            </CardContent>
          </Card>

        </form>
      </div>
    </div>
  );
};

export default AddTable;