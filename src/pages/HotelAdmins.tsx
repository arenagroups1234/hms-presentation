import { useState, useEffect, useCallback, useMemo } from 'react';
import { ModalForm } from '@/components/common/ModalForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, 
  Trash2, 
  Pencil, 
  Plus, 
  Eye,
  RefreshCw,
  Search,
  MapPin,
  Mail,
  Phone,
  User as UserIcon,
  Calendar,
  ShieldCheck,
  Download,
  Building2,
  Printer
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn, exportToCSV } from '@/lib/utils';

export default function HotelAdmins() {
  const [staff, setStaff] = useState<any[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);
  const [viewingStaff, setViewingStaff] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    hotelId: '',
    role: 'Staff',
    city: '',
    state: '',
    address: '',
    status: 'Active',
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
        { id: 'ADM-101', name: 'Amit Sharma', email: 'amit@grandplaza.com', mobile: '9876543210', role: 'Admin', city: 'Mumbai', state: 'Maharashtra', status: 'Active', created_on: '2023-01-15', hotelId: '1' },
        { id: 'ADM-102', name: 'Suresh Raina', email: 'suresh@seasideresort.com', mobile: '8765432109', role: 'Manager', city: 'Panaji', state: 'Goa', status: 'Active', created_on: '2023-03-20', hotelId: '2' },
        { id: 'ADM-103', name: 'Priya Singh', email: 'priya@mountainview.com', mobile: '7654321098', role: 'Receptionist', city: 'Shimla', state: 'HP', status: 'Active', created_on: '2023-06-10', hotelId: '3' },
        { id: 'ADM-104', name: 'Vikram Seth', email: 'vikram@cityinn.com', mobile: '6543210987', role: 'Staff', city: 'Delhi', state: 'Delhi', status: 'Inactive', created_on: '2024-01-05', hotelId: '4' },
        { id: 'ADM-105', name: 'Ananya Panday', email: 'ananya@royalpalace.com', mobile: '5432109876', role: 'Admin', city: 'Jaipur', state: 'Rajasthan', status: 'Active', created_on: '2023-05-15', hotelId: '5' },
      ];
      
      setStaff(mockAdmins);
      setHotels(mockHotels);
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to fetch administrator data', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredStaff = useMemo(() => {
    return staff.filter(s => 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.role.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [staff, searchTerm]);

  const handlePrintReport = () => {
    if (filteredStaff.length === 0) {
      toast({ title: 'No data to print', variant: 'destructive' });
      return;
    }

    const staffRows = filteredStaff.map((s, index) => `
      <tr>
        <td style="text-align: center; font-weight: 800; color: #94a3b8;">${index + 1}</td>
        <td>
          <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${s.name}</div>
          <div style="font-size: 9px; color: #64748b; font-weight: 600;">ID: ${s.id}</div>
        </td>
        <td style="font-weight: 600; color: #475569; font-size: 11px;">${s.email}<br/><span style="font-size: 9px; color: #94a3b8;">${s.mobile}</span></td>
        <td>
          <div style="font-weight: 700; color: #475569; text-transform: uppercase; font-size: 10px;">${s.role}</div>
          <div style="font-size: 9px; color: #6366f1; font-weight: 800; text-transform: uppercase;">${hotels.find(h => h.id === s.hotelId)?.name || 'No Hotel'}</div>
        </td>
        <td style="font-weight: 700; color: #475569; font-size: 10px; text-transform: uppercase;">${s.city}, ${s.state}</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${s.status === 'Active' ? 'background: #d1fae5; color: #065f46;' : 'background: #fee2e2; color: #991b1b;'}">
            ${s.status}
          </span>
        </td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Hotel Personnel Intelligence Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body { font-family: 'Outfit', sans-serif; color: #1e293b; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo h1 { font-size: 22px; font-weight: 900; color: #0f172a; margin: 0; text-transform: uppercase; letter-spacing: -0.5px; }
            .logo p { font-size: 10px; font-weight: 700; color: #94a3b8; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title h2 { font-size: 18px; font-weight: 800; color: #10b981; margin: 0; text-transform: uppercase; text-align: right; }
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
            <div class="logo"><h1>NP Digital Solutions</h1><p>Administrative Resource Systems</p></div>
            <div class="title"><h2>Global Staff Report</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Total Personnel</p><h3>${filteredStaff.length}</h3></div>
            <div class="stat-card"><p>Active Nodes</p><h3 style="color: #059669">${filteredStaff.filter(s => s.status === 'Active').length}</h3></div>
            <div class="stat-card"><p>Admin Tier</p><h3 style="color: #2563eb">${filteredStaff.filter(s => s.role === 'Admin').length}</h3></div>
            <div class="stat-card"><p>System Status</p><h3 style="color: #10b981">SECURE</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th style="text-align: center;">S.No</th>
                <th>Staff Identity</th>
                <th>Communication</th>
                <th>Role & Assignment</th>
                <th>Current Station</th>
                <th style="text-align: center;">Auth Status</th>
              </tr>
            </thead>
            <tbody>${staffRows}</tbody>
          </table>
          <div class="footer">NP Digital Solutions • Personnel Audit Confidential Report • Generated by HMS AI</div>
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
    const exportData = filteredStaff.map(s => ({
      'Staff ID': s.id,
      'Name': s.name,
      'Email': s.email,
      'Mobile': s.mobile,
      'Role': s.role,
      'Hotel': hotels.find(h => h.id === s.hotelId)?.name || 'N/A',
      'City': s.city,
      'State': s.state,
      'Status': s.status,
      'Created On': s.created_on
    }));
    exportToCSV(exportData, 'Hotel_Personnel');
    toast({ title: 'Success', description: 'Personnel data exported as CSV' });
  };

  const handleAdd = () => {
    setEditingStaff(null);
    setFormState({ 
        name: '', email: '', mobile: '', password: '', 
        hotelId: '', role: 'Staff', city: '', state: '', 
        address: '', status: 'Active',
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
      role: admin.role || 'Staff',
      city: admin.city || '',
      state: admin.state || '',
      address: admin.address || '',
      status: admin.status || 'Active',
      joiningDate: admin.created_on || new Date().toISOString().split('T')[0],
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    setStaff(prev => prev.filter(s => s.id !== id));
    toast({ title: 'User Deleted', description: 'Administrator profile removed successfully.' });
  };

  const handleUpdateAction = (admin: any) => {
    const newStatus = admin.status === 'Active' ? 'Inactive' : 'Active';
    setStaff(prev => prev.map(s => s.id === admin.id ? { ...s, status: newStatus } : s));
    toast({ title: 'Status Updated', description: `${admin.name} is now ${newStatus}.` });
  };

  const handleView = (admin: any) => {
    setViewingStaff(admin);
    setIsViewModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!formState.email || !formState.name) {
      toast({ title: 'Missing Info', description: 'Please complete required fields.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    const newAdmin = {
      id: editingStaff ? editingStaff.id : `ADM-${Math.floor(Math.random() * 900) + 100}`,
      name: formState.name,
      email: formState.email,
      mobile: formState.mobile,
      role: formState.role,
      city: formState.city,
      state: formState.state,
      status: formState.status,
      created_on: editingStaff ? editingStaff.created_on : new Date().toISOString().split('T')[0],
      hotelId: formState.hotelId
    };

    if (editingStaff) {
      setStaff(prev => prev.map(s => s.id === editingStaff.id ? newAdmin : s));
      toast({ title: 'Profile Updated' });
    } else {
      setStaff(prev => [newAdmin, ...prev]);
      toast({ title: 'User Added Successfully' });
    }

    setIsSubmitting(false);
    setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-background p-3 sm:p-6">
      {/* Top Header Section */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 bg-card p-4 rounded-xl shadow-sm border border-border">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search..." 
            className="pl-10 h-10 bg-muted border-border rounded-lg focus:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Button onClick={handleExport} variant="outline" className="flex-1 sm:flex-none h-10 px-6 rounded-lg font-bold gap-2 border-border hover:bg-muted text-emerald-600 border-emerald-200 bg-emerald-50/50">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" onClick={handlePrintReport} className="flex-1 sm:flex-none h-10 px-6 rounded-lg font-bold gap-2 border-border hover:bg-muted">
            <Printer className="h-4 w-4" />
            Print Report
          </Button>
          <Button onClick={handleAdd} className="flex-1 sm:flex-none h-10 px-6 rounded-lg font-bold gap-2 shadow-sm">
            <Plus className="h-4 w-4" />
            Add User
          </Button>
        </div>
      </div>

      {/* Stacked Admin Management UI */}
      <div className="space-y-3">
        {/* Table Header (Hidden on Mobile, Visible on Desktop for alignment) */}
        <div className="hidden lg:grid grid-cols-12 px-6 py-3 bg-muted border border-border rounded-t-xl text-[11px] font-black text-muted-foreground uppercase tracking-wider items-center">
          <div className="col-span-1">S.No</div>
          <div className="col-span-2">User Details</div>
          <div className="col-span-3">Contact & Identification</div>
          <div className="col-span-2">Role & Location</div>
          <div className="col-span-1">Status</div>
          <div className="col-span-1">Created</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {isLoading ? (
          <div className="bg-card p-20 rounded-xl border border-border text-center">
             <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Synchronizing Directory...</span>
              </div>
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="bg-card p-20 rounded-xl border border-border text-center text-muted-foreground font-medium">
            No users found matching your search.
          </div>
        ) : (
          filteredStaff.map((admin, index) => (
            <div key={admin.id} className="bg-card p-4 lg:p-6 rounded-xl border border-border shadow-sm hover:shadow-md hover:border-primary/20 transition-all group animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="lg:grid lg:grid-cols-12 flex flex-col gap-4 items-center">
                
                {/* S.No & ID */}
                <div className="col-span-1 flex flex-row lg:flex-col items-center lg:items-start gap-2 lg:gap-1 w-full lg:w-auto border-b lg:border-none pb-2 lg:pb-0 border-border">
                  <span className="bg-muted text-muted-foreground text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center">{index + 1}</span>
                  <span className="font-mono text-[10px] font-bold text-primary bg-primary/5 px-1.5 py-0.5 rounded">{admin.id}</span>
                </div>

                {/* Name & Email (Stacked) */}
                <div className="col-span-2 flex flex-col w-full text-center lg:text-left">
                  <span className="font-black text-foreground leading-tight truncate">{admin.name}</span>
                  <span className="text-xs text-muted-foreground truncate mt-0.5">{admin.email}</span>
                </div>

                {/* Role, Hotel & Mobile */}
                <div className="col-span-3 flex flex-col w-full text-center lg:text-left gap-1">
                  <div className="flex flex-wrap lg:flex-nowrap items-center justify-center lg:justify-start gap-2">
                    <Badge variant="outline" className="bg-primary/5 border-primary/10 text-primary font-black px-2 py-0.5 rounded text-[10px] uppercase">
                      {admin.role}
                    </Badge>
                    <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100 flex items-center gap-1">
                      <Building2 className="h-2.5 w-2.5" />
                      {hotels.find(h => h.id === admin.hotelId)?.name || 'No Hotel'}
                    </span>
                  </div>
                  <div className="flex items-center justify-center lg:justify-start gap-1.5 text-muted-foreground mt-1">
                    <Phone className="h-3 w-3" />
                    <span className="text-xs font-bold">{admin.mobile}</span>
                  </div>
                </div>

                {/* Location (Stacked) */}
                <div className="col-span-2 flex flex-col items-center lg:items-start w-full">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="h-3 w-3 text-red-400" />
                    <span className="text-xs font-bold">{admin.city}</span>
                  </div>
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider ml-4">{admin.state}</span>
                </div>

                {/* Status */}
                <div className="col-span-1 flex justify-center w-full">
                  <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${admin.status === 'Active' ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-500 dark:text-red-400'}`}>
                    <div className={`h-1.5 w-1.5 rounded-full ${admin.status === 'Active' ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="text-[10px] font-black uppercase">{admin.status}</span>
                  </div>
                </div>

                {/* Date */}
                <div className="col-span-1 flex flex-col items-center lg:items-start w-full">
                  <span className="text-[10px] font-black text-muted-foreground uppercase">Created On</span>
                  <span className="text-xs font-bold text-muted-foreground">{admin.created_on}</span>
                </div>

                {/* Actions (Consolidated) */}
                <div className="col-span-2 flex justify-center lg:justify-end gap-1.5 w-full pt-3 lg:pt-0 border-t lg:border-none border-border">
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors" title="View Profile" onClick={() => handleView(admin)}>
                    <Eye className="h-4.5 w-4.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg text-muted-foreground hover:text-blue-600 hover:bg-blue-500/10 transition-colors" title="Edit Data" onClick={() => handleEdit(admin)}>
                    <Pencil className="h-4.5 w-4.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-500/10 transition-colors" title="Delete User" onClick={() => handleDelete(admin.id)}>
                    <Trash2 className="h-4.5 w-4.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg text-muted-foreground hover:text-amber-600 hover:bg-amber-500/10 transition-colors" title="Update Status" onClick={() => handleUpdateAction(admin)}>
                    <RefreshCw className="h-4.5 w-4.5" />
                  </Button>
                </div>

              </div>
            </div>
          ))
        )}
      </div>

      {/* View Detail Modal */}
      <ModalForm
        open={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        title="Administrative Profile"
        description="Complete overview of system user."
        onSubmit={() => setIsViewModalOpen(false)}
        submitLabel="Close Overview"
      >
        {viewingStaff && (
          <div className="space-y-6 py-4">
            <div className="flex items-center gap-4 bg-muted p-6 rounded-2xl border border-border">
              <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground text-2xl font-black shadow-lg shadow-primary/20">
                {viewingStaff.name.charAt(0)}
              </div>
              <div className="flex flex-col">
                <h3 className="text-xl font-black text-foreground">{viewingStaff.name}</h3>
                <Badge className="w-fit font-black mt-1">{viewingStaff.role}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><Mail className="h-4 w-4" /></div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-muted-foreground">Email Address</span>
                    <span className="text-sm font-bold text-foreground">{viewingStaff.email}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500"><Phone className="h-4 w-4" /></div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-muted-foreground">Mobile Connection</span>
                    <span className="text-sm font-bold text-foreground">{viewingStaff.mobile}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-red-500/10 rounded-lg text-red-500"><MapPin className="h-4 w-4" /></div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-muted-foreground">Current Station</span>
                    <span className="text-sm font-bold text-foreground">{viewingStaff.city}, {viewingStaff.state}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500"><Calendar className="h-4 w-4" /></div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-muted-foreground">Registration Date</span>
                    <span className="text-sm font-bold text-foreground">{viewingStaff.created_on}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-muted rounded-xl border border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <span className="text-sm font-bold text-foreground">Security Clearance</span>
              </div>
              <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full">Authorized</span>
            </div>
          </div>
        )}
      </ModalForm>

      {/* Modal Form for Add/Edit */}
      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingStaff ? "Update User" : "Add New Hotel User"}
        description="Fill in the staff details below."
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Full Name</Label>
              <Input value={formState.name} onChange={(e) => setFormState({...formState, name: e.target.value})} placeholder="e.g. John Doe" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Email Address</Label>
              <Input type="email" value={formState.email} onChange={(e) => setFormState({...formState, email: e.target.value})} placeholder="user@hotel.com" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Mobile Number</Label>
              <Input value={formState.mobile} onChange={(e) => setFormState({...formState, mobile: e.target.value})} placeholder="9876543210" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Password</Label>
              <Input type="password" value={formState.password} onChange={(e) => setFormState({...formState, password: e.target.value})} placeholder={editingStaff ? "Leave blank to keep same" : "Default: Hotel@123"} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Role</Label>
              <Select value={formState.role} onValueChange={(val) => setFormState({...formState, role: val})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="Manager">Manager</SelectItem>
                  <SelectItem value="Receptionist">Receptionist</SelectItem>
                  <SelectItem value="Staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Assigned Hotel</Label>
              <Select value={formState.hotelId} onValueChange={(val) => setFormState({...formState, hotelId: val})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Hotel" />
                </SelectTrigger>
                <SelectContent>
                  {hotels.map((h) => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">City</Label>
              <Input value={formState.city} onChange={(e) => setFormState({...formState, city: e.target.value})} placeholder="City name" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">State</Label>
              <Input value={formState.state} onChange={(e) => setFormState({...formState, state: e.target.value})} placeholder="State name" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Status</Label>
            <Select value={formState.status} onValueChange={(val) => setFormState({...formState, status: val})}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
