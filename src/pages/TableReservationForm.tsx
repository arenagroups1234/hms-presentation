import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  Phone,
  Mail,
  CreditCard,
} from "lucide-react";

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
import { getTables, createReservation } from "@/services/restaurantAdminTableService";
import { RestaurantTable } from "@/types";

const TableReservationForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tables, setTables] = useState<RestaurantTable[]>([]);

  const [formData, setFormData] = useState({
    guestName: "",
    mobile: "",
    email: "",
    reservationDate: "",
    reservationTime: "",
    guests: "2",
    tableNumber: id || "",
    occasion: "normal",
    status: "confirmed",
    advancePayment: "",
    specialRequest: "",
    notes: "",
  });

  useEffect(() => {
    const fetchTablesData = async () => {
      try {
        const data = await getTables();
        setTables(data);
        if (id) {
          const tbl = data.find(t => t.id === id || t.number === id);
          if (tbl) {
            setFormData(prev => ({ ...prev, tableNumber: tbl.number }));
          }
        }
      } catch (err) {
        console.error("Error fetching tables:", err);
      }
    };
    fetchTablesData();
  }, [id]);

  const handleSubmit = async () => {
    if (!formData.guestName.trim() || !formData.mobile.trim() || !formData.reservationDate || !formData.tableNumber) {
      toast({
        title: "Validation Error",
        description: "Guest Name, Mobile, Date, and Table Number are required",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const combinedDateTime = `${formData.reservationDate}T${formData.reservationTime || "12:00"}:00`;
      
      const payload = {
        customerName: formData.guestName.trim(),
        customerPhone: formData.mobile.trim(),
        dateTime: combinedDateTime,
        numberOfGuests: parseInt(formData.guests),
        inputTableNumber: formData.tableNumber,
        status: formData.status,
        notes: [formData.specialRequest, formData.notes].filter(Boolean).join(" | "),
      };

      await createReservation(payload);

      toast({
        title: "Reservation Confirmed!",
        description: `Reservation for ${formData.guestName} has been successfully created.`,
      });
      navigate("/table-reservations");
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to create reservation. Please try again.",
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
              Reserve Restaurant Table
            </h1>

            <p className="text-slate-500">
              Create customer reservations and manage seating.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">

          {/* Left Form */}

          <div className="lg:col-span-2">

            <Card className="border-0 shadow-xl rounded-3xl">
              <CardContent className="p-8 space-y-6">

                <h2 className="text-xl font-bold">
                  Guest Information
                </h2>

                <div className="grid md:grid-cols-2 gap-5">

                  <div>
                    <label className="font-semibold text-sm mb-2 block">
                      Guest Name
                    </label>

                    <Input
                      placeholder="Enter guest name"
                      value={formData.guestName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          guestName: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-sm mb-2 block">
                      Mobile Number
                    </label>

                    <Input
                      placeholder="9876543210"
                      value={formData.mobile}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          mobile: e.target.value,
                        })
                      }
                    />
                  </div>

                </div>

                <div>
                  <label className="font-semibold text-sm mb-2 block">
                    Email Address
                  </label>

                  <Input
                    type="email"
                    placeholder="guest@email.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        email: e.target.value,
                      })
                    }
                  />
                </div>

                <h2 className="text-xl font-bold pt-4">
                  Reservation Details
                </h2>

                <div className="grid md:grid-cols-2 gap-5">

                  <div>
                    <label className="font-semibold text-sm mb-2 block">
                      Reservation Date
                    </label>

                    <Input
                      type="date"
                      value={formData.reservationDate}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          reservationDate: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-sm mb-2 block">
                      Reservation Time
                    </label>

                    <Input
                      type="time"
                      value={formData.reservationTime}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          reservationTime: e.target.value,
                        })
                      }
                    />
                  </div>

                </div>

                <div className="grid md:grid-cols-2 gap-5">

                  <div>
                    <label className="font-semibold text-sm mb-2 block">
                      Number Of Guests
                    </label>

                    <Select
                      value={formData.guests}
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          guests: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="2">2 Guests</SelectItem>
                        <SelectItem value="4">4 Guests</SelectItem>
                        <SelectItem value="6">6 Guests</SelectItem>
                        <SelectItem value="8">8 Guests</SelectItem>
                        <SelectItem value="10">10 Guests</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="font-semibold text-sm mb-2 block">
                      Table Number *
                    </label>
                    {id ? (
                      <Input
                        value={formData.tableNumber}
                        readOnly
                        className="bg-slate-50"
                      />
                    ) : (
                      <Select
                        value={formData.tableNumber}
                        onValueChange={(val) => setFormData(prev => ({ ...prev, tableNumber: val }))}
                      >
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Select a Table" />
                        </SelectTrigger>
                        <SelectContent>
                          {tables.map((t) => (
                            <SelectItem key={t.id} value={t.number}>
                              Table {t.number} ({t.name || t.type}) - {t.status}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                </div>

                <div>
                  <label className="font-semibold text-sm mb-2 block">
                    Occasion
                  </label>

                  <Select
                    value={formData.occasion}
                    onValueChange={(value) =>
                      setFormData({
                        ...formData,
                        occasion: value,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="normal">
                        Normal Visit
                      </SelectItem>
                      <SelectItem value="birthday">
                        Birthday
                      </SelectItem>
                      <SelectItem value="anniversary">
                        Anniversary
                      </SelectItem>
                      <SelectItem value="corporate">
                        Corporate Meeting
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="font-semibold text-sm mb-2 block">
                    Special Request
                  </label>

                  <Textarea
                    rows={4}
                    placeholder="Special decoration, window seat..."
                    value={formData.specialRequest}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        specialRequest: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="font-semibold text-sm mb-2 block">
                    Notes
                  </label>

                  <Textarea
                    rows={4}
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        notes: e.target.value,
                      })
                    }
                  />
                </div>

              </CardContent>
            </Card>
          </div>

          {/* Right Summary */}

          <div>

            <Card className="border-0 shadow-xl rounded-3xl sticky top-6">
              <CardContent className="p-6 space-y-5">

                <h2 className="text-xl font-bold">
                  Reservation Summary
                </h2>

                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-blue-600" />
                  <span>{formData.guests} Guests</span>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-green-600" />
                  <span>
                    {formData.reservationDate || "Select Date"}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-orange-600" />
                  <span>
                    {formData.reservationTime || "Select Time"}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-purple-600" />
                  <span>
                    ₹ {formData.advancePayment || "0"}
                  </span>
                </div>

                <div className="border-t pt-5">

                  <Button
                    className="w-full h-12 rounded-xl"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Confirming..." : "Confirm Reservation"}
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full mt-3"
                    onClick={() =>
                      navigate("/table-reservations")
                    }
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>

                </div>

              </CardContent>
            </Card>

          </div>

        </div>
      </div>
    </div>
  );
};

export default TableReservationForm;