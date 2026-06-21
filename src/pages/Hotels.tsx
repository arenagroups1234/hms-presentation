import { useState, useEffect, useCallback } from 'react';
import { cn, exportToCSV } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Building2, 
  Plus, 
  Loader2,
  Pencil,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Globe,
  Eye,
  CreditCard,
  LogIn,
  Download,
  Search,
  LayoutDashboard,
  Users as UsersIcon,
  ShieldCheck,
  Calendar,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
  History,
  Activity,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Printer,
  Filter,
  Landmark,
  Ban,
  Zap
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { useAuthStore } from '@/stores/authStore';

// Updated Hotel Type to match the new table layout requirements
interface Hotel {
  id: string;
  name: string;
  code: string;
  hotelsCount: number; 
  staffCount: number;  
  roomsCount?: number;
  city: string;
  state: string;
  country: string;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  amount: number;
  adminName?: string;
  adminEmail?: string;
  mobile?: string;
  email?: string;
  address?: string;
  pincode?: string;
  plan?: string;
  joinedDate?: string;
  endDate?: string;
  gstNumber?: string;
  aadharNumber?: string;
  panNumber?: string;
  panCardFileName?: string;
  aadharFrontFileName?: string;
  aadharBackFileName?: string;
  gstCertFileName?: string;
  policeVerFileName?: string;
  draCertFileName?: string;
  udyamAadharFileName?: string;
  midFeature?: boolean;
}

