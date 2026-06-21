import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ModalForm } from '@/components/common/ModalForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
  UserX, 
  Pencil, 
  Plus, 
  Eye,
  RefreshCw,
  Search,Smartphone ,X,
  MapPin,
  Mail,
  Phone,
  User as UserIcon,
  Calendar,
  ShieldCheck,
  Download,
  Building2,
  Printer,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Filter
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn, exportToCSV } from '@/lib/utils';

export default function HotelAdmins() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [staff, setStaff] = useState<any[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);
  const [viewingStaff, setViewingStaff] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'All');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const { toast } = useToast();

  useEffect(() => {
    const status = searchParams.get('status');
    if (status) {
      setStatusFilter(status);
    }
  }, [searchParams]);

  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  // ... rest of the component state ...
  const [selectedAdminForPermission, setSelectedAdminForPermission] = useState<any | null>(null);
  const [deviceRequests, setDeviceRequests] = useState<Record<string, any[]>>({
    '129706': [
      { id: 'dev-1', deviceName: 'Chrome - Windows 11', ipAddress: '192.168.1.52', status: 'Approved', timestamp: '2026-06-17 10:30 AM' },
      { id: 'dev-2', deviceName: 'Safari - iPhone 15', ipAddress: '103.45.12.8', status: 'Pending', timestamp: '2026-06-17 08:45 PM' }
    ],
    '129705': [
      { id: 'dev-3', deviceName: 'Firefox - Ubuntu', ipAddress: '192.168.1.77', status: 'Approved', timestamp: '2026-06-17 11:15 AM' },
      { id: 'dev-4', deviceName: 'Chrome - Android', ipAddress: '103.45.12.19', status: 'Pending', timestamp: '2026-06-17 09:02 PM' }
    ],
    '129704': [
      { id: 'dev-5', deviceName: 'Chrome - macOS', ipAddress: '192.168.1.91', status: 'Approved', timestamp: '2026-06-17 12:00 PM' }
    ]
  });

  const handleOpenLoginPermission = (admin: any) => {
    setSelectedAdminForPermission(admin);
    setIsPermissionModalOpen(true);
  };

  const handleApproveDevice = (userId: string, requestId: string) => {
    setDeviceRequests(prev => {
      const userDevices = prev[userId] || [];
      // Revoke any currently approved device to satisfy "one active login limit"
      const updatedDevices = userDevices.map(d => {
        if (d.status === 'Approved') {
          return { ...d, status: 'Revoked' };
        }
        if (d.id === requestId) {
          return { ...d, status: 'Approved' };
        }
        return d;
      });
      return { ...prev, [userId]: updatedDevices };
    });
    
    // Also toggle the wifiStatus and hasDevice flags in user list for simulation
    setStaff(prev => prev.map(s => s.id === userId ? { ...s, hasDevice: true, wifiStatus: 'green' } : s));
    
    toast({
      title: 'Device Approved',
      description: 'Login request accepted. Simulataneous active login limit enforced by revoking other sessions.',
    });
  };

  const handleRejectDevice = (userId: string, requestId: string) => {
    setDeviceRequests(prev => {
      const userDevices = prev[userId] || [];
      const updatedDevices = userDevices.filter(d => d.id !== requestId);
      return { ...prev, [userId]: updatedDevices };
    });
    toast({
      title: 'Device Rejected',
      description: 'The login request has been declined.',
      variant: 'destructive',
    });
  };

  const handleRevokeDevice = (userId: string, requestId: string) => {
    setDeviceRequests(prev => {
      const userDevices = prev[userId] || [];
      const updatedDevices = userDevices.map(d => {
        if (d.id === requestId) {
          return { ...d, status: 'Revoked' };
        }
        return d;
      });
      return { ...prev, [userId]: updatedDevices };
    });
    
    // Toggle user flags
    setStaff(prev => prev.map(s => s.id === userId ? { ...s, hasDevice: false, wifiStatus: 'red' } : s));
    
    toast({
      title: 'Device Access Revoked',
      description: 'This device is no longer authorized to log in.',
    });
  };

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
        { id: 'ER8616TD', name: 'TD Associates' },
        { id: 'ER1430C.', name: 'C.DHARMARAJ' },
        { id: 'ER3033CA', name: 'CSSPL' },
        { id: 'ER5107Ba', name: 'Baba Sidhnath Repo Agency' },
        { id: 'ER8108KR', name: 'KRISHNA SERVICES' },
        { id: 'ER9917GO', name: 'GOLDY ASSOCIATES' },
        { id: 'ER7389Sa', name: 'Sai Enterprise' },
        { id: 'ER4855SR', name: 'SRIDEVI ENTERPRISES' }
      ];

      const mockAdmins = [
        { id: '129706', name: 'Kapil Kumar', email: 'ranakapilrana381@gmail.com', mobile: '9109707828', role: 'repoagent', city: 'Ghaziabad', state: 'Uttar pradesh', status: 'Active', created_on: '2026-06-16', hotelId: 'ER8616TD', otpVerified: true, hasDevice: false, wifiStatus: 'green' },
        { id: '129705', name: 'kishor', email: 'kishore@gmail.com', mobile: '7200717995', role: 'repoagent', city: 'Dindivanam', state: 'Tamil Nadu', status: 'Active', created_on: '2026-06-16', hotelId: 'ER1430C.', otpVerified: true, hasDevice: false, wifiStatus: 'red' },
        { id: '129704', name: "mahesh\nveeru", email: 'goolimahesh9@gmail.com', mobile: '8867676226', role: 'repoagent', city: 'mysore', state: 'karanataka', status: 'Active', created_on: '2026-06-16', hotelId: 'ER3033CA', otpVerified: true, hasDevice: true, wifiStatus: 'red' },
        { id: '129703', name: "Manish\nkumar", email: 'manishkumar697585@gmail.com', mobile: '8789291159', role: 'repoagent', city: 'gaya', state: 'bihar', status: 'Active', created_on: '2026-06-16', hotelId: 'ER5107Ba', otpVerified: true, hasDevice: true, wifiStatus: 'red' },
        { id: '129702', name: 'sujet', email: 'aujeetk6566@gmail.com', mobile: '9044449324', role: 'repoagent', city: 'Malihabad', state: 'Uttar Pradesh', status: 'Active', created_on: '2026-06-16', hotelId: 'ER8108KR', otpVerified: false, hasDevice: false, wifiStatus: 'red' },
        { id: '129701', name: 'shivaja veeru', email: 'gowdsg777@gmail.com', mobile: '9902168083', role: 'repoagent', city: 'hunasur', state: 'karanataka', status: 'Active', created_on: '2026-06-16', hotelId: 'ER3033CA', otpVerified: true, hasDevice: true, wifiStatus: 'red' },
        { id: '129700', name: 'Shoyebali', email: 'fr90924@gmail.com', mobile: '7300693735', role: 'officestaff', city: 'Hapur', state: 'Uttar pradesh', status: 'Active', created_on: '2026-06-16', hotelId: 'ER8616TD', otpVerified: true, hasDevice: false, wifiStatus: 'green' },
        { id: '129699', name: 'badal Anwar', email: 'badlkewatbalkewat9@gmail.com', mobile: '6350169508', role: 'repoagent', city: 'Bundi', state: 'Rajasthan', status: 'Active', created_on: '2026-06-16', hotelId: 'ER9917GO', otpVerified: true, hasDevice: true, wifiStatus: 'red' },
        { id: '129698', name: "Naresh\nKumar", email: 'nareshkmr669@gmail.com', mobile: '9080304085', role: 'repoagent', city: 'Coimbatore', state: 'Tamilnadu', status: 'Active', created_on: '2026-06-16', hotelId: 'ER7389Sa', otpVerified: true, hasDevice: true, wifiStatus: 'red' },
        { id: '129697', name: 'INAYATH', email: 'inayathhospet@gmail.com', mobile: '9731132455', role: 'repoagent', city: 'Hospet', state: 'karnaataka', status: 'Active', created_on: '2026-06-16', hotelId: 'ER4855SR', otpVerified: true, hasDevice: true, wifiStatus: 'red' }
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
    return staff.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.role.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [staff, searchTerm, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, filteredStaff.length);
  const paginatedStaff = useMemo(() => {
    return filteredStaff.slice(startIndex, endIndex);
  }, [filteredStaff, startIndex, endIndex]);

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

  const handleSuspend = async (id: string) => {
    if (!window.confirm('Are you sure you want to suspend this user?')) return;
    setStaff(prev => prev.map(s => s.id === id ? { ...s, status: s.status === 'Suspended' ? 'Active' : 'Suspended' } : s));
    toast({ title: 'Status Updated', description: 'User account status has been toggled.' });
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
      id: editingStaff ? editingStaff.id : (staff.length > 0 ? (Math.max(...staff.map(s => parseInt(s.id) || 0)) + 1).toString() : '129707'),
      name: formState.name,
      email: formState.email,
      mobile: formState.mobile,
      role: formState.role,
      city: formState.city,
      state: formState.state,
      status: formState.status,
      created_on: editingStaff ? editingStaff.created_on : new Date().toISOString().split('T')[0],
      hotelId: formState.hotelId,
      otpVerified: editingStaff ? editingStaff.otpVerified : true,
      hasDevice: editingStaff ? (editingStaff.hasDevice ?? false) : false,
      wifiStatus: editingStaff ? (editingStaff.wifiStatus ?? 'red') : 'red'
    };

    if (editingStaff) {
      setStaff(prev => prev.map(s => s.id === editingStaff.id ? newAdmin : s));
      toast({ title: 'Profile Updated' });
    } else {
      setStaff(prev => [...prev, newAdmin]);
      toast({ title: 'User Added Successfully' });
    }

    setIsSubmitting(false);
    setIsModalOpen(false);
  };

  if (isModalOpen) {
    return (
      <div className="space-y-6 p-4 sm:p-6  bg-blue-100 dark:bg-slate-950/50 min-h-screen animate-fade-in">
        <div className="flex items-center gap-4 bg-white p-4 rounded-xl border-b border-slate-100 mb-6">
          <Button variant="ghost" size="icon" onClick={() => setIsModalOpen(false)} className="rounded-full h-10 w-10 border border-slate-200">
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
              {editingStaff ? "Update User" : "Add New Hotel User"}
            </h1>
            <p className="text-slate-500 text-xs font-semibold">Enter details of the administrative staff node.</p>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-slate-200 shadow-sm p-8 space-y-4 max-w-4xl">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</Label>
              <Input value={formState.name} onChange={(e) => setFormState({...formState, name: e.target.value})} placeholder="e.g. John Doe" className="bg-white border-slate-200 h-11 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</Label>
              <Input type="email" value={formState.email} onChange={(e) => setFormState({...formState, email: e.target.value})} placeholder="user@hotel.com" className="bg-white border-slate-200 h-11 rounded-xl" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Mobile Number</Label>
              <Input value={formState.mobile} onChange={(e) => setFormState({...formState, mobile: e.target.value})} placeholder="9876543210" className="bg-white border-slate-200 h-11 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Password</Label>
              <Input type="password" value={formState.password} onChange={(e) => setFormState({...formState, password: e.target.value})} placeholder={editingStaff ? "Leave blank to keep same" : "Default: Hotel@123"} className="bg-white border-slate-200 h-11 rounded-xl" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Role</Label>
              <Select value={formState.role} onValueChange={(val) => setFormState({...formState, role: val})}>
                <SelectTrigger className="bg-white border-slate-200 h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="Admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Assigned Hotel</Label>
              <Select value={formState.hotelId} onValueChange={(val) => setFormState({...formState, hotelId: val})}>
                <SelectTrigger className="bg-white border-slate-200 h-11 rounded-xl">
                  <SelectValue placeholder="Select Hotel" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {hotels.map((h) => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">City</Label>
              <Input value={formState.city} onChange={(e) => setFormState({...formState, city: e.target.value})} placeholder="City name" className="bg-white border-slate-200 h-11 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">State</Label>
              <Input value={formState.state} onChange={(e) => setFormState({...formState, state: e.target.value})} placeholder="State name" className="bg-white border-slate-200 h-11 rounded-xl" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Status</Label>
            <Select value={formState.status} onValueChange={(val) => setFormState({...formState, status: val})}>
              <SelectTrigger className="bg-white border-slate-200 h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
            <Button 
              onClick={handleSubmit} 
              disabled={isSubmitting}
              className="bg-[#2d2d2d] hover:bg-[#3d3d3d] text-white font-bold rounded-xl px-8 h-11 text-sm shadow-md animate-none"
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
            <Button 
              variant="outline"
              onClick={() => setIsModalOpen(false)} 
              disabled={isSubmitting}
              className="bg-white hover:bg-slate-50 border border-slate-200 rounded-xl px-8 h-11 text-sm"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in  bg-blue-100 dark:bg-slate-950/50  min-h-screen">
      {/* Title Header Section */}
      <div className="flex items-center bg-white justify-between p-4 rounded-xl">
        <div className="flex items-center gap-2 text-slate-800">
          <span className="text-lg">👤</span>
          <h1 className="text-xl font-black uppercase tracking-tight">User List</h1>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Button variant="outline" onClick={handleExport} className="h-8 px-4 rounded font-medium text-xs border-slate-200 hover:bg-slate-50 gap-1.5 bg-white">
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={handlePrintReport} className="h-8 px-4 rounded font-medium text-xs border-slate-200 hover:bg-slate-50 gap-1.5 bg-white">
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </Button>
          <Button onClick={handleAdd} className="h-8 px-4 bg-[#2d2d2d] hover:bg-[#3d3d3d] text-white rounded font-medium text-xs transition-all">
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add User
          </Button>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="w-full max-w-[280px]">
          <Input 
            placeholder="Search by name, email, or role..." 
            className="h-9 bg-white border-slate-300 rounded focus:ring-1 focus:ring-slate-400 text-sm font-normal py-1 px-3 shadow-none focus-visible:ring-0"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-[180px]">
          <Select value={statusFilter} onValueChange={(val) => {
            setStatusFilter(val);
            setSearchParams({ status: val });
          }}>
            <SelectTrigger className="h-9 bg-white border-slate-300 rounded focus:ring-1 focus:ring-slate-400 text-sm font-normal py-1 px-3 shadow-none focus-visible:ring-0">
              <div className="flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-slate-500" />
                <SelectValue placeholder="Status Filter" />
              </div>
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-40 bg-white rounded-lg border border-slate-100">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-white rounded-lg overflow-hidden border border-slate-200 shadow-none">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-white text-slate-700 text-xs font-semibold text-left border-b border-slate-200">
                  <th className="px-3 py-3 w-12 text-left">S.No</th>
                  <th className="px-3 py-3 w-16 text-left">Id</th>
                  <th className="px-3 py-3">Name</th>
                  <th className="px-3 py-3">Email</th>
                  <th className="px-3 py-3">Role</th>
                  <th className="px-3 py-3">City</th>
                  <th className="px-3 py-3">State</th>
                  <th className="px-3 py-3">Mobile</th>
                  <th className="px-2 py-3 text-center w-14">OTP</th>
                  <th className="px-3 py-3 text-center w-20">Status</th>
                  <th className="px-3 py-3 w-24">Created On</th>
                  <th className="px-3 py-3 w-52 text-left">Actions</th>
                  <th className="px-4 py-3 text-left"></th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {paginatedStaff.length === 0 ? (
                  <tr>
                    <td colSpan={13} className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs bg-white">
                      No user records found.
                    </td>
                  </tr>
                ) : (
                  paginatedStaff.map((admin, index) => {
                    const hotel = hotels.find(h => h.id === admin.hotelId);
                    const formattedDate = admin.created_on 
                      ? `${new Date(admin.created_on).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })},\n${new Date(admin.created_on).getFullYear()}` 
                      : 'N/A';
                    return (
                      <tr 
                        key={admin.id} 
                        className={cn(
                          "border-b border-slate-100 transition-colors text-slate-700 text-xs bg-white hover:bg-white"
                        )}
                      >
                        <td className="px-3 py-4 text-left font-normal text-slate-500 bg-white">
                          {startIndex + index + 1}
                        </td>
                        <td className="px-3 py-4 text-left font-normal text-slate-500 bg-white">
                          {admin.id}
                        </td>
                        <td className="px-3 py-4 text-left font-normal text-slate-800 whitespace-pre-line leading-tight bg-white">
                          {admin.name}
                        </td>
                        <td className="px-3 py-4 text-left font-normal text-slate-500 truncate max-w-[180px] bg-white" title={admin.email}>
                          {admin.email}
                        </td>
                        <td className="px-3 py-4 text-left font-normal text-slate-500 bg-white">
                          {admin.role}
                        </td>
                        <td className="px-3 py-4 text-left font-normal text-slate-500 bg-white">
                          {admin.city}
                        </td>
                        <td className="px-3 py-4 text-left font-normal text-slate-500 bg-white">
                          {admin.state}
                        </td>
                        <td className="px-3 py-4 text-left font-normal text-slate-500 bg-white">
                          {admin.mobile}
                        </td>
                        <td className="px-2 py-4 text-center bg-white">
                          <div className={cn(
                            "w-4 h-5 border-2 rounded mx-auto flex items-center justify-center bg-white",
                            admin.otpVerified !== false ? "border-green-500 text-green-500" : "border-rose-500 text-rose-500"
                          )}>
                            <div className={cn(
                              "w-1 h-2 rounded-xs",
                              admin.otpVerified !== false ? "bg-green-500" : "bg-rose-500"
                            )} />
                          </div>
                        </td>
                        <td className="px-3 py-4 text-center bg-white">
                          <span className={cn(
                            "px-2.5 py-0.5 rounded-full text-xs font-semibold text-white inline-block",
                            admin.status === 'Active' ? "bg-emerald-500" : 
                            admin.status === 'Suspended' ? "bg-rose-500" : "bg-slate-400"
                          )}>
                            {admin.status}
                          </span>
                        </td>
                        <td className="px-3 py-4 text-left text-slate-500 whitespace-pre-line leading-tight bg-white">
                          {formattedDate}
                        </td>
                        <td className="px-3 py-4 bg-white">
                          <div className="flex items-center justify-start gap-1">
                            {/* Update Status icon button */}
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 p-0"
                              onClick={() => handleUpdateAction(admin)}
                              title="Toggle Status"
                            >
                              <RefreshCw className="h-4.5 w-4.5" />
                            </Button>
                            {/* View Details icon button */}
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-0"
                              onClick={() => handleView(admin)}
                              title="View Profile Details"
                            >
                              <Eye className="h-4.5 w-4.5" />
                            </Button>
                            {/* Login Permissions icon button */}
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 p-0"
                              onClick={() => handleOpenLoginPermission(admin)}
                              title="Login Permissions"
                            >
                              <Smartphone className="h-4.5 w-4.5" />
                            </Button>
                            {/* Edit Pencil icon button */}
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded text-amber-600 hover:text-amber-700 hover:bg-amber-50 p-0"
                              onClick={() => handleEdit(admin)}
                              title="Edit"
                            >
                              <Pencil className="h-4.5 w-4.5" />
                            </Button>
                            {/* Suspend icon button */}
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded text-rose-600 hover:text-rose-700 hover:bg-rose-50 p-0"
                              onClick={() => handleSuspend(admin.id)}
                              title="Suspend / Reactivate"
                            >
                              <UserX className="h-4.5 w-4.5" />
                            </Button>
                            {/* Clear placeholder icon button */}
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded text-slate-500 hover:text-slate-600 hover:bg-slate-100 p-0"
                              onClick={() => {}}
                              title="Clear"
                            >
                              <X className="h-4.5 w-4.5" />
                            </Button>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-left font-normal text-slate-700 bg-white">
                          {hotel ? `${hotel.name} (${hotel.id})` : 'N/A'}
                        </td>
                      </tr>
                    );
                  })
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
                {filteredStaff.length === 0 ? "0-0 of 0" : `${startIndex + 1}-${endIndex} of ${filteredStaff.length}`}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 p-0 text-slate-600 hover:bg-white hover:text-slate-900 border border-slate-200 rounded disabled:opacity-40 bg-white"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(1)}
                  title="First Page"
                >
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 p-0 text-slate-600 hover:bg-white hover:text-slate-900 border border-slate-200 rounded disabled:opacity-40 bg-white"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  title="Previous Page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 p-0 text-slate-600 hover:bg-white hover:text-slate-900 border border-slate-200 rounded disabled:opacity-40 bg-white"
                  disabled={endIndex >= filteredStaff.length}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  title="Next Page"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 p-0 text-slate-600 hover:bg-white hover:text-slate-900 border border-slate-200 rounded disabled:opacity-40 bg-white"
                  disabled={endIndex >= filteredStaff.length}
                  onClick={() => setCurrentPage(Math.ceil(filteredStaff.length / rowsPerPage))}
                  title="Last Page"
                >
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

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
          <div className="space-y-6 py-4 bg-white">
            <div className="flex items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100">
              <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground text-2xl font-black shadow-lg shadow-primary/20">
                {viewingStaff.name.charAt(0)}
              </div>
              <div className="flex flex-col">
                <h3 className="text-xl font-black text-foreground uppercase tracking-tight">{viewingStaff.name}</h3>
                <Badge className="w-fit font-black mt-1 uppercase tracking-widest text-[9px] bg-indigo-50 text-indigo-600 border-indigo-100">{viewingStaff.role}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><Mail className="h-4 w-4" /></div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Email Address</span>
                    <span className="text-sm font-bold text-foreground">{viewingStaff.email}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500"><Phone className="h-4 w-4" /></div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Mobile Connection</span>
                    <span className="text-sm font-bold text-foreground">{viewingStaff.mobile}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-red-500/10 rounded-lg text-red-500"><MapPin className="h-4 w-4" /></div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Current Station</span>
                    <span className="text-sm font-bold text-foreground">{viewingStaff.city}, {viewingStaff.state}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500"><Calendar className="h-4 w-4" /></div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Registration Date</span>
                    <span className="text-sm font-bold text-foreground">{viewingStaff.created_on}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <span className="text-sm font-bold text-foreground">Security Clearance</span>
              </div>
              <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full">Authorized</span>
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
        <div className="space-y-4 py-2 bg-white">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</Label>
              <Input value={formState.name} onChange={(e) => setFormState({...formState, name: e.target.value})} placeholder="e.g. John Doe" className="bg-white border-slate-100 h-11 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</Label>
              <Input type="email" value={formState.email} onChange={(e) => setFormState({...formState, email: e.target.value})} placeholder="user@hotel.com" className="bg-white border-slate-100 h-11 rounded-xl" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Mobile Number</Label>
              <Input value={formState.mobile} onChange={(e) => setFormState({...formState, mobile: e.target.value})} placeholder="9876543210" className="bg-white border-slate-100 h-11 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Password</Label>
              <Input type="password" value={formState.password} onChange={(e) => setFormState({...formState, password: e.target.value})} placeholder={editingStaff ? "Leave blank to keep same" : "Default: Hotel@123"} className="bg-white border-slate-100 h-11 rounded-xl" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Role</Label>
              <Select value={formState.role} onValueChange={(val) => setFormState({...formState, role: val})}>
                <SelectTrigger className="bg-white border-slate-100 h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="Admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Assigned Hotel</Label>
              <Select value={formState.hotelId} onValueChange={(val) => setFormState({...formState, hotelId: val})}>
                <SelectTrigger className="bg-white border-slate-100 h-11 rounded-xl">
                  <SelectValue placeholder="Select Hotel" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {hotels.map((h) => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">City</Label>
              <Input value={formState.city} onChange={(e) => setFormState({...formState, city: e.target.value})} placeholder="City name" className="bg-white border-slate-100 h-11 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">State</Label>
              <Input value={formState.state} onChange={(e) => setFormState({...formState, state: e.target.value})} placeholder="State name" className="bg-white border-slate-100 h-11 rounded-xl" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Status</Label>
            <Select value={formState.status} onValueChange={(val) => setFormState({...formState, status: val})}>
              <SelectTrigger className="bg-white border-slate-100 h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </ModalForm>

      {/* Device Login Authorization Dialog */}
      <Dialog open={isPermissionModalOpen} onOpenChange={setIsPermissionModalOpen}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden bg-white rounded-lg border border-slate-200 shadow-2xl">
          <DialogHeader className="p-6 pb-2 border-b bg-white flex flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase tracking-tight text-slate-800">
              <Smartphone className="h-5 w-5 text-slate-700" />
              <span>Device Login Authorization</span>
            </DialogTitle>
          </DialogHeader>

          <div className="p-6 space-y-6 bg-white">
            {selectedAdminForPermission && (
              <>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-white border border-slate-100">
                  <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center font-black text-slate-700 text-sm">
                    {selectedAdminForPermission.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-black text-slate-800 text-sm uppercase tracking-tight">{selectedAdminForPermission.name}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedAdminForPermission.email} • ID: {selectedAdminForPermission.id}</p>
                  </div>
                </div>

                {/* Policy Banner */}
                <div className="p-3.5 rounded-lg bg-white border border-amber-200 text-amber-800 text-[10px] font-bold uppercase tracking-widest flex items-start gap-2.5">
                  <span className="text-base">⚠️</span>
                  <div>
                    <span className="font-black">Simultaneous Login Restriction:</span> Only one active device is permitted. Approving a new login request will automatically revoke access for any currently authorized device to prevent concurrent sessions.
                  </div>
                </div>

                {/* 1. Active Approved Devices */}
                <div className="space-y-3">
                  <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Active Authorized Device</h5>
                  {(() => {
                    const devices = deviceRequests[selectedAdminForPermission.id] || [];
                    const activeDevice = devices.find(d => d.status === 'Approved');
                    if (!activeDevice) {
                      return (
                        <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                          No active authorized devices. User is currently logged out.
                        </div>
                      );
                    }
                    return (
                      <div className="flex items-center justify-between p-4 rounded-xl border border-emerald-100 bg-white">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                            <Smartphone className="h-4.5 w-4.5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-slate-800 text-sm uppercase tracking-tight">{activeDevice.deviceName}</span>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[9px] font-black uppercase tracking-wider">Active</span>
                            </div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">IP: {activeDevice.ipAddress} • Approved: {activeDevice.timestamp}</p>
                          </div>
                        </div>
                        <Button 
                          onClick={() => handleRevokeDevice(selectedAdminForPermission.id, activeDevice.id)}
                          variant="ghost" 
                          className="h-8 px-3 rounded text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-100 font-black text-[10px] uppercase tracking-widest"
                        >
                          Revoke Access
                        </Button>
                      </div>
                    );
                  })()}
                </div>

                {/* 2. Pending Authentication Requests */}
                <div className="space-y-3">
                  <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Pending Login Requests</h5>
                  {(() => {
                    const devices = deviceRequests[selectedAdminForPermission.id] || [];
                    const pendingDevices = devices.filter(d => d.status === 'Pending');
                    if (pendingDevices.length === 0) {
                      return (
                        <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                          No pending authorization requests.
                        </div>
                      );
                    }
                    return (
                      <div className="space-y-2">
                        {pendingDevices.map(d => (
                          <div key={d.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-lg bg-slate-50 flex items-center justify-center text-slate-500">
                                <Smartphone className="h-4.5 w-4.5" />
                              </div>
                              <div>
                                <span className="font-black text-slate-800 text-sm uppercase tracking-tight">{d.deviceName}</span>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">IP: {d.ipAddress} • Requested: {d.timestamp}</p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                onClick={() => handleApproveDevice(selectedAdminForPermission.id, d.id)}
                                className="h-8 px-4 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] uppercase tracking-widest border-none"
                              >
                                Accept
                              </Button>
                              <Button 
                                onClick={() => handleRejectDevice(selectedAdminForPermission.id, d.id)}
                                variant="ghost" 
                                className="h-8 px-3 rounded text-slate-600 hover:text-slate-700 hover:bg-white border border-slate-200 font-black text-[10px] uppercase tracking-widest"
                              >
                                Reject
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* 3. History of Deauthorized Devices */}
                <div className="space-y-3">
                  <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-300">Authorization History</h5>
                  {(() => {
                    const devices = deviceRequests[selectedAdminForPermission.id] || [];
                    const historyDevices = devices.filter(d => d.status === 'Revoked');
                    if (historyDevices.length === 0) {
                      return null;
                    }
                    return (
                      <div className="max-h-[120px] overflow-y-auto space-y-1.5 border rounded-lg p-2.5 bg-white">
                        {historyDevices.map(d => (
                          <div key={d.id} className="flex items-center justify-between text-[10px] text-slate-400 py-1 font-bold uppercase tracking-widest">
                            <span className="font-black text-slate-500">{d.deviceName} ({d.ipAddress})</span>
                            <span className="text-[9px] uppercase font-black text-slate-300">Revoked / Logged Out</span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </>
            )}

            {/* Footer Buttons */}
            <div className="flex justify-end pt-4 border-t border-slate-100 bg-white">
              <Button 
                onClick={() => setIsPermissionModalOpen(false)}
                className="bg-slate-900 hover:bg-black text-white font-black uppercase tracking-widest rounded-xl px-8 py-2 h-11 text-[10px] min-w-[120px] flex items-center justify-center border-none shadow-xl shadow-slate-200"
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
