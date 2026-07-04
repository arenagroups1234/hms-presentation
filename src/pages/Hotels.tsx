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
  Zap,
  Banknote,
  FileText,
  Shield,
  Gem,
  X,
  Check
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
import apiClient from '@/api/client';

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
  adminId?: string;
  subscriptionId?: string;
  mobile?: string;
  email?: string;
  address?: string;
  pincode?: string;
  plan?: string;
  description?: string;
  joinedDate?: string;
  endDate?: string;
  dueDate?: string;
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
  panCardUrl?: string;
  aadharFrontUrl?: string;
  aadharBackUrl?: string;
  gstCertUrl?: string;
  policeVerUrl?: string;
  draCertUrl?: string;
  udyamAadharUrl?: string;
  midFeature?: boolean;
  subStatus?: string;
  createdAt?: string;
}

type SubscriptionRecord = {
  id: string;
  hotel: string;
  amount?: string;
  package_name?: string;
  description?: string;
  start_date?: string | null;
  end_date?: string | null;
  due_date?: string | null;
  status?: string;
  created_at?: string;
};

type SubscriptionHistoryItem = {
  id: string;
  planName: string;
  startDate: string;
  endDate: string;
  status: string;
  amount: number;
};

type LoginLogItem = Record<string, unknown>;

type BackendHotel = {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  country?: string;
  status?: string;
  mobile?: string;
  email?: string;
  address?: string;
  pincode?: string;
  joined_date?: string;
  created_at?: string;
  gst_number?: string;
  aadhar_number?: string;
  pan_number?: string;
  pan_card_url?: string;
  aadhar_front_url?: string;
  aadhar_back_url?: string;
  gst_cert_url?: string;
  police_verification_url?: string;
  dra_cert_url?: string;
  udyam_aadhar_url?: string;
};

type BackendAdmin = {
  id: string;
  hotel: string;
  name: string;
  email: string;
  mobile?: string;
};

const getSubscriptionSortTime = (sub: SubscriptionRecord) => {
  const source = sub.created_at || sub.end_date || sub.start_date || sub.due_date;
  const parsed = source ? new Date(source).getTime() : 0;
  return Number.isNaN(parsed) ? 0 : parsed;
};

const getApiErrorMessage = (error: unknown, fallback = 'An error occurred.') => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { data?: { detail?: string } } }).response;
    return response?.data?.detail || fallback;
  }
  return fallback;
};

const parseStoredIds = (value: string | null): string[] => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};