export default function Hotels() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { login: forceLogin, setUser } = useAuthStore();
  
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  
  // New States for Advanced Modals
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isAssignPlanModalOpen, setIsAssignPlanModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string>('Growth');
  const [subFormState, setSubFormState] = useState({
    agency: '',
    startDate: '',
    endDate: '',
    dueDate: '',
    amount: '6000',
    noOfRepoAgents: '80',
    noOfOfficeStaff: '20',
    perRepoAgentAmount: '120',
    status: 'Paid',
  });

  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [hotelSubs, setHotelSubs] = useState<any[]>([]);
  const [hotelLogins, setHotelLogins] = useState<any[]>([]);

  // Search States
  const [searchName, setSearchName] = useState('');
  const [searchId, setSearchId] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchMobile, setSearchMobile] = useState('');

  const [formState, setFormState] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    email: '',
    phone_number: '',
    code: '',
    adminName: '',
    password: '',
    roomsCount: '50',
    gstNumber: '',
    aadharNumber: '',
    panNumber: '',
  });

  const [filesState, setFilesState] = useState<{
    panCard: File | null;
    aadharFront: File | null;
    aadharBack: File | null;
    gstCert: File | null;
    policeVer: File | null;
    draCert: File | null;
    udyamAadhar: File | null;
  }>({
    panCard: null,
    aadharFront: null,
    aadharBack: null,
    gstCert: null,
    policeVer: null,
    draCert: null,
    udyamAadhar: null,
  });

  const handleFileChange = (key: string, file: File | null) => {
    setFilesState((prev) => ({ ...prev, [key]: file }));
  };

  const handleViewDetails = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setIsDetailsModalOpen(true);
  };

  const handleOpenAssignPlan = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setSubFormState({
      agency: hotel.name,
      startDate: hotel.joinedDate || '2026-06-08',
      endDate: hotel.endDate || '2026-07-09',
      dueDate: hotel.joinedDate ? new Date(new Date(hotel.joinedDate).getTime() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : '2026-07-01',
      amount: hotel.amount?.toString() || '6000',
      noOfRepoAgents: '80',
      noOfOfficeStaff: '20',
      perRepoAgentAmount: '120',
      status: hotel.status === 'active' ? 'Paid' : 'Unpaid',
    });
    setIsAssignPlanModalOpen(true);
  };

  const handleSubFormChange = (key: string, value: string) => {
    setSubFormState(prev => ({ ...prev, [key]: value }));
  };

  const handleUpdateSubscription = () => {
    if (!selectedHotel) return;
    
    setHotels(prev => prev.map(h => {
      if (h.id === selectedHotel.id) {
        return {
          ...h,
          name: subFormState.agency,
          joinedDate: subFormState.startDate,
          endDate: subFormState.endDate,
          amount: parseFloat(subFormState.amount) || 0,
          status: subFormState.status.toLowerCase() === 'paid' ? 'active' : 'inactive',
        };
      }
      return h;
    }));
    
    toast({
      title: "Subscription Updated",
      description: `Subscription details for ${subFormState.agency} have been successfully updated.`,
    });
    
    setIsAssignPlanModalOpen(false);
  };

  const handleSubscription = (hotel: Hotel) => {
    setEditingHotel(hotel);
    const planName = hotel.plan || 'Growth';
    const amountVal = hotel.amount || 25000;
    const joined = hotel.joinedDate || '2023-08-15';
    const expiry = hotel.endDate || '2024-08-15';
    setHotelSubs([
      { 
        id: `SUB-${100 + parseInt(hotel.id || '1')}`, 
        planName: `${planName} Plan`, 
        startDate: joined, 
        endDate: expiry, 
        status: hotel.status === 'active' ? 'active' : 'expired', 
        amount: amountVal 
      },
      { 
        id: `SUB-${200 + parseInt(hotel.id || '1')}`, 
        planName: 'Basic Trial Plan', 
        startDate: new Date(new Date(joined).getTime() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 
        endDate: joined, 
        status: 'expired', 
        amount: 0 
      }
    ]);
    setIsSubModalOpen(true);
  };

  const handleLoginManage = (hotel: Hotel) => {
    setEditingHotel(hotel);
    const ownerName = hotel.adminName || 'Admin';
    setHotelLogins([
      { id: 1, user: `${ownerName} (Owner)`, ip: '192.168.1.25', device: 'Chrome / Windows 11', time: `${new Date().toISOString().split('T')[0]} 10:30 AM`, status: 'success' },
      { id: 2, user: 'Staff Member', ip: '192.168.1.42', device: 'Safari / iPhone 15', time: `${new Date(Date.now() - 86400000).toISOString().split('T')[0]} 03:15 PM`, status: 'success' },
      { id: 3, user: `${ownerName} (Owner)`, ip: '103.45.12.8', device: 'Firefox / Linux', time: `${new Date(Date.now() - 172800000).toISOString().split('T')[0]} 11:45 PM`, status: 'failed' }
    ]);
    setIsLoginModalOpen(true);
  };

  const fetchHotelsData = useCallback(async () => {
    try {
      setIsLoading(true);
      // No delay for faster feel
      const mockHotels: Hotel[] = [
        { id: '1', name: 'Grand Plaza Hotel', code: 'GP-001', hotelsCount: 5, staffCount: 45, roomsCount: 150, city: 'Mumbai', state: 'Maharashtra', country: 'India', status: 'active', amount: 45000, mobile: '9876543210', email: 'amit@grandplaza.com', plan: 'Enterprise', joinedDate: '2023-05-12', endDate: '2024-05-12', adminName: 'Amit Sharma', adminEmail: 'amit@grandplaza.com', midFeature: true },
        { id: '2', name: 'Seaside Resort', code: 'SR-002', hotelsCount: 3, staffCount: 28, roomsCount: 90, city: 'Goa', state: 'Goa', country: 'India', status: 'active', amount: 32000, mobile: '8765432109', email: 'suresh@seasideresort.com', plan: 'Growth', joinedDate: '2024-01-10', endDate: '2025-01-10', adminName: 'Suresh Raina', adminEmail: 'suresh@seasideresort.com', midFeature: false },
        { id: '3', name: 'Mountain View Lodge', code: 'MV-003', hotelsCount: 2, staffCount: 15, roomsCount: 45, city: 'Shimla', state: 'Himachal Pradesh', country: 'India', status: 'active', amount: 18000, mobile: '7654321098', email: 'priya@mountainview.com', plan: 'Starter', joinedDate: '2024-03-22', endDate: '2025-03-22', adminName: 'Priya Singh', adminEmail: 'priya@mountainview.com', midFeature: true },
        { id: '4', name: 'City Center Inn', code: 'CCI-004', hotelsCount: 4, staffCount: 32, roomsCount: 80, city: 'Delhi', state: 'Delhi', country: 'India', status: 'inactive', amount: 25000, mobile: '6543210987', email: 'vikram@cityinn.com', plan: 'Growth', joinedDate: '2023-11-05', endDate: '2024-11-05', adminName: 'Vikram Seth', adminEmail: 'vikram@cityinn.com', midFeature: false },
        { id: '5', name: 'Royal Heritage Palace', code: 'RHP-005', hotelsCount: 6, staffCount: 85, roomsCount: 200, city: 'Jaipur', state: 'Rajasthan', country: 'India', status: 'active', amount: 65000, mobile: '5432109876', email: 'ananya@royalpalace.com', plan: 'Enterprise', joinedDate: '2023-08-15', endDate: '2024-08-15', adminName: 'Ananya Panday', adminEmail: 'ananya@royalpalace.com', midFeature: false },
      ];
      
      setHotels(mockHotels);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Failed to fetch hotels", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchHotelsData();
  }, [fetchHotelsData]);

  const handleChange = (key: string, value: any) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const handleAdd = () => {
    setEditingHotel(null);
    setFormState({
      name: '',
      address: '',
      city: '',
      state: '',
      country: 'India',
      pincode: '',
      email: '',
      phone_number: '',
      code: '',
      adminName: '',
      password: '',
      roomsCount: '50',
      gstNumber: '',
      aadharNumber: '',
      panNumber: '',
    });
    setFilesState({
      panCard: null,
      aadharFront: null,
      aadharBack: null,
      gstCert: null,
      policeVer: null,
      draCert: null,
      udyamAadhar: null
    });
    setIsModalOpen(true);
  };

  const handleEdit = (hotel: Hotel) => {
    setEditingHotel(hotel);
    setFormState({
      name: hotel.name,
      address: hotel.address || '',
      city: hotel.city,
      state: hotel.state,
      country: hotel.country,
      pincode: hotel.pincode || '',
      email: hotel.adminEmail || '',
      phone_number: hotel.mobile || '',
      code: hotel.code || '',
      adminName: hotel.adminName || '',
      password: '',
      roomsCount: hotel.roomsCount?.toString() || '50',
      gstNumber: hotel.gstNumber || '',
      aadharNumber: hotel.aadharNumber || '',
      panNumber: hotel.panNumber || '',
    });
    setFilesState({
      panCard: null,
      aadharFront: null,
      aadharBack: null,
      gstCert: null,
      policeVer: null,
      draCert: null,
      udyamAadhar: null
    });
    setIsModalOpen(true);
  };

  const handleImpersonateLogin = async (hotel: Hotel) => {
    if (!hotel.adminEmail) {
      toast({ title: "No Admin Email", description: "This hotel does not have an admin email associated.", variant: "destructive" });
      return;
    }
    
    toast({ title: "Authorizing Session", description: `Redirecting to ${hotel.name} as ${hotel.adminName}...` });
    
    // Clear previous keys
    localStorage.removeItem('auth-token');
    localStorage.removeItem('token');
    localStorage.removeItem('organization_id');
    localStorage.removeItem('active-org-id');
    localStorage.removeItem('orgId');
    localStorage.removeItem('organization_Id');
    localStorage.removeItem('active-branch-id');
    localStorage.removeItem('hotelId');
    localStorage.removeItem('restaurantId');
    
    // Set target hotel admin keys
    localStorage.setItem('auth-token', 'mock-token-hotel_admin');
    localStorage.setItem('organization_id', hotel.id);
    localStorage.setItem('active-org-id', hotel.id);
    localStorage.setItem('orgId', hotel.id);
    localStorage.setItem('organization_Id', hotel.id);
    localStorage.setItem('active-branch-id', hotel.id);
    localStorage.setItem('hotelId', hotel.id);
    
    setUser({
      id: `hotel-admin-${hotel.id}`,
      email: hotel.adminEmail.toLowerCase(),
      name: hotel.adminName || 'Hotel Admin',
      role: 'hotel_admin',
      hotelId: hotel.id,
      organization_id: hotel.id,
      createdAt: new Date().toISOString(),
      mobile: hotel.mobile || '1234567890',
      organizations: hotel.name,
      organizationId: hotel.id,
      bussinessType: 'Hotel',
    });
    
    window.location.href = '/dashboard';
  };

  const handleSuspend = async (id: string) => {
    if (!window.confirm('Are you sure you want to suspend this property?')) return;
    setHotels(prev => prev.map(h => h.id === id ? { ...h, status: 'suspended' } : h));
    toast({ title: "Property Suspended", description: "Hotel account suspended successfully." });
  };

  const handleSubmit = async () => {
    if (!formState.name || !formState.email || !formState.address || !formState.state || !formState.password || !formState.adminName || !formState.phone_number || !formState.city || !formState.pincode) {
      toast({ title: "Validation Error", description: "Please fill out all mandatory fields (*)", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 500)); // Reduced delay
    
    const nextId = editingHotel 
      ? editingHotel.id 
      : (hotels.length > 0 ? (Math.max(...hotels.map(h => parseInt(h.id) || 0)) + 1).toString() : '1');

    const newHotel: Hotel = {
      ...editingHotel,
      id: nextId,
      name: formState.name,
      address: formState.address,
      city: formState.city,
      state: formState.state,
      country: formState.country,
      pincode: formState.pincode,
      code: formState.code || `GP-${100 + parseInt(nextId)}`,
      status: editingHotel ? editingHotel.status : 'active',
      hotelsCount: editingHotel ? editingHotel.hotelsCount : 1,
      staffCount: editingHotel ? editingHotel.staffCount : 0,
      roomsCount: parseInt(formState.roomsCount) || 50,
      amount: editingHotel ? editingHotel.amount : 0,
      mobile: formState.phone_number,
      adminEmail: formState.email,
      email: formState.email,
      adminName: formState.adminName,
      plan: editingHotel ? editingHotel.plan : 'Growth',
      joinedDate: editingHotel ? editingHotel.joinedDate : new Date().toISOString().split('T')[0],
      endDate: editingHotel ? editingHotel.endDate : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      
      // Save new fields
      gstNumber: formState.gstNumber,
      aadharNumber: formState.aadharNumber,
      panNumber: formState.panNumber,
      midFeature: editingHotel ? editingHotel.midFeature : false,
      panCardFileName: filesState.panCard?.name,
      aadharFrontFileName: filesState.aadharFront?.name,
      aadharBackFileName: filesState.aadharBack?.name,
      gstCertFileName: filesState.gstCert?.name,
      policeVerFileName: filesState.policeVer?.name,
      draCertFileName: filesState.draCert?.name,
      udyamAadharFileName: filesState.udyamAadhar?.name,
    } as Hotel;

    if (editingHotel) {
      setHotels(prev => prev.map(h => h.id === editingHotel.id ? newHotel : h));
      toast({ title: "Success", description: "Property details updated." });
    } else {
      setHotels(prev => [...prev, newHotel]);
      toast({ title: "Success", description: "New property registered." });
    }
    
    setIsSubmitting(false);
    setIsModalOpen(false);
  };

  const handlePrintReport = () => {
    if (filteredHotels.length === 0) {
      toast({ title: 'No data to print', variant: 'destructive' });
      return;
    }

    const hotelRows = filteredHotels.map(h => `
      <tr>
        <td style="font-mono; font-size: 10px; font-weight: 700; color: #94a3b8;">#${h.id}</td>
        <td>
          <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${h.name}</div>
          <div style="font-size: 9px; color: #64748b; font-weight: 600;">Code: ${h.code}</div>
        </td>
        <td style="font-weight: 600; color: #475569; font-size: 11px;">${h.adminName || 'N/A'}<br/><span style="font-size: 9px; color: #94a3b8;">${h.adminEmail || 'N/A'}</span></td>
        <td style="text-align: center; font-weight: 700; color: #475569; font-size: 10px;">${h.hotelsCount} Branches<br/><span style="font-size: 9px; font-weight: 600; color: #94a3b8;">${h.staffCount} Staff</span></td>
        <td style="font-weight: 700; color: #475569; font-size: 10px; text-transform: uppercase;">${h.city}, ${h.state}</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${h.status === 'active' ? 'background: #d1fae5; color: #065f46;' : 'background: #fee2e2; color: #991b1b;'}">
            ${h.status}
          </span>
        </td>
        <td style="text-align: right; font-weight: 800; color: #0f172a;">₹${h.amount.toLocaleString()}</td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Global Property Intelligence Audit</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body { font-family: 'Outfit', sans-serif; color: #1e293b; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo h1 { font-size: 22px; font-weight: 900; color: #0f172a; margin: 0; text-transform: uppercase; letter-spacing: -0.5px; }
            .logo p { font-size: 10px; font-weight: 700; color: #94a3b8; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title h2 { font-size: 18px; font-weight: 800; color: #6366f1; margin: 0; text-transform: uppercase; text-align: right; }
            .stats { display: grid; grid-template-cols: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
            .stat-card { background: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 15px; text-align: center; }
            .stat-card p { font-size: 9px; font-weight: 800; color: #64748b; margin: 0 0 5px 0; text-transform: uppercase; }
            .stat-card h3 { font-size: 18px; font-weight: 900; color: #0f172a; margin: 0; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #f8fafc; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
            .footer { text-align: center; margin-top: 40px; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 10px; color: #94a3b8; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo"><h1>NP Digital Solutions</h1><p>Property Grid Intelligence</p></div>
            <div class="title"><h2>Global Property Report</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Total Nodes</p><h3>${filteredHotels.length}</h3></div>
            <div class="stat-card"><p>Active Grid</p><h3 style="color: #059669">${filteredHotels.filter(h => h.status === 'active').length}</h3></div>
            <div class="stat-card"><p>Total Assets</p><h3 style="color: #6366f1">${filteredHotels.reduce((acc, curr) => acc + curr.hotelsCount, 0)}</h3></div>
            <div class="stat-card"><p>Total Revenue</p><h3>₹${filteredHotels.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Hotel Identity</th>
                <th>Admin Contact</th>
                <th style="text-align: center;">Network Assets</th>
                <th>Location Node</th>
                <th style="text-align: center;">Status</th>
                <th style="text-align: right;">Total Comp</th>
              </tr>
            </thead>
            <tbody>${hotelRows}</tbody>
          </table>
          <div class="footer">NP Digital Solutions • Global Property Directory Confidential Audit • Generated by HMS AI</div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(reportHtml);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        document.body.removeChild(iframe);
      }, 500);
    }
  };

  const handleExport = () => {
    const exportData = filteredHotels.map(h => ({
      'Hotel ID': h.id,
      'Hotel Name': h.name,
      'Code': h.code,
      'Admin Name': h.adminName || 'N/A',
      'Admin Email': h.adminEmail || 'N/A',
      'City': h.city,
      'State': h.state,
      'Status': h.status,
      'Total Amount (₹)': h.amount,
      'Branches': h.hotelsCount,
      'Staff Count': h.staffCount
    }));
    exportToCSV(exportData, 'Property_Directory');
    toast({ title: 'Success', description: 'Hotel directory exported as CSV' });
  };

  const filteredHotels = hotels.filter(hotel => {
    return (
      (searchName === '' || hotel.name.toLowerCase().includes(searchName.toLowerCase())) &&
      (searchId === '' || hotel.id.includes(searchId)) &&
      (searchMobile === '' || (hotel.mobile && hotel.mobile.includes(searchMobile)))
    );
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchName, searchId, searchMobile]);

  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, filteredHotels.length);
  const paginatedHotels = filteredHotels.slice(startIndex, endIndex);

  if (isModalOpen) {
    return (
      <div className="space-y-6 p-4 sm:p-6  bg-blue-100 dark:bg-slate-950/50 min-h-screen animate-fade-in">
        <div className="flex items-center gap-4 bg-white p-4 rounded-xl border-b border-slate-100 mb-6">
          <Button variant="ghost" size="icon" onClick={() => setIsModalOpen(false)} className="rounded-full h-10 w-10 border border-slate-200">
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
              {editingHotel ? "Update Hotel" : "Create Hotel"}
            </h1>
            <p className="text-slate-500 text-xs font-semibold">Enter hotel parameters and document nodes.</p>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
            {/* Left Column */}
            <div className="space-y-4">
              {/* 1. Hotel Name */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Hotel Name:<span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="col-span-8">
                  <Input 
                    value={formState.name} 
                    onChange={(e) => handleChange('name', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* 2. Email Id */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Email Id:<span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="col-span-8">
                  <Input 
                    type="email"
                    value={formState.email} 
                    onChange={(e) => handleChange('email', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* 3. Address */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Address<span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="col-span-8">
                  <Input 
                    value={formState.address} 
                    onChange={(e) => handleChange('address', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* 4. State */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  State<span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="col-span-8">
                  <Input 
                    value={formState.state} 
                    onChange={(e) => handleChange('state', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* 5. Password */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Password<span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="col-span-8">
                  <Input 
                    type="password"
                    value={formState.password} 
                    onChange={(e) => handleChange('password', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* 6. Aadhar Card Number */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Aadhar Card Number
                </label>
                <div className="col-span-8">
                  <Input 
                    value={formState.aadharNumber} 
                    onChange={(e) => handleChange('aadharNumber', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* 7. Pan Card File */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Pan Card
                </label>
                <div className="col-span-8">
                  <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                    <input 
                      type="file" 
                      accept=".png"
                      className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                      onChange={(e) => handleFileChange('panCard', e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
              </div>

              {/* 8. Aadhar Card Back File */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Aadhar Card Back
                </label>
                <div className="col-span-8">
                  <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                    <input 
                      type="file" 
                      accept=".png"
                      className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                      onChange={(e) => handleFileChange('aadharBack', e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
              </div>

              {/* 9. Police Verification File */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Police Verification
                </label>
                <div className="col-span-8">
                  <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                    <input 
                      type="file" 
                      accept=".png"
                      className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                      onChange={(e) => handleFileChange('policeVer', e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
              </div>

              {/* 10. Udyam Aadhar File */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  UDYAM AADHAR
                </label>
                <div className="col-span-8">
                  <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                    <input 
                      type="file" 
                      accept=".png"
                      className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                      onChange={(e) => handleFileChange('udyamAadhar', e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* 1. Owner Name */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Owner Name:<span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="col-span-8">
                  <Input 
                    value={formState.adminName} 
                    onChange={(e) => handleChange('adminName', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* 2. Mobile */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Mobile<span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="col-span-8">
                  <Input 
                    value={formState.phone_number} 
                    onChange={(e) => handleChange('phone_number', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* 3. City */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  City<span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="col-span-8">
                  <Input 
                    value={formState.city} 
                    onChange={(e) => handleChange('city', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* 4. Zip Code */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Zip Code<span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="col-span-8">
                  <Input 
                    value={formState.pincode} 
                    onChange={(e) => handleChange('pincode', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* 5. GST Number */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  GST Number
                </label>
                <div className="col-span-8">
                  <Input 
                    value={formState.gstNumber} 
                    onChange={(e) => handleChange('gstNumber', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* 6. Pan Card No */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Pan Card No
                </label>
                <div className="col-span-8">
                  <Input 
                    value={formState.panNumber} 
                    onChange={(e) => handleChange('panNumber', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* 7. Aadhar Card Front File */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Aadhar Card Front
                </label>
                <div className="col-span-8">
                  <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                    <input 
                      type="file" 
                      accept=".png"
                      className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                      onChange={(e) => handleFileChange('aadharFront', e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
              </div>

              {/* 8. GST Certificate File */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  GST Certificate
                </label>
                <div className="col-span-8">
                  <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                    <input 
                      type="file" 
                      accept=".png"
                      className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                      onChange={(e) => handleFileChange('gstCert', e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
              </div>

              {/* 9. DRDA Certificate File */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  DRDA Certificate
                </label>
                <div className="col-span-8">
                  <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                    <input 
                      type="file" 
                      accept=".png"
                      className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                      onChange={(e) => handleFileChange('draCert', e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Buttons Row */}
          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
            <Button 
              onClick={handleSubmit} 
              disabled={isSubmitting}
              className="bg-[#6b7280] hover:bg-[#4b5563] text-white font-bold rounded-xl px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center border-none shadow-sm"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
            </Button>
            <Button 
              onClick={() => setIsModalOpen(false)} 
              disabled={isSubmitting}
              className="bg-[#1f2937] hover:bg-[#111827] text-white font-bold rounded-xl px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center border-none shadow-sm"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isAssignPlanModalOpen) {
    return (
      <div className="space-y-6 p-4 sm:p-6 bg-white min-h-screen animate-fade-in">
        <div className="flex items-center gap-4 bg-white p-4 rounded-xl border-b border-slate-100 mb-6">
          <Button variant="ghost" size="icon" onClick={() => setIsAssignPlanModalOpen(false)} className="rounded-full h-10 w-10 border border-slate-200">
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">Update Subscription</h1>
            <p className="text-slate-500 text-xs font-semibold">Modify subscription details for {selectedHotel?.name}.</p>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6 max-w-4xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
            {/* Agency */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-4 font-semibold text-slate-700 text-sm">
                Agency:<span className="text-red-500 ml-0.5">*</span>
              </label>
              <div className="col-span-8">
                <Input 
                  value={subFormState.agency} 
                  onChange={(e) => handleSubFormChange('agency', e.target.value)} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                />
              </div>
            </div>

            {/* Start Date */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-4 font-semibold text-slate-700 text-sm">
                Start Date
              </label>
              <div className="col-span-8 relative">
                <Input 
                  type="date"
                  value={subFormState.startDate} 
                  onChange={(e) => handleSubFormChange('startDate', e.target.value)} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white pr-10"
                />
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
              </div>
            </div>

            {/* End Date */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-4 font-semibold text-slate-700 text-sm">
                End Date
              </label>
              <div className="col-span-8 relative">
                <Input 
                  type="date"
                  value={subFormState.endDate} 
                  onChange={(e) => handleSubFormChange('endDate', e.target.value)} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white pr-10"
                />
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
              </div>
            </div>

            {/* Due Date */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-4 font-semibold text-slate-700 text-sm">
                Due Date
              </label>
              <div className="col-span-8 relative">
                <Input 
                  type="date"
                  value={subFormState.dueDate} 
                  onChange={(e) => handleSubFormChange('dueDate', e.target.value)} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white pr-10"
                />
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
              </div>
            </div>

            {/* Amount */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-4 font-semibold text-slate-700 text-sm">
                Amount
              </label>
              <div className="col-span-8">
                <Input 
                  type="number"
                  value={subFormState.amount} 
                  onChange={(e) => handleSubFormChange('amount', e.target.value)} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                />
              </div>
            </div>

            {/* No Of Repo Agents */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-4 font-semibold text-slate-700 text-sm">
                No Of Repo Agents
              </label>
              <div className="col-span-8">
                <Input 
                  type="number"
                  value={subFormState.noOfRepoAgents} 
                  onChange={(e) => handleSubFormChange('noOfRepoAgents', e.target.value)} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                />
              </div>
            </div>

            {/* No Of Office Staff */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-4 font-semibold text-slate-700 text-sm">
                No Of Office Staff
              </label>
              <div className="col-span-8">
                <Input 
                  type="number"
                  value={subFormState.noOfOfficeStaff} 
                  onChange={(e) => handleSubFormChange('noOfOfficeStaff', e.target.value)} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                />
              </div>
            </div>

            {/* Per Repo Agent Amount */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-4 font-semibold text-slate-700 text-sm">
                Per Repo Agent Amount
              </label>
              <div className="col-span-8">
                <Input 
                  type="number"
                  value={subFormState.perRepoAgentAmount} 
                  onChange={(e) => handleSubFormChange('perRepoAgentAmount', e.target.value)} 
                  className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                />
              </div>
            </div>

            {/* Status */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <label className="col-span-4 font-semibold text-slate-700 text-sm">
                Status
              </label>
              <div className="col-span-8">
                <select 
                  value={subFormState.status} 
                  onChange={(e) => handleSubFormChange('status', e.target.value)}
                  className="w-full bg-white border border-slate-200 h-10 rounded text-slate-800 text-sm font-semibold px-3 focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="Paid">Paid</option>
                  <option value="Unpaid">Unpaid</option>
                  <option value="Pending">Pending</option>
                  <option value="Expired">Expired</option>
                </select>
              </div>
            </div>
          </div>

          {/* Buttons Row */}
          <div className="grid grid-cols-12 gap-4 pt-6 border-t border-slate-100">
            <div className="col-span-4" />
            <div className="col-span-8 flex gap-3">
              <Button 
                onClick={handleUpdateSubscription} 
                className="bg-[#374151] hover:bg-[#1f2937] text-white font-bold rounded-xl px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center border-none shadow-sm"
              >
                Update
              </Button>
              <Button 
                onClick={() => setIsAssignPlanModalOpen(false)} 
                className="bg-[#0f172a] hover:bg-[#1e293b] text-white font-bold rounded-xl px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center border-none shadow-sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-0 sm:p-2  bg-blue-100 dark:bg-slate-950/50 min-h-screen animate-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-xl border-b border-slate-100">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-slate-900">HOTEL DIRECTORY</h1>
          <p className="text-slate-500 text-sm font-medium">Manage and monitor all registered properties.</p>
        </div>
      </div>

      <div className="bg-white p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 flex-1">
            <div className="relative min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search by Hotel Name" 
                className="pl-10 h-11 bg-white border-slate-200 rounded-xl focus:ring-primary/20 transition-all"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>
            <div className="relative min-w-[150px]">
              <Input 
                placeholder="Search by Hotel ID" 
                className="h-11 bg-white border-slate-200 rounded-xl focus:ring-primary/20 transition-all"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
              />
            </div>
            <div className="relative min-w-[200px]">
              <Input 
                placeholder="Search by Mobile Number" 
                className="h-11 bg-white border-slate-200 rounded-xl focus:ring-primary/20 transition-all"
                value={searchMobile}
                onChange={(e) => setSearchMobile(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleExport} variant="outline" className="h-11 px-5 gap-2 border-slate-200 hover:bg-slate-50 font-bold uppercase tracking-wider text-[10px] rounded-xl text-emerald-600 border-emerald-200 bg-white">
              <Download className="h-4 w-4" />
              Export
            </Button>
            <Button onClick={handlePrintReport} variant="outline" className="h-11 px-5 gap-2 border-slate-200 hover:bg-muted font-bold uppercase tracking-wider text-[10px] rounded-xl text-primary border-primary/20 bg-white">
              <Printer className="h-4 w-4" />
              Print Directory
            </Button>
            <Button onClick={handleAdd} className="h-11 px-6 gap-2 font-black uppercase tracking-wider text-[10px] rounded-xl shadow-lg shadow-primary/10">
              <Plus className="h-4 w-4" />
              Add Hotel
            </Button>
          </div>
        </div>

      <div className="bg-card rounded-2xl overflow-hidden border border-border shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
                  <tr className="bg-white text-slate-400 text-[10px] font-black uppercase tracking-widest text-left border-b border-slate-100">
                <th className="px-2 py-4 w-12 text-center">ID</th>
                <th className="px-3 py-4 min-w-[150px]">Name</th>
                <th className="px-2 py-4 text-center">Staff</th>
                <th className="px-2 py-4 text-center">Rooms</th>
                <th className="px-3 py-4">Owner</th>
                <th className="px-2 py-4">City</th>
                <th className="px-3 py-4">End Date</th>
                <th className="px-3 py-4 text-right">Amount</th>
                <th className="px-2 py-4 text-center">Status</th>
                <th className="px-3 py-4">Created On</th>
                <th className="px-2 py-4 text-center min-w-[245px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr>
                  <td colSpan={12} className="py-20 text-center">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
                    <p className="mt-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Retrieving Property Data...</p>
                  </td>
                </tr>
              ) : paginatedHotels.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                    No records matched your search.
                  </td>
                </tr>
              ) : (
                paginatedHotels.map((hotel) => (
                  <tr key={hotel.id} className="group hover:bg-white transition-colors">
                    <td className="px-2 py-3 text-center font-bold text-slate-700 text-sm">
                      {hotel.id}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-amber-500 font-extrabold animate-pulse" title="Premium Network Node">⚡</span>
                        <span className="font-extrabold text-slate-800 hover:text-primary transition-colors cursor-pointer text-sm" onClick={() => handleViewDetails(hotel)}>
                          {hotel.name}
                        </span>
                        <span className="text-emerald-500 font-black text-xs" title="Verified Property">✔</span>
                      </div>
                    </td>
                    <td className="px-2 py-3 text-center font-bold text-slate-700 text-sm">
                      {hotel.staffCount}
                    </td>
                    <td className="px-2 py-3 text-center font-bold text-slate-700 text-sm">
                      {hotel.roomsCount || 50}
                    </td>
                    <td className="px-3 py-3 font-bold text-slate-700 text-sm">
                      {hotel.adminName || 'N/A'}
                    </td>
                    <td className="px-2 py-3 font-bold text-slate-600 text-sm">
                      {hotel.city}
                    </td>
                    <td className="px-3 py-3 text-slate-500 font-bold text-xs">
                      {hotel.endDate ? new Date(hotel.endDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'N/A'}
                    </td>
                    <td className="px-3 py-3 text-right font-black text-slate-800 text-sm">
                      INR. {hotel.amount.toLocaleString()}
                    </td>
                    <td className="px-2 py-3 text-center">
                      <span className={cn(
                        "px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider",
                        hotel.status === 'active' 
                          ? "bg-blue-500/10 text-blue-500 border border-blue-500/20" 
                          : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                      )}>
                        {hotel.status === 'active' ? 'paid' : 'expired'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-slate-500 font-bold text-xs">
                      {hotel.joinedDate ? new Date(hotel.joinedDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }) : 'N/A'}
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex items-center justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-blue-50 text-blue-600 border border-transparent hover:border-blue-100" title="View Intelligence" onClick={() => handleViewDetails(hotel)}>
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-amber-50 text-amber-600 border border-transparent hover:border-amber-100" title="Update Profile" onClick={() => handleEdit(hotel)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-emerald-50 text-emerald-600 border border-transparent hover:border-emerald-100" title="Active Subscription" onClick={() => handleOpenAssignPlan(hotel)}>
                          <CreditCard className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-purple-50 text-purple-600 border border-transparent hover:border-purple-100" title="Subscription History" onClick={() => handleSubscription(hotel)}>
                          <History className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-teal-50 text-teal-600 border border-transparent hover:border-teal-100" title="Login Logs" onClick={() => handleLoginManage(hotel)}>
                          <Activity className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-indigo-50 text-indigo-600 border border-transparent hover:border-indigo-100" title="Login as Admin" onClick={() => handleImpersonateLogin(hotel)}>
                          <LogIn className="h-3.5 w-3.5" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className={cn(
                            "h-8 w-8 rounded-lg border border-transparent transition-all",
                            hotel.midFeature 
                              ? "bg-amber-50 text-amber-600 hover:bg-amber-100 border-amber-100" 
                              : "hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                          )} 
                          title={hotel.midFeature ? "Deactivate MID Feature" : "Activate MID Feature"} 
                          onClick={() => {
                            const newStatus = !hotel.midFeature;
                            setHotels(prev => prev.map(h => h.id === hotel.id ? { ...h, midFeature: newStatus } : h));
                            toast({
                              title: newStatus ? "MID Feature Activated" : "MID Feature Deactivated",
                              description: `MID Feature has been ${newStatus ? 'enabled' : 'disabled'} for ${hotel.name}.`,
                            });
                          }}
                        >
                          <Zap className={cn("h-3.5 w-3.5", hotel.midFeature && "fill-amber-600")} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-rose-50 text-rose-600 border border-transparent hover:border-rose-100" title="Suspend Property" onClick={() => handleSuspend(hotel.id)}>
                          <Ban className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination bar */}
        <div className="flex items-center justify-between py-3 px-6 border-t border-slate-100 bg-white">
          {/* Left: rows per page selection */}
          <div className="flex items-center gap-2 text-slate-500 text-xs">
            <span>Rows per page:</span>
            <select 
              value={rowsPerPage} 
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="h-7 w-12 border border-slate-200 rounded bg-white text-xs font-semibold text-slate-700 px-1 focus:outline-none"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
          
          {/* Right: record counts and nav buttons */}
          <div className="flex items-center gap-4 text-slate-500 text-xs font-medium">
            <span>
              {filteredHotels.length === 0 ? "0-0 of 0" : `${startIndex + 1}-${endIndex} of ${filteredHotels.length}`}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 p-0 text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200 rounded disabled:opacity-40 bg-white"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
                title="First Page"
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 p-0 text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200 rounded disabled:opacity-40 bg-white"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                title="Previous Page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 p-0 text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200 rounded disabled:opacity-40 bg-white"
                disabled={endIndex >= filteredHotels.length}
                onClick={() => setCurrentPage(currentPage + 1)}
                title="Next Page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 p-0 text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200 rounded disabled:opacity-40 bg-white"
                disabled={endIndex >= filteredHotels.length}
                onClick={() => setCurrentPage(Math.ceil(filteredHotels.length / rowsPerPage))}
                title="Last Page"
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* Create Hotel Dialog Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-5xl p-0 overflow-hidden bg-white rounded-lg border border-slate-200 shadow-2xl">
          <DialogHeader className="p-6 pb-2 border-b">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-slate-800">
              <Landmark className="h-6 w-6 text-slate-700" />
              <span>{editingHotel ? "Update Hotel" : "Create Hotel"}</span>
            </DialogTitle>
          </DialogHeader>

          <div className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
              {/* Left Column */}
              <div className="space-y-4">
                {/* 1. Hotel Name */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Hotel Name:<span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <div className="col-span-8">
                    <Input 
                      value={formState.name} 
                      onChange={(e) => handleChange('name', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 2. Email Id */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Email Id:<span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <div className="col-span-8">
                    <Input 
                      type="email"
                      value={formState.email} 
                      onChange={(e) => handleChange('email', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 3. Address */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Address<span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <div className="col-span-8">
                    <Input 
                      value={formState.address} 
                      onChange={(e) => handleChange('address', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 4. State */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    State<span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <div className="col-span-8">
                    <Input 
                      value={formState.state} 
                      onChange={(e) => handleChange('state', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 5. Password */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Password<span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <div className="col-span-8">
                    <Input 
                      type="password"
                      value={formState.password} 
                      onChange={(e) => handleChange('password', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {/* 6. Aadhar Card Number */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Aadhar Card Number
                  </label>
                  <div className="col-span-8">
                    <Input 
                      value={formState.aadharNumber} 
                      onChange={(e) => handleChange('aadharNumber', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 7. Pan Card File */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Pan Card
                  </label>
                  <div className="col-span-8">
                    <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                      <input 
                        type="file" 
                        accept=".png"
                        className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                        onChange={(e) => handleFileChange('panCard', e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                </div>

                {/* 8. Aadhar Card Back File */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Aadhar Card Back
                  </label>
                  <div className="col-span-8">
                    <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                      <input 
                        type="file" 
                        accept=".png"
                        className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                        onChange={(e) => handleFileChange('aadharBack', e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                </div>

                {/* 9. Police Verification File */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Police Verification
                  </label>
                  <div className="col-span-8">
                    <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                      <input 
                        type="file" 
                        accept=".png"
                        className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                        onChange={(e) => handleFileChange('policeVer', e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                </div>

                {/* 10. Udyam Aadhar File */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    UDYAM AADHAR
                  </label>
                  <div className="col-span-8">
                    <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                      <input 
                        type="file" 
                        accept=".png"
                        className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                        onChange={(e) => handleFileChange('udyamAadhar', e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                {/* 1. Owner Name */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Owner Name:<span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <div className="col-span-8">
                    <Input 
                      value={formState.adminName} 
                      onChange={(e) => handleChange('adminName', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 2. Mobile */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Mobile<span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <div className="col-span-8">
                    <Input 
                      value={formState.phone_number} 
                      onChange={(e) => handleChange('phone_number', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 3. City */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    City<span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <div className="col-span-8">
                    <Input 
                      value={formState.city} 
                      onChange={(e) => handleChange('city', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 4. Zip Code */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Zip Code<span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <div className="col-span-8">
                    <Input 
                      value={formState.pincode} 
                      onChange={(e) => handleChange('pincode', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 5. GST Number */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    GST Number
                  </label>
                  <div className="col-span-8">
                    <Input 
                      value={formState.gstNumber} 
                      onChange={(e) => handleChange('gstNumber', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 6. Pan Card No */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Pan Card No
                  </label>
                  <div className="col-span-8">
                    <Input 
                      value={formState.panNumber} 
                      onChange={(e) => handleChange('panNumber', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 7. Aadhar Card Front File */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Aadhar Card Front
                  </label>
                  <div className="col-span-8">
                    <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                      <input 
                        type="file" 
                        accept=".png"
                        className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                        onChange={(e) => handleFileChange('aadharFront', e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                </div>

                {/* 8. GST Certificate File */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    GST Certificate
                  </label>
                  <div className="col-span-8">
                    <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                      <input 
                        type="file" 
                        accept=".png"
                        className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                        onChange={(e) => handleFileChange('gstCert', e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                </div>

                {/* 9. DRDA Certificate File */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    DRDA Certificate
                  </label>
                  <div className="col-span-8">
                    <div className="flex items-center border border-slate-200 rounded px-2 py-1 bg-white w-full h-10">
                      <input 
                        type="file" 
                        accept=".png"
                        className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                        onChange={(e) => handleFileChange('draCert', e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Buttons Row */}
            <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
              <Button 
                onClick={handleSubmit} 
                disabled={isSubmitting}
                className="bg-[#6b7280] hover:bg-[#4b5563] text-white font-bold rounded px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center border-none shadow-sm"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
              </Button>
              <Button 
                onClick={() => setIsModalOpen(false)} 
                disabled={isSubmitting}
                className="bg-[#1f2937] hover:bg-[#111827] text-white font-bold rounded px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center border-none shadow-sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ModalForm
        open={isDetailsModalOpen}
        onOpenChange={setIsDetailsModalOpen}
        title="Asset Intelligence Report"
        description="Comprehensive diagnostic data for the selected architectural node."
        onSubmit={() => setIsDetailsModalOpen(false)}
        submitLabel="Terminate Session"
        size="lg"
      >
        {selectedHotel && (
          <div className="space-y-8 animate-in fade-in zoom-in duration-300">
            <div className="flex items-center gap-6 p-6 rounded-[2rem] bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl rounded-full -mr-16 -mt-16" />
               <div className="h-20 w-20 rounded-[1.5rem] bg-card border-2 border-primary/20 flex items-center justify-center shadow-2xl relative z-10">
                  <Building2 className="h-10 w-10 text-primary" />
               </div>
               <div className="flex-1 relative z-10">
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-2xl font-black text-foreground tracking-tighter">{selectedHotel.name}</h2>
                    <Badge className="bg-primary text-white font-black text-[9px] px-2 py-0.5 uppercase tracking-widest rounded-full">{selectedHotel.code}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
                    <span className="flex items-center gap-1.5 text-xs font-bold"><MapPin className="h-3 w-3" /> {selectedHotel.city}, {selectedHotel.state}</span>
                    <span className="flex items-center gap-1.5 text-xs font-bold"><Mail className="h-3 w-3" /> {selectedHotel.email || selectedHotel.adminEmail || 'N/A'}</span>
                    <span className="flex items-center gap-1.5 text-xs font-bold"><Phone className="h-3 w-3" /> {selectedHotel.mobile || 'N/A'}</span>
                  </div>
               </div>
               <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Operational Status</p>
                  <StatusBadge status={selectedHotel.status} />
               </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               {[
                 { label: 'Platform Tier', value: selectedHotel.plan || 'N/A', icon: LayoutDashboard, color: 'text-blue-500', bg: 'bg-blue-50' },
                 { label: 'Network Assets', value: `${selectedHotel.hotelsCount} Branches`, icon: Building2, color: 'text-purple-500', bg: 'bg-purple-50' },
                 { label: 'Personnel', value: `${selectedHotel.staffCount} Active`, icon: UsersIcon, color: 'text-amber-500', bg: 'bg-amber-50' },
                 { label: 'Node Launch', value: selectedHotel.joinedDate || 'N/A', icon: Calendar, color: 'text-emerald-500', bg: 'bg-emerald-50' },
               ].map((stat, i) => (
                 <div key={i} className="p-4 rounded-2xl border border-slate-100 bg-white hover:bg-card transition-all group">
                    <div className={cn("h-8 w-8 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform", stat.bg, stat.color)}>
                      <stat.icon className="h-4 w-4" />
                    </div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
                    <p className="text-sm font-black text-foreground">{stat.value}</p>
                 </div>
               ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <Card className="border-none shadow-none bg-white rounded-[1.5rem] p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <h4 className="font-black text-xs uppercase tracking-wider">Security Profile</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                       <span className="text-xs text-slate-400 font-bold">Authentication Mode</span>
                       <span className="text-xs font-black text-foreground">OAuth 2.0 / JWT</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                       <span className="text-xs text-slate-400 font-bold">Encryption Level</span>
                       <span className="text-xs font-black text-foreground">AES-256-GCM</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                       <span className="text-xs text-slate-400 font-bold">API Access</span>
                       <Badge variant="outline" className="text-[9px] font-black text-emerald-500 border-emerald-500/20 bg-emerald-500/5">ENABLED</Badge>
                    </div>
                  </div>
               </Card>
               <Card className="border-none shadow-none bg-white rounded-[1.5rem] p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <IndianRupee className="h-4 w-4 text-primary" />
                    <h4 className="font-black text-xs uppercase tracking-wider">Fiscal Node Data</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                       <span className="text-xs text-slate-400 font-bold">LTV Contribution</span>
                       <span className="text-xs font-black text-foreground">₹ {selectedHotel.amount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                       <span className="text-xs text-slate-400 font-bold">Billing Cycle</span>
                       <span className="text-xs font-black text-foreground">Quarterly (NET-15)</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                       <span className="text-xs text-slate-400 font-bold">Last Invoice</span>
                       <span className="text-xs font-black text-emerald-500">PAID (INV-992)</span>
                    </div>
                  </div>
               </Card>
            </div>
          </div>
        )}
      </ModalForm>

      <Dialog open={isAssignPlanModalOpen} onOpenChange={setIsAssignPlanModalOpen}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden bg-white rounded-lg border border-slate-200 shadow-2xl">
          <DialogHeader className="p-6 pb-2 border-b flex flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-slate-800">
              <Landmark className="h-5 w-5 text-slate-700" />
              <span>Edit Hotel Subscription</span>
            </DialogTitle>
          </DialogHeader>

          <div className="p-8 space-y-6">
            <div className="space-y-4">
              {/* Hotel */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Hotel
                </label>
                <div className="col-span-8">
                  <Input 
                    value={subFormState.agency} 
                    onChange={(e) => handleSubFormChange('agency', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* Start Date */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Start Date
                </label>
                <div className="col-span-8 relative">
                  <Input 
                    type="date"
                    value={subFormState.startDate} 
                    onChange={(e) => handleSubFormChange('startDate', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white pr-10"
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
                </div>
              </div>

              {/* End Date */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  End Date
                </label>
                <div className="col-span-8 relative">
                  <Input 
                    type="date"
                    value={subFormState.endDate} 
                    onChange={(e) => handleSubFormChange('endDate', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white pr-10"
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
                </div>
              </div>

              {/* Due Date */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Due Date
                </label>
                <div className="col-span-8 relative">
                  <Input 
                    type="date"
                    value={subFormState.dueDate} 
                    onChange={(e) => handleSubFormChange('dueDate', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white pr-10"
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
                </div>
              </div>

              {/* Amount */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Amount
                </label>
                <div className="col-span-8">
                  <Input 
                    type="number"
                    value={subFormState.amount} 
                    onChange={(e) => handleSubFormChange('amount', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* No Of Repo Agents */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  No Of Repo Agents
                </label>
                <div className="col-span-8">
                  <Input 
                    type="number"
                    value={subFormState.noOfRepoAgents} 
                    onChange={(e) => handleSubFormChange('noOfRepoAgents', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* No Of Office Staff */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  No Of Office Staff
                </label>
                <div className="col-span-8">
                  <Input 
                    type="number"
                    value={subFormState.noOfOfficeStaff} 
                    onChange={(e) => handleSubFormChange('noOfOfficeStaff', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* Per Repo Agent Amount */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Per Repo Agent Amount
                </label>
                <div className="col-span-8">
                  <Input 
                    type="number"
                    value={subFormState.perRepoAgentAmount} 
                    onChange={(e) => handleSubFormChange('perRepoAgentAmount', e.target.value)} 
                    className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              {/* Status */}
              <div className="grid grid-cols-12 gap-4 items-center">
                <label className="col-span-4 font-semibold text-slate-700 text-sm">
                  Status
                </label>
                <div className="col-span-8">
                  <select 
                    value={subFormState.status} 
                    onChange={(e) => handleSubFormChange('status', e.target.value)}
                    className="w-full bg-white border border-slate-200 h-10 rounded text-slate-800 text-sm font-semibold px-3 focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Unpaid">Unpaid</option>
                    <option value="Pending">Pending</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Buttons Row with correct horizontal alignment */}
            <div className="grid grid-cols-12 gap-4 pt-6 border-t border-slate-100">
              <div className="col-span-4" />
              <div className="col-span-8 flex gap-3">
                <Button 
                  onClick={handleUpdateSubscription} 
                  className="bg-[#374151] hover:bg-[#1f2937] text-white font-bold rounded px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center border-none shadow-sm"
                >
                  Update
                </Button>
                <Button 
                  onClick={() => setIsAssignPlanModalOpen(false)} 
                  className="bg-[#0f172a] hover:bg-[#1e293b] text-white font-bold rounded px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center border-none shadow-sm"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ModalForm
        open={isSubModalOpen}
        onOpenChange={setIsSubModalOpen}
        title="Fiscal Audit Log"
        description={`Historical tier performance for ${editingHotel?.name}`}
        onSubmit={() => setIsSubModalOpen(false)}
        submitLabel="Complete Audit"
        size="lg"
      >
        <div className="rounded-2xl overflow-hidden border border-slate-100 bg-white">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-white text-[9px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
                <th className="p-4">Sub ID</th>
                <th className="p-4">Asset Tier</th>
                <th className="p-4">Authorization Period</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50">
              {hotelSubs.map(sub => (
                <tr key={sub.id} className="hover:bg-card transition-colors">
                  <td className="p-4 font-mono text-[10px] font-bold text-muted-foreground">{sub.id}</td>
                  <td className="p-4 font-black text-xs">{sub.planName}</td>
                  <td className="p-4 text-[10px] font-bold text-slate-400 uppercase">{sub.startDate} <span className="mx-1 text-slate-200">➔</span> {sub.endDate}</td>
                  <td className="p-4 font-black text-xs">₹{sub.amount.toLocaleString()}</td>
                  <td className="p-4"><StatusBadge status={sub.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ModalForm>

      <ModalForm
        open={isLoginModalOpen}
        onOpenChange={setIsLoginModalOpen}
        title="Auth Intelligence Log"
        description={`Real-time access events for ${editingHotel?.name}`}
        onSubmit={() => setIsLoginModalOpen(false)}
        submitLabel="Close Log"
        size="lg"
      >
        <div className="space-y-4">
          {hotelLogins.map(log => (
            <div key={log.id} className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-100 hover:bg-card transition-all">
               <div className={cn(
                 "h-10 w-10 rounded-xl flex items-center justify-center border",
                 log.status === 'success' ? "bg-emerald-50 text-emerald-500 border-emerald-100" : "bg-rose-50 text-rose-500 border-rose-100"
               )}>
                  {log.status === 'success' ? <ShieldCheck className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
               </div>
               <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                     <p className="text-xs font-black text-foreground">{log.user}</p>
                     <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{log.time}</span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{log.ip} • {log.device}</p>
               </div>
               <Badge className={cn(
                 "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full",
                 log.status === 'success' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
               )}>
                  {log.status}
               </Badge>
            </div>
          ))}
        </div>
      </ModalForm>
    </div>
  );
}
