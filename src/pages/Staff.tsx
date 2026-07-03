import { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Users, 
  UserCheck, 
  Clock, 
  IndianRupee, 
  Eye, 
  Pencil, 
  Trash2, 
  CalendarDays, 
  Search, 
  RotateCcw, 
  Download, 
  Upload, 
  Plus, 
  Loader2, 
  Building2, 
  Mail, 
  Phone,
  Briefcase,
  Wallet,
  UserPlus,
  Printer,
  ChevronRight,
  TrendingUp,
  BarChart3,
  Info,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Filter
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getStaff, createStaff, updateStaff, deleteStaff } from '@/services/hotelAdminStaffService';
import { Staff } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn, exportToCSV } from '@/lib/utils';

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [viewingStaff, setViewingStaff] = useState<Staff | null>(null);
  const [staffToDelete, setStaffToDelete] = useState<string | null>(null);
  const { toast } = useToast();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<Partial<Staff>>({
    name: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    shift: 'Morning',
    status: 'active',
    salary: 0,
    joiningDate: new Date().toISOString().split('T')[0],
    gender: 'Male',
    bankName: '',
    accountNumber: ''
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const data = await getStaff();
      setStaff(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch staff data', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredStaff = useMemo(() => {
    let result = staff;
    if (searchTerm) {
      result = result.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (deptFilter !== 'all') {
      result = result.filter(s => s.department === deptFilter);
    }
    if (statusFilter !== 'all') {
      result = result.filter(s => s.status === statusFilter);
    }
    return result;
  }, [searchTerm, deptFilter, statusFilter, staff]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setDeptFilter('all');
    setStatusFilter('all');
  };

  const handleAdd = () => {
    setSelectedStaff(null);
    setFormErrors({});
    setFormData({
      name: '',
      email: '',
      phone: '',
      department: 'Front Office',
      designation: '',
      shift: 'Morning',
      status: 'active',
      salary: 0,
      joiningDate: new Date().toISOString().split('T')[0],
      gender: 'Male'
    });
    setIsModalOpen(true);
  };

  const handleEdit = (s: Staff) => {
    setSelectedStaff(s);
    setFormErrors({});
    setFormData(s);
    setIsModalOpen(true);
  };

  const handleView = (s: Staff) => {
    setViewingStaff(s);
    setIsViewModalOpen(true);
  };

  const handlePrint = () => {
    const staffRows = filteredStaff.map(s => `
      <tr>
        <td>
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border-radius: 8px; background: #f1f5f9; display: flex; align-items: center; justify-center; font-weight: 800; font-size: 12px; color: #6366f1; border: 1px solid #e2e8f0;">
              ${s.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${s.name}</div>
              <div style="font-size: 9px; color: #64748b; font-weight: 600;">ID: ${s.employeeId}</div>
            </div>
          </div>
        </td>
        <td style="font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase;">${s.department}</td>
        <td style="font-weight: 600; color: #475569; font-size: 11px;">${s.designation}</td>
        <td style="font-size: 10px; color: #64748b;">${s.email}<br/>${s.phone}</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${s.status === 'active' ? 'background: #d1fae5; color: #065f46;' : s.status === 'on_leave' ? 'background: #fef3c7; color: #92400e;' : 'background: #fee2e2; color: #991b1b;'}">
            ${s.status.replace('_', ' ')}
          </span>
        </td>
        <td style="text-align: right; font-weight: 800; color: #0f172a;">₹${s.salary.toLocaleString()}</td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Staff Roster Report</title>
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
            <div class="logo"><h1>HotelMind Solutions</h1><p>HR Intelligence Systems</p></div>
            <div class="title"><h2>Personnel Roster Report</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Total Staff</p><h3>${stats.total}</h3></div>
            <div class="stat-card"><p>Active</p><h3 style="color: #059669">${stats.active}</h3></div>
            <div class="stat-card"><p>On Leave</p><h3 style="color: #d97706">${stats.onLeave}</h3></div>
            <div class="stat-card"><p>Departments</p><h3>${stats.departments}</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Personnel</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Connectivity</th>
                <th style="text-align: center;">Status</th>
                <th style="text-align: right;">Monthly Comp</th>
              </tr>
            </thead>
            <tbody>${staffRows}</tbody>
          </table>
          <div class="footer">HotelMind Solutions • Personnel Intelligence Confidential Report • Generated by HMS AI</div>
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
      'Employee ID': s.employeeId,
      'Name': s.name,
      'Email': s.email,
      'Phone': s.phone,
      'Department': s.department,
      'Designation': s.designation,
      'Shift': s.shift,
      'Status': s.status,
      'Salary (₹)': s.salary,
      'Joining Date': s.joiningDate,
      'Gender': s.gender,
      'Bank Name': s.bankName,
      'Account Number': s.accountNumber
    }));
    exportToCSV(exportData, 'Staff_Roster');
    toast({ title: 'Success', description: 'Staff data exported as CSV' });
  };

  const handleDelete = (id: string) => {
    setStaffToDelete(id);
    setIsDeleting(true);
  };

  const confirmDelete = async () => {
    if (!staffToDelete) return;
    try {
      await deleteStaff(staffToDelete);
      toast({ title: 'Success', description: 'Staff record deleted' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete record', variant: 'destructive' });
    } finally {
      setIsDeleting(false);
      setStaffToDelete(null);
    }
  };

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name || !formData.name.trim()) {
      newErrors.name = 'Full Legal Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email || !formData.email.trim()) {
      newErrors.email = 'Secure Email is required';
    } else if (!/^[\w.+-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    if (!formData.phone || !formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be exactly 10 digits';
    }

    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      const firstError = Object.values(newErrors)[0];
      toast({ title: 'Validation Error', description: firstError, variant: 'destructive' });
      return;
    }

    setFormErrors({});
    try {
      if (selectedStaff?.id) {
        await updateStaff(selectedStaff.id, formData);
        toast({ title: 'Success', description: 'Staff updated successfully' });
      } else {
        await createStaff(formData);
        toast({ title: 'Success', description: 'Staff added successfully' });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save staff record', variant: 'destructive' });
    }
  };

  const columns: Column<Staff>[] = [
    {
      key: 'name',
      header: 'Employee Details',
      cell: (s) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12 border-2 border-primary/10 shadow-sm group-hover:scale-110 transition-transform">
            <AvatarImage src={s.avatar} alt={s.name} />
            <AvatarFallback className="bg-primary/5 text-primary font-black">
              {s.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-black text-slate-800 uppercase tracking-tighter leading-none mb-1">{s.name}</p>
            <div className="flex items-center gap-2">
              <span className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded font-black uppercase text-slate-500 tracking-widest">
                {s.employeeId}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{s.designation}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      cell: (s) => (
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
            <Building2 className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-tight">{s.department}</span>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Connectivity',
      cell: (s) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-slate-500 font-bold text-[11px]">
            <Mail className="h-3 w-3 text-primary/60" />
            <span>{s.email}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[10px]">
            <Phone className="h-3 w-3 text-primary/40" />
            <span>{s.phone}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'shift',
      header: 'Work Shift',
      cell: (s) => (
        <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-slate-200 bg-slate-50/50">
          <Clock className="h-2.5 w-2.5 mr-1 text-slate-400" /> {s.shift}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (s) => (
        <StatusBadge 
          status={s.status} 
          variant={s.status === 'active' ? 'success' : s.status === 'on_leave' ? 'warning' : 'destructive'} 
        />
      ),
    },
    {
      key: 'actions',
      header: 'Control',
      cell: (s) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all hover:scale-110" onClick={() => handleView(s)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-amber-600 hover:bg-amber-50 border border-transparent hover:border-amber-100 transition-all hover:scale-110" onClick={() => handleEdit(s)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-all hover:scale-110" onClick={() => handleDelete(s.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-36',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Synchronizing HR Data...</p>
        </div>
      </div>
    );
  }

  const stats = {
    total: staff.length,
    active: staff.filter(s => s.status === 'active').length,
    onLeave: staff.filter(s => s.status === 'on_leave').length,
    newJoinees: staff.filter(s => {
      const joinDate = new Date(s.joiningDate);
      const now = new Date();
      return joinDate > new Date(now.setMonth(now.getMonth() - 1));
    }).length,
    departments: new Set(staff.map(s => s.department)).size
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20 animate-fade-in">
      {/* Premium Glass Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader
          title="Staff / HRMS Intelligence"
          description="Global employee records, workforce distribution and performance tracking terminal."
          icon={Users}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-lg font-black shadow-xl shadow-primary/20 rounded-2xl transition-all active:scale-[0.98]" onClick={handleAdd}>
            <Plus className="w-6 h-6 mr-2" /> Add Staff
          </Button>
          <Button variant="outline" className="h-14 px-6 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-primary hover:text-primary text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handlePrint}>
            <Printer className="w-5 h-5 mr-2" /> Print
          </Button>
        </div>
      </div>

      {/* Workforce Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Personnel', value: stats.total, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50', progress: 100 },
          { label: 'Active Status', value: stats.active, icon: UserCheck, color: 'text-emerald-500', bg: 'bg-emerald-50', progress: (stats.active / stats.total) * 100 },
          { label: 'Operational Leave', value: stats.onLeave, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', progress: (stats.onLeave / stats.total) * 100 },
          { label: 'Fresh Recruits', value: stats.newJoinees, icon: UserPlus, color: 'text-indigo-500', bg: 'bg-indigo-50', progress: (stats.newJoinees / stats.total) * 100 },
          { label: 'Active Sectors', value: stats.departments, icon: Building2, color: 'text-purple-500', bg: 'bg-purple-50', progress: 85 },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
             <CardContent className="p-5">
                <div className={cn("p-2.5 w-10 h-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform", stat.bg)}>
                   <stat.icon className={cn("w-5 h-5", stat.color)} />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                   <h3 className="text-2xl font-black mt-1 text-slate-800">{stat.value}</h3>
                   {stat.progress < 100 && <span className="text-[10px] font-black text-slate-300">/ {stats.total}</span>}
                </div>
                <Progress value={stat.progress} className="h-1 mt-3 bg-slate-100" />
             </CardContent>
          </Card>
        ))}
      </div>

      {/* Advanced Control Console */}
      <div className="space-y-6">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-white/80 backdrop-blur-md border-2 border-white p-1.5 rounded-2xl shadow-xl overflow-x-auto no-scrollbar">
              <Button 
                variant={statusFilter === 'all' ? 'default' : 'ghost'} 
                onClick={() => setStatusFilter('all')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${statusFilter === 'all' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                Full Roster
              </Button>
              {['active', 'on_leave', 'terminated'].map(status => (
                <Button 
                  key={status}
                  variant={statusFilter === status ? 'default' : 'ghost'} 
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 capitalize ${statusFilter === status ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
                >
                  {status.replace('_', ' ')}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-3">
               <div className="relative group">
                  <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                  <Input 
                    placeholder="Search ID or Full Name..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 h-12 w-72 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-primary transition-all font-bold" 
                  />
               </div>
               <Select value={deptFilter} onValueChange={setDeptFilter}>
                  <SelectTrigger className="h-12 w-48 bg-white border-2 border-white rounded-2xl shadow-xl font-bold">
                    <div className="flex items-center gap-2">
                       <Filter className="w-4 h-4 text-slate-400" />
                       <SelectValue placeholder="Department" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-none shadow-2xl">
                    <SelectItem value="all">All Sectors</SelectItem>
                    {Array.from(new Set(staff.map(s => s.department))).map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
               </Select>
               <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl" onClick={handleResetFilters}><RotateCcw className="w-5 h-5" /></Button>
            </div>
         </div>

         <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
            <CardContent className="p-0">
                <DataTable
                  data={filteredStaff}
                  columns={columns}
                  className="border-none"
                />
            </CardContent>
         </Card>
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedStaff ? 'Update Asset Identity' : 'Register Global Personnel'}
        description="Comprehensive workforce record management and security clearance."
        onSubmit={handleSubmit}
        submitLabel={selectedStaff ? 'Update Profile' : 'Authorize Identity'}
        className="max-w-4xl rounded-[2rem]"
      >
        <Tabs defaultValue="personal" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8 bg-muted/50 p-1.5 rounded-2xl h-14">
            <TabsTrigger value="personal" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-lg">Personal Info</TabsTrigger>
            <TabsTrigger value="job" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-lg">Job Details</TabsTrigger>
            <TabsTrigger value="salary" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-lg">Fiscal Data</TabsTrigger>
            <TabsTrigger value="emergency" className="rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-lg">Security</TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Legal Name *</Label>
                <Input 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20)})} 
                  maxLength={20}
                  placeholder="As per official documents" 
                  className={cn("h-12 rounded-xl bg-muted/30", formErrors.name ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-100")} 
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Avatar Vector URL</Label>
                <Input value={formData.avatar} onChange={e => setFormData({...formData, avatar: e.target.value})} placeholder="https://cloud.assets.com/img.png" className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Secure Email *</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input 
                    type="email" 
                    value={formData.email} 
                    onChange={e => setFormData({...formData, email: e.target.value})} 
                    className={cn("h-12 pl-11 rounded-xl bg-muted/30", formErrors.email ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-100")} 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Communication Line</Label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input 
                    value={formData.phone} 
                    onChange={e => setFormData({...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})} 
                    maxLength={10}
                    placeholder="9876543210"
                    className={cn("h-12 pl-11 rounded-xl bg-muted/30", formErrors.phone ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-100")} 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Identity Gender</Label>
                <Select value={formData.gender} onValueChange={val => setFormData({...formData, gender: val})}>
                  <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl">
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Primary Residence</Label>
              <Input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
            </div>
          </TabsContent>

          <TabsContent value="job" className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Operational Sector *</Label>
                <Select value={formData.department} onValueChange={val => setFormData({...formData, department: val})}>
                  <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                    <SelectValue placeholder="Choose Sector" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl">
                    <SelectItem value="Front Office">Front Office</SelectItem>
                    <SelectItem value="Housekeeping">Housekeeping</SelectItem>
                    <SelectItem value="Kitchen">Kitchen</SelectItem>
                    <SelectItem value="Management">Management</SelectItem>
                    <SelectItem value="F&B Service">F&B Service</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Designation Label *</Label>
                <Input value={formData.designation} onChange={e => setFormData({...formData, designation: e.target.value})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Shift Configuration</Label>
                <Select value={formData.shift} onValueChange={val => setFormData({...formData, shift: val})}>
                  <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl">
                    <SelectItem value="Morning">Morning</SelectItem>
                    <SelectItem value="Afternoon">Afternoon</SelectItem>
                    <SelectItem value="Evening">Evening</SelectItem>
                    <SelectItem value="Night">Night</SelectItem>
                    <SelectItem value="General">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Activation Date</Label>
                <Input type="date" value={formData.joiningDate} onChange={e => setFormData({...formData, joiningDate: e.target.value})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Personnel Status</Label>
                <Select value={formData.status} onValueChange={(val: any) => setFormData({...formData, status: val})}>
                  <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="on_leave">On Leave</SelectItem>
                    <SelectItem value="probation">Probation</SelectItem>
                    <SelectItem value="terminated">Terminated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="salary" className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Monthly Basic Comp (₹) *</Label>
                <div className="relative">
                  <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input type="number" value={formData.salary} onChange={e => setFormData({...formData, salary: Number(e.target.value)})} className="h-12 pl-11 rounded-xl bg-muted/30 border-slate-100" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Financial Institution</Label>
                <Input value={formData.bankName} onChange={e => setFormData({...formData, bankName: e.target.value})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Routing Account Number</Label>
                <Input value={formData.accountNumber} onChange={e => setFormData({...formData, accountNumber: e.target.value})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">IFSC / SWIFT Protocol</Label>
                <Input value={formData.ifscCode} onChange={e => setFormData({...formData, ifscCode: e.target.value})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="emergency" className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Backup Contact Name</Label>
                <Input value={formData.emergencyContactName} onChange={e => setFormData({...formData, emergencyContactName: e.target.value})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Backup Phone Line</Label>
                <Input value={formData.emergencyContactPhone} onChange={e => setFormData({...formData, emergencyContactPhone: e.target.value})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-100">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Identity Document Type</Label>
                <Select value={formData.idProofType} onValueChange={val => setFormData({...formData, idProofType: val})}>
                  <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                    <SelectValue placeholder="Select Protocol" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl">
                    <SelectItem value="Passport">Passport</SelectItem>
                    <SelectItem value="Drivers License">Driver's License</SelectItem>
                    <SelectItem value="National ID">Aadhar / National ID</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Document Serial Number</Label>
                <Input value={formData.idProofNumber} onChange={e => setFormData({...formData, idProofNumber: e.target.value})} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </ModalForm>

      {/* Advanced Details Modal (EYE BUTTON) */}
      <ModalForm
        open={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        title="Personnel Diagnostic Report"
        description="Comprehensive workforce profile and behavioral analysis report."
        showFooter={false}
        className="max-w-2xl rounded-[2rem]"
      >
        {viewingStaff && (
          <div className="space-y-8 animate-in fade-in zoom-in duration-300">
            {/* Header Glass Profile */}
            <div className="flex items-center gap-6 p-6 rounded-[2rem] bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl rounded-full -mr-16 -mt-16" />
               <Avatar className="h-24 w-24 rounded-[1.5rem] border-2 border-primary/20 shadow-2xl relative z-10">
                <AvatarImage src={viewingStaff.avatar} alt={viewingStaff.name} />
                <AvatarFallback className="bg-primary/10 text-primary text-3xl font-black">
                  {viewingStaff.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
               </Avatar>
               <div className="flex-1 relative z-10">
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-2xl font-black text-slate-800 tracking-tighter">{viewingStaff.name}</h2>
                    <Badge className="bg-primary text-white font-black text-[9px] px-2 py-0.5 uppercase tracking-widest rounded-full">{viewingStaff.employeeId}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500">
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-tight"><Building2 className="h-3 w-3" /> {viewingStaff.department}</span>
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-tight"><Briefcase className="h-3 w-3" /> {viewingStaff.designation}</span>
                  </div>
               </div>
               <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Status</p>
                  <StatusBadge status={viewingStaff.status} />
               </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               {[
                 { label: 'Work Shift', value: viewingStaff.shift, icon: Clock, color: 'text-blue-500', bg: 'bg-blue-50' },
                 { label: 'Monthly Comp', value: `₹${viewingStaff.salary.toLocaleString()}`, icon: Wallet, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                 { label: 'Activation', value: new Date(viewingStaff.joiningDate).toLocaleDateString(), icon: CalendarDays, color: 'text-amber-500', bg: 'bg-amber-50' },
                 { label: 'Gender Ref', value: viewingStaff.gender, icon: Users, color: 'text-purple-500', bg: 'bg-purple-50' },
               ].map((stat, i) => (
                 <div key={i} className="p-4 rounded-2xl border border-slate-100 bg-muted/20 hover:bg-card transition-all group">
                    <div className={cn("h-8 w-8 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform", stat.bg, stat.color)}>
                      <stat.icon className="h-4 w-4" />
                    </div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
                    <p className="text-sm font-black text-slate-800">{stat.value}</p>
                 </div>
               ))}
            </div>

            {/* Detailed Info Sectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <Card className="border-none shadow-none bg-muted/10 rounded-[1.5rem] p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <h4 className="font-black text-xs uppercase tracking-wider">Communication Matrix</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                       <span className="text-xs text-slate-400 font-bold">Secure Email</span>
                       <span className="text-xs font-black text-slate-700">{viewingStaff.email}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                       <span className="text-xs text-slate-400 font-bold">Mobile Line</span>
                       <span className="text-xs font-black text-slate-700">{viewingStaff.phone}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                       <span className="text-xs text-slate-400 font-bold">Security Clearance</span>
                       <Badge variant="outline" className="text-[9px] font-black text-emerald-500 border-emerald-500/20 bg-emerald-500/5 uppercase">Authorized</Badge>
                    </div>
                  </div>
               </Card>
               <Card className="border-none shadow-none bg-muted/10 rounded-[1.5rem] p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Wallet className="h-4 w-4 text-primary" />
                    <h4 className="font-black text-xs uppercase tracking-wider">Fiscal Node Data</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                       <span className="text-xs text-slate-400 font-bold">Institution</span>
                       <span className="text-xs font-black text-slate-700">{viewingStaff.bankName || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                       <span className="text-xs text-slate-400 font-bold">Acc Pointer</span>
                       <span className="text-xs font-black text-slate-700">{viewingStaff.accountNumber ? `**** ${viewingStaff.accountNumber.slice(-4)}` : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                       <span className="text-xs text-slate-400 font-bold">Payment Frequency</span>
                       <span className="text-xs font-black text-blue-500 uppercase tracking-tighter">MONTHLY (NET-30)</span>
                    </div>
                  </div>
               </Card>
            </div>

            <div className="pt-4 border-t border-slate-100 flex gap-3">
              <Button className="flex-1 h-12 rounded-xl font-black uppercase tracking-widest text-[10px]" variant="outline" onClick={() => setIsViewModalOpen(false)}>
                Terminate Report
              </Button>
              <Button className="flex-1 h-12 rounded-xl font-black uppercase tracking-widest text-[10px]" onClick={() => { setIsViewModalOpen(false); handleEdit(viewingStaff); }}>
                Update Identity
              </Button>
            </div>
          </div>
        )}
      </ModalForm>

      <ConfirmDialog
        open={isDeleting}
        onOpenChange={setIsDeleting}
        title="Revoke Personnel Authorization"
        description="Are you sure you want to remove this entity from the global roster? This architectural change is permanent."
        onConfirm={confirmDelete}
        variant="destructive"
      />
    </div>
  );
}
