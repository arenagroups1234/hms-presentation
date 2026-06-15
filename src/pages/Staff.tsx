import { useState, useEffect } from 'react';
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
  UserPlus
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getStaff, createStaff, updateStaff, deleteStaff } from '@/services/hotelAdminStaffService';
import { Staff } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [filteredStaff, setFilteredStaff] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [staffToDelete, setStaffToDelete] = useState<string | null>(null);
  const { toast } = useToast();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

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
      setFilteredStaff(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch staff data', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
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
    setFilteredStaff(result);
  }, [searchTerm, deptFilter, statusFilter, staff]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setDeptFilter('all');
    setStatusFilter('all');
  };

  const handleAdd = () => {
    setSelectedStaff(null);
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
    setFormData(s);
    setIsModalOpen(true);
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
          <Avatar className="h-10 w-10 border border-primary/10">
            <AvatarImage src={s.avatar} alt={s.name} />
            <AvatarFallback className="bg-primary/5 text-primary font-bold">
              {s.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-bold text-foreground/90">{s.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono uppercase text-muted-foreground tracking-tighter">
                {s.employeeId}
              </span>
              <span className="text-xs text-muted-foreground">{s.designation}</span>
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
          <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm">{s.department}</span>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact Info',
      cell: (s) => (
        <div className="space-y-0.5 text-[13px]">
          <div className="flex items-center gap-1.5 text-foreground/80">
            <Mail className="h-3 w-3 text-muted-foreground" />
            <span>{s.email}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Phone className="h-3 w-3" />
            <span>{s.phone}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'shift',
      header: 'Shift',
      cell: (s) => (
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm capitalize">{s.shift}</span>
        </div>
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
      header: 'Actions',
      cell: (s) => (
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10">
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10" onClick={() => handleEdit(s)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(s.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-32',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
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
    <div className="space-y-8 pb-10">
      <PageHeader
        title="Staff / HRMS Management"
        description="Centralized employee records and work assignments"
        action={{ label: 'Add Staff', onClick: handleAdd, icon: <Plus className="h-4 w-4 mr-2" /> }}
      >
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9 shadow-sm">
            <Download className="h-4 w-4 mr-2" /> Export
          </Button>
          <Button variant="outline" size="sm" className="h-9 shadow-sm">
            <Upload className="h-4 w-4 mr-2" /> Import
          </Button>
        </div>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
        <StatCard
          title="Total Staff"
          value={stats.total}
          icon={<Users className="h-6 w-6 text-primary" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Active Staff"
          value={stats.active}
          icon={<UserCheck className="h-6 w-6 text-emerald-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="On Leave"
          value={stats.onLeave}
          icon={<Clock className="h-6 w-6 text-amber-500" />}
          variant="warning"
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="New Joinees"
          value={stats.newJoinees}
          icon={<UserPlus className="h-6 w-6 text-blue-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Departments"
          value={stats.departments}
          icon={<Building2 className="h-6 w-6 text-purple-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
      </div>

      {/* Advanced Filters */}
      <Card className="border-none shadow-sm bg-card/50 backdrop-blur-md">
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-5">
            <div className="relative col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search by Name or Employee ID..." 
                className="pl-10 h-11 bg-background/50 border-muted-foreground/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger className="h-11 bg-background/50 border-muted-foreground/20">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {Array.from(new Set(staff.map(s => s.department))).map(dept => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-11 bg-background/50 border-muted-foreground/20">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="on_leave">On Leave</SelectItem>
                  <SelectItem value="terminated">Terminated</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" className="h-11 border-dashed" onClick={handleResetFilters}>
              <RotateCcw className="h-4 w-4 mr-2" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="bg-card rounded-2xl shadow-xl border-none overflow-hidden glassmorphism">
        <DataTable
          data={filteredStaff}
          columns={columns}
          className="border-none"
        />
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedStaff ? 'Edit Staff Profile' : 'Register New Staff'}
        description="Comprehensive employee record management"
        onSubmit={handleSubmit}
        submitLabel={selectedStaff ? 'Update Profile' : 'Register Employee'}
        className="max-w-4xl"
      >
        <Tabs defaultValue="personal" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="personal">Personal Info</TabsTrigger>
            <TabsTrigger value="job">Job Details</TabsTrigger>
            <TabsTrigger value="salary">Salary & Bank</TabsTrigger>
            <TabsTrigger value="emergency">Emergency</TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Full legal name" className="h-10 bg-muted/30" />
              </div>
              <div className="space-y-1.5">
                <Label>Profile Image URL</Label>
                <Input value={formData.avatar} onChange={e => setFormData({...formData, avatar: e.target.value})} placeholder="https://..." className="h-10 bg-muted/30" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="email@hotel.com" className="h-10 bg-muted/30" />
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+1 555-0100" className="h-10 bg-muted/30" />
              </div>
              <div className="space-y-1.5">
                <Label>Gender</Label>
                <Select value={formData.gender} onValueChange={val => setFormData({...formData, gender: val})}>
                  <SelectTrigger className="h-10 bg-muted/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Permanent Address</Label>
              <Input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Street, City, State, ZIP" className="h-10 bg-muted/30" />
            </div>
          </TabsContent>

          <TabsContent value="job" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Department</Label>
                <Select value={formData.department} onValueChange={val => setFormData({...formData, department: val})}>
                  <SelectTrigger className="h-10 bg-muted/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Front Office">Front Office</SelectItem>
                    <SelectItem value="Housekeeping">Housekeeping</SelectItem>
                    <SelectItem value="Kitchen">Kitchen</SelectItem>
                    <SelectItem value="Management">Management</SelectItem>
                    <SelectItem value="F&B Service">F&B Service</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Designation</Label>
                <Input value={formData.designation} onChange={e => setFormData({...formData, designation: e.target.value})} placeholder="e.g., Senior Receptionist" className="h-10 bg-muted/30" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Shift Assignment</Label>
                <Select value={formData.shift} onValueChange={val => setFormData({...formData, shift: val})}>
                  <SelectTrigger className="h-10 bg-muted/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Morning">Morning</SelectItem>
                    <SelectItem value="Afternoon">Afternoon</SelectItem>
                    <SelectItem value="Evening">Evening</SelectItem>
                    <SelectItem value="Night">Night</SelectItem>
                    <SelectItem value="General">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Joining Date</Label>
                <Input type="date" value={formData.joiningDate} onChange={e => setFormData({...formData, joiningDate: e.target.value})} className="h-10 bg-muted/30" />
              </div>
              <div className="space-y-1.5">
                <Label>Employment Status</Label>
                <Select value={formData.status} onValueChange={(val: any) => setFormData({...formData, status: val})}>
                  <SelectTrigger className="h-10 bg-muted/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="on_leave">On Leave</SelectItem>
                    <SelectItem value="probation">Probation</SelectItem>
                    <SelectItem value="terminated">Terminated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="salary" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Monthly Basic Salary (USD)</Label>
                <div className="relative">
                  <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input type="number" value={formData.salary} onChange={e => setFormData({...formData, salary: Number(e.target.value)})} className="h-10 pl-9 bg-muted/30" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Bank Name</Label>
                <Input value={formData.bankName} onChange={e => setFormData({...formData, bankName: e.target.value})} placeholder="e.g., Bank of America" className="h-10 bg-muted/30" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Account Number</Label>
                <Input value={formData.accountNumber} onChange={e => setFormData({...formData, accountNumber: e.target.value})} placeholder="XXXX XXXX XXXX XXXX" className="h-10 bg-muted/30" />
              </div>
              <div className="space-y-1.5">
                <Label>IFSC / SWIFT Code</Label>
                <Input value={formData.ifscCode} onChange={e => setFormData({...formData, ifscCode: e.target.value})} placeholder="BOFAUS3N" className="h-10 bg-muted/30" />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="emergency" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Contact Name</Label>
                <Input value={formData.emergencyContactName} onChange={e => setFormData({...formData, emergencyContactName: e.target.value})} placeholder="Primary emergency contact" className="h-10 bg-muted/30" />
              </div>
              <div className="space-y-1.5">
                <Label>Emergency Phone</Label>
                <Input value={formData.emergencyContactPhone} onChange={e => setFormData({...formData, emergencyContactPhone: e.target.value})} placeholder="+1 555-0100" className="h-10 bg-muted/30" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="space-y-1.5">
                <Label>ID Proof Type</Label>
                <Select value={formData.idProofType} onValueChange={val => setFormData({...formData, idProofType: val})}>
                  <SelectTrigger className="h-10 bg-muted/30">
                    <SelectValue placeholder="Select ID Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Passport">Passport</SelectItem>
                    <SelectItem value="Drivers License">Driver's License</SelectItem>
                    <SelectItem value="National ID">National ID Card</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>ID Document Number</Label>
                <Input value={formData.idProofNumber} onChange={e => setFormData({...formData, idProofNumber: e.target.value})} placeholder="ID Number" className="h-10 bg-muted/30" />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </ModalForm>

      <ConfirmDialog
        open={isDeleting}
        onOpenChange={setIsDeleting}
        title="Delete Staff Record"
        description="Are you sure you want to remove this employee from your records? This action cannot be undone and will delete all associated data."
        onConfirm={confirmDelete}
        variant="destructive"
      />
    </div>
  );
}
