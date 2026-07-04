import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { createGuest } from "@/services/hotelAdminGuestService";
import { cn } from "@/lib/utils";

const NewGuestPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, boolean>>({});

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    identityType: "Passport",
    identityNumber: "",
    nationality: "Indian",
    address: "",
    vipTier: "Regular Member",
    city: "",
    stays: "0",
    totalSpent: "0",
    checkInDate: "",
    checkInTime: "",
    checkOutDate: "",
    checkOutTime: "",
  });

  const validateField = (name: string, value: string, currentData?: any) => {
    const data = currentData || formData;
    let isInvalid = false;

    if (name === "fullName") {
      isInvalid = !value.trim() || !/^[a-zA-Z\s]{1,25}$/.test(value.trim());
    } else if (name === "city") {
      isInvalid = value.trim() !== "" && !/^[a-zA-Z\s]{1,20}$/.test(value.trim());
    } else if (name === "phone") {
      isInvalid = !/^\d{10}$/.test(value.trim());
    } else if (name === "identityNumber") {
      const idType = data.identityType;
      const idNum = value.trim();
      if (idType === "Passport") {
        isInvalid = !/^[a-zA-Z]\d{7}$/.test(idNum);
      } else if (idType === "Aadhar Card" || idType === "Aadhaar Card") {
        isInvalid = !/^\d{12}$/.test(idNum);
      } else if (idType === "Driving License") {
        const sanitizedDL = idNum.replace(/-/g, "");
        isInvalid = sanitizedDL.length !== 15 || !/^[a-zA-Z0-9]{15}$/.test(sanitizedDL);
      } else if (idType === "Voter ID" || idType === "National ID") {
        isInvalid = !/^[a-zA-Z]{3}\d{7}$/.test(idNum);
      }
    } else if (name === "stays") {
      isInvalid = value !== "" && !/^\d+$/.test(value);
    } else if (name === "totalSpent") {
      isInvalid = value !== "" && isNaN(parseFloat(value));
    }

    setFormErrors(prev => ({ ...prev, [name]: isInvalid }));
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    let val = value;

    if (name === "fullName") {
      // Only alphabets and spaces, max 25 characters
      val = value.replace(/[^a-zA-Z\s]/g, "").slice(0, 25);
    } else if (name === "city") {
      // Only alphabets and spaces, max 20 characters
      val = value.replace(/[^a-zA-Z\s]/g, "").slice(0, 20);
    } else if (name === "phone") {
      // Only digits 0-9, max 10 characters
      val = value.replace(/[^0-9]/g, "").slice(0, 10);
    } else if (name === "identityType") {
      // Clear identity number when switching card types
      // Handled inside setFormData below
    } else if (name === "identityNumber") {
      const idType = formData.identityType;
      
      if (idType === "Passport") {
        // 1 alphabet followed by 7 digits, max length 8
        let sanitized = value;
        if (sanitized.length > 0) {
          const firstChar = sanitized.charAt(0);
          if (/[a-zA-Z]/.test(firstChar)) {
            sanitized = firstChar.toUpperCase() + sanitized.slice(1);
          } else {
            sanitized = "";
          }
        }
        if (sanitized.length > 1) {
          const rest = sanitized.slice(1).replace(/[^0-9]/g, "");
          sanitized = sanitized.charAt(0) + rest;
        }
        val = sanitized.slice(0, 8);
        
      } else if (idType === "Aadhar Card") {
        // Only 12 digits
        val = value.replace(/[^0-9]/g, "").slice(0, 12);
        
      } else if (idType === "Driving License") {
        // XX-YY-ZZZZ-WWWWWWW (2 letters, 2 numbers, 4 numbers, 7 numbers, max 15 alphanumeric)
        let raw = value.replace(/[^a-zA-Z0-9]/g, "");
        let cleanRaw = "";
        for (let i = 0; i < raw.length && i < 15; i++) {
          const char = raw.charAt(i);
          if (i < 2) {
            if (/[a-zA-Z]/.test(char)) {
              cleanRaw += char.toUpperCase();
            } else {
              break;
            }
          } else {
            if (/[0-9]/.test(char)) {
              cleanRaw += char;
            } else {
              break;
            }
          }
        }
        
        let formatted = "";
        if (cleanRaw.length > 0) {
          formatted += cleanRaw.slice(0, 2);
        }
        if (cleanRaw.length > 2) {
          formatted += "-" + cleanRaw.slice(2, 4);
        }
        if (cleanRaw.length > 4) {
          formatted += "-" + cleanRaw.slice(4, 8);
        }
        if (cleanRaw.length > 8) {
          formatted += "-" + cleanRaw.slice(8, 15);
        }
        val = formatted;
        
      } else if (idType === "Voter ID") {
        // 3 letters followed by 7 digits, max length 10
        let raw = value.replace(/[^a-zA-Z0-9]/g, "");
        let cleanRaw = "";
        for (let i = 0; i < raw.length && i < 10; i++) {
          const char = raw.charAt(i);
          if (i < 3) {
            if (/[a-zA-Z]/.test(char)) {
              cleanRaw += char.toUpperCase();
            } else {
              break;
            }
          } else {
            if (/[0-9]/.test(char)) {
              cleanRaw += char;
            } else {
              break;
            }
          }
        }
        val = cleanRaw;
      }
    } else if (name === "stays") {
      val = value.replace(/\D/g, '');
    } else if (name === "totalSpent") {
      val = value.replace(/[^\d.]/g, '');
      const parts = val.split('.');
      if (parts.length > 2) {
        val = parts[0] + '.' + parts.slice(1).join('');
      }
    }

    setFormData(prev => {
      let updated;
      if (name === "identityType") {
        updated = { ...prev, identityType: val, identityNumber: "" };
      } else {
        updated = { ...prev, [name]: val };
      }

      if (formErrors[name]) {
        validateField(name, val, updated);
      }
      if (name === "identityType" && formErrors.identityNumber) {
        validateField("identityNumber", "", updated);
      }
      return updated;
    });
  };

  const handleSave = async () => {
    const errors: Record<string, boolean> = {};

    // 1. Full Name (only letters/spaces, max 25, non-empty)
    if (!formData.fullName.trim() || !/^[a-zA-Z\s]{1,25}$/.test(formData.fullName.trim())) {
      errors.fullName = true;
    }

    // 2. City (only letters/spaces, max 20, if provided)
    if (formData.city.trim() && !/^[a-zA-Z\s]{1,20}$/.test(formData.city.trim())) {
      errors.city = true;
    }

    // 3. Phone Number (exactly 10 digits)
    if (!/^\d{10}$/.test(formData.phone.trim())) {
      errors.phone = true;
    }

    // 4. Identity proof card validations
    const idType = formData.identityType;
    const idNum = formData.identityNumber.trim();
    
    if (idType === "Passport") {
      if (!/^[a-zA-Z]\d{7}$/.test(idNum)) {
        errors.identityNumber = true;
      }
    } else if (idType === "Aadhar Card") {
      if (!/^\d{12}$/.test(idNum)) {
        errors.identityNumber = true;
      }
    } else if (idType === "Driving License") {
      const sanitizedDL = idNum.replace(/-/g, "");
      if (sanitizedDL.length !== 15 || !/^[a-zA-Z0-9]{15}$/.test(sanitizedDL)) {
        errors.identityNumber = true;
      }
    } else if (idType === "Voter ID") {
      if (!/^[a-zA-Z]{3}\d{7}$/.test(idNum)) {
        errors.identityNumber = true;
      }
    }

    // 5. Stays (must be digits)
    if (formData.stays && !/^\d+$/.test(formData.stays)) {
      errors.stays = true;
    }

    // 6. Total Spent (must be digits/decimal)
    if (formData.totalSpent && isNaN(parseFloat(formData.totalSpent))) {
      errors.totalSpent = true;
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      toast({ 
        title: "Validation Error", 
        description: "Please correct the highlighted fields in red.", 
        variant: "destructive" 
      });
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    try {
      await createGuest({
        name: formData.fullName.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim(),
        idType: formData.identityType,
        idNumber: formData.identityNumber.trim(),
        nationality: formData.nationality,
        address: formData.address.trim(),
        vipStatus: formData.vipTier !== "Regular Member",
        vipTier: formData.vipTier,
        city: formData.city.trim(),
        totalBookings: formData.stays ? parseInt(formData.stays, 10) : 0,
        totalSpent: formData.totalSpent ? parseFloat(formData.totalSpent) : 0,
        checkIn: formData.checkInDate || undefined,
        checkOut: formData.checkOutDate || undefined,
        checkInTime: formData.checkInTime || undefined,
        checkOutTime: formData.checkOutTime || undefined,
      });
      toast({ title: "Guest Created!", description: `${formData.fullName} has been registered.` });
      navigate("/guests");
    } catch (err: any) {
      const msg = err?.response?.data
        ? Object.entries(err.response.data).map(([k, v]) => `${k}: ${v}`).join(" | ")
        : "Failed to create guest.";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const getInputClass = (fieldName: string) => {
    const hasError = !!formErrors[fieldName];
    return cn(
      "w-full h-12 rounded-xl border bg-white px-4 text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-black/10 transition-all duration-200 text-sm font-semibold",
      hasError 
        ? "border-red-500 ring-2 ring-red-500/20 focus:ring-red-500 bg-red-50/20" 
        : "border-slate-200 focus:border-slate-400"
    );
  };

  return (
    <div className="p-6 bg-blue-100 dark:bg-slate-950/50">
      <div className="max-w-7xl mx-auto bg-white dark:bg-slate-900 rounded-xl border shadow-xl overflow-hidden">

        {/* Header */}
        <div className="p-4 border-b flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Add New Guest Profile
            </h1>

            <p className="text-slate-500 mt-2 text-xs font-semibold">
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

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                Full Name
              </label>

              <input
                name="fullName"
                placeholder="e.g. John Doe"
                value={formData.fullName}
                onChange={handleChange}
                maxLength={25}
                onBlur={handleBlur}
                className={getInputClass("fullName")}
              />
            </div>

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                City
              </label>

              <input
                name="city"
                placeholder="e.g. Mumbai"
                value={formData.city}
                onChange={handleChange}
                maxLength={20}
                onBlur={handleBlur}
                className={getInputClass("city")}
              />
            </div>

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                Phone Number
              </label>

              <input
                name="phone"
                placeholder="10-digit phone number"
                value={formData.phone}
                onChange={handleChange}
                maxLength={10}
                onBlur={handleBlur}
                className={getInputClass("phone")}
              />
            </div>

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                Identity Proof Card
              </label>

              <select
                name="identityType"
                value={formData.identityType}
                onChange={handleChange}
                className={getInputClass("identityType")}
              >
                <option>Passport</option>
                <option>Aadhar Card</option>
                <option>Driving License</option>
                <option>Voter ID</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                Identity Number
              </label>

              <input
                name="identityNumber"
                placeholder="e.g. N98765432"
                value={formData.identityNumber}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("identityNumber")}
              />
            </div>

          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-6 mt-6">

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                Stays (Bookings)
              </label>

              <input
                name="stays"
                value={formData.stays}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("stays")}
              />
            </div>

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                Total Spent (₹)
              </label>

              <input
                name="totalSpent"
                value={formData.totalSpent}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("totalSpent")}
              />
            </div>

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                VIP Loyalty Tier
              </label>

              <select
                name="vipTier"
                value={formData.vipTier}
                onChange={handleChange}
                className={getInputClass("vipTier")}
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

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                Check-In Date
              </label>

              <input
                type="date"
                name="checkInDate"
                value={formData.checkInDate}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("checkInDate")}
              />
            </div>

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                Time
              </label>

              <input
                type="time"
                name="checkInTime"
                value={formData.checkInTime}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("checkInTime")}
              />
            </div>

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                Check-Out Date
              </label>

              <input
                type="date"
                name="checkOutDate"
                value={formData.checkOutDate}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("checkOutDate")}
              />
            </div>

            <div className="space-y-1">
              <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
                Time
              </label>

              <input
                type="time"
                name="checkOutTime"
                value={formData.checkOutTime}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("checkOutTime")}
              />
            </div>

          </div>

          {/* Address */}
          <div className="mt-6 space-y-1">
            <label className="block mb-2 font-bold text-xs uppercase tracking-widest text-slate-400">
              Registered Home Address
            </label>

            <input
              name="address"
              placeholder="e.g. 123 Luxury Ave, Beverly Hills, CA"
              value={formData.address}
              onChange={handleChange}
              onBlur={handleBlur}
              className={getInputClass("address")}
            />
          </div>

        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3">

          <button
            onClick={() => navigate("/guests")}
            className="px-8 h-12 border rounded-xl font-bold text-sm bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            disabled={submitting}
            className="px-8 h-12 bg-black hover:bg-slate-800 text-white rounded-xl font-bold text-sm flex items-center justify-center min-w-[150px]"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Register Guest"}
          </button>

        </div>

      </div>
    </div>
  );
};

export default NewGuestPage;
