import { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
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
  AlertCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

import { useAuthStore } from '@/stores/authStore';

// Updated Hotel Type to match the new table layout requirements
interface Hotel {
  id: string;
  name: string;
  code: string;
  hotelsCount: number; 
  staffCount: number;  
  city: string;
  state: string;
  country: string;
  status: 'active' | 'inactive' | 'pending';
  amount: number;
  adminName?: string;
  adminEmail?: string;
  mobile?: string;
  email?: string;
  address?: string;
  pincode?: string;
  plan?: string;
  joinedDate?: string;
}

export default function Hotels() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { login: forceLogin } = useAuthStore();
  
  const [hotels, setHotels] = useState<Hotel[]>([]);
  // ... rest of state ...

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  
  // New States for Advanced Modals
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isAssignPlanModalOpen, setIsAssignPlanModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [hotelSubs, setHotelSubs] = useState<any[]>([]);
  const [hotelLogins, setHotelLogins] = useState<any[]>([]);

  // Search States
  const [searchName, setSearchName] = useState('');
  const [searchId, setSearchId] = useState('');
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
    code: ''
  });

  const handleExport = () => {
    if (hotels.length === 0) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }
    const headers = ['ID', 'Hotel Name', 'Code', 'City', 'State', 'Status', 'Amount', 'Mobile'];
    const csvContent = [
      headers.join(','),
      ...hotels.map(h => [h.id, h.name, h.code, h.city, h.state, h.status, h.amount, h.mobile || ''].join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Hotels_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: 'Export Successful', description: 'Your data has been downloaded.' });
  };

  const handleViewDetails = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setIsDetailsModalOpen(true);
  };

  const handleOpenAssignPlan = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setIsAssignPlanModalOpen(true);
  };

  const handleSubscription = (hotel: Hotel) => {
    setEditingHotel(hotel);
    setHotelSubs([
      { id: 'SUB-101', planName: 'Pro Plan', startDate: '2023-01-01', endDate: '2024-01-01', status: 'expired', amount: 9999 },
      { id: 'SUB-205', planName: 'Growth Plan', startDate: '2024-01-02', endDate: '2025-01-02', status: 'active', amount: 14999 }
    ]);
    setIsSubModalOpen(true);
  };

  const handleLoginManage = (hotel: Hotel) => {
    setEditingHotel(hotel);
    setHotelLogins([
      { id: 1, user: 'Admin 1', ip: '192.168.1.1', device: 'Chrome / Windows', time: '2024-06-12 10:30 AM', status: 'success' },
      { id: 2, user: 'Admin 2', ip: '10.0.0.5', device: 'Safari / Mac', time: '2024-06-11 09:15 AM', status: 'success' },
      { id: 3, user: 'Admin 1', ip: '192.168.1.1', device: 'Chrome / Windows', time: '2024-06-10 08:45 AM', status: 'failed' }
    ]);
    setIsLoginModalOpen(true);
  };

  const fetchHotelsData = useCallback(async () => {
    try {
      setIsLoading(true);
      // No delay for faster feel
      const mockHotels: Hotel[] = [
        { id: '1001', name: 'Grand Plaza Hotel', code: 'GP-001', hotelsCount: 5, staffCount: 45, city: 'Mumbai', state: 'Maharashtra', country: 'India', status: 'active', amount: 45000, mobile: '9876543210', plan: 'Enterprise', joinedDate: '2023-05-12', adminName: 'Amit Sharma', adminEmail: 'amit@grandplaza.com' },
        { id: '1002', name: 'Seaside Resort', code: 'SR-002', hotelsCount: 3, staffCount: 28, city: 'Goa', state: 'Goa', country: 'India', status: 'active', amount: 32000, mobile: '8765432109', plan: 'Growth', joinedDate: '2024-01-10', adminName: 'Suresh Raina', adminEmail: 'suresh@seasideresort.com' },
        { id: '1003', name: 'Mountain View Lodge', code: 'MV-003', hotelsCount: 2, staffCount: 15, city: 'Shimla', state: 'Himachal Pradesh', country: 'India', status: 'active', amount: 18000, mobile: '7654321098', plan: 'Starter', joinedDate: '2024-03-22', adminName: 'Priya Singh', adminEmail: 'priya@mountainview.com' },
        { id: '1004', name: 'City Center Inn', code: 'CCI-004', hotelsCount: 4, staffCount: 32, city: 'Delhi', state: 'Delhi', country: 'India', status: 'inactive', amount: 25000, mobile: '6543210987', plan: 'Growth', joinedDate: '2023-11-05', adminName: 'Vikram Seth', adminEmail: 'vikram@cityinn.com' },
        { id: '1005', name: 'Royal Heritage Palace', code: 'RHP-005', hotelsCount: 6, staffCount: 85, city: 'Jaipur', state: 'Rajasthan', country: 'India', status: 'active', amount: 65000, mobile: '5432109876', plan: 'Enterprise', joinedDate: '2023-08-15', adminName: 'Ananya Panday', adminEmail: 'ananya@royalpalace.com' },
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
      password: ''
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
      password: ''
    });
    setIsModalOpen(true);
  };

  const handleImpersonateLogin = async (hotel: Hotel) => {
    if (!hotel.adminEmail) {
      toast({ title: "No Admin Email", description: "This hotel does not have an admin email associated.", variant: "destructive" });
      return;
    }
    
    toast({ title: "Authorizing Session", description: `Redirecting to ${hotel.name} as ${hotel.adminName}...` });
    
    const success = await forceLogin(hotel.adminEmail, 'admin123');
    if (success) {
      navigate('/dashboard');
    } else {
      toast({ title: "Login Failed", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this property?')) return;
    setHotels(prev => prev.filter(h => h.id !== id));
    toast({ title: "Property Removed", description: "Hotel deleted successfully." });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 500)); // Reduced delay
    
    const newHotel: Hotel = {
      id: editingHotel ? editingHotel.id : Math.floor(Math.random() * 9000 + 1000).toString(),
      ...formState,
      status: 'active',
      hotelsCount: editingHotel ? editingHotel.hotelsCount : 1,
      staffCount: editingHotel ? editingHotel.staffCount : 0,
      amount: editingHotel ? editingHotel.amount : 0,
      mobile: formState.phone_number,
      adminEmail: formState.email,
      adminName: formState.adminName
    } as Hotel;

    if (editingHotel) {
      setHotels(prev => prev.map(h => h.id === editingHotel.id ? newHotel : h));
      toast({ title: "Success", description: "Property details updated." });
    } else {
      setHotels(prev => [newHotel, ...prev]);
      toast({ title: "Success", description: "New property registered." });
    }
    
    setIsSubmitting(false);
    setIsModalOpen(false);
  };

  const filteredHotels = hotels.filter(hotel => {
    return (
      (searchName === '' || hotel.name.toLowerCase().includes(searchName.toLowerCase())) &&
      (searchId === '' || hotel.id.includes(searchId)) &&
      (searchMobile === '' || (hotel.mobile && hotel.mobile.includes(searchMobile)))
    );
  });

  return (
    <div className="space-y-6 p-4 lg:p-8 animate-fade-in">
      {/* Top Bar with Search and Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-card p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex flex-wrap items-center gap-4 flex-1">
          <div className="relative min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search by Hotel Name" 
              className="pl-10 h-11 bg-muted/50 border-border rounded-xl focus:ring-primary/20 transition-all"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
            />
          </div>
          <div className="relative min-w-[150px]">
            <Input 
              placeholder="Search by Hotel ID" 
              className="h-11 bg-muted/50 border-border rounded-xl focus:ring-primary/20 transition-all"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
            />
          </div>
          <div className="relative min-w-[200px]">
            <Input 
              placeholder="Search by Mobile Number" 
              className="h-11 bg-muted/50 border-border rounded-xl focus:ring-primary/20 transition-all"
              value={searchMobile}
              onChange={(e) => setSearchMobile(e.target.value)}
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={handleExport} variant="outline" className="h-11 px-5 gap-2 border-slate-200 hover:bg-muted font-bold uppercase tracking-wider text-[10px] rounded-xl">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button onClick={handleAdd} className="h-11 px-6 gap-2 font-black uppercase tracking-wider text-[10px] rounded-xl shadow-lg shadow-primary/10">
            <Plus className="h-4 w-4" />
            Add Hotel
          </Button>
        </div>
      </div>

      {/* Classic Admin Table */}
      <div className="bg-card rounded-2xl overflow-hidden border border-border shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted/30 text-muted-foreground text-[10px] font-black uppercase tracking-widest text-left border-b border-border">
                <th className="px-6 py-5 w-16">ID</th>
                <th className="px-6 py-5">Hotel Details</th>
                <th className="px-6 py-5">Admin Contact</th>
                <th className="px-6 py-5 text-center">Assets</th>
                <th className="px-6 py-5">Location</th>
                <th className="px-6 py-5 text-center">Status</th>
                <th className="px-6 py-5 text-right">Revenue</th>
                <th className="px-6 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-20 text-center">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
                    <p className="mt-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Retrieving Property Data...</p>
                  </td>
                </tr>
              ) : filteredHotels.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                    No records matched your search.
                  </td>
                </tr>
              ) : (
                filteredHotels.map((hotel) => (
                  <tr key={hotel.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-[11px] font-bold text-muted-foreground">
                      #{hotel.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-black text-foreground text-sm leading-none mb-1 group-hover:text-primary transition-colors">{hotel.name}</span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{hotel.code}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-slate-700">{hotel.adminName || 'N/A'}</span>
                        <span className="text-[10px] font-bold text-slate-400">{hotel.adminEmail || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-slate-700">{hotel.hotelsCount} <span className="text-[9px] text-slate-400 uppercase">Branches</span></span>
                        <span className="text-[10px] font-bold text-slate-400">{hotel.staffCount} Staff</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-600">{hotel.city}</span>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-tight">{hotel.state}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <StatusBadge status={hotel.status} />
                    </td>
                    <td className="px-6 py-4 text-right font-black text-foreground text-sm">
                      ₹{hotel.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-blue-50 text-blue-600 border border-transparent hover:border-blue-100" title="View Intelligence" onClick={() => handleViewDetails(hotel)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-amber-50 text-amber-600 border border-transparent hover:border-amber-100" title="Update Profile" onClick={() => handleEdit(hotel)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-emerald-50 text-emerald-600 border border-transparent hover:border-emerald-100" title="Assign Plan" onClick={() => handleOpenAssignPlan(hotel)}>
                          <CreditCard className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-indigo-50 text-indigo-600 border border-transparent hover:border-indigo-100" title="Login as Admin" onClick={() => handleImpersonateLogin(hotel)}>
                          <LogIn className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-rose-50 text-rose-600 border border-transparent hover:border-rose-100" title="Revoke Property" onClick={() => handleDelete(hotel.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Advanced Registration/Update Modal */}
      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingHotel ? "Update Asset Identity" : "Register Global Asset"}
        description={editingHotel ? `Modifying architectural data for ${editingHotel.name}` : "Establish a new terminal in the global property grid."}
        onSubmit={handleSubmit}
        submitLabel={editingHotel ? "Update Records" : "Authorize Node"}
        isLoading={isSubmitting}
        size="lg"
      >
        <div className="space-y-8 py-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
               <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center justify-center h-7 w-7 rounded-lg bg-primary/10 text-primary font-black text-[10px]">01</div>
                  <h3 className="font-black text-foreground text-xs uppercase tracking-wider">Node Profile</h3>
               </div>
               <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Legal Designation *</Label>
                    <Input value={formState.name} onChange={(e) => handleChange('name', e.target.value)} className="h-11 rounded-xl bg-muted/30 border-slate-100 focus:bg-card transition-all" placeholder="e.g. Neo Tokyo Grand" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Internal Protocol Code</Label>
                    <Input value={formState.code} onChange={(e) => handleChange('code', e.target.value)} className="h-11 rounded-xl bg-muted/30 border-slate-100 focus:bg-card transition-all" placeholder="NT-00X" />
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Admin Email *</Label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input type="email" value={formState.email} onChange={(e) => handleChange('email', e.target.value)} className="h-11 pl-11 rounded-xl bg-muted/30 border-slate-100 focus:bg-card transition-all" placeholder="admin@node.com" />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Admin Name *</Label>
                      <Input value={formState.adminName} onChange={(e) => handleChange('adminName', e.target.value)} className="h-11 rounded-xl bg-muted/30 border-slate-100" placeholder="John Doe" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Admin Password *</Label>
                      <Input type="password" value={formState.password} onChange={(e) => handleChange('password', e.target.value)} className="h-11 rounded-xl bg-muted/30 border-slate-100" placeholder="••••••••" />
                    </div>
                  </div>
               </div>
            </div>

            <div className="space-y-6">
               <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center justify-center h-7 w-7 rounded-lg bg-emerald-500/10 text-emerald-500 font-black text-[10px]">02</div>
                  <h3 className="font-black text-foreground text-xs uppercase tracking-wider">Geographic Matrix</h3>
               </div>
               <div className="space-y-4">
                 <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Vector Location *</Label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input value={formState.address} onChange={(e) => handleChange('address', e.target.value)} className="h-11 pl-11 rounded-xl bg-muted/30 border-slate-100 focus:bg-card transition-all" placeholder="Coordinate String" />
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Zone (City)</Label>
                      <Input value={formState.city} onChange={(e) => handleChange('city', e.target.value)} className="h-11 rounded-xl bg-muted/30 border-slate-100" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Sector (State)</Label>
                      <Input value={formState.state} onChange={(e) => handleChange('state', e.target.value)} className="h-11 rounded-xl bg-muted/30 border-slate-100" />
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Index Code</Label>
                      <Input value={formState.pincode} onChange={(e) => handleChange('pincode', e.target.value)} className="h-11 rounded-xl bg-muted/30 border-slate-100" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Territory</Label>
                      <div className="relative">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input value={formState.country} onChange={(e) => handleChange('country', e.target.value)} className="h-11 pl-11 rounded-xl bg-muted/30 border-slate-100" />
                      </div>
                    </div>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </ModalForm>


      {/* Advanced Details Modal (EYE BUTTON) */}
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
            {/* Header Header */}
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
                    <span className="flex items-center gap-1.5 text-xs font-bold"><Mail className="h-3 w-3" /> {selectedHotel.email || 'N/A'}</span>
                    <span className="flex items-center gap-1.5 text-xs font-bold"><Phone className="h-3 w-3" /> {selectedHotel.mobile || 'N/A'}</span>
                  </div>
               </div>
               <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Operational Status</p>
                  <StatusBadge status={selectedHotel.status} />
               </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               {[
                 { label: 'Platform Tier', value: selectedHotel.plan || 'N/A', icon: LayoutDashboard, color: 'text-blue-500', bg: 'bg-blue-50' },
                 { label: 'Network Assets', value: `${selectedHotel.hotelsCount} Branches`, icon: Building2, color: 'text-purple-500', bg: 'bg-purple-50' },
                 { label: 'Personnel', value: `${selectedHotel.staffCount} Active`, icon: UsersIcon, color: 'text-amber-500', bg: 'bg-amber-50' },
                 { label: 'Node Launch', value: selectedHotel.joinedDate || 'N/A', icon: Calendar, color: 'text-emerald-500', bg: 'bg-emerald-50' },
               ].map((stat, i) => (
                 <div key={i} className="p-4 rounded-2xl border border-slate-100 bg-muted/20 hover:bg-card transition-all group">
                    <div className={cn("h-8 w-8 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform", stat.bg, stat.color)}>
                      <stat.icon className="h-4 w-4" />
                    </div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
                    <p className="text-sm font-black text-foreground">{stat.value}</p>
                 </div>
               ))}
            </div>

            {/* Extended Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <Card className="border-none shadow-none bg-muted/10 rounded-[1.5rem] p-6">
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
               <Card className="border-none shadow-none bg-muted/10 rounded-[1.5rem] p-6">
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

      {/* Plan Assignment Modal (SUBSCRIPTION ICON) */}
      <ModalForm
        open={isAssignPlanModalOpen}
        onOpenChange={setIsAssignPlanModalOpen}
        title="Protocol Assignment"
        description="Select and authorize a new service tier for this node."
        onSubmit={() => {
          toast({ title: 'Plan Assigned', description: 'The new tier has been successfully authorized.' });
          setIsAssignPlanModalOpen(false);
        }}
        submitLabel="Confirm Tier"
        size="md"
      >
        {selectedHotel && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/30 border border-slate-100">
               <div className="h-10 w-10 rounded-xl bg-card flex items-center justify-center border shadow-sm">
                  <Building2 className="h-5 w-5 text-primary" />
               </div>
               <div>
                  <p className="text-xs font-black text-foreground uppercase tracking-tight">{selectedHotel.name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Current: {selectedHotel.plan || 'No Plan'}</p>
               </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
               {[
                 { name: 'Starter Node', price: '₹ 19,990/yr', features: ['Max 10 branches', 'Basic support', 'Core API'], color: 'from-slate-50 to-slate-100' },
                 { name: 'Growth Engine', price: '₹ 49,990/yr', features: ['Max 50 branches', 'Priority 24/7', 'Advanced Analytics'], color: 'from-orange-50 to-orange-100/50', popular: true },
                 { name: 'Enterprise Core', price: '₹ 99,990/yr', features: ['Unlimited everything', 'White-labeling', 'Dedicated Architect'], color: 'from-primary/10 to-primary/5' },
               ].map((plan, i) => (
                 <div key={i} className={cn(
                    "p-5 rounded-[1.5rem] border transition-all cursor-pointer group relative",
                    "hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 bg-gradient-to-br",
                    plan.color,
                    i === 1 ? "border-orange-200" : "border-slate-100"
                 )}>
                    <div className="flex justify-between items-start mb-3">
                       <div>
                          <h4 className="font-black text-sm text-foreground">{plan.name}</h4>
                          <p className="text-[11px] font-black text-primary">{plan.price}</p>
                       </div>
                       {plan.popular && <Badge className="bg-orange-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full">RECOMMENDED</Badge>}
                       <div className="h-5 w-5 rounded-full border-2 border-slate-200 group-hover:border-primary flex items-center justify-center bg-card">
                          <div className="h-2 w-2 rounded-full bg-primary scale-0 group-hover:scale-100 transition-transform" />
                       </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                       {plan.features.map((f, fi) => (
                         <span key={fi} className="text-[9px] font-bold text-slate-500 bg-card/80 px-2 py-0.5 rounded-lg flex items-center gap-1">
                            <CheckCircle2 className="h-2 w-2 text-primary" /> {f}
                         </span>
                       ))}
                    </div>
                 </div>
               ))}
            </div>
          </div>
        )}
      </ModalForm>

      {/* Subscription History Modal */}
      <ModalForm
        open={isSubModalOpen}
        onOpenChange={setIsSubModalOpen}
        title="Fiscal Audit Log"
        description={`Historical tier performance for ${editingHotel?.name}`}
        onSubmit={() => setIsSubModalOpen(false)}
        submitLabel="Complete Audit"
        size="lg"
      >
        <div className="rounded-2xl overflow-hidden border border-slate-100 bg-muted/10">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-muted/50 text-[9px] font-black uppercase tracking-widest text-slate-400 border-b">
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

      {/* Auth Activity Modal */}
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
            <div key={log.id} className="flex items-center gap-4 p-4 rounded-2xl bg-muted/20 border border-slate-100 hover:bg-card transition-all">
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
