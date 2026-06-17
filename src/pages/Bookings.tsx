import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  Calendar, Plus, Search, Filter, Eye, Edit2, XCircle, 
  CheckCircle2, Printer, Download, Clock, User, 
  CreditCard, Hotel, Globe, MoreVertical, ChevronRight,
  TrendingUp, BarChart3, ShoppingBag, Zap, History,
  LogOut, LogIn, FileText, Trash2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getBookings, updateBooking, createBooking, deleteBooking } from '@/services/bookingService';
import { getRoomTypes, getRooms } from '@/services/roomService';
import { Booking, RoomTypeDetail, Room } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter 
} from '@/components/ui/dialog';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';

const BookingsPage = () => {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomTypeDetail[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal / Form States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formState, setFormState] = useState({
    guestName: '',
    roomType: '',
    roomNumber: '',
    checkIn: '',
    checkOut: '',
    totalAmount: '',
    paidAmount: '',
    paymentStatus: 'pending',
    status: 'confirmed',
    adults: '1',
    children: '0',
  });

  // Filters State
  const [filters, setFilters] = useState({
    roomType: 'all',
    paymentStatus: 'all',
    minAmount: '',
    maxAmount: '',
  });

  const handleFormChange = (key: string, value: any) => {
    setFormState(prev => ({ ...prev, [key]: value }));
  };

  const handleNewBookingClick = () => {
    setEditingBooking(null);
    setFormState({
      guestName: '',
      roomType: '',
      roomNumber: '',
      checkIn: new Date().toISOString().split('T')[0],
      checkOut: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      totalAmount: '',
      paidAmount: '',
      paymentStatus: 'pending',
      status: 'confirmed',
      adults: '1',
      children: '0',
    });
    setIsFormOpen(true);
  };

  const handleEditBookingClick = (booking: Booking) => {
    setEditingBooking(booking);
    const roomObj = rooms.find(r => r.room_number === booking.roomNumber);
    setFormState({
      guestName: booking.guestName,
      roomType: roomObj ? roomObj.room_type : '',
      roomNumber: booking.roomNumber,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      totalAmount: String(booking.totalAmount),
      paidAmount: String(booking.paidAmount),
      paymentStatus: booking.paymentStatus,
      status: booking.status,
      adults: String(booking.adults || 1),
      children: String(booking.children || 0),
    });
    setIsFormOpen(true);
  };

  const handleViewBookingClick = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsViewOpen(true);
  };const handlePrintReport = () => {
  const printWindow = window.open('', '_blank');

  if (!printWindow) return;

  printWindow.document.write(`
    <html>
      <head>
        <title>Bookings Report</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
          }
          th {
            background: #f5f5f5;
          }
        </style>
      </head>
      <body>
        <h2>Bookings Report</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Guest</th>
              <th>Room</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Status</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            ${filteredBookings
              .map(
                booking => `
                  <tr>
                    <td>${booking.id}</td>
                    <td>${booking.guestName}</td>
                    <td>${booking.roomNumber}</td>
                    <td>${booking.checkIn}</td>
                    <td>${booking.checkOut}</td>
                    <td>${booking.status}</td>
                    <td>₹${booking.totalAmount}</td>
                  </tr>
                `
              )
              .join('')}
          </tbody>
        </table>
      </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.print();
};

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.guestName.trim() || !formState.roomNumber) {
      toast({ 
        title: 'Validation Error', 
        description: 'Guest name and room number are required.', 
        variant: 'destructive' 
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: Partial<Booking> = {
        guestName: formState.guestName.trim(),
        roomNumber: formState.roomNumber,
        checkIn: formState.checkIn,
        checkOut: formState.checkOut,
        totalAmount: parseFloat(formState.totalAmount) || 0,
        paidAmount: parseFloat(formState.paidAmount) || 0,
        paymentStatus: formState.paymentStatus as any,
        status: formState.status as any,
        adults: parseInt(formState.adults) || 1,
        children: parseInt(formState.children) || 0,
      };

      if (editingBooking) {
        // Update
        const updated = await updateBooking(editingBooking.id, payload);
        setBookings(prev => prev.map(b => b.id === editingBooking.id ? { ...b, ...updated } : b));
        toast({ title: 'Booking Updated', description: `Booking for ${payload.guestName} updated successfully.` });
      } else {
        // Create
        const created = await createBooking(payload);
        setBookings(prev => [created, ...prev]);
        toast({ title: 'Booking Created', description: `Booking for ${payload.guestName} created successfully.` });
      }

      setIsFormOpen(false);
    } catch (err) {
      console.error(err);
      toast({ title: 'Error', description: 'Action failed', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    await deleteBooking(id);
    setBookings(prev => prev.filter(b => b.id !== id));
    toast({ title: 'Booking Deleted', description: 'Booking removed successfully.' });
  };

  const handlePrint = (booking: Booking) => {
    const roomObj = rooms.find(r => r.room_number === booking.roomNumber);
    const roomTypeName = roomTypes.find(t => t.id === roomObj?.room_type)?.name || 'Standard Room';

    const checkInDate = new Date(booking.checkIn);
    const checkOutDate = new Date(booking.checkOut);
    const timeDiff = Math.abs(checkOutDate.getTime() - checkInDate.getTime());
    const nights = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) || 1;

    const receiptHtml = `
      <html>
        <head>
          <title>Reservation Receipt - #${booking.id.toUpperCase()}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body {
              font-family: 'Outfit', sans-serif;
              color: #1e293b;
              margin: 0;
              padding: 40px;
              background-color: #ffffff;
            }
            .receipt-container {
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
            .invoice-title {
              text-align: right;
            }
            .invoice-title h2 {
              font-size: 28px;
              font-weight: 900;
              color: #0f172a;
              margin: 0;
              text-transform: uppercase;
              letter-spacing: -1px;
            }
            .invoice-title p {
              font-size: 12px;
              font-weight: 600;
              color: #64748b;
              margin: 5px 0 0 0;
            }
            .meta-grid {
              display: grid;
              grid-template-cols: 1fr 1fr;
              gap: 30px;
              margin-bottom: 40px;
            }
            .meta-card {
              background-color: #f8fafc;
              border: 1px solid #f1f5f9;
              border-radius: 16px;
              padding: 20px;
            }
            .meta-card h3 {
              font-size: 11px;
              font-weight: 800;
              color: #64748b;
              margin: 0 0 15px 0;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              border-bottom: 1px dashed #e2e8f0;
              padding-bottom: 8px;
            }
            .meta-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 8px;
              font-size: 13px;
              font-weight: 600;
            }
            .meta-row span:first-child {
              color: #64748b;
            }
            .meta-row span:last-child {
              color: #0f172a;
              font-weight: 700;
            }
            .ledger-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 40px;
            }
            .ledger-table th {
              background-color: #f8fafc;
              font-size: 11px;
              font-weight: 800;
              color: #64748b;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              padding: 12px 16px;
              text-align: left;
              border-bottom: 2px solid #e2e8f0;
            }
            .ledger-table td {
              padding: 16px;
              font-size: 14px;
              font-weight: 600;
              border-bottom: 1px solid #f1f5f9;
            }
            .summary-section {
              display: flex;
              justify-content: flex-end;
            }
            .summary-card {
              width: 320px;
              background-color: #f8fafc;
              border: 1px solid #e2e8f0;
              border-radius: 16px;
              padding: 20px;
            }
            .summary-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 10px;
              font-size: 14px;
              font-weight: 600;
            }
            .summary-row.total {
              border-top: 2px solid #e2e8f0;
              padding-top: 10px;
              margin-top: 10px;
              font-size: 18px;
              font-weight: 900;
              color: #1e3a8a;
            }
            .summary-row.paid {
              color: #16a34a;
            }
            .summary-row.due {
              color: #ea580c;
              font-weight: 800;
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
              .receipt-container {
                border: none;
                box-shadow: none;
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="receipt-container">
            <div class="header">
              <div class="logo-section" style="flex: 1;">
                <h1>NP Digital Solutions</h1>
                <p>Hotel Management Systems</p>
              </div>
              <div class="invoice-title">
                <h2>Receipt</h2>
                <p>Booking ID: #${booking.id.toUpperCase()}</p>
              </div>
            </div>

            <div class="meta-grid">
              <div class="meta-card">
                <h3>Guest & Stay Info</h3>
                <div class="meta-row">
                  <span>Guest Name</span>
                  <span>${booking.guestName}</span>
                </div>
                <div class="meta-row">
                  <span>Room Allocation</span>
                  <span>Room ${booking.roomNumber} (${roomTypeName})</span>
                </div>
                <div class="meta-row">
                  <span>Total Occupants</span>
                  <span>${booking.adults} Adults ${booking.children ? `, ${booking.children} Kids` : ''}</span>
                </div>
              </div>

              <div class="meta-card">
                <h3>Duration of Stay</h3>
                <div class="meta-row">
                  <span>Check-In Date</span>
                  <span>${new Date(booking.checkIn).toLocaleDateString()}</span>
                </div>
                <div class="meta-row">
                  <span>Check-Out Date</span>
                  <span>${new Date(booking.checkOut).toLocaleDateString()}</span>
                </div>
                <div class="meta-row">
                  <span>Total Duration</span>
                  <span>${nights} Night(s)</span>
                </div>
              </div>
            </div>

            <table class="ledger-table">
              <thead>
                <tr>
                  <th>Item Description</th>
                  <th style="text-align: center;">Qty (Nights)</th>
                  <th style="text-align: right;">Unit Price (₹)</th>
                  <th style="text-align: right;">Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Room Reservation Charges (${roomTypeName})</td>
                  <td style="text-align: center;">${nights}</td>
                  <td style="text-align: right;">₹${(booking.totalAmount / nights).toFixed(2)}</td>
                  <td style="text-align: right;">₹${booking.totalAmount.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>

            <div class="summary-section">
              <div class="summary-card">
                <div class="summary-row">
                  <span>Subtotal</span>
                  <span>₹${booking.totalAmount.toLocaleString()}</span>
                </div>
                <div class="summary-row">
                  <span>Service Tax (CGST/SGST 0%)</span>
                  <span>₹0.00</span>
                </div>
                <div class="summary-row total">
                  <span>Grand Total</span>
                  <span>₹${booking.totalAmount.toLocaleString()}</span>
                </div>
                <div class="summary-row paid">
                  <span>Amount Paid</span>
                  <span>₹${booking.paidAmount.toLocaleString()}</span>
                </div>
                <div class="summary-row due">
                  <span>Balance Due</span>
                  <span>₹${(booking.totalAmount - booking.paidAmount).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div class="footer">
              <p>Thank you for choosing NP Digital Solutions. We hope you have a pleasant stay!</p>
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
      doc.write(receiptHtml);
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

  const handleExport = () => {
    if (filteredBookings.length === 0) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }
    const headers = ['Booking ID', 'Guest Name', 'Room Number', 'Check-In', 'Check-Out', 'Total Amount', 'Paid Amount', 'Status', 'Payment Status'];
    const csvContent = [
      headers.join(','),
      ...filteredBookings.map(b => [
        b.id,
        b.guestName,
        b.roomNumber,
        b.checkIn,
        b.checkOut,
        b.totalAmount,
        b.paidAmount,
        b.status,
        b.paymentStatus,
      ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Bookings_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: 'Export Successful', description: 'Bookings exported successfully.' });
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.roomType !== 'all') count++;
    if (filters.paymentStatus !== 'all') count++;
    if (filters.minAmount !== '') count++;
    if (filters.maxAmount !== '') count++;
    return count;
  }, [filters]);

  const handleResetFilters = () => {
    setFilters({
      roomType: 'all',
      paymentStatus: 'all',
      minAmount: '',
      maxAmount: '',
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [bookingsData, typesData, roomsData] = await Promise.all([
          getBookings(),
          getRoomTypes(),
          getRooms()
        ]);
        setBookings(bookingsData);
        setRoomTypes(typesData);
        setRooms(roomsData);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpdateStatus = async (id: string, status: Booking['status']) => {
    await updateBooking(id, { status });
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    toast({ 
      title: "Booking Updated", 
      description: `Status changed to ${status.toUpperCase()}` 
    });
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      const matchesSearch = 
        b.guestName.toLowerCase().includes(search.toLowerCase()) || 
        b.id.toLowerCase().includes(search.toLowerCase()) ||
        b.roomNumber.toLowerCase().includes(search.toLowerCase());
      
      if (!matchesSearch) return false;

      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      if (!matchesStatus) return false;

      if (filters.roomType !== 'all') {
        const roomObj = rooms.find(r => r.room_number === b.roomNumber);
        if (roomObj && roomObj.room_type !== filters.roomType) {
          return false;
        }
      }

      if (filters.paymentStatus !== 'all') {
        if (b.paymentStatus !== filters.paymentStatus) return false;
      }

      if (filters.minAmount !== '') {
        const min = parseFloat(filters.minAmount);
        if (!isNaN(min) && b.totalAmount < min) return false;
      }
      if (filters.maxAmount !== '') {
        const max = parseFloat(filters.maxAmount);
        if (!isNaN(max) && b.totalAmount > max) return false;
      }

      return true;
    });
  }, [bookings, search, statusFilter, filters, rooms]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed': return <Badge className="bg-emerald-500 shadow-sm shadow-emerald-100">CONFIRMED</Badge>;
      case 'checked_in': return <Badge className="bg-blue-500 shadow-sm shadow-blue-100">IN-HOUSE</Badge>;
      case 'checked_out': return <Badge className="bg-slate-400">CHECKED-OUT</Badge>;
      case 'cancelled': return <Badge className="bg-red-500 shadow-sm shadow-red-100">CANCELLED</Badge>;
      case 'pending': return <Badge className="bg-amber-500 shadow-sm shadow-amber-100">PENDING</Badge>;
      default: return <Badge>{status.toUpperCase()}</Badge>;
    }
  };

  const columns = useMemo(() => [
    { 
      key: 'id', 
      header: 'Reservation', 
      cell: (item: Booking) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-500 dark:text-slate-400 text-[10px] shadow-inner">
            #{item.id.slice(-4).toUpperCase()}
          </div>
          <div>
            <div className="font-extrabold text-slate-800 dark:text-slate-200 text-sm uppercase">{item.guestName}</div>
            <div className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1">
               <Globe className="w-2.5 h-2.5" /> Direct Booking
            </div>
          </div>
        </div>
      )
    },
    { 
      key: 'room', 
      header: 'Stay Details', 
      cell: (item: Booking) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">Room {item.roomNumber}</span>
          <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-tighter">
            {new Date(item.checkIn).toLocaleDateString()} - {new Date(item.checkOut).toLocaleDateString()}
          </span>
        </div>
      )
    },
    { 
      key: 'amount', 
      header: 'Financials', 
      cell: (item: Booking) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-900 dark:text-slate-100">₹{item.totalAmount.toLocaleString()}</span>
          <Badge variant="outline" className={`text-[8px] h-4 font-black border-none p-0 ${item.paymentStatus === 'paid' ? 'text-emerald-600 dark:text-emerald-400' : 'text-orange-500'}`}>
            {item.paymentStatus.toUpperCase()}
          </Badge>
        </div>
      )
    },
    { 
      key: 'status', 
      header: 'Status', 
      cell: (item: Booking) => getStatusBadge(item.status)
    },
    {
      key: 'actions',
      header: 'Control',
      cell: (item: Booking) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-xl transition-all hover:scale-110" onClick={() => handleViewBookingClick(item)}><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all hover:scale-110" onClick={() => handlePrint(item)}><Printer className="w-4 h-4" /></Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-xl border-none shadow-2xl dark:bg-slate-900 dark:border-slate-800">
              {item.status === 'confirmed' && <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'checked_in')} className="font-bold text-xs"><LogIn className="w-4 h-4 mr-2 text-blue-600" /> Check-In</DropdownMenuItem>}
              {item.status === 'checked_in' && <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'checked_out')} className="font-bold text-xs"><LogOut className="w-4 h-4 mr-2 text-orange-600" /> Check-Out</DropdownMenuItem>}
              <DropdownMenuItem onClick={() => handleEditBookingClick(item)} className="font-bold text-xs"><Edit2 className="w-4 h-4 mr-2" /> Edit Stay</DropdownMenuItem>
              {item.status !== 'cancelled' && <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, 'cancelled')} className="font-bold text-xs text-red-600"><XCircle className="w-4 h-4 mr-2" /> Cancel</DropdownMenuItem>}
              <DropdownMenuItem onClick={() => handleDeleteBooking(item.id)} className="font-bold text-xs text-red-600"><Trash2 className="w-4 h-4 mr-2" /> Delete booking</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    }
  ], [bookings]);

  if (loading) return <div className="p-12 flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" /></div>;

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 dark:bg-slate-950/50 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 dark:bg-slate-900/40 p-8 rounded-[2.5rem] border border-white dark:border-slate-800 shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Booking Management" 
          description="Manage hotel reservations, check-ins, check-outs, and booking status with a modern dashboard."
          icon={Calendar}
          className="p-0 border-none bg-transparent dark:text-slate-100"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-lg font-black shadow-xl shadow-blue-200 dark:shadow-blue-950/20 rounded-2xl transition-all active:scale-[0.98]" onClick={handleNewBookingClick}>
            <Plus className="w-6 h-6 mr-2" /> New Booking
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:text-emerald-600 dark:text-slate-200 dark:hover:text-emerald-500 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export Data
          <Button variant="outline" className="h-14 px-6 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handlePrintReport}>
            <Printer className="w-5 h-5 mr-2" /> Print Bookings
          </Button>
        </div>
      </div>

      {/* Booking Intelligence Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Bookings', value: bookings.length, icon: Calendar, color: 'blue' },
          { label: 'Today Check-Ins', value: 8, icon: LogIn, color: 'emerald' },
          { label: 'Today Check-Outs', value: 5, icon: LogOut, color: 'orange' },
          { label: 'Confirmed', value: bookings.filter(b => b.status === 'confirmed').length, icon: CheckCircle2, color: 'indigo' },
          { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, icon: Clock, color: 'amber' },
          { label: 'Cancelled', value: bookings.filter(b => b.status === 'cancelled').length, icon: XCircle, color: 'red' },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
             <CardContent className="p-5">
                <div className={`p-2 w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                   <stat.icon className={`w-5 h-5 text-slate-600 dark:text-slate-400`} />
                </div>
                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{stat.label}</p>
                <h3 className="text-xl font-black mt-1 text-slate-800 dark:text-slate-200">{stat.value}</h3>
                <Progress value={(stat.value / bookings.length) * 100} className="h-1 mt-3" />
             </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-6">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-2 border-white dark:border-slate-800 p-1.5 rounded-2xl shadow-xl overflow-x-auto no-scrollbar">
              <Button 
                variant={statusFilter === 'all' ? 'default' : 'ghost'} 
                onClick={() => setStatusFilter('all')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${statusFilter === 'all' ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'}`}
              >
                All Bookings
              </Button>
              {['confirmed', 'checked_in', 'pending', 'cancelled'].map(status => (
                <Button 
                  key={status}
                  variant={statusFilter === status ? 'default' : 'ghost'} 
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 capitalize ${statusFilter === status ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'}`}
                >
                  {status.replace('_', ' ')}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-3">
               <div className="relative group">
                  <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <Input 
                    placeholder="Search by ID, Guest or Room..." 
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
                          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center border-2 border-white animate-scale-in">
                            {activeFiltersCount}
                          </span>
                        )}
                     </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 rounded-2xl border-none shadow-2xl p-5 bg-white/95 dark:bg-slate-900/95 dark:text-white backdrop-blur-md space-y-4">
                     <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                        <h4 className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider text-xs flex items-center gap-2">
                           <Filter className="w-4 h-4 text-blue-500" /> Filter Bookings
                        </h4>
                        {activeFiltersCount > 0 && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={handleResetFilters}
                            className="h-8 px-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 font-black text-[10px] uppercase tracking-wider rounded-lg"
                          >
                            Reset All
                          </Button>
                        )}
                     </div>

                     {/* Room Category */}
                     <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Room Type</label>
                        <Select 
                           value={filters.roomType}
                           onValueChange={(val) => setFilters(prev => ({ ...prev, roomType: val }))}
                        >
                           <SelectTrigger className="h-10 bg-slate-50/50 dark:bg-slate-950/50 font-bold border-slate-200 dark:border-slate-800 rounded-xl dark:text-white">
                             <SelectValue placeholder="All Categories" />
                           </SelectTrigger>
                           <SelectContent className="rounded-xl border-none shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                             <SelectItem value="all">All Room Types</SelectItem>
                             {roomTypes.map(t => (
                               <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                             ))}
                           </SelectContent>
                        </Select>
                     </div>

                     {/* Payment Status */}
                     <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Payment Status</label>
                        <Select 
                           value={filters.paymentStatus}
                           onValueChange={(val) => setFilters(prev => ({ ...prev, paymentStatus: val }))}
                        >
                           <SelectTrigger className="h-10 bg-slate-50/50 dark:bg-slate-950/50 font-bold border-slate-200 dark:border-slate-800 rounded-xl dark:text-white">
                             <SelectValue placeholder="All Statuses" />
                           </SelectTrigger>
                           <SelectContent className="rounded-xl border-none shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                             <SelectItem value="all">All Payment Statuses</SelectItem>
                             <SelectItem value="paid">Paid</SelectItem>
                             <SelectItem value="partial">Partial</SelectItem>
                             <SelectItem value="pending">Pending</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>

                     {/* Total Amount Range */}
                     <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Amount Range (₹)</label>
                        <div className="grid grid-cols-2 gap-2">
                           <Input 
                             type="number"
                             placeholder="Min"
                             value={filters.minAmount}
                             onChange={(e) => setFilters(prev => ({ ...prev, minAmount: e.target.value }))}
                             className="h-10 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-white"
                           />
                           <Input 
                             type="number"
                             placeholder="Max"
                             value={filters.maxAmount}
                             onChange={(e) => setFilters(prev => ({ ...prev, maxAmount: e.target.value }))}
                             className="h-10 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-white"
                           />
                        </div>
                     </div>
                  </PopoverContent>
               </Popover>
            </div>
         </div>

         <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 dark:bg-slate-900/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
            <CardContent className="p-0">
                <DataTable 
                  columns={columns}
                  data={filteredBookings}
                  searchPlaceholder="Live filtering..."
                />
            </CardContent>
         </Card>
      </div>

      {/* Add/Edit Booking Modal */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="w-full max-w-lg rounded-[2rem] border-none shadow-2xl p-6 bg-white dark:bg-slate-900 overflow-hidden">
          <DialogHeader className="pb-4 border-b dark:border-slate-800">
            <DialogTitle className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
              <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              {editingBooking ? 'Edit Reservation' : 'New Reservation'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">
              Provide guest details and room allocation parameters
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4 pt-4">
            {/* Guest Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Guest Name</label>
              <Input 
                value={formState.guestName}
                onChange={(e) => handleFormChange('guestName', e.target.value)}
                placeholder="e.g., Jane Doe"
                className="h-11 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Room Type */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Room Type</label>
                <Select 
                  value={formState.roomType}
                  onValueChange={(val) => {
                    handleFormChange('roomType', val);
                    const typeObj = roomTypes.find(t => t.id === val);
                    if (typeObj) {
                      handleFormChange('totalAmount', typeObj.base_price);
                    }
                  }}
                >
                  <SelectTrigger className="h-11 bg-slate-50/50 dark:bg-slate-950/50 font-bold border-slate-200 dark:border-slate-800 rounded-xl dark:text-white">
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                    {roomTypes.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.name} (₹{t.base_price})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Room Number */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Room Number</label>
                <Select 
                  value={formState.roomNumber}
                  onValueChange={(val) => handleFormChange('roomNumber', val)}
                >
                  <SelectTrigger className="h-11 bg-slate-50/50 dark:bg-slate-950/50 font-bold border-slate-200 dark:border-slate-800 rounded-xl dark:text-white">
                    <SelectValue placeholder="Select Room" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl dark:bg-slate-900 dark:border-slate-800 flex flex-col">
                    {rooms
                      .filter(r => !formState.roomType || r.room_type === formState.roomType)
                      .map(r => (
                        <SelectItem key={r.id} value={r.room_number}>Room {r.room_number} ({r.floor}F)</SelectItem>
                      ))
                    }
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Check-In */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Check-In Date</label>
                <Input 
                  type="date"
                  value={formState.checkIn}
                  onChange={(e) => handleFormChange('checkIn', e.target.value)}
                  className="h-11 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-white"
                />
              </div>

              {/* Check-Out */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Check-Out Date</label>
                <Input 
                  type="date"
                  value={formState.checkOut}
                  onChange={(e) => handleFormChange('checkOut', e.target.value)}
                  className="h-11 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {/* Adults */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Adults</label>
                <Input 
                  type="number"
                  value={formState.adults}
                  onChange={(e) => handleFormChange('adults', e.target.value)}
                  className="h-11 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-white"
                />
              </div>

              {/* Children */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Children</label>
                <Input 
                  type="number"
                  value={formState.children}
                  onChange={(e) => handleFormChange('children', e.target.value)}
                  className="h-11 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-white"
                />
              </div>

              {/* Payment Status */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Payment</label>
                <Select 
                  value={formState.paymentStatus}
                  onValueChange={(val) => handleFormChange('paymentStatus', val)}
                >
                  <SelectTrigger className="h-11 bg-slate-50/50 dark:bg-slate-950/50 font-bold border-slate-200 dark:border-slate-800 rounded-xl dark:text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Total Amount */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Total Amount (₹)</label>
                <Input 
                  type="number"
                  value={formState.totalAmount}
                  onChange={(e) => handleFormChange('totalAmount', e.target.value)}
                  className="h-11 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-black dark:text-white"
                />
              </div>

              {/* Paid Amount */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Paid Amount (₹)</label>
                <Input 
                  type="number"
                  value={formState.paidAmount}
                  onChange={(e) => handleFormChange('paidAmount', e.target.value)}
                  className="h-11 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 rounded-xl font-black dark:text-white"
                />
              </div>
            </div>

            <DialogFooter className="pt-4 border-t dark:border-slate-800 gap-2 sm:gap-0">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsFormOpen(false)}
                className="rounded-xl font-bold dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 rounded-xl font-bold text-white"
              >
                {isSubmitting ? 'Saving...' : (editingBooking ? 'Save Changes' : 'Confirm Booking')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Booking Details Modal */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="w-full max-w-md rounded-[2.5rem] border-none shadow-2xl p-6 bg-white dark:bg-slate-900 overflow-hidden">
          <DialogHeader className="pb-4 border-b dark:border-slate-800">
            <div className="flex justify-between items-start">
              <div>
                <DialogTitle className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase">{selectedBooking?.guestName}</DialogTitle>
                <DialogDescription className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1">
                  Booking Reference: #{selectedBooking?.id.slice(-6).toUpperCase()}
                </DialogDescription>
              </div>
              <div>
                {selectedBooking && getStatusBadge(selectedBooking.status)}
              </div>
            </div>
          </DialogHeader>

          <div className="py-4 space-y-4 text-sm">
            {/* Stay Information */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2.5">
              <h5 className="font-extrabold text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest">Stay Specifications</h5>
              <div className="grid grid-cols-2 gap-3 text-slate-600 dark:text-slate-400 font-medium">
                <div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-bold">ROOM NUMBER</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">Room {selectedBooking?.roomNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-bold">TOTAL OCCUPANCY</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{selectedBooking?.adults} Adults {selectedBooking?.children ? `, ${selectedBooking.children} Kids` : ''}</span>
                </div>
                <div className="col-span-2 border-t pt-2 mt-2 dark:border-slate-800 flex justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-bold">CHECK-IN</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{selectedBooking && new Date(selectedBooking.checkIn).toLocaleDateString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-bold">CHECK-OUT</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{selectedBooking && new Date(selectedBooking.checkOut).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Ledger */}
            <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 rounded-2xl border border-blue-100/30 dark:border-blue-900/30 space-y-2.5">
              <h5 className="font-extrabold text-[10px] text-blue-700/70 dark:text-blue-400/70 uppercase tracking-widest">Financial Summary</h5>
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-blue-600/70 dark:text-blue-400/70 block font-bold">TOTAL CHARGES</span>
                  <span className="font-black text-slate-800 dark:text-slate-100 text-lg">₹{selectedBooking?.totalAmount.toLocaleString()}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-blue-600/70 dark:text-blue-400/70 block font-bold">PAID TO DATE</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400 text-lg">₹{selectedBooking?.paidAmount.toLocaleString()}</span>
                </div>
              </div>
              <div className="border-t border-blue-100/40 dark:border-blue-900/40 pt-2 flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400">
                <span>Payment Mode: Credit/Online</span>
                <span className="uppercase text-[10px] px-2.5 py-0.5 rounded bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900">{selectedBooking?.paymentStatus}</span>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-2 border-t dark:border-slate-800">
            <Button
              type="button"
              onClick={() => setIsViewOpen(false)}
              className="rounded-xl px-6 w-full"
            >
              Dismiss
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BookingsPage;
