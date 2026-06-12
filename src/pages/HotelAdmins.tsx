import { useState, useEffect, useCallback } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Mail, 
  Phone, 
  Building2, 
  UserCog, 
  Loader2, 
  Trash2, 
  Pencil, 
  Plus, 
  Calendar, 
  MapPin, 
  ShieldCheck, 
  Users 
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function HotelAdmins() {
  const [staff, setStaff] = useState<any[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);
  const { toast } = useToast();

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    hotelId: '',
    address: '',
    joiningDate: new Date().toISOString().split('T')[0],
  });

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockHotels = [
        { id: '1', name: 'Grand Plaza Hotel' },
        { id: '2', name: 'Seaside Resort' },
        { id: '3', name: 'Mountain View Lodge' },
        { id: '4', name: 'City Center Inn' },
        { id: '5', name: 'Royal Heritage Palace' },
      ];

      const mockAdmins = [
        { id: 'a1', name: 'Amit Sharma', email: 'amit@grandplaza.com', mobile: '9876543210', staff_code: 'ADM-001', is_active: true, hotelId: '1' },
        { id: 'a2', name: 'Suresh Raina', email: 'suresh@seasideresort.com', mobile: '8765432109', staff_code: 'ADM-002', is_active: true, hotelId: '2' },
        { id: 'a3', name: 'Priya Singh', email: 'priya@mountainview.com', mobile: '7654321098', staff_code: 'ADM-003', is_active: true, hotelId: '3' },
        { id: 'a4', name: 'Vikram Seth', email: 'vikram@cityinn.com', mobile: '6543210987', staff_code: 'ADM-004', is_active: false, hotelId: '4' },
        { id: 'a5', name: 'Ananya Panday', email: 'ananya@royalpalace.com', mobile: '5432109876', staff_code: 'ADM-005', is_active: true, hotelId: '5' },
      ];
      
      setStaff(mockAdmins);
      setHotels(mockHotels);
      setAssignments(mockAdmins.map(a => ({ staff: a.id, hotel: a.hotelId })));
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to fetch administrative data', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const columns: Column<any>[] = [
    {
      key: 'name',
      header: 'Administrator',
      cell: (admin) => (
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center font-black text-primary text-lg">
            {(admin.name || 'U').charAt(0)}
          </div>
          <div>
            <p className="font-black text-foreground leading-none mb-1.5">{admin.name}</p>
            <Badge variant="outline" className="font-mono text-[10px] uppercase border-white/10 text-muted-foreground">
              {admin.staff_code || 'PROVISIONAL'}
            </Badge>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Communication',
      cell: (admin) => (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Mail className="h-3.5 w-3.5 text-muted-foreground" /> {admin.email}
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Phone className="h-3.5 w-3.5 text-muted-foreground/50" /> {admin.mobile || 'N/A'}
          </div>
        </div>
      ),
    },
    {
      key: 'hotel',
      header: 'Assigned Property',
      cell: (admin) => {
        const hotel = hotels.find(h => h.id === admin.hotelId);
        return (
          <div className="flex items-center gap-2 text-primary font-bold bg-primary/5 px-3 py-1.5 rounded-xl border border-primary/10">
            <Building2 className="h-4 w-4" />
            <span className="text-sm">{hotel?.name || 'Unassigned'}</span>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      cell: (admin) => (
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${admin.is_active ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-400'}`} />
          <span className={`text-[10px] font-black uppercase tracking-wider ${admin.is_active ? 'text-emerald-600' : 'text-rose-500'}`}>
            {admin.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (admin) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-primary/10 text-primary" onClick={() => handleEdit(admin)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-rose-500/10 text-rose-500" onClick={() => handleDelete(admin.id!)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const handleAdd = () => {
    setEditingStaff(null);
    setFormState({ 
        name: '', email: '', mobile: '', password: '', 
        hotelId: '', address: '', 
        joiningDate: new Date().toISOString().split('T')[0] 
    });
    setIsModalOpen(true);
  };

  const handleEdit = (admin: any) => {
    setEditingStaff(admin);
    setFormState({
      name: admin.name || '',
      email: admin.email || '',
      mobile: admin.mobile || '',
      password: '',
      hotelId: admin.hotelId || '',
      address: admin.address || '',
      joiningDate: admin.joiningDate || new Date().toISOString().split('T')[0],
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to revoke this administrator access?')) return;
    setStaff(prev => prev.filter(s => s.id !== id));
    toast({ title: 'Access Revoked', description: 'Administrator profile removed.' });
  };

  const handleSubmit = async () => {
    if (!formState.email || !formState.name || (!editingStaff && !formState.hotelId)) {
      toast({ title: 'Missing Info', description: 'Please complete required fields (*)', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newAdmin = {
      id: editingStaff ? editingStaff.id : Math.random().toString(36).substr(2, 9),
      ...formState,
      is_active: editingStaff ? editingStaff.is_active : true,
      staff_code: editingStaff ? editingStaff.staff_code : `ADM-${Math.floor(Math.random() * 900) + 100}`
    };

    if (editingStaff) {
      setStaff(prev => prev.map(s => s.id === editingStaff.id ? newAdmin : s));
      toast({ title: 'Profile Updated' });
    } else {
      setStaff(prev => [newAdmin, ...prev]);
      toast({ title: 'Onboarding Successful', description: 'Hotel Admin account and permissions created.' });
    }

    setIsSubmitting(false);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8 p-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">Hotel Administrators</h1>
          <p className="text-muted-foreground font-medium text-lg">Manage unified onboarding for your property network.</p>
        </div>
        <Button onClick={handleAdd} className="h-14 px-8 rounded-2xl font-black text-lg shadow-xl hover:scale-105 transition-all">
          <Plus className="mr-2 h-6 w-6" />
          Onboard New Admin
        </Button>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Network Admins" value={staff.length} icon={<UserCog />} color="indigo" />
        <StatCard title="Active Assignments" value={staff.filter(s => s.is_active).length} icon={<ShieldCheck />} color="emerald" />
        <StatCard title="Properties Covered" value={hotels.length} icon={<Building2 />} color="blue" />
      </motion.div>

      <Card className="border-white/10 shadow-2xl rounded-[2rem] overflow-hidden bg-card">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-40 gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground animate-pulse">Syncing User Directory...</p>
            </div>
          ) : (
            <DataTable data={staff} columns={columns} />
          )}
        </CardContent>
      </Card>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingStaff ? "Update Administrator" : "Unified Admin Onboarding"}
        description="This atomic request creates a User Account, Staff Profile, and Branch Assignment."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-8 py-4">
          <div className="space-y-6">
             <div className="flex items-center gap-3 border-b border-white/5 pb-3">
                <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-primary/10 text-primary font-black text-xs">01</span>
                <h3 className="font-black text-foreground text-sm uppercase tracking-tight">Account Credentials</h3>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Name *</Label>
                  <Input value={formState.name} onChange={(e) => setFormState({...formState, name: e.target.value})} className="h-12 rounded-xl bg-muted/50 border-white/5" placeholder="e.g. Suresh Raina" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Login Email *</Label>
                  <Input type="email" value={formState.email} onChange={(e) => setFormState({...formState, email: e.target.value})} className="h-12 rounded-xl bg-muted/50 border-white/5" placeholder="suresh.hotel@example.com" />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Mobile Number *</Label>
                  <Input value={formState.mobile} onChange={(e) => setFormState({...formState, mobile: e.target.value})} className="h-12 rounded-xl bg-muted/50 border-white/5" placeholder="9876543210" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Password</Label>
                  <Input type="password" value={formState.password} onChange={(e) => setFormState({...formState, password: e.target.value})} className="h-12 rounded-xl bg-muted/50 border-white/5" placeholder="Default: SecurePassword123" />
                </div>
             </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-3">
              <span className="flex items-center justify-center h-8 w-8 rounded-xl bg-emerald-500/10 text-emerald-500 font-black text-xs">02</span>
              <h3 className="font-black text-foreground text-sm uppercase tracking-tight">Branch Assignment</h3>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Select Hotel Branch *</Label>
              <Select value={formState.hotelId} onValueChange={(val) => setFormState({...formState, hotelId: val})}>
                <SelectTrigger className="h-12 rounded-xl bg-muted/50 border-white/5">
                  <SelectValue placeholder="Search and choose branch" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl shadow-2xl border-white/5">
                  {hotels.map((h) => <SelectItem key={h.id} value={h.id} className="rounded-xl my-1">{h.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Joining Date</Label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input type="date" value={formState.joiningDate} onChange={(e) => setFormState({...formState, joiningDate: e.target.value})} className="h-12 pl-12 rounded-xl bg-muted/50 border-white/5" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">On-site Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input value={formState.address} onChange={(e) => setFormState({...formState, address: e.target.value})} className="h-12 pl-12 rounded-xl bg-muted/50 border-white/5" placeholder="e.g. Mumbai Main Branch" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
