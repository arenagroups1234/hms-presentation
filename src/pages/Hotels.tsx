import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
  Search
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Updated Hotel Type to match the new table layout requirements
interface Hotel {
  id: string;
  name: string;
  code: string;
  hotelsCount: number; // Mapped from "Teachers" in reference
  staffCount: number;  // Mapped from "Students" in reference
  city: string;
  state: string;
  country: string;
  status: 'active' | 'inactive' | 'pending';
  amount: number;
  mobile?: string;
  email?: string;
  address?: string;
  pincode?: string;
}

export default function Hotels() {
  const { toast } = useToast();
  
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [isViewOnly, setIsViewOnly] = useState(false);

  // New Modals State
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

  const handleView = (hotel: Hotel) => {
    setIsViewOnly(true);
    setEditingHotel(hotel);
    setFormState({
      name: hotel.name,
      address: hotel.address || '',
      city: hotel.city,
      state: hotel.state,
      country: hotel.country,
      pincode: hotel.pincode || '',
      email: hotel.email || '',
      phone_number: hotel.mobile || '',
      code: hotel.code || ''
    });
    setIsModalOpen(true);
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
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockHotels: Hotel[] = [
        { id: '1001', name: 'Grand Plaza Hotel', code: 'GP-001', hotelsCount: 5, staffCount: 45, city: 'Mumbai', state: 'Maharashtra', country: 'India', status: 'active', amount: 45000, mobile: '9876543210' },
        { id: '1002', name: 'Seaside Resort', code: 'SR-002', hotelsCount: 3, staffCount: 28, city: 'Goa', state: 'Goa', country: 'India', status: 'active', amount: 32000, mobile: '8765432109' },
        { id: '1003', name: 'Mountain View Lodge', code: 'MV-003', hotelsCount: 2, staffCount: 15, city: 'Shimla', state: 'Himachal Pradesh', country: 'India', status: 'active', amount: 18000, mobile: '7654321098' },
        { id: '1004', name: 'City Center Inn', code: 'CCI-004', hotelsCount: 4, staffCount: 32, city: 'Delhi', state: 'Delhi', country: 'India', status: 'inactive', amount: 25000, mobile: '6543210987' },
        { id: '1005', name: 'Royal Heritage Palace', code: 'RHP-005', hotelsCount: 6, staffCount: 85, city: 'Jaipur', state: 'Rajasthan', country: 'India', status: 'active', amount: 65000, mobile: '5432109876' },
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
      code: ''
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
      email: hotel.email || '',
      phone_number: hotel.mobile || '',
      code: hotel.code || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this property?')) return;
    setHotels(prev => prev.filter(h => h.id !== id));
    toast({ title: "Property Removed", description: "Hotel deleted successfully." });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newHotel: Hotel = {
      id: editingHotel ? editingHotel.id : Math.floor(Math.random() * 9000 + 1000).toString(),
      ...formState,
      status: 'active',
      hotelsCount: editingHotel ? editingHotel.hotelsCount : 1,
      staffCount: editingHotel ? editingHotel.staffCount : 0,
      amount: editingHotel ? editingHotel.amount : 0,
      mobile: formState.phone_number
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
    <div className="space-y-6 p-4">
      {/* Top Bar with Search and Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-card p-6 rounded-xl shadow-sm border border-slate-100">
        <div className="flex flex-wrap items-center gap-4 flex-1">
          <div className="relative min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search by Hotel Name" 
              className="pl-10 h-10 bg-muted border-border rounded-lg focus:ring-primary/20"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
            />
          </div>
          <div className="relative min-w-[150px]">
            <Input 
              placeholder="Search by Hotel ID" 
              className="h-10 bg-muted border-border rounded-lg focus:ring-primary/20"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
            />
          </div>
          <div className="relative min-w-[200px]">
            <Input 
              placeholder="Search by Mobile Number" 
              className="h-10 bg-muted border-border rounded-lg focus:ring-primary/20"
              value={searchMobile}
              onChange={(e) => setSearchMobile(e.target.value)}
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={handleExport} variant="outline" className="h-10 px-4 gap-2 border-border hover:bg-muted font-bold uppercase tracking-wider text-xs">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button onClick={handleAdd} className="h-10 px-4 gap-2 font-bold uppercase tracking-wider text-xs">
            <Plus className="h-4 w-4" />
            Add Hotel
          </Button>
        </div>
      </div>

      {/* Classic Admin Table */}
      <div className="bg-muted rounded-xl overflow-hidden border border-border shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-2 px-4 pb-4">
            <thead>
              <tr className="text-muted-foreground text-[11px] font-black uppercase tracking-widest text-left">
                <th className="px-4 py-4 w-16">ID</th>
                <th className="px-4 py-4">Hotel Name</th>
                <th className="px-4 py-4 text-center">Hotels</th>
                <th className="px-4 py-4 text-center">Staff</th>
                <th className="px-4 py-4">City</th>
                <th className="px-4 py-4 text-center">Status</th>
                <th className="px-4 py-4 text-right">Amount</th>
                <th className="px-4 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-20 text-center">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
                    <p className="mt-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Records...</p>
                  </td>
                </tr>
              ) : filteredHotels.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                    No hotel records found.
                  </td>
                </tr>
              ) : (
                filteredHotels.map((hotel) => (
                  <tr key={hotel.id} className="group">
                    <td className="bg-card border-y border-l border-slate-100 first:rounded-l-xl px-4 py-4 font-mono text-xs font-bold text-muted-foreground">
                      {hotel.id}
                    </td>
                    <td className="bg-card border-y border-slate-100 px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-foreground text-sm leading-none mb-1">{hotel.name}</span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase">{hotel.code}</span>
                        </div>
                      </div>
                    </td>
                    <td className="bg-card border-y border-slate-100 px-4 py-4 text-sm font-bold text-slate-600 text-center">
                      {hotel.hotelsCount}
                    </td>
                    <td className="bg-card border-y border-slate-100 px-4 py-4 text-sm font-bold text-slate-600 text-center">
                      {hotel.staffCount}
                    </td>
                    <td className="bg-card border-y border-slate-100 px-4 py-4 text-sm font-bold text-slate-600">
                      {hotel.city}
                    </td>
                    <td className="bg-card border-y border-slate-100 px-4 py-4 text-center">
                      <StatusBadge status={hotel.status} />
                    </td>
                    <td className="bg-card border-y border-slate-100 px-4 py-4 text-right font-black text-foreground text-sm">
                      ₹{hotel.amount.toLocaleString()}
                    </td>
                    <td className="bg-card border-y border-r border-slate-100 last:rounded-r-xl px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-blue-50 text-blue-600" title="View" onClick={() => handleView(hotel)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-amber-50 text-amber-600" title="Edit" onClick={() => handleEdit(hotel)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-rose-50 text-rose-600" title="Delete" onClick={() => handleDelete(hotel.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-emerald-50 text-emerald-600" title="Subscription" onClick={() => handleSubscription(hotel)}>
                          <CreditCard className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-indigo-50 text-indigo-600" title="Login Manage" onClick={() => handleLoginManage(hotel)}>
                          <LogIn className="h-4 w-4" />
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

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={isViewOnly ? "Hotel Intelligence Report" : editingHotel ? "Update Property" : "Register Property"}
        description={isViewOnly ? `Comprehensive data audit for ${editingHotel?.name}` : "Add a new hotel branch to your organization's property network."}
        onSubmit={handleSubmit}
        submitLabel={isViewOnly ? "Close View" : editingHotel ? "Update" : "Create"}
        isLoading={isSubmitting}
      >
        <div className="space-y-8 py-4">
          <div className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-primary/10 text-primary font-black text-xs">01</span>
                <h3 className="font-black text-foreground text-sm uppercase tracking-tight">Basic Profile</h3>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Hotel Name *</Label>
                  <Input readOnly={isViewOnly} value={formState.name} onChange={(e) => handleChange('name', e.target.value)} className="h-12 rounded-xl bg-muted border-slate-100" placeholder="e.g. Royal Grand Hotel" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Internal Code</Label>
                  <Input readOnly={isViewOnly} value={formState.code} onChange={(e) => handleChange('code', e.target.value)} className="h-12 rounded-xl bg-muted border-slate-100" placeholder="HTL-001" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Official Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input readOnly={isViewOnly} type="email" value={formState.email} onChange={(e) => handleChange('email', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted border-slate-100" placeholder="hotel@org.com" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input readOnly={isViewOnly} value={formState.phone_number} onChange={(e) => handleChange('phone_number', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted border-slate-100" placeholder="+91 00000 00000" />
                  </div>
                </div>
             </div>
          </div>

          <div className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-emerald-500/10 text-emerald-500 font-black text-xs">02</span>
                <h3 className="font-black text-foreground text-sm uppercase tracking-tight">Location Details</h3>
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Street Address *</Label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input readOnly={isViewOnly} value={formState.address} onChange={(e) => handleChange('address', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted border-slate-100" placeholder="123, Business Park" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">City *</Label>
                  <Input readOnly={isViewOnly} value={formState.city} onChange={(e) => handleChange('city', e.target.value)} className="h-12 rounded-xl bg-muted border-slate-100" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">State *</Label>
                  <Input readOnly={isViewOnly} value={formState.state} onChange={(e) => handleChange('state', e.target.value)} className="h-12 rounded-xl bg-muted border-slate-100" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Pincode *</Label>
                  <Input readOnly={isViewOnly} value={formState.pincode} onChange={(e) => handleChange('pincode', e.target.value)} className="h-12 rounded-xl bg-muted border-slate-100" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Country</Label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input readOnly={isViewOnly} value={formState.country} onChange={(e) => handleChange('country', e.target.value)} className="h-12 pl-12 rounded-xl bg-muted border-slate-100" />
                  </div>
                </div>
             </div>
          </div>
        </div>
      </ModalForm>

      {/* Subscription Modal */}
      <ModalForm
        open={isSubModalOpen}
        onOpenChange={setIsSubModalOpen}
        title="Subscription History"
        description={`Active and past subscriptions for ${editingHotel?.name}`}
        onSubmit={() => setIsSubModalOpen(false)}
        submitLabel="Close"
      >
        <div className="bg-muted rounded-xl overflow-hidden border border-border">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-card border-b border-border">
              <tr className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                <th className="p-4 border-r">Sub ID</th>
                <th className="p-4 border-r">Plan</th>
                <th className="p-4 border-r">Duration</th>
                <th className="p-4 border-r">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hotelSubs.map(sub => (
                <tr key={sub.id} className="hover:bg-slate-100/50">
                  <td className="p-4 border-r font-mono text-xs">{sub.id}</td>
                  <td className="p-4 border-r font-bold">{sub.planName}</td>
                  <td className="p-4 border-r text-xs text-muted-foreground">{sub.startDate} to {sub.endDate}</td>
                  <td className="p-4 border-r font-bold">₹{sub.amount}</td>
                  <td className="p-4"><StatusBadge status={sub.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ModalForm>

      {/* Login History Modal */}
      <ModalForm
        open={isLoginModalOpen}
        onOpenChange={setIsLoginModalOpen}
        title="Login History"
        description={`Recent authentication events for ${editingHotel?.name}`}
        onSubmit={() => setIsLoginModalOpen(false)}
        submitLabel="Close"
      >
        <div className="bg-muted rounded-xl overflow-hidden border border-border">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-card border-b border-border">
              <tr className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                <th className="p-4 border-r">Time</th>
                <th className="p-4 border-r">User</th>
                <th className="p-4 border-r">IP / Device</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hotelLogins.map(log => (
                <tr key={log.id} className="hover:bg-slate-100/50">
                  <td className="p-4 border-r text-xs text-muted-foreground">{log.time}</td>
                  <td className="p-4 border-r font-bold">{log.user}</td>
                  <td className="p-4 border-r text-xs text-muted-foreground">{log.ip} <br/> {log.device}</td>
                  <td className="p-4">
                    <Badge variant="outline" className={log.status === 'success' ? 'text-emerald-600 bg-emerald-50 border-emerald-200' : 'text-rose-600 bg-rose-50 border-rose-200'}>
                      {log.status.toUpperCase()}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ModalForm>
    </div>
  );
}
