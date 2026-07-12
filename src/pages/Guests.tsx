import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import {
  Users, Plus, Search, Filter, Eye, Edit2, Trash2,
  Phone, Mail, Globe, Star, MapPin, Calendar,
  Download, Printer, History, CreditCard, ChevronRight,
  UserCheck, UserMinus, UserPlus, ShieldCheck, Info,
  TrendingUp, ArrowUpRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getGuests, deleteGuest, createGuest, updateGuest } from '@/services/hotelAdminGuestService';
import { Guest } from '@/types';
import { mockBookings } from '@/data/mockData';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { ModalForm } from '@/components/common/ModalForm';
import { useNavigate } from 'react-router-dom';
import { cn } from "@/lib/utils";
const GuestsPage = () => {
  const { toast } = useToast();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const navigate = useNavigate();

  // Modal / Form States
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Real-time booking prompt state after registration
  const [newlyCreatedGuest, setNewlyCreatedGuest] = useState<Guest | null>(null);
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [idProofFile, setIdProofFile] = useState<File | null>(null);

  const guestBookings = useMemo(() => {
    if (!selectedGuest) return [];
    return mockBookings.filter(b => b.guestId === selectedGuest.id);
  }, [selectedGuest]);

  // Form State
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    city: '',
    phone: '',
    idType: 'Passport',
    idNumber: '',
    nationality: 'Indian',
    address: '',
    vipStatus: false,
    totalBookings: '1',
    totalSpent: '0',
    checkIn: '',
    checkOut: '',
    checkInTime: '12:00',
    checkOutTime: '11:00',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Advanced Filters State
  const [filters, setFilters] = useState({
    city: 'all',
    idType: 'all',
    minSpent: '',
    maxSpent: '',
  });

  useEffect(() => {
    const fetchGuests = async () => {
      setLoading(true);
      try {
        const data = await getGuests();
        setGuests(data);
      } catch (err: any) {
        toast({ title: 'Failed to load guests', description: err?.response?.data?.detail || 'Server error', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    };
    fetchGuests();
  }, []);

  const filteredGuests = useMemo(() => {
    return guests.filter(guest => {
      const matchesSearch =
        guest.name.toLowerCase().includes(search.toLowerCase()) ||
        guest.city?.toLowerCase().includes(search.toLowerCase()) ||
        guest.phone.includes(search);
      if (!matchesSearch) return false;

      const matchesType = typeFilter === 'all' ||
        (typeFilter === 'vip'
          ? (guest.vipTier && guest.vipTier !== 'Regular Member')
          : (!guest.vipTier || guest.vipTier === 'Regular Member'));
      if (!matchesType) return false;

      if (filters.city !== 'all' && guest.city !== filters.city) {
        return false;
      }

      if (filters.idType !== 'all' && guest.idType !== filters.idType) {
        return false;
      }

      if (filters.minSpent !== '') {
        const min = parseFloat(filters.minSpent);
        if (!isNaN(min) && guest.totalSpent < min) return false;
      }

      if (filters.maxSpent !== '') {
        const max = parseFloat(filters.maxSpent);
        if (!isNaN(max) && guest.totalSpent > max) return false;
      }

      return true;
    });
  }, [guests, search, typeFilter, filters]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.city !== 'all') count++;
    if (filters.idType !== 'all') count++;
    if (filters.minSpent !== '') count++;
    if (filters.maxSpent !== '') count++;
    return count;
  }, [filters]);

  const handleResetFilters = () => {
    setFilters({
      city: 'all',
      idType: 'all',
      minSpent: '',
      maxSpent: '',
    });
  };

  const cities = useMemo(() => {
    const list = guests.map(g => g.city || 'Unknown');
    return Array.from(new Set(list)).filter(Boolean);
  }, [guests]);

  const idTypes = useMemo(() => {
    const list = guests.map(g => g.idType || 'Passport');
    return Array.from(new Set(list)).filter(Boolean);
  }, [guests]);

  const handleAddOpen = () => {
    setSelectedGuest(null);
    setFormState({
      name: '',
      email: '',
      phone: '',
      idType: 'Passport',
      idNumber: '',
      nationality: 'Indian',
      city: '',
      address: '',
      vipStatus: false,
      totalBookings: '1',
      totalSpent: '0',
      checkIn: new Date().toISOString().split('T')[0],
      checkOut: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      checkInTime: '12:00',
      checkOutTime: '11:00',
    });
    setFormErrors({});
    setIdProofFile(null);
    setIsAddEditModalOpen(true);
  };

  const handleEditOpen = (guest: Guest) => {
    setSelectedGuest(guest);
    const convertTo24Hour = (timeStr?: string) => {
      if (!timeStr) return '12:00';
      if (!timeStr.includes('AM') && !timeStr.includes('PM')) return timeStr;
      const [time, modifier] = timeStr.split(' ');
      let [hours, minutes] = time.split(':');
      if (hours === '12') {
        hours = '00';
      }
      if (modifier === 'PM') {
        hours = String(parseInt(hours, 10) + 12);
      }
      return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`;
    };

    setFormState({
      name: guest.name,
      email: guest.email || '',
      phone: guest.phone,
      idType: guest.idType || 'Passport',
      idNumber: guest.idNumber || '',
      nationality: guest.nationality || 'Indian',
      city: (guest as any).city || '',
      address: guest.address || '',
      vipStatus: guest.vipStatus,
      totalBookings: String(guest.totalBookings || 1),
      totalSpent: String(guest.totalSpent || 0),
      checkIn: guest.checkIn || '',
      checkOut: guest.checkOut || '',
      checkInTime: convertTo24Hour(guest.checkInTime),
      checkOutTime: convertTo24Hour(guest.checkOutTime),
    });
    setFormErrors({});
    setIdProofFile(null);
    setIsAddEditModalOpen(true);
  };

  const handleViewOpen = (guest: Guest) => {
    setSelectedGuest(guest);
    setIsViewOpen(true);
  };

  const [isViewOpen, setIsViewOpen] = useState(false);

  const handleChange = (key: string, value: any) => {
    let val = value;
    if (key === 'name' || key === 'city') {
      val = val.replace(/[^a-zA-Z\s]/g, '').slice(0, 20);
    } else if (key === 'phone') {
      val = val.replace(/\D/g, '').slice(0, 10);
    } else if (key === 'totalBookings') {
      val = val.replace(/\D/g, '');
    } else if (key === 'totalSpent') {
      val = val.replace(/[^\d.]/g, '');
      const parts = val.split('.');
      if (parts.length > 2) {
        val = parts[0] + '.' + parts.slice(1).join('');
      }
    }

    setFormState(prev => ({ ...prev, [key]: val }));

    if (formErrors[key]) {
      setFormErrors(prev => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    // 1. Full Name (only letters/spaces, max 20, non-empty)
    if (!formState.name || !/^[a-zA-Z\s]{1,20}$/.test(formState.name.trim())) {
      newErrors.name = 'Name must contain only alphabets and be 1 to 20 characters.';
    }

    // 2. City (only letters/spaces, max 20, if provided)
    if (formState.city && formState.city.trim() && !/^[a-zA-Z\s]{1,20}$/.test(formState.city.trim())) {
      newErrors.city = 'City must contain only alphabets and be max 20 characters.';
    }

    // 3. Phone Number (exactly 10 digits)
    if (!formState.phone || !/^\d{10}$/.test(formState.phone.trim())) {
      newErrors.phone = 'Phone number must be exactly 10 digits.';
    }

    // 4. Identity proof card validations
    const idType = formState.idType;
    const idNum = formState.idNumber.trim();
    
    if (idType === "Passport") {
      if (!/^[a-zA-Z]\d{7}$/.test(idNum)) {
        newErrors.idNumber = "Passport must be 8 characters: 1 letter followed by 7 digits.";
      }
    } else if (idType === "Aadhar Card" || idType === "Aadhaar Card") {
      if (!/^\d{12}$/.test(idNum)) {
        newErrors.idNumber = "Aadhar card must be exactly 12 digits.";
      }
    } else if (idType === "Driving License") {
      const sanitizedDL = idNum.replace(/-/g, "");
      if (sanitizedDL.length !== 15 || !/^[a-zA-Z0-9]{15}$/.test(sanitizedDL)) {
        newErrors.idNumber = "Driving License must be 15-character alphanumeric format.";
      }
    } else if (idType === "Voter ID" || idType === "National ID") {
      if (!/^[a-zA-Z]{3}\d{7}$/.test(idNum)) {
        newErrors.idNumber = "Voter ID must be 10 characters: First 3 letters followed by 7 digits.";
      }
    }

    // 5. Stays (must be digits)
    if (formState.totalBookings && !/^\d+$/.test(formState.totalBookings)) {
      newErrors.totalBookings = 'Stays must be numbers only.';
    }

    // 6. Total Spent (must be digits/decimal)
    if (formState.totalSpent && isNaN(parseFloat(formState.totalSpent))) {
      newErrors.totalSpent = 'Total Spent must be numbers only.';
    }

    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      toast({ title: 'Validation Error', description: 'Please correct the highlighted fields in red.', variant: 'destructive' });
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);
    try {
      const formatTimeToAMPM = (timeStr: string) => {
        if (!timeStr) return '12:00 PM';
        const [hoursStr, minutes] = timeStr.split(':');
        let hours = parseInt(hoursStr, 10);
        if (isNaN(hours)) return timeStr;
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        return `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
      };

      // Only send valid backend fields — service handles the mapping
      const payload: Partial<Guest & { idProofPhotoFile?: File }> = {
        name: formState.name.trim(),
        phone: formState.phone.trim(),
        email: formState.email?.trim() || undefined,
        idType: formState.idType,
        idNumber: formState.idNumber.trim(),
        nationality: formState.nationality || 'Indian',
        address: formState.address.trim(),
        vipStatus: formState.vipStatus,
      };

      if (idProofFile) {
        payload.idProofPhotoFile = idProofFile;
      }

      if (selectedGuest) {
        // Edit Mode
        const updated = await updateGuest(selectedGuest.id, payload);
        setGuests(prev => prev.map(g => g.id === selectedGuest.id ? { ...g, ...updated } : g));
        toast({ title: 'Guest Profile Updated', description: `Profile for ${payload.name} has been updated.` });
      } else {
        // Create Mode
        const created = await createGuest(payload);
        setGuests(prev => [created, ...prev]);
        toast({ title: 'Guest Profile Created', description: `Profile for ${payload.name} has been registered.` });
        setNewlyCreatedGuest(created);
        setIsPromptOpen(true);
      }
      setIsAddEditModalOpen(false);
    } catch (error: any) {
      const msg = error?.response?.data
        ? Object.entries(error.response.data).map(([k, v]) => `${k}: ${v}`).join(' | ')
        : 'Something went wrong.';
      toast({ title: 'Operation Failed', description: msg, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExport = () => {
    if (filteredGuests.length === 0) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }
    const headers = ['Guest ID', 'Name', 'Email', 'Phone', 'ID Type', 'ID Number', ' city', 'Address', 'Stays/Bookings', 'Total Spent (₹)', 'VIP Status', 'Check-In', 'Check-Out'];
    const csvContent = [
      headers.join(','),
      ...filteredGuests.map(g => [
        g.id,
        g.name,
        g.phone,
        g.idType || 'N/A',
        g.idNumber || 'N/A',
        g.city || 'N/A',
        g.address || 'N/A',
        g.totalBookings || 0,
        g.totalSpent || 0,
        g.vipStatus ? 'VIP' : 'Regular',
        g.checkIn || 'N/A',
        g.checkOut || 'N/A'
      ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Guests_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: 'Export Successful', description: 'Guest directory exported as CSV.' });
  };

  const handlePrintGuest = (guest: Guest) => {
    const reportHtml = `
      <html>
        <head>
          <title>Guest Portfolio - #${guest.id.toUpperCase()}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body {
              font-family: 'Outfit', sans-serif;
              color: #1e293b;
              margin: 0;
              padding: 40px;
              background-color: #ffffff;
            }
            .portfolio-container {
              max-width: 800px;
              margin: 0 auto;
              border: 1px solid #e2e8f0;
              border-radius: 24px;
              padding: 40px;
              box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 2px solid #f1f5f9;
              padding-bottom: 30px;
              margin-bottom: 30px;
            }
            .logo-section h1 {
              font-size: 24px;
              font-weight: 900;
              color: #1e3a8a;
              margin: 0;
              text-transform: uppercase;
              letter-spacing: -1px;
            }
            .logo-section p {
              font-size: 10px;
              font-weight: 700;
              color: #94a3b8;
              margin: 5px 0 0 0;
              text-transform: uppercase;
              letter-spacing: 2px;
            }
            .title-section {
              text-align: right;
            }
            .title-section h2 {
              font-size: 24px;
              font-weight: 900;
              color: #0f172a;
              margin: 0;
              text-transform: uppercase;
              letter-spacing: -1px;
            }
            .title-section p {
              font-size: 11px;
              font-weight: 700;
              color: #eab308;
              margin: 5px 0 0 0;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .profile-grid {
              display: grid;
              grid-template-cols: 1fr 1fr;
              gap: 30px;
              margin-bottom: 40px;
            }
            .profile-card {
              background-color: #f8fafc;
              border: 1px solid #f1f5f9;
              border-radius: 16px;
              padding: 20px;
            }
            .profile-card h3 {
              font-size: 11px;
              font-weight: 800;
              color: #64748b;
              margin: 0 0 15px 0;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              border-bottom: 1px dashed #e2e8f0;
              padding-bottom: 8px;
            }
            .profile-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 10px;
              font-size: 13px;
              font-weight: 600;
            }
            .profile-row span:first-child {
              color: #64748b;
            }
            .profile-row span:last-child {
              color: #0f172a;
              font-weight: 700;
            }
            .stat-container {
              display: grid;
              grid-template-cols: 1fr 1fr;
              gap: 20px;
              margin-top: 20px;
            }
            .stat-box {
              background: #f0fdf4;
              border: 1px solid #dcfce7;
              border-radius: 12px;
              padding: 15px;
              text-align: center;
            }
            .stat-box.stays {
              background: #eff6ff;
              border: 1px solid #dbeafe;
            }
            .stat-box p {
              margin: 0;
              font-size: 9px;
              font-weight: 800;
              color: #64748b;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .stat-box h4 {
              margin: 5px 0 0 0;
              font-size: 20px;
              font-weight: 900;
              color: #1e3a8a;
            }
            .footer {
              text-align: center;
              margin-top: 50px;
              border-top: 2px dashed #f1f5f9;
              padding-top: 30px;
              font-size: 12px;
              color: #94a3b8;
              font-weight: 600;
            }
            @media print {
              body {
                padding: 0;
              }
              .portfolio-container {
                border: none;
                box-shadow: none;
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="portfolio-container">
            <div class="header">
              <div class="logo-section" style="flex: 1;">
                <h1>HotelMind Solutions</h1>
                <p>Hotel Management Systems</p>
              </div>
              <div class="title-section">
                <h2>Guest Portfolio</h2>
                <p>${guest.vipStatus ? '★ Premium VIP Guest' : 'Regular Guest Member'}</p>
              </div>
            </div>

            <div class="profile-grid">
              <div class="profile-card">
                <h3>Personal Credentials</h3>
                <div class="profile-row">
                  <span>Full Name</span>
                  <span>${guest.name}</span>
                </div>
                <div class="profile-row">
                  <span> city</span>
                  <span>${guest.city || 'N/A'}</span>
                </div>
                <div class="profile-row">
                  <span>Identity Proof</span>
                  <span>${guest.idType || 'Passport'} (${guest.idNumber || 'N/A'})</span>
                </div>
                <div class="profile-row">
                  <span>Registered Address</span>
                  <span style="max-width: 180px; text-align: right; word-wrap: break-word;">${guest.address || 'N/A'}</span>
                </div>
              </div>

              <div class="profile-card">
                <h3>Contact & Loyalty</h3>
                <div class="profile-row">
                  <span>Mobile Phone</span>
                  <span>${guest.phone}</span>
                </div>
                <div class="profile-row">
                  <span>Email Address</span>
                  <span>${guest.email}</span>
                </div>
                <div class="profile-row">
                  <span>Member Since</span>
                  <span>${new Date(guest.createdAt || Date.now()).toLocaleDateString()}</span>
                </div>
                <div class="profile-row">
                  <span>Check-In</span>
                  <span>${guest.checkIn ? new Date(guest.checkIn).toLocaleDateString() : 'N/A'}</span>
                </div>
                <div class="profile-row">
                  <span>Check-Out</span>
                  <span>${guest.checkOut ? new Date(guest.checkOut).toLocaleDateString() : 'N/A'}</span>
                </div>
                
                <div class="stat-container">
                  <div class="stat-box stays">
                    <p>Total Stays</p>
                    <h4>${guest.totalBookings || 0}</h4>
                  </div>
                  <div class="stat-box">
                    <p>Total Revenue</p>
                    <h4 style="color: #16a34a;">₹${(guest.totalSpent || 0).toLocaleString()}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div class="footer">
              <p>Generated on ${new Date().toLocaleString()} • Systems Powered by Antigravity</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(reportHtml);
      doc.close();

      setTimeout(() => {
        if (iframe.contentWindow) {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
        }
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 500);
      }, 500);
    }
  };

  const handlePrintAll = () => {
    const guestsRows = filteredGuests.map(g => `
      <tr>
        <td>${g.name} ${g.vipStatus ? '★' : ''}</td>
        <td>${g.phone}</td>
        <td>${g.email}</td>
        <td>${g.city || 'N/A'}</td>
        <td>${g.checkIn || 'N/A'}</td>
        <td>${g.checkOut || 'N/A'}</td>
        <td style="text-align: center;">${g.totalBookings || 0}</td>
        <td style="text-align: right;">₹${(g.totalSpent || 0).toLocaleString()}</td>
        <td style="text-align: center;">
          <span class="status-badge ${g.vipStatus ? 'vip' : 'regular'}">
            ${g.vipStatus ? 'VIP' : 'REGULAR'}
          </span>
        </td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Guest Directory Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body {
              font-family: 'Outfit', sans-serif;
              color: #1e293b;
              margin: 0;
              padding: 40px;
              background-color: #ffffff;
            }
            .report-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 2px solid #f1f5f9;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo-section h1 {
              font-size: 22px;
              font-weight: 900;
              color: #0f172a;
              margin: 0;
              text-transform: uppercase;
              letter-spacing: -0.5px;
            }
            .logo-section p {
              font-size: 10px;
              font-weight: 700;
              color: #94a3b8;
              margin: 5px 0 0 0;
              text-transform: uppercase;
              letter-spacing: 2px;
            }
            .report-title h2 {
              font-size: 20px;
              font-weight: 800;
              color: #1e3a8a;
              margin: 0;
              text-transform: uppercase;
              text-align: right;
            }
            .report-title p {
              font-size: 11px;
              font-weight: 600;
              color: #64748b;
              margin: 5px 0 0 0;
              text-align: right;
            }
            .stats-grid {
              display: grid;
              grid-template-cols: repeat(3, 1fr);
              gap: 20px;
              margin-bottom: 30px;
            }
            .stat-card {
              background-color: #f8fafc;
              border: 1px solid #f1f5f9;
              border-radius: 12px;
              padding: 15px;
              text-align: center;
            }
            .stat-card p {
              font-size: 9px;
              font-weight: 800;
              color: #64748b;
              margin: 0 0 5px 0;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .stat-card h3 {
              font-size: 20px;
              font-weight: 900;
              color: #0f172a;
              margin: 0;
            }
            .report-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 30px;
            }
            .report-table th {
              background-color: #f8fafc;
              font-size: 10px;
              font-weight: 800;
              color: #64748b;
              text-transform: uppercase;
              letter-spacing: 1px;
              padding: 12px 14px;
              text-align: left;
              border-bottom: 2px solid #e2e8f0;
            }
            .report-table td {
              padding: 14px;
              font-size: 13px;
              font-weight: 600;
              border-bottom: 1px solid #f1f5f9;
            }
            .status-badge {
              font-size: 9px;
              font-weight: 900;
              padding: 4px 10px;
              border-radius: 9999px;
              text-transform: uppercase;
              display: inline-block;
            }
            .status-badge.vip {
              background-color: #fef3c7;
              color: #92400e;
            }
            .status-badge.regular {
              background-color: #f1f5f9;
              color: #64748b;
            }
            .footer {
              text-align: center;
              margin-top: 40px;
              border-top: 1px solid #f1f5f9;
              padding-top: 20px;
              font-size: 11px;
              color: #94a3b8;
              font-weight: 600;
            }
            @media print {
              body {
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="report-header">
            <div class="logo-section">
              <h1>HotelMind Solutions</h1>
              <p>Hotel Management Systems</p>
            </div>
            <div class="report-title">
              <h2>Guest Directory Status</h2>
              <p>Printed on ${new Date().toLocaleString()}</p>
            </div>
          </div>

          <div class="stats-grid">
            <div class="stat-card">
              <p>Total Profiles</p>
              <h3>${filteredGuests.length}</h3>
            </div>
            <div class="stat-card">
              <p>VIP Members</p>
              <h3 style="color: #ca8a04;">${filteredGuests.filter(g => g.vipStatus).length}</h3>
            </div>
            <div class="stat-card">
              <p>Regular Members</p>
              <h3 style="color: #475569;">${filteredGuests.filter(g => !g.vipStatus).length}</h3>
            </div>
          </div>

          <table class="report-table">
            <thead>
              <tr>
                <th>Guest Profile</th>
                <th>Phone</th>
                <th>Email</th>
                <th> city</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th style="text-align: center;">Stays</th>
                <th style="text-align: right;">Total Revenue</th>
                <th style="text-align: center;">Loyalty</th>
              </tr>
            </thead>
            <tbody>
              ${guestsRows}
            </tbody>
          </table>

          <div class="footer">
            <p>HotelMind Solutions • Guest Directory Confidential Report</p>
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(reportHtml);
      doc.close();

      setTimeout(() => {
        if (iframe.contentWindow) {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
        }
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 500);
      }, 500);
    }
  };

  const columns = useMemo(() => [
    {
      key: 'name',
      header: 'Guest Profile',
      cell: (item: Guest) => (
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12 border-2 border-white dark:border-slate-800 shadow-md">
            <AvatarImage src={`https://i.pravatar.cc/150?u=${item.id}`} />
            <AvatarFallback className="bg-blue-100 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 font-bold">
              {item.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 uppercase text-sm">
              {item.name}
              {item.vipStatus && <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />}
            </div>
            <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1">
              <Globe className="w-2.5 h-2.5" /> {item.city}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'contact',
      header: 'Contact',
      cell: (item: Guest) => (
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400">
            <Phone className="w-3.5 h-3.5 text-slate-400" /> {item.phone}
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {item.city}
          </div>

        </div>
      )
    },
    {
      key: 'status',
      header: 'DNA & Loyalty',
      cell: (item: Guest) => (
        <div className="flex flex-col gap-1">
          {item.vipTier && item.vipTier !== 'Regular Member' && (
            <Badge variant="outline" className={`
              text-[9px] font-black border-none p-0 w-max
              ${item.vipTier === 'Premium VIP' ? 'text-indigo-600 dark:text-indigo-400' : ''}
              ${item.vipTier === 'Gold VIP' ? 'text-amber-500 dark:text-amber-400' : ''}
              ${item.vipTier === 'Silver VIP' ? 'text-slate-500 dark:text-slate-400' : ''}
            `}>
              {item.vipTier.toUpperCase()}
            </Badge>
          )}
          <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 dark:text-slate-400">
            <History className="w-3 h-3" /> {item.totalBookings} STAYS
          </div>
        </div>
      )
    },
    {
      key: 'totalSpent',
      header: 'Revenue Contribution',
      cell: (item: Guest) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-900 dark:text-slate-100">₹{item.totalSpent.toLocaleString()}</span>
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">LTV Peak</span>
        </div>
      )
    },
    {
      key: 'stayDates',
      header: 'Stay Period',
      cell: (item: Guest) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-755 dark:text-slate-350">
            <Calendar className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>
              {item.checkIn
                ? new Date(item.checkIn).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
                : 'N/A'}
              {item.checkInTime && ` • ${item.checkInTime}`}
            </span>
            <span className="text-[9px] px-1 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 font-black rounded uppercase tracking-wider">In</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-755 dark:text-slate-350">
            <Calendar className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>
              {item.checkOut
                ? new Date(item.checkOut).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
                : 'N/A'}
              {item.checkOutTime && ` • ${item.checkOutTime}`}
            </span>
            <span className="text-[9px] px-1 bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 font-black rounded uppercase tracking-wider">Out</span>
          </div>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Control Console',
      cell: (item: Guest) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-xl transition-all hover:scale-110" onClick={() => handleViewOpen(item)}><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-xl transition-all hover:scale-110" onClick={() =>
            navigate(`/guests/edit/${item.id}`, {
              state: { guest: item },
            })
          }><Edit2 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all hover:scale-110" onClick={() => handlePrintGuest(item)}><Printer className="w-4 h-4" /></Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-all hover:scale-110"
            onClick={() => handleDelete(item.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ], [guests]);

  const handleDelete = async (id: string) => {
    await deleteGuest(id);
    setGuests(guests.filter(g => g.id !== id));
    toast({ title: "Guest Profile Archived", description: "All historical data preserved in archives." });
  };

  if (loading) return <div className="p-12 flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" /></div>;

  return (
    <div className="p-4 space-y-4 bg-blue-100 dark:bg-slate-950/50 min-h-screen pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 dark:bg-slate-900/40 p-8 rounded-[.5rem] border border-white dark:border-slate-800 shadow-2xl backdrop-blur-xl">
        <PageHeader
          title="Guest Management"
          description="Centralized intelligence for guest profiles, stay history ."
        />
        <div className="flex flex-wrap gap-2 ">
          <Button className="h-10 px-6 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-lg font-black shadow-xl shadow-blue-200 dark:shadow-blue-950/20 rounded-2xl transition-all active:scale-[0.98]" onClick={() => navigate("/guests/new")}>
            <Plus className="w-6 h-6 mr-2" /> Add Guest
          </Button>
          <Button variant="outline" className="h-10 px-6 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-500 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Guest Intelligence Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Guests', value: guests.length, icon: Users, color: 'blue' },

          { label: 'VIP Members', value: guests.filter(g => g.vipTier && g.vipTier !== 'Regular Member').length, icon: Star, color: 'indigo' },
          { label: 'New This Month', value: guests.filter(g => {
            if (!g.createdAt) return false;
            const d = new Date(g.createdAt);
            const now = new Date();
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
          }).length, icon: UserPlus, color: 'amber' },
          { label: 'Check-Outs Today', value: guests.filter(g => {
            if (!g.checkOut) return false;
            const d = new Date(g.checkOut);
            const now = new Date();
            return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
          }).length, icon: UserMinus, color: 'slate' },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-5">
              <div className={`p-2 w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <stat.icon className={`w-5 h-5 text-slate-600 dark:text-slate-400`} />
              </div>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-2xl font-black mt-1 text-slate-800 dark:text-slate-200">{stat.value}</h3>
                <span className="text-[10px] font-black text-slate-300 dark:text-slate-600">ACT.</span>
              </div>
              <Progress value={(stat.value / (guests.length || 1)) * 100} className="h-1 mt-3" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-2 border-white dark:border-slate-800 p-1.5 rounded-2xl shadow-xl overflow-x-auto no-scrollbar">
            <Button
              variant={typeFilter === 'all' ? 'default' : 'ghost'}
              onClick={() => setTypeFilter('all')}
              className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${typeFilter === 'all' ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'}`}
            >
              All Profiles
            </Button>
            <Button
              variant={typeFilter === 'vip' ? 'default' : 'ghost'}
              onClick={() => setTypeFilter('vip')}
              className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${typeFilter === 'vip' ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'}`}
            >
              VIP ONLY
            </Button>
            <Button
              variant={typeFilter === 'regular' ? 'default' : 'ghost'}
              onClick={() => setTypeFilter('regular')}
              className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${typeFilter === 'regular' ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'}`}
            >
              REGULAR
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative group">
              <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <Input
                placeholder="Search by Name, Email or Phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-12 h-12 w-80 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-2xl shadow-xl focus:border-blue-500 transition-all font-bold dark:text-white"
              />
            </div>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-12 w-12 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-2xl shadow-xl relative flex items-center justify-center transition-all hover:scale-105 active:scale-95">
                  <Filter className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                  {activeFiltersCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center border-2 border-white">
                      {activeFiltersCount}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 rounded-2xl border-none shadow-2xl p-5 bg-white/95 dark:bg-slate-900/95 dark:text-white backdrop-blur-md space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                  <h4 className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider text-xs flex items-center gap-2">
                    <Filter className="w-4 h-4 text-blue-500" /> Filter Profiles
                  </h4>
                  {activeFiltersCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleResetFilters}
                      className="h-8 px-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 font-black text-[10px] uppercase tracking-wider rounded-lg"
                    >
                      Reset
                    </Button>
                  )}
                </div>

                {/* City */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">City</label>
                  <Select
                    value={filters.city}
                    onValueChange={(val) => setFilters(prev => ({ ...prev, city: val }))}
                  >
                    <SelectTrigger className="h-10 bg-slate-50/50 dark:bg-slate-950/50 font-bold border-slate-200 dark:border-slate-800 rounded-xl dark:text-white">
                      <SelectValue placeholder="All Cities" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-none shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                      <SelectItem value="all">All Cities</SelectItem>
                      {cities.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* ID Type */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ID Card Type</label>
                  <Select
                    value={filters.idType}
                    onValueChange={(val) => setFilters(prev => ({ ...prev, idType: val }))}
                  >
                    <SelectTrigger className="h-10 bg-slate-50/50 dark:bg-slate-950/50 font-bold border-slate-200 dark:border-slate-800 rounded-xl dark:text-white">
                      <SelectValue placeholder="All ID Types" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-none shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                      <SelectItem value="all">All ID Types</SelectItem>
                      {idTypes.map(t => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Total Spent Min/Max */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Spent (₹)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={filters.minSpent}
                      onChange={(e) => setFilters(prev => ({ ...prev, minSpent: e.target.value }))}
                      className="h-10 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-white"
                    />
                    <Input
                      type="number"
                      placeholder="Max"
                      value={filters.maxSpent}
                      onChange={(e) => setFilters(prev => ({ ...prev, maxSpent: e.target.value }))}
                      className="h-10 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-white"
                    />
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            <Button variant="outline" className="h-12 w-12 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-2xl shadow-xl dark:text-slate-200" onClick={handlePrintAll}><Printer className="w-5 h-5" /></Button>
          </div>
        </div>
        <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 dark:bg-slate-900/70 backdrop-blur-3xl overflow-hidden rounded-[.5rem]">
          <CardContent className="p-0">
            <DataTable
              columns={columns}
              data={filteredGuests}
              searchPlaceholder="Live profile filter..."
            />
          </CardContent>
        </Card>
      </div>

      {/* Guest Insights Module */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="border-none shadow-2xl bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-[.5rem] overflow-hidden group">
          <CardContent className="p-10 relative">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500"><TrendingUp className="w-32 h-32" /></div>
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10"><ShieldCheck className="w-6 h-6 text-blue-400" /></div>
              <div>
                <h4 className="font-black text-lg uppercase tracking-tighter">Loyalty Performance</h4>
                <p className="text-xs text-slate-400 font-bold tracking-widest">LOYALTY PROGRAM V2.0</p>
              </div>
            </div>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <span className="text-4xl font-black italic">84%</span>
                  <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                    <ArrowUpRight className="w-3 h-3" /> Retention rate is up
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-slate-400 block uppercase mb-1">Active VIPs</span>
                  <span className="text-xl font-bold">{guests.filter(g => g.vipStatus).length} Profiles</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[.5rem] overflow-hidden group">
          <CardContent className="p-10 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-2xl"><Info className="w-6 h-6 text-amber-600 dark:text-amber-500" /></div>
                <h4 className="font-black text-lg text-slate-800 dark:text-slate-200 uppercase tracking-tighter">Member Alerts</h4>
              </div>
              <Badge className="bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-none px-3 font-black text-[10px]">2 ACTION REQUIRED</Badge>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border-2 border-white dark:border-slate-800 shadow-sm flex items-center gap-4 group-hover:bg-slate-100 dark:group-hover:bg-slate-900/50 transition-colors">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">5 VIP guests arriving in the next 48 hours. Pre-arrival suite inspections scheduled.</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border-2 border-white dark:border-slate-800 shadow-sm flex items-center gap-4 group-hover:bg-slate-100 dark:group-hover:bg-slate-900/50 transition-colors">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">3 Members qualified for 'Elite' tier status today.</p>
              </div>
            </div>
            <Button variant="link" className="text-blue-600 dark:text-blue-400 font-black uppercase text-[10px] tracking-widest mt-6 p-0 h-auto">Launch Loyalty Console <ChevronRight className="w-3 h-3 ml-1" /></Button>
          </CardContent>
        </Card>
      </div>

      {/* Add / Edit Guest Modal */}
      <ModalForm
        open={isAddEditModalOpen}
        onOpenChange={setIsAddEditModalOpen}
        title={selectedGuest ? `Edit Profile - ${selectedGuest.name}` : 'Add New Guest Profile'}
        description={selectedGuest ? 'Update guest profile contact parameters,  city and VIP loyalty tier.' : 'Register a new guest profile details in the CRM loyalty databases.'}
        onSubmit={handleSubmit}
        submitLabel={selectedGuest ? 'Update Profile' : 'Register Guest'}
        isLoading={isSubmitting}
        size="lg"
      >
        <div className="space-y-4 dark:text-slate-100">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="dark:text-slate-300">Full Name</Label>
              <Input
                id="name"
                value={formState.name}
                onChange={(e) => handleChange('name', e.target.value)}
                maxLength={20}
                placeholder="e.g. John Doe"
                className={cn("rounded-xl dark:bg-slate-950/50 dark:text-white transition-all", formErrors.name ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "border-slate-200 dark:border-slate-800")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor=" city" className="dark:text-slate-300"> city</Label>
              <Input
                id=" city"
                value={formState.city}
                onChange={(e) => handleChange('city', e.target.value)}
                placeholder="e.g. USA"
                className={cn("rounded-xl dark:bg-slate-950/50 dark:text-white transition-all", formErrors.city ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "border-slate-200 dark:border-slate-800")}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">

            <div className="space-y-2">
              <Label htmlFor="phone" className="dark:text-slate-300">Phone Number</Label>
              <Input
                id="phone"
                value={formState.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                maxLength={10}
                placeholder="e.g. 9876543210"
                className={cn("rounded-xl dark:bg-slate-950/50 dark:text-white transition-all", formErrors.phone ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "border-slate-200 dark:border-slate-800")}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="idType" className="dark:text-slate-300">Identity Proof Card</Label>
              <Select
                value={formState.idType}
                onValueChange={(val) => handleChange('idType', val)}
              >
                <SelectTrigger id="idType" className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white">
                  <SelectValue placeholder="Select ID Type" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                  <SelectItem value="Passport">Passport</SelectItem>
                  <SelectItem value="Aadhaar Card">Aadhaar Card</SelectItem>
                  <SelectItem value="Driving License">Driving License</SelectItem>
                  <SelectItem value="National ID">National ID Card</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="idNumber" className="dark:text-slate-300">Identity Number</Label>
              <Input
                id="idNumber"
                value={formState.idNumber}
                onChange={(e) => handleChange('idNumber', e.target.value)}
                placeholder="e.g. N98765432"
                className={cn("rounded-xl dark:bg-slate-950/50 dark:text-white transition-all", formErrors.idNumber ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "border-slate-200 dark:border-slate-800")}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="idProofPhoto" className="dark:text-slate-300">Identity Proof Photo</Label>
            <Input
              id="idProofPhoto"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setIdProofFile(file);
              }}
              className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
            />
            {selectedGuest?.idProofPhotoUrl && (
              <p className="text-[10px] text-slate-500 font-semibold mt-1">
                Current Photo: <a href={selectedGuest.idProofPhotoUrl} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">View Uploaded ID Proof</a>
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2 col-span-1">
              <Label htmlFor="totalBookings" className="dark:text-slate-300">Stays (Bookings)</Label>
              <Input
                id="totalBookings"
                type="text"
                value={formState.totalBookings}
                onChange={(e) => handleChange('totalBookings', e.target.value)}
                className={cn("rounded-xl dark:bg-slate-950/50 dark:text-white transition-all", formErrors.totalBookings ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "border-slate-200 dark:border-slate-800")}
              />
            </div>
            <div className="space-y-2 col-span-1">
              <Label htmlFor="totalSpent" className="dark:text-slate-300">Total Spent (₹)</Label>
              <Input
                id="totalSpent"
                type="text"
                value={formState.totalSpent}
                onChange={(e) => handleChange('totalSpent', e.target.value)}
                className={cn("rounded-xl dark:bg-slate-950/50 dark:text-white transition-all", formErrors.totalSpent ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "border-slate-200 dark:border-slate-800")}
              />
            </div>
            <div className="space-y-2 col-span-1">
              <Label htmlFor="vipStatus" className="dark:text-slate-300">VIP Loyalty Tier</Label>
              <Select
                value={String(formState.vipStatus)}
                onValueChange={(val) => handleChange('vipStatus', val === 'true')}
              >
                <SelectTrigger id="vipStatus" className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                  <SelectItem value="false">Regular Member</SelectItem>
                  <SelectItem value="true">Premium VIP</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label htmlFor="checkIn" className="dark:text-slate-300">Check-In Date</Label>
                <Input
                  id="checkIn"
                  type="date"
                  value={formState.checkIn}
                  onChange={(e) => handleChange('checkIn', e.target.value)}
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="checkInTime" className="dark:text-slate-300">Time</Label>
                <Input
                  id="checkInTime"
                  type="time"
                  value={formState.checkInTime}
                  onChange={(e) => handleChange('checkInTime', e.target.value)}
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label htmlFor="checkOut" className="dark:text-slate-300">Check-Out Date</Label>
                <Input
                  id="checkOut"
                  type="date"
                  value={formState.checkOut}
                  onChange={(e) => handleChange('checkOut', e.target.value)}
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="checkOutTime" className="dark:text-slate-300">Time</Label>
                <Input
                  id="checkOutTime"
                  type="time"
                  value={formState.checkOutTime}
                  onChange={(e) => handleChange('checkOutTime', e.target.value)}
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address" className="dark:text-slate-300">Registered Home Address</Label>
            <Input
              id="address"
              value={formState.address}
              onChange={(e) => handleChange('address', e.target.value)}
              placeholder="e.g. 123 Luxury Ave, Beverly Hills, CA"
              className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
            />
          </div>
        </div>
      </ModalForm>

      {/* View Guest Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="w-full max-w-2xl rounded-[2rem] border-none shadow-2xl overflow-hidden p-0 bg-white dark:bg-slate-900">
          <DialogHeader className="p-6 pb-4 border-b dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
            <div className="flex items-center gap-4">
              <Avatar className="w-16 h-16 border-2 border-white dark:border-slate-800 shadow-xl">
                <AvatarImage src={`https://i.pravatar.cc/150?u=${selectedGuest?.id}`} />
                <AvatarFallback className="bg-blue-100 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 font-extrabold text-xl">
                  {selectedGuest?.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <DialogTitle className="font-extrabold text-slate-800 dark:text-slate-100 text-lg flex items-center gap-1.5 uppercase">
                  {selectedGuest?.name}
                  {selectedGuest?.vipStatus && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-400 dark:text-slate-500 font-medium">Guest Portfolio • ID: #{selectedGuest?.id.toUpperCase()}</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Loyalty Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Loyalty Level</span>
                <div>
                  <Badge variant="outline" className={`text-[10px] font-black border-none p-0 ${selectedGuest?.vipStatus ? 'text-yellow-600 dark:text-yellow-500' : 'text-slate-400 dark:text-slate-500'}`}>
                    {selectedGuest?.vipStatus ? 'PREMIUM VIP' : 'REGULAR MEMBER'}
                  </Badge>
                </div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Total Revenue (LTV)</span>
                <span className="text-lg font-black text-slate-900 dark:text-slate-100">₹{selectedGuest?.totalSpent.toLocaleString()}</span>
              </div>
            </div>

            {/* Stay Stats */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
                <History className="w-4 h-4 text-slate-400" />
                <span>Historical Visits Stays</span>
              </div>
              <span className="text-lg font-black text-slate-800 dark:text-slate-200">{selectedGuest?.totalBookings} visit(s)</span>
            </div>

            {/* Stay Timeline */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
              <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Stay Timeline</span>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Check-In</span>
                  <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800 dark:text-slate-200 animate-fade-in">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    {selectedGuest?.checkIn
                      ? `${new Date(selectedGuest.checkIn).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} • ${selectedGuest.checkInTime || '12:00 PM'}`
                      : 'N/A'}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Check-Out</span>
                  <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800 dark:text-slate-200 animate-fade-in">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    {selectedGuest?.checkOut
                      ? `${new Date(selectedGuest.checkOut).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} • ${selectedGuest.checkOutTime || '11:00 AM'}`
                      : 'N/A'}
                  </div>
                </div>
              </div>
            </div>

            {/* Personal Details */}
            <div className="space-y-3">
              <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">Credentials & Profile</h5>
              <div className="grid grid-cols-2 gap-3 text-sm font-semibold text-slate-650 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-slate-400" />
                  <span> city: {selectedGuest?.city || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-slate-400" />
                  <span>ID Card: {selectedGuest?.idType || 'Passport'}</span>
                </div>
                <div className="flex items-center gap-2 col-span-2">
                  <ShieldCheck className="w-4 h-4 text-slate-400" />
                  <span>ID Proof Number: {selectedGuest?.idNumber || 'N/A'}</span>
                </div>
                {selectedGuest?.idProofPhotoUrl && (
                  <div className="flex items-center gap-2 col-span-2">
                    <Eye className="w-4 h-4 text-blue-500" />
                    <span>ID Proof Photo: <a href={selectedGuest.idProofPhotoUrl} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline font-extrabold">View Document</a></span>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Details */}
            <div className="space-y-3">
              <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">Contact Communication</h5>
              <div className="grid grid-cols-1 gap-2.5 text-sm font-semibold text-slate-650 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>Phone: {selectedGuest?.phone}</span>
                </div>

                {selectedGuest?.address && (
                  <div className="flex items-start gap-2 col-span-1">
                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <span>Address: {selectedGuest.address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Stay History Logs */}
            <div className="space-y-3 pt-2 border-t dark:border-slate-800">
              <div className="flex justify-between items-center">
                <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <History className="w-4 h-4 text-blue-500" /> Stay History & Logs
                </h5>
                <Badge variant="secondary" className="font-bold text-[10px] tracking-tight bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 rounded-md px-2 py-0.5">
                  {guestBookings.length} records found
                </Badge>
              </div>
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1.5 no-scrollbar scroll-smooth">
                {guestBookings.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold italic text-center py-6">No historical stays registered.</p>
                ) : (
                  guestBookings.map((b) => (
                    <div key={b.id} className="p-3.5 bg-slate-50/50 dark:bg-slate-950/40 hover:bg-slate-50 dark:hover:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-slate-800/80 flex flex-col gap-2 shadow-sm transition-all">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                          <span className="font-black text-xs text-slate-850 dark:text-slate-200 uppercase">Room {b.roomNumber}</span>
                        </div>
                        <Badge className={`text-[9px] font-black border-none px-2.5 py-0.5 rounded-full ${b.status === 'checked_out' ? 'bg-slate-100 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400' :
                            b.status === 'checked_in' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' :
                              'bg-blue-100 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400'
                          }`}>
                          {b.status.toUpperCase().replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-400">
                        <div className="flex items-center gap-1">
                          <span className="text-emerald-650 dark:text-emerald-500">In:</span>
                          <span>{new Date(b.checkIn).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} {b.checkInTime || '12:00 PM'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-amber-600 dark:text-amber-500">Out:</span>
                          <span>{new Date(b.checkOut).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} {b.checkOutTime || '11:00 AM'}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-400 dark:text-slate-500 font-semibold border-t border-slate-100 dark:border-slate-800/50 pt-2 mt-0.5">
                        <span>ID: #{b.id.toUpperCase()}</span>
                        <span className="font-black text-slate-800 dark:text-slate-200">Paid: ₹{b.totalAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="p-6 pt-4 border-t dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/30">
            <Button
              type="button"
              onClick={() => setIsViewOpen(false)}
              className="rounded-xl px-6 w-full md:w-auto"
            >
              Close Portfolio
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Booking Prompt Modal */}
      <Dialog open={isPromptOpen} onOpenChange={setIsPromptOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-white dark:bg-slate-900 border-none shadow-2xl">
          <DialogHeader className="space-y-3">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-emerald-500" />
            </div>
            <DialogTitle className="text-center text-xl font-bold text-slate-900 dark:text-white">Guest Registered Successfully!</DialogTitle>
            <DialogDescription className="text-center text-slate-500 font-medium">
              Profile for <span className="font-bold text-slate-800 dark:text-slate-200">{newlyCreatedGuest?.name}</span> is registered. Would you like to book a room for them now?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex sm:flex-row gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsPromptOpen(false)}
              className="flex-1 h-12 rounded-2xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Skip
            </Button>
            <Button
              onClick={() => {
                setIsPromptOpen(false);
                navigate('/new-booking', { state: { guestId: newlyCreatedGuest?.id } });
              }}
              className="flex-1 h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all active:scale-[0.98]"
            >
              Book Room Now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GuestsPage;
