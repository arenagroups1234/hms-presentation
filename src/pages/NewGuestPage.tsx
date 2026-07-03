import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { createGuest } from "@/services/hotelAdminGuestService";

const NewGuestPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === "fullName") {
      // Only alphabets and spaces, max 25 characters
      const sanitized = value.replace(/[^a-zA-Z\s]/g, "").slice(0, 25);
      setFormData(prev => ({ ...prev, fullName: sanitized }));
    } else if (name === "city") {
      // Only alphabets and spaces, max 20 characters
      const sanitized = value.replace(/[^a-zA-Z\s]/g, "").slice(0, 20);
      setFormData(prev => ({ ...prev, city: sanitized }));
    } else if (name === "phone") {
      // Only digits 0-9, max 10 characters
      const sanitized = value.replace(/[^0-9]/g, "").slice(0, 10);
      setFormData(prev => ({ ...prev, phone: sanitized }));
    } else if (name === "identityType") {
      // Clear identity number when switching card types
      setFormData(prev => ({ ...prev, identityType: value, identityNumber: "" }));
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
        sanitized = sanitized.slice(0, 8);
        setFormData(prev => ({ ...prev, identityNumber: sanitized }));
        
      } else if (idType === "Aadhar Card") {
        // Only 12 digits
        const sanitized = value.replace(/[^0-9]/g, "").slice(0, 12);
        setFormData(prev => ({ ...prev, identityNumber: sanitized }));
        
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
        setFormData(prev => ({ ...prev, identityNumber: formatted }));
        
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
        setFormData(prev => ({ ...prev, identityNumber: cleanRaw }));
        
      } else {
        setFormData(prev => ({ ...prev, [name]: value }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async () => {
    if (!formData.fullName.trim() || !formData.phone.trim()) {
      toast({ title: "Validation Error", description: "Name and Phone are required.", variant: "destructive" });
      return;
    }

    // 1. Full Name validation (alphabets only)
    if (!/^[a-zA-Z\s]+$/.test(formData.fullName.trim())) {
      toast({ title: "Validation Error", description: "Full Name must contain only alphabets.", variant: "destructive" });
      return;
    }

    // 2. City validation (alphabets only, if provided)
    if (formData.city.trim() && !/^[a-zA-Z\s]+$/.test(formData.city.trim())) {
      toast({ title: "Validation Error", description: "City must contain only alphabets.", variant: "destructive" });
      return;
    }

    // 3. Phone Number validation (exactly 10 digits 0-9)
    if (!/^\d{10}$/.test(formData.phone.trim())) {
      toast({ title: "Validation Error", description: "Phone Number must be exactly a 10-digit number (0-9).", variant: "destructive" });
      return;
    }

    // 4. Identity proof card validations
    const idType = formData.identityType;
    const idNum = formData.identityNumber.trim();

    if (idType === "Passport") {
      if (!/^[a-zA-Z]\d{7}$/.test(idNum)) {
        toast({
          title: "Validation Error",
          description: "Passport number must be 8 characters: 1 letter followed by 7 digits (e.g., A1234567).",
          variant: "destructive"
        });
        return;
      }
    } else if (idType === "Aadhar Card") {
      if (!/^\d{12}$/.test(idNum)) {
        toast({
          title: "Validation Error",
          description: "Aadhar card must be exactly a 12-digit number.",
          variant: "destructive"
        });
        return;
      }
    } else if (idType === "Driving License") {
      const sanitizedDL = idNum.replace(/-/g, "");
      if (sanitizedDL.length !== 15 || !/^[a-zA-Z0-9]{15}$/.test(sanitizedDL)) {
        toast({
          title: "Validation Error",
          description: "Driving License must be a 15-character alphanumeric format (e.g., RJ-14-2012-1234567).",
          variant: "destructive"
        });
        return;
      }
    } else if (idType === "Voter ID") {
      if (!/^[a-zA-Z]{3}\d{7}$/.test(idNum)) {
        toast({
          title: "Validation Error",
          description: "Voter ID must be 10 characters: First 3 letters followed by 7 digits (e.g., ABC1234567).",
          variant: "destructive"
        });
        return;
      }
    }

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

  const inputClass =
    "w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-black/10";

  return (
    <div className="p-6  bg-blue-100 dark:bg-slate-950/50">
      <div className="max-w-7xl mx-auto  bg-blue-100 dark:bg-slate-950/50 rounded-xl border shadow-xl overflow-hidden">

        {/* Header */}
        <div className="p-4 border-b flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Add New Guest Profile
            </h1>

            <p className="text-slate-500 mt-2">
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

            <div>
              <label className="block mb-2 font-medium">
                Full Name
              </label>

              <input
                name="fullName"
                placeholder="e.g. John Doe"
                value={formData.fullName}
                onChange={handleChange}
                maxLength={25}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                City
              </label>

              <input
                name="city"
                placeholder="e.g. Mumbai"
                value={formData.city}
                onChange={handleChange}
                maxLength={20}
                className={inputClass}
              />
            </div>

            

            <div>
              <label className="block mb-2 font-medium">
                Phone Number
              </label>

              <input
                name="phone"
                placeholder="10-digit phone number"
                value={formData.phone}
                onChange={handleChange}
                maxLength={10}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Identity Proof Card
              </label>

              <select
                name="identityType"
                value={formData.identityType}
                onChange={handleChange}
                className={inputClass}
              >
                <option>Passport</option>
                <option>Aadhar Card</option>
                <option>Driving License</option>
                <option>Voter ID</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Identity Number
              </label>

              <input
                name="identityNumber"
                placeholder="e.g. N98765432"
                value={formData.identityNumber}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-6 mt-6">

            <div>
              <label className="block mb-2 font-medium">
                Stays (Bookings)
              </label>

              <input
                name="stays"
                value={formData.stays}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Total Spent (₹)
              </label>

              <input
                name="totalSpent"
                value={formData.totalSpent}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                VIP Loyalty Tier
              </label>

              <select
                name="vipTier"
                value={formData.vipTier}
                onChange={handleChange}
                className={inputClass}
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

            <div>
              <label className="block mb-2 font-medium">
                Check-In Date
              </label>

              <input
                type="date"
                name="checkInDate"
                value={formData.checkInDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Time
              </label>

              <input
                type="time"
                name="checkInTime"
                value={formData.checkInTime}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Check-Out Date
              </label>

              <input
                type="date"
                name="checkOutDate"
                value={formData.checkOutDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Time
              </label>

              <input
                type="time"
                name="checkOutTime"
                value={formData.checkOutTime}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

          </div>

          {/* Address */}
          <div className="mt-6">
            <label className="block mb-2 font-medium">
              Registered Home Address
            </label>

            <input
              name="address"
              placeholder="e.g. 123 Luxury Ave, Beverly Hills, CA"
              value={formData.address}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-slate-50 flex justify-end gap-3">

          <button
            onClick={() => navigate("/guests")}
            className="px-8 h-12 border rounded-xl font-medium"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="px-8 h-12 bg-black text-white rounded-xl font-medium hover:bg-slate-800"
          >
            Register Guest
          </button>

        </div>

      </div>
    </div>
  );
};

export default NewGuestPage;