export default function Hotels() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { login: forceLogin, setUser } = useAuthStore();

  const getStatusBadge = (subStatus?: string) => {
    const status = subStatus || 'Unpaid';
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'paid':
      case 'succeeded':
        return (
          <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            {statusLower}
          </span>
        );
      case 'unpaid':
      case 'failed':
        return (
          <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-rose-500/10 text-rose-500 border border-rose-500/20">
            {statusLower}
          </span>
        );
      case 'pending':
        return (
          <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20">
            {statusLower}
          </span>
        );
      case 'initialized':
        return (
          <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-500 border border-blue-500/20">
            {statusLower}
          </span>
        );
      case 'expired':
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-slate-500/10 text-slate-500 border border-slate-500/20">
            {statusLower}
          </span>
        );
    }
  };
  
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const isEditing = !!editingHotel;
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  
  // New States for Advanced Modals
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isAssignPlanModalOpen, setIsAssignPlanModalOpen] = useState(false);
  const [isViewingSubscription, setIsViewingSubscription] = useState(true);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string>('Growth');
  const [subFormState, setSubFormState] = useState({
    agency: '',
    packageName: 'Monthly',
    description: 'Monthly Package',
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
  const [hotelSubs, setHotelSubs] = useState<SubscriptionHistoryItem[]>([]);
  const [hotelLogins, setHotelLogins] = useState<LoginLogItem[]>([]);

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
    if (formErrors[key]) {
      setFormErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleViewDetails = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setIsDetailsModalOpen(true);
  };

  const handleOpenAssignPlan = (hotel: Hotel) => {
    navigate('/subscriptions', { 
      state: { 
        targetHotelId: hotel.id,
        targetHotelName: hotel.name,
        subscriptionId: hotel.subscriptionId
      } 
    });
  };

  const handleSubFormChange = (key: string, value: string) => {
    setSubFormState(prev => ({ ...prev, [key]: value }));
  };

  const handleUpdateSubscription = async () => {
    if (!selectedHotel) return;
    
    try {
      const payload = {
        hotel: selectedHotel.id,
        package_name: subFormState.packageName,
        description: subFormState.description,
        start_date: subFormState.startDate,
        end_date: subFormState.endDate,
        due_date: subFormState.dueDate,
        amount: parseFloat(subFormState.amount) || 0,
        no_of_repo_agents: parseInt(subFormState.noOfRepoAgents) || 80,
        no_of_office_staff: parseInt(subFormState.noOfOfficeStaff) || 20,
        per_repo_agent_amount: parseFloat(subFormState.perRepoAgentAmount) || 120,
        status: subFormState.status,
        is_active: ['Paid', 'Succeeded'].includes(subFormState.status)
      };

      if (selectedHotel.subscriptionId) {
        await apiClient.put(`/subscriptions/${selectedHotel.subscriptionId}/`, payload);
      } else {
        await apiClient.post('/subscriptions/', payload);
      }

      toast({
        title: "Subscription Updated",
        description: `Subscription details for ${subFormState.agency} have been successfully updated.`,
      });
      
      await fetchHotelsData();
      setIsAssignPlanModalOpen(false);
    } catch (err: unknown) {
      console.error(err);
      toast({ title: "Failed to update subscription", description: getApiErrorMessage(err), variant: "destructive" });
    }
  };

  const handleSubscription = async (hotel: Hotel) => {
    setEditingHotel(hotel);
    try {
      const response = await apiClient.get<SubscriptionRecord[]>('/subscriptions/');
      const hotelSubsData = (response.data || []).filter((s) => s.hotel === hotel.id);
      
      setHotelSubs(hotelSubsData.map((s) => ({
        id: s.id,
        planName: `${s.package_name} Plan`,
        startDate: s.start_date || '',
        endDate: s.end_date || '',
        status: s.status?.toLowerCase(),
        amount: parseFloat(s.amount) || 0,
      })));
      setIsSubModalOpen(true);
    } catch (err: unknown) {
      console.error(err);
      toast({ title: "Failed to fetch subscription history", variant: "destructive" });
    }
  };

  const formatLogTime = (isoString: string) => {
    if (!isoString) return '-';
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return isoString;
      
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      
      let hours = date.getHours();
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      const strTime = `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
      
      return `${yyyy}-${mm}-${dd} ${strTime}`;
    } catch (e) {
      return isoString;
    }
  };

  const handleLoginManage = async (hotel: Hotel) => {
    setEditingHotel(hotel);
    try {
      const response = await apiClient.get(`/core/hotels/${hotel.id}/login-logs/`);
      setHotelLogins(response.data || []);
      setIsLoginModalOpen(true);
    } catch (err: unknown) {
      console.error(err);
      toast({ title: "Failed to fetch login logs", variant: "destructive" });
    }
  };

  const fetchHotelsData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      const [hotelsRes, adminsRes, subsRes] = await Promise.all([
        apiClient.get('/core/hotels/'),
        apiClient.get('/accounts/manage-admins/'),
        apiClient.get('/subscriptions/'),
      ]);

      const hotelsData = hotelsRes.data || [];
      const adminsData = adminsRes.data || [];
      const subsData: SubscriptionRecord[] = subsRes.data || [];

      // Sort hotels so that the newest hotels (latest created_at) appear at the top
      hotelsData.sort((a: any, b: any) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();
        return dateB - dateA;
      });

      // Local storage persist for mid features
      const localMidActive = localStorage.getItem('hms-mid-active-hotels');
      const midActiveIds = localMidActive ? JSON.parse(localMidActive) : [];

      const mappedHotels: Hotel[] = hotelsData.map((h: any) => {
        // Find admin user for this hotel
        const admin = adminsData.find((a: any) => a.hotel === h.id);
        
        // Find subscriptions for this hotel
        const latestSub = subsData
          .filter((s) => s.hotel === h.id)
          .sort((a, b) => getSubscriptionSortTime(b) - getSubscriptionSortTime(a))[0] ?? null;

        return {
          id: h.id,
          name: h.name,
          code: h.code,
          hotelsCount: 1,
          staffCount: admin ? 1 : 0,
          roomsCount: 50, // default placeholder
          city: h.city,
          state: h.state,
          country: h.country || 'India',
          status: h.status === 'active' ? 'active' : 'inactive',
          amount: latestSub ? parseFloat(latestSub.amount) || 0 : 0,
          adminName: admin ? admin.name : '',
          adminEmail: admin ? admin.email : '',
          adminId: admin ? admin.id : undefined,
          subscriptionId: latestSub ? latestSub.id : undefined,
          mobile: h.mobile || (admin ? admin.mobile : ''),
          email: h.email || '',
          address: h.address || '',
          pincode: h.pincode || '',
          plan: latestSub ? latestSub.package_name : 'Monthly',
          description: latestSub ? latestSub.description : '',
          joinedDate: latestSub ? latestSub.start_date : h.joined_date || h.created_at?.split('T')[0],
          endDate: latestSub ? latestSub.end_date : null,
          dueDate: latestSub ? latestSub.due_date : null,
          gstNumber: h.gst_number || '',
          aadharNumber: h.aadhar_number || '',
          panNumber: h.pan_number || '',
          panCardFileName: h.pan_card_url ? h.pan_card_url.split('/').pop() : '',
          aadharFrontFileName: h.aadhar_front_url ? h.aadhar_front_url.split('/').pop() : '',
          aadharBackFileName: h.aadhar_back_url ? h.aadhar_back_url.split('/').pop() : '',
          gstCertFileName: h.gst_cert_url ? h.gst_cert_url.split('/').pop() : '',
          policeVerFileName: h.police_verification_url ? h.police_verification_url.split('/').pop() : '',
          draCertFileName: h.dra_cert_url ? h.dra_cert_url.split('/').pop() : '',
          udyamAadharFileName: h.udyam_aadhar_url ? h.udyam_aadhar_url.split('/').pop() : '',
          panCardUrl: h.pan_card_url || '',
          aadharFrontUrl: h.aadhar_front_url || '',
          aadharBackUrl: h.aadhar_back_url || '',
          gstCertUrl: h.gst_cert_url || '',
          policeVerUrl: h.police_verification_url || '',
          draCertUrl: h.dra_cert_url || '',
          udyamAadharUrl: h.udyam_aadhar_url || '',
          midFeature: !!h.mid_feature,
          subStatus: latestSub ? latestSub.status : 'Unpaid',
          createdAt: h.created_at || '',
        };
      });

      setHotels(mappedHotels);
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
    if (formErrors[key]) {
      setFormErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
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
    if (!hotel.adminId) {
      toast({ title: "No Admin Identified", description: "This hotel does not have an admin user associated.", variant: "destructive" });
      return;
    }
    
    try {
      toast({ title: "Authorizing Session", description: `Requesting impersonation token for ${hotel.name}...` });
      
      const response = await apiClient.post(`/accounts/manage-admins/${hotel.adminId}/impersonate/`);
      const { token, user: adminUser } = response.data;
      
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
      localStorage.setItem('auth-token', token);
      localStorage.setItem('token', token);
      localStorage.setItem('organization_id', hotel.id);
      localStorage.setItem('active-org-id', hotel.id);
      localStorage.setItem('orgId', hotel.id);
      localStorage.setItem('organization_Id', hotel.id);
      localStorage.setItem('active-branch-id', hotel.id);
      localStorage.setItem('hotelId', hotel.id);
      
      setUser({
        id: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: 'hotel_admin',
        hotelId: hotel.id,
        organization_id: hotel.id,
        createdAt: adminUser.created_at,
        mobile: adminUser.mobile || '',
        organizations: hotel.name,
        organizationId: hotel.id,
        bussinessType: 'Hotel',
        hotel_details: adminUser.hotel_details || {
          id: hotel.id,
          name: hotel.name,
          mid_feature: hotel.midFeature,
        },
      });
      
      toast({ title: "Success", description: "Impersonation session established. Redirecting..." });
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 800);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Impersonation Failed", description: err.response?.data?.detail || "Could not authorize session.", variant: "destructive" });
    }
  };

  const handleSuspend = async (id: string) => {
    const hotel = hotels.find(h => h.id === id);
    if (!hotel) return;
    const isCurrentlyActive = hotel.status === 'active';
    const newStatus = isCurrentlyActive ? 'inactive' : 'active';
    const actionText = isCurrentlyActive ? 'suspend' : 'activate';

    if (!window.confirm(`Are you sure you want to ${actionText} this property?`)) return;
    try {
      await apiClient.patch(`/core/hotels/${id}/`, { status: newStatus });
      toast({
        title: isCurrentlyActive ? "Property Suspended" : "Property Activated",
        description: `Hotel account ${isCurrentlyActive ? 'suspended' : 'activated'} successfully.`
      });
      await fetchHotelsData();
    } catch (err: any) {
      console.error(err);
      toast({
        title: `Failed to ${actionText} property`,
        description: err.response?.data?.detail || "An error occurred.",
        variant: "destructive"
      });
    }
  };

  const handleSubmit = async () => {
    const missingFields: string[] = [];
    const newErrors: Record<string, string> = {};

    if (!formState.name) {
      missingFields.push("Hotel Name");
      newErrors.name = "Hotel Name is required";
    }
    if (!formState.email) {
      missingFields.push("Email Id");
      newErrors.email = "Email Id is required";
    }
    if (!formState.address) {
      missingFields.push("Address");
      newErrors.address = "Address is required";
    }
    if (!formState.state) {
      missingFields.push("State");
      newErrors.state = "State is required";
    }
    if (!isEditing && !formState.password) {
      missingFields.push("Password");
      newErrors.password = "Password is required";
    }
    if (!formState.adminName) {
      missingFields.push("Owner Name");
      newErrors.adminName = "Owner Name is required";
    }
    if (!formState.phone_number) {
      missingFields.push("Mobile");
      newErrors.phone_number = "Mobile number is required";
    }
    if (!formState.city) {
      missingFields.push("City");
      newErrors.city = "City is required";
    }
    if (!formState.pincode) {
      missingFields.push("Zip Code");
      newErrors.pincode = "Zip Code is required";
    }

    if (missingFields.length > 0) {
      setFormErrors(newErrors);
      toast({
        title: "Validation Error",
        description: `Please fill out all mandatory fields: ${missingFields.join(', ')}`,
        variant: "destructive"
      });
      return;
    }

    if (formState.name && formState.name.trim().length < 2) {
      newErrors.name = "Hotel Name must be at least 2 characters.";
    }

    if (formState.adminName && formState.adminName.trim().length < 2) {
      newErrors.adminName = "Owner Name must be at least 2 characters.";
    }

    if (formState.email && !/^[\w.+-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/.test(formState.email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (formState.address && formState.address.trim().split(/\s+/).length > 10) {
      newErrors.address = "Address cannot exceed 10 words.";
    }

    if (formState.city && formState.city.trim().split(/\s+/).length > 2) {
      newErrors.city = "City cannot exceed 2 words.";
    }

    if (formState.state && formState.state.trim().split(/\s+/).length > 2) {
      newErrors.state = "State cannot exceed 2 words.";
    }

    if (formState.phone_number && !/^\d{10}$/.test(formState.phone_number)) {
      newErrors.phone_number = "Mobile number must be exactly 10 digits.";
    }

    if (formState.pincode && !/^\d{6}$/.test(formState.pincode)) {
      newErrors.pincode = "Zip Code must be exactly 6 digits.";
    }

    if (!isEditing || formState.password) {
      if (formState.password && !/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,16}$/.test(formState.password)) {
        newErrors.password = "Password must be 8 to 16 characters with letter, number, and special character.";
      }
    }

    if (formState.gstNumber && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formState.gstNumber)) {
      newErrors.gstNumber = "Invalid GST Number format.";
    }

    if (formState.aadharNumber && !/^\d{12}$/.test(formState.aadharNumber)) {
      newErrors.aadharNumber = "Aadhar Card Number must be exactly 12 digits.";
    }

    if (formState.panNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formState.panNumber)) {
      newErrors.panNumber = "Invalid PAN Card Number format.";
    }

    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      const firstError = Object.values(newErrors)[0];
      toast({
        title: "Validation Error",
        description: firstError,
        variant: "destructive"
      });
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', formState.name);
      formData.append('address', formState.address);
      formData.append('city', formState.city);
      formData.append('state', formState.state);
      formData.append('country', formState.country);
      formData.append('pincode', formState.pincode);
      formData.append('email', formState.email);
      formData.append('mobile', formState.phone_number);
      if (formState.gstNumber) formData.append('gst_number', formState.gstNumber);
      if (formState.panNumber) formData.append('pan_number', formState.panNumber);
      if (formState.aadharNumber) formData.append('aadhar_number', formState.aadharNumber);

      if (isEditing && editingHotel) {
        formData.append('code', formState.code || '');
        if (filesState.panCard) formData.append('pan_card', filesState.panCard);
        if (filesState.aadharFront) formData.append('aadhar_front', filesState.aadharFront);
        if (filesState.aadharBack) formData.append('aadhar_back', filesState.aadharBack);
        if (filesState.gstCert) formData.append('gst_cert', filesState.gstCert);
        if (filesState.policeVer) formData.append('police_verification', filesState.policeVer);
        if (filesState.draCert) formData.append('dra_cert', filesState.draCert);
        if (filesState.udyamAadhar) formData.append('udyam_aadhar', filesState.udyamAadhar);

        await apiClient.patch(`/core/hotels/${editingHotel.id}/`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        if (editingHotel.adminId) {
          const userPayload: any = {
            name: formState.adminName,
            email: formState.email,
            mobile: formState.phone_number,
          };
          if (formState.password) {
            userPayload.password = formState.password;
          }
          await apiClient.patch(`/accounts/manage-admins/${editingHotel.adminId}/`, userPayload);
        }

        toast({ title: "Success", description: "Property details updated." });
      } else {
        const getSuffix = (nameStr: string) => {
          const clean = nameStr.toUpperCase().replace(/[^A-Z\s]/g, '');
          const words = clean.trim().split(/\s+/).filter(Boolean);
          if (words.length === 0) return 'HP';
          if (words.length === 1) {
            return words[0].substring(0, 2);
          } else if (words.length === 2) {
            return (words[0][0] || '') + (words[1][0] || '');
          } else {
            return (words[0][0] || '') + (words[1][0] || '') + (words[2][0] || '');
          }
        };

        let hotelCode = formState.code || '';
        if (!hotelCode) {
          const suffix = getSuffix(formState.name);
          const existingCodes = new Set(hotels.map(h => h.code.toUpperCase()));
          let attempts = 0;
          let randomNum = Math.floor(1000 + Math.random() * 9000);
          let generated = `NP${randomNum}${suffix}`;
          
          while (existingCodes.has(generated.toUpperCase()) && attempts < 100) {
            randomNum = Math.floor(1000 + Math.random() * 9000);
            generated = `NP${randomNum}${suffix}`;
            attempts++;
          }
          hotelCode = generated;
        }
        formData.append('code', hotelCode);
        formData.append('status', 'active');
        
        if (filesState.panCard) formData.append('pan_card', filesState.panCard);
        if (filesState.aadharFront) formData.append('aadhar_front', filesState.aadharFront);
        if (filesState.aadharBack) formData.append('aadhar_back', filesState.aadharBack);
        if (filesState.gstCert) formData.append('gst_cert', filesState.gstCert);
        if (filesState.policeVer) formData.append('police_verification', filesState.policeVer);
        if (filesState.draCert) formData.append('dra_cert', filesState.draCert);
        if (filesState.udyamAadhar) formData.append('udyam_aadhar', filesState.udyamAadhar);

        const hotelRes = await apiClient.post('/core/hotels/', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        const createdHotel = hotelRes.data;

        const userPayload = {
          name: formState.adminName,
          email: formState.email,
          mobile: formState.phone_number,
          password: formState.password,
          hotel: createdHotel.id,
          status: 'active'
        };
        
        await apiClient.post('/accounts/manage-admins/', userPayload);
        toast({ title: "Success", description: "New property registered." });
      }

      await fetchHotelsData();
      setIsModalOpen(false);
    } catch (err: any) {
      console.error(err);
      let errorMsg = "";
      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          errorMsg = err.response.data;
        } else if (err.response.data.detail) {
          errorMsg = err.response.data.detail;
        } else if (typeof err.response.data === 'object') {
          errorMsg = Object.entries(err.response.data)
            .map(([field, errors]) => {
              const fieldName = field.charAt(0).toUpperCase() + field.slice(1).replace('_', ' ');
              const errMsgs = Array.isArray(errors) ? errors.join(', ') : String(errors);
              return `${fieldName}: ${errMsgs}`;
            })
            .join(' | ');
        }
      } else {
        errorMsg = `${err.message || "An error occurred while saving the hotel data."} [Code: ${err.code || "N/A"}] [URL: ${err.config?.url || "N/A"}]`;
      }
      toast({ title: "Operation Failed", description: errorMsg, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintReport = () => {
    if (filteredHotels.length === 0) {
      toast({ title: 'No data to print', variant: 'destructive' });
      return;
    }

    const hotelRows = filteredHotels.map((h, idx) => `
      <tr>
        <td style="font-mono; font-size: 10px; font-weight: 700; color: #94a3b8;">${idx + 1}</td>
        <td>
          <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${h.name}</div>
          <div style="font-size: 9px; color: #64748b; font-weight: 600;">Code: ${h.code}</div>
        </td>
        <td style="font-weight: 600; color: #475569; font-size: 11px;">${h.adminName || 'N/A'}<br/><span style="font-size: 9px; color: #94a3b8;">${h.adminEmail || 'N/A'}</span></td>
        <td style="text-align: center; font-weight: 700; color: #475569; font-size: 10px;">${h.hotelsCount} Branches<br/><span style="font-size: 9px; font-weight: 600; color: #94a3b8;">${h.staffCount} Staff</span></td>
        <td style="font-weight: 700; color: #475569; font-size: 10px; text-transform: uppercase;">${h.city}, ${h.state}</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${['paid', 'succeeded'].includes((h.subStatus || '').toLowerCase()) ? 'background: #d1fae5; color: #065f46;' : 'background: #fee2e2; color: #991b1b;'}">
            ${h.subStatus || 'Unpaid'}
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
            <div class="logo"><h1>HotelMind Solutions</h1><p>Property Grid Intelligence</p></div>
            <div class="title"><h2>Global Property Report</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Total Nodes</p><h3>${filteredHotels.length}</h3></div>
            <div class="stat-card"><p>Active Grid</p><h3 style="color: #059669">${filteredHotels.filter(h => ['paid', 'succeeded'].includes((h.subStatus || '').toLowerCase())).length}</h3></div>
            <div class="stat-card"><p>Total Assets</p><h3 style="color: #6366f1">${filteredHotels.reduce((acc, curr) => acc + curr.hotelsCount, 0)}</h3></div>
            <div class="stat-card"><p>Total Revenue</p><h3>₹${filteredHotels.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>S.No</th>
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
          <div class="footer">HotelMind Solutions • Global Property Directory Confidential Audit • Generated by HMS AI</div>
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
      'Hotel Email': h.email || 'N/A',
      'Mobile Number': h.mobile || 'N/A',
      'City': h.city,
      'State': h.state,
      'Status': h.subStatus || 'Unpaid',
      'Total Amount (₹)': h.amount,
      'Due Date': h.endDate || 'N/A',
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

  const sortedByCreation = [...hotels].sort((a, b) => {
    const timeA = new Date(a.createdAt || a.joinedDate || 0).getTime();
    const timeB = new Date(b.createdAt || b.joinedDate || 0).getTime();
    return timeA - timeB;
  });

  const getCreationSeq = (hotelId: string) => {
    const idx = sortedByCreation.findIndex(h => h.id === hotelId);
    return idx !== -1 ? idx + 1 : 1;
  };

  if (isDetailsModalOpen && selectedHotel) {
    const fileView = (url: string | undefined, name: string) => {
      if (!url) {
        return (
          <div className="h-11 px-3 bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex items-center text-xs text-slate-400 font-medium italic">
            Not Uploaded
          </div>
        );
      }
      const isPdf = url.toLowerCase().endsWith('.pdf') || url.toLowerCase().includes('.pdf') || url.toLowerCase().includes('/raw/upload');
      if (isPdf) {
        return (
          <button 
            type="button" 
            onClick={() => window.open(url, '_blank')}
            className="flex items-center justify-center w-11 h-11 rounded-xl bg-rose-500 hover:bg-rose-600 text-white transition-all shadow-sm border-none cursor-pointer"
            title={`View PDF for ${name}`}
          >
            <FileText className="h-5 w-5" />
          </button>
        );
      } else {
        return (
          <div className="relative group w-32 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 cursor-pointer shadow-sm">
            <img 
              src={url} 
              alt={name} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onClick={() => window.open(url, '_blank')}
            />
            <div 
              className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
              onClick={() => window.open(url, '_blank')}
            >
              <span className="text-white text-[9px] font-bold uppercase tracking-wider bg-black/60 px-2 py-0.5 rounded border border-white/20">View</span>
            </div>
          </div>
        );
      }
    };

    const viewField = (label: string, value: string | React.ReactNode) => (
      <div className="grid grid-cols-12 gap-4 items-center">
        <label className="col-span-12 md:col-span-3 font-semibold text-slate-700 dark:text-slate-350 text-sm text-left md:text-right md:pr-4">
          {label}
        </label>
        <div className="col-span-12 md:col-span-9">
          {typeof value === 'string' ? (
            <div className="h-11 px-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center text-sm font-semibold text-slate-700 dark:text-slate-300 w-full select-all">
              {value || 'N/A'}
            </div>
          ) : (
            value
          )}
        </div>
      </div>
    );

    return (
      <div className="p-6 space-y-6 animate-scale-in bg-blue-100 dark:bg-slate-950/50 min-h-screen text-slate-800 dark:text-slate-100">
        {/* Header matching form format */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-border w-full">
          <div className="flex items-center gap-3">
            <UsersIcon className="h-6 w-6 text-slate-700 dark:text-slate-300" />
            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
              Agency Details
            </h1>
          </div>
          <Button variant="outline" onClick={() => setIsDetailsModalOpen(false)}
            className="h-10 px-6 rounded-full border border-slate-200 dark:border-slate-800 font-bold text-xs">
            Cancel & Go Back
          </Button>
        </div>

        {/* Content matching the exact form format */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-border p-8 shadow-sm w-full">
          <div className="space-y-6 mx-auto">
            {viewField('Hotel Name', selectedHotel.name)}
            {viewField('Owner Name', selectedHotel.adminName)}
            {viewField('Email Id', selectedHotel.email || selectedHotel.adminEmail)}
            {viewField('Mobile', selectedHotel.mobile)}
            {viewField('Address', selectedHotel.address)}
            {viewField('City', selectedHotel.city)}
            {viewField('State', selectedHotel.state)}
            {viewField('Zip Code', selectedHotel.pincode)}
            {viewField('GST Number', selectedHotel.gstNumber)}
            {viewField('Aadhar Card Number', selectedHotel.aadharNumber)}
            {viewField('Pan Card No', selectedHotel.panNumber)}

            {/* Document fields inline */}
            {viewField('Aadhar Card Front', fileView(selectedHotel.aadharFrontUrl, 'Aadhar Card Front'))}
            {viewField('Aadhar Card Back', fileView(selectedHotel.aadharBackUrl, 'Aadhar Card Back'))}
            {viewField('Pan Card', fileView(selectedHotel.panCardUrl, 'PAN Card'))}
            {viewField('GST Certificate', fileView(selectedHotel.gstCertUrl, 'GST Certificate'))}
            {viewField('Police Verification Certification', fileView(selectedHotel.policeVerUrl, 'Police Verification'))}
            {viewField('DRA Certificate', fileView(selectedHotel.draCertUrl, 'DRA Certificate'))}
            {viewField('UDYAM AADHAR', fileView(selectedHotel.udyamAadharUrl, 'UDYAM AADHAR'))}



            {/* Bottom Actions Row matching form layout */}
            <div className="grid grid-cols-12 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="col-span-12 md:col-span-3" />
              <div className="col-span-12 md:col-span-9 flex gap-3">
                <Button 
                  onClick={() => {
                    const hotelToEdit = selectedHotel;
                    setIsDetailsModalOpen(false);
                    handleEdit(hotelToEdit);
                  }}
                  className="bg-[#795548] hover:bg-[#5D4037] text-white font-bold rounded-xl px-8 h-11 text-sm min-w-[120px] border-none shadow-sm"
                >
                  Edit Profile
                </Button>
                <Button 
                  onClick={() => setIsDetailsModalOpen(false)}
                  className="bg-[#6b7280] hover:bg-[#4b5563] text-white font-bold rounded-xl px-8 h-11 text-sm min-w-[120px] border-none shadow-sm"
                >
                  Go Back
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isModalOpen) {
    const field = (label: string, children: React.ReactNode, required = false, errorKey?: string) => {
      const hasError = errorKey ? !!formErrors[errorKey] : false;
      return (
        <div className="grid grid-cols-12 gap-4 items-center">
          <label className={cn(
            "col-span-12 md:col-span-3 font-semibold text-sm text-left md:text-right md:pr-4",
            hasError ? "text-red-500" : "text-slate-700 dark:text-slate-300"
          )}>
            {label}{required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
          <div className="col-span-12 md:col-span-9">
            <div className={cn(
              "w-full rounded-xl transition-all duration-200",
              hasError ? "ring-2 ring-red-500 ring-offset-1" : ""
            )}>
              {children}
            </div>
            {hasError && (
              <span className="text-red-500 text-xs font-semibold mt-1.5 block animate-fade-in text-left">
                {formErrors[errorKey!]}
              </span>
            )}
          </div>
        </div>
      );
    };

    const inputCls = 'h-11 rounded-xl border-slate-200 focus:bg-white text-slate-800 dark:text-white text-sm font-semibold bg-white';

    return (
      <div className="p-6 space-y-6 animate-scale-in bg-blue-100 dark:bg-slate-950/50 min-h-screen">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-card p-6 rounded-2xl shadow-sm border border-border">
          <div className="flex items-center gap-3">
            <Building2 className="h-6 w-6 text-slate-700" />
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
              {editingHotel ? "Update Hotel" : "Create Hotel"}
            </h1>
          </div>
          <Button variant="outline" onClick={() => setIsModalOpen(false)}
            className="h-10 px-6 rounded-full border border-slate-200 font-bold text-xs">
            Cancel & Go Back
          </Button>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-6 max-w-3xl mx-auto">
            {field('Hotel Name',
              <Input 
                value={formState.name} 
                onChange={(e) => handleChange('name', e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20))} 
                maxLength={20}
                className={inputCls}
              />, true, 'name'
            )}

            {field('Owner Name',
              <Input 
                value={formState.adminName} 
                onChange={(e) => handleChange('adminName', e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20))} 
                maxLength={20}
                className={inputCls}
              />, true, 'adminName'
            )}

            {field('Email Id',
              <Input 
                type="email"
                value={formState.email} 
                onChange={(e) => handleChange('email', e.target.value)} 
                className={inputCls}
              />, true, 'email'
            )}

            {field('Mobile',
              <Input 
                value={formState.phone_number} 
                onChange={(e) => handleChange('phone_number', e.target.value.replace(/\D/g, '').slice(0, 10))} 
                maxLength={10}
                className={inputCls}
              />, true, 'phone_number'
            )}

            {field('Address',
              <Input 
                value={formState.address} 
                onChange={(e) => handleChange('address', e.target.value)} 
                className={inputCls}
              />, true, 'address'
            )}

            {field('City',
              <Input 
                value={formState.city} 
                onChange={(e) => handleChange('city', e.target.value.replace(/[^a-zA-Z\s]/g, ''))} 
                className={inputCls}
              />, true, 'city'
            )}

            {field('State',
              <Input 
                value={formState.state} 
                onChange={(e) => handleChange('state', e.target.value.replace(/[^a-zA-Z\s]/g, ''))} 
                className={inputCls}
              />, true, 'state'
            )}

            {field('Zip Code',
              <Input 
                value={formState.pincode} 
                onChange={(e) => handleChange('pincode', e.target.value.replace(/\D/g, ''))} 
                className={inputCls}
              />, true, 'pincode'
            )}

            {field('Password',
              <Input 
                type="password"
                value={formState.password} 
                onChange={(e) => handleChange('password', e.target.value)} 
                className={inputCls}
                placeholder={isEditing ? "Leave blank to keep same" : "Enter Password"}
                autoComplete="new-password"
              />, !isEditing, 'password'
            )}

            {field('GST Number',
              <Input 
                value={formState.gstNumber} 
                onChange={(e) => handleChange('gstNumber', e.target.value)} 
                className={inputCls}
              />, false, 'gstNumber'
            )}

            {field('Aadhar Card Number',
              <Input 
                value={formState.aadharNumber} 
                onChange={(e) => handleChange('aadharNumber', e.target.value)} 
                className={inputCls}
              />, false, 'aadharNumber'
            )}

            {field('Pan Card No',
              <Input 
                value={formState.panNumber} 
                onChange={(e) => handleChange('panNumber', e.target.value)} 
                className={inputCls}
              />, false, 'panNumber'
            )}

            {field('Pan Card',
              <div className="flex items-center border border-slate-200 rounded-xl px-3 py-1 bg-white w-full h-11">
                <input 
                  type="file" 
                  accept="image/*,application/pdf"
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-bold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                  onChange={(e) => handleFileChange('panCard', e.target.files?.[0] || null)}
                />
              </div>, false, 'panCard'
            )}

            {field('Aadhar Card Front',
              <div className="flex items-center border border-slate-200 rounded-xl px-3 py-1 bg-white w-full h-11">
                <input 
                  type="file" 
                  accept="image/*,application/pdf"
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-bold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                  onChange={(e) => handleFileChange('aadharFront', e.target.files?.[0] || null)}
                />
              </div>, false, 'aadharFront'
            )}

            {field('Aadhar Card Back',
              <div className="flex items-center border border-slate-200 rounded-xl px-3 py-1 bg-white w-full h-11">
                <input 
                  type="file" 
                  accept="image/*,application/pdf"
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-bold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                  onChange={(e) => handleFileChange('aadharBack', e.target.files?.[0] || null)}
                />
              </div>, false, 'aadharBack'
            )}

            {field('GST Certificate',
              <div className="flex items-center border border-slate-200 rounded-xl px-3 py-1 bg-white w-full h-11">
                <input 
                  type="file" 
                  accept="image/*,application/pdf"
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-bold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                  onChange={(e) => handleFileChange('gstCert', e.target.files?.[0] || null)}
                />
              </div>, false, 'gstCert'
            )}

            {field('Police Verification',
              <div className="flex items-center border border-slate-200 rounded-xl px-3 py-1 bg-white w-full h-11">
                <input 
                  type="file" 
                  accept="image/*,application/pdf"
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-bold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                  onChange={(e) => handleFileChange('policeVer', e.target.files?.[0] || null)}
                />
              </div>, false, 'policeVer'
            )}

            {field('DRDA Certificate',
              <div className="flex items-center border border-slate-200 rounded-xl px-3 py-1 bg-white w-full h-11">
                <input 
                  type="file" 
                  accept="image/*,application/pdf"
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-bold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                  onChange={(e) => handleFileChange('draCert', e.target.files?.[0] || null)}
                />
              </div>, false, 'draCert'
            )}

            {field('UDYAM AADHAR',
              <div className="flex items-center border border-slate-200 rounded-xl px-3 py-1 bg-white w-full h-11">
                <input 
                  type="file" 
                  accept="image/*,application/pdf"
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-bold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" 
                  onChange={(e) => handleFileChange('udyamAadhar', e.target.files?.[0] || null)}
                />
              </div>, false, 'udyamAadhar'
            )}

            <div className="grid grid-cols-12 gap-4 pt-6 border-t border-slate-100">
              <div className="col-span-12 md:col-span-3" />
              <div className="col-span-12 md:col-span-9 flex gap-3">
                <Button type="submit" disabled={isSubmitting}
                  className="bg-[#2d2d2d] hover:bg-[#3d3d3d] text-white font-bold rounded-xl px-8 h-11 text-sm min-w-[120px]">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
                </Button>
                <Button type="button" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl px-8 h-11 text-sm min-w-[120px]">
                  Cancel
                </Button>
              </div>
            </div>
          </form>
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
                <th className="px-2 py-4 w-12 text-center">S.No</th>
                <th className="px-3 py-4 min-w-[150px]">Name</th>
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
                paginatedHotels.map((hotel, index) => (
                  <tr key={hotel.id} className="group hover:bg-white transition-colors">
                    <td className="px-2 py-3 text-center font-bold text-slate-700 text-sm">
                      {startIndex + index + 1}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-amber-500 font-extrabold animate-pulse" title="Premium Network Node">⚡</span>
                        <span className="font-extrabold text-slate-800 hover:text-primary transition-colors cursor-pointer text-sm" onClick={() => handleViewDetails(hotel)}>
                          {hotel.name}
                        </span>
                        <span className="text-emerald-500 font-extrabold text-xs" title="Creation Order">
                          {getCreationSeq(hotel.id)}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-bold text-slate-700 text-sm">
                      {hotel.adminName || 'N/A'}
                    </td>
                    <td className="px-2 py-3 font-bold text-slate-600 text-sm">
                      {hotel.city}
                    </td>
                    <td className="px-3 py-3 text-slate-500 font-bold text-xs">
                      {hotel.endDate ? (
                        <div className="flex flex-col leading-tight">
                          <span>{new Date(hotel.endDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}</span>
                          <span className="text-[10px] text-slate-400 font-normal">{new Date(hotel.endDate).getFullYear()}</span>
                        </div>
                      ) : 'N/A'}
                    </td>
                    <td className="px-3 py-3 text-right font-black text-slate-800 text-sm">
                      INR. {hotel.amount.toLocaleString()}
                    </td>
                    <td className="px-2 py-3 text-center">
                      {getStatusBadge(hotel.subStatus)}
                    </td>
                    <td className="px-3 py-3 text-slate-500 font-bold text-xs">
                      {hotel.joinedDate ? new Date(hotel.joinedDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }) : 'N/A'}
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex items-center justify-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
                        <Button variant="default" size="icon" className="h-7 w-7 rounded-sm bg-[#795548] hover:bg-[#5D4037] text-white shadow-sm" title="View Intelligence" onClick={() => handleViewDetails(hotel)}>
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="default" size="icon" className="h-7 w-7 rounded-sm bg-[#795548] hover:bg-[#5D4037] text-white shadow-sm" title="Update Profile" onClick={() => handleEdit(hotel)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="default" size="icon" className="h-7 w-7 rounded-sm bg-[#795548] hover:bg-[#5D4037] text-white shadow-sm" title="Active Subscription" onClick={() => handleOpenAssignPlan(hotel)}>
                          <Banknote className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="default" size="icon" className="h-7 w-7 rounded-sm bg-[#795548] hover:bg-[#5D4037] text-white shadow-sm" title="Subscription History" onClick={() => handleSubscription(hotel)}>
                          <FileText className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="default" size="icon" className="h-7 w-7 rounded-sm bg-[#795548] hover:bg-[#5D4037] text-white shadow-sm" title="Login Logs" onClick={() => handleLoginManage(hotel)}>
                          <Search className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="default" size="icon" className="h-7 w-7 rounded-sm bg-[#795548] hover:bg-[#5D4037] text-white shadow-sm" title="Login as Admin" onClick={() => handleImpersonateLogin(hotel)}>
                          <Shield className="h-3.5 w-3.5" />
                        </Button>
                        <Button 
                          variant="default" 
                          size="icon" 
                          className={cn(
                            "h-7 w-7 rounded-sm text-white shadow-sm transition-all",
                            hotel.midFeature 
                              ? "bg-emerald-500 hover:bg-emerald-600" 
                              : "bg-rose-500 hover:bg-rose-600"
                          )} 
                          title={hotel.midFeature ? "Deactivate MID Feature" : "Activate MID Feature"}
                          onClick={async () => {
                            const newStatus = !hotel.midFeature;
                            try {
                              await apiClient.patch(`/core/hotels/${hotel.id}/`, { mid_feature: newStatus });
                              
                              const localMidActive = localStorage.getItem('hms-mid-active-hotels');
                              let midActiveIds = localMidActive ? JSON.parse(localMidActive) : [];
                              if (newStatus) {
                                if (!midActiveIds.includes(hotel.id)) {
                                  midActiveIds.push(hotel.id);
                                }
                              } else {
                                midActiveIds = midActiveIds.filter((id: string) => id !== hotel.id);
                              }
                              localStorage.setItem('hms-mid-active-hotels', JSON.stringify(midActiveIds));

                              setHotels(prev => prev.map(h => h.id === hotel.id ? { ...h, midFeature: newStatus } : h));
                              toast({
                                title: newStatus ? "MID Feature Activated" : "MID Feature Deactivated",
                                description: `MID Feature has been ${newStatus ? 'enabled' : 'disabled'} for ${hotel.name}.`,
                              });
                            } catch (err) {
                              console.error(err);
                              toast({
                                title: "Update Failed",
                                description: "Could not toggle MID Feature status on the backend.",
                                variant: "destructive"
                              });
                            }
                          }}
                        >
                          <Gem className="h-3.5 w-3.5" />
                        </Button>
                        <Button 
                          variant="default" 
                          size="icon" 
                          className={cn(
                            "h-7 w-7 rounded-sm text-white shadow-sm transition-all",
                            hotel.status === 'active' ? "bg-rose-500 hover:bg-rose-600" : "bg-emerald-500 hover:bg-emerald-600"
                          )}
                          title={hotel.status === 'active' ? "Suspend Property" : "Activate Property"} 
                          onClick={() => handleSuspend(hotel.id)}
                        >
                          {hotel.status === 'active' ? <X className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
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
                      onChange={(e) => handleChange('state', e.target.value.replace(/[^a-zA-Z\s]/g, ''))} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                    />
                  </div>
                </div>

                {/* 5. Password */}
                <div className="grid grid-cols-12 gap-4 items-center">
                  <label className="col-span-4 font-semibold text-slate-700 text-sm">
                    Password{!isEditing && <span className="text-red-500 ml-0.5">*</span>}
                  </label>
                  <div className="col-span-8">
                    <Input 
                      type="password"
                      value={formState.password} 
                      onChange={(e) => handleChange('password', e.target.value)} 
                      className="h-10 rounded border-slate-200 text-slate-800 text-sm font-semibold bg-white"
                      placeholder={isEditing ? "Leave blank to keep same" : "Enter Password"}
                      autoComplete="new-password"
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
                        accept="image/*,application/pdf"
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
                        accept="image/*,application/pdf"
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
                        accept="image/*,application/pdf"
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
                        accept="image/*,application/pdf"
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
                      onChange={(e) => handleChange('phone_number', e.target.value.replace(/\D/g, '').slice(0, 10))} 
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
                      onChange={(e) => handleChange('city', e.target.value.replace(/[^a-zA-Z\s]/g, ''))} 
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
                      onChange={(e) => handleChange('pincode', e.target.value.replace(/\D/g, ''))} 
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
                        accept="image/*,application/pdf"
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
                        accept="image/*,application/pdf"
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
                        accept="image/*,application/pdf"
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
                className="bg-[#1f2937] hover:bg-[#111827] text-white font-bold rounded px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center border-none shadow-sm"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
              </Button>
              <Button 
                onClick={() => setIsModalOpen(false)} 
                disabled={isSubmitting}
                className="bg-[#6b7280] hover:bg-[#4b5563] text-white font-bold rounded px-6 py-2 h-10 text-sm min-w-[100px] flex items-center justify-center border-none shadow-sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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
                     <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{formatLogTime(log.time)}</span>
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
