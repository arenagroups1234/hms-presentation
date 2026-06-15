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
  UserCheck, 
  UserX, 
  Clock, 
  Calendar, 
  Search, 
  RotateCcw, 
  Download, 
  Printer, 
  Plus, 
  Loader2, 
  LogIn, 
  LogOut, 
  Users, 
  History,
  Timer,
  Building2,
  Briefcase
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getAttendance, markAttendance, updateAttendance } from '@/services/attendanceService';
import { Attendance } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AttendancePage() {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [filteredAttendance, setFilteredAttendance] = useState<Attendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const data = await getAttendance();
      setAttendance(data);
      setFilteredAttendance(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch attendance records', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let result = attendance;
    if (searchTerm) {
      result = result.filter(a => 
        a.staffName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        a.staffId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (deptFilter !== 'all') {
      result = result.filter(a => a.department === deptFilter);
    }
    if (statusFilter !== 'all') {
      result = result.filter(a => a.status === statusFilter);
    }
    if (dateFilter) {
      result = result.filter(a => a.date === dateFilter);
    }
    setFilteredAttendance(result);
  }, [searchTerm, deptFilter, statusFilter, dateFilter, attendance]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setDeptFilter('all');
    setStatusFilter('all');
    setDateFilter(new Date().toISOString().split('T')[0]);
  };

  const handleMarkAttendance = () => {
    setIsModalOpen(true);
  };

  const columns: Column<Attendance>[] = [
    {
      key: 'staffName',
      header: 'Employee',
      cell: (a) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20">
            {a.staffName.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <p className="font-bold text-foreground/90">{a.staffName}</p>
            <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono uppercase text-muted-foreground tracking-tighter">
              {a.staffId}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      cell: (a) => (
        <div className="flex items-center gap-2">
          <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm">{a.department || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'checkIn',
      header: 'Check In',
      cell: (a) => (
        <div className="flex items-center gap-2 text-emerald-600 font-medium">
          <LogIn className="h-3.5 w-3.5" />
          <span>{a.checkIn || '--:--'}</span>
        </div>
      ),
    },
    {
      key: 'checkOut',
      header: 'Check Out',
      cell: (a) => (
        <div className="flex items-center gap-2 text-rose-500 font-medium">
          <LogOut className="h-3.5 w-3.5" />
          <span>{a.checkOut || '--:--'}</span>
        </div>
      ),
    },
    {
      key: 'workingHours',
      header: 'Working Hours',
      cell: (a) => (
        <div className="flex items-center gap-2">
          <Timer className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="font-semibold">{a.workingHours || 0} hrs</span>
          {a.overtime && a.overtime > 0 ? (
            <span className="text-[10px] text-emerald-500 bg-emerald-500/10 px-1 rounded">+{a.overtime} OT</span>
          ) : null}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (a) => {
        const variantMap: Record<string, 'success' | 'warning' | 'destructive' | 'info' | 'secondary'> = {
          present: 'success',
          late: 'warning',
          absent: 'destructive',
          half_day: 'info',
          on_leave: 'secondary'
        };
        return <StatusBadge status={a.status.replace('_', ' ')} variant={variantMap[a.status] || 'secondary'} />;
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (a) => (
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10">
            <Calendar className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10">
            <History className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-24',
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
    total: attendance.length,
    present: attendance.filter(a => a.status === 'present').length,
    late: attendance.filter(a => a.status === 'late').length,
    absent: attendance.filter(a => a.status === 'absent').length,
    onLeave: attendance.filter(a => a.status === 'on_leave').length,
    halfDay: attendance.filter(a => a.status === 'half_day').length,
  };

  return (
    <div className="space-y-8 pb-10">
      <PageHeader
        title="Attendance Management"
        description="Daily staff presence and working hours tracking"
        action={{ label: 'Mark Attendance', onClick: handleMarkAttendance, icon: <Plus className="h-4 w-4 mr-2" /> }}
      >
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9 shadow-sm">
            <Download className="h-4 w-4 mr-2" /> Export
          </Button>
          <Button variant="outline" size="sm" className="h-9 shadow-sm">
            <Printer className="h-4 w-4 mr-2" /> Print
          </Button>
        </div>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
        <StatCard
          title="Present Today"
          value={stats.present}
          icon={<UserCheck className="h-6 w-6 text-emerald-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Late Arrival"
          value={stats.late}
          icon={<Clock className="h-6 w-6 text-amber-500" />}
          variant="warning"
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Absent"
          value={stats.absent}
          icon={<UserX className="h-6 w-6 text-rose-500" />}
          variant="destructive"
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Half Day"
          value={stats.halfDay}
          icon={<Timer className="h-6 w-6 text-blue-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="On Leave"
          value={stats.onLeave}
          icon={<Calendar className="h-6 w-6 text-purple-500" />}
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
                placeholder="Search by Employee Name or ID..." 
                className="pl-10 h-11 bg-background/50 border-muted-foreground/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Input 
                type="date" 
                className="h-11 bg-background/50 border-muted-foreground/20"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
            <div>
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger className="h-11 bg-background/50 border-muted-foreground/20">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {Array.from(new Set(attendance.map(a => a.department))).filter(Boolean).map(dept => (
                    <SelectItem key={dept} value={dept!}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" className="h-11 border-dashed" onClick={handleResetFilters}>
              <RotateCcw className="h-4 w-4 mr-2" /> Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="bg-card rounded-2xl shadow-xl border-none overflow-hidden glassmorphism">
        <DataTable
          data={filteredAttendance}
          columns={columns}
          className="border-none"
        />
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Mark Attendance"
        description="Manually update employee attendance record"
        onSubmit={() => {
          toast({ title: 'Success', description: 'Attendance marked successfully' });
          setIsModalOpen(false);
          fetchData();
        }}
        submitLabel="Confirm Entry"
      >
        <div className="grid gap-6 py-4">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Select Employee</Label>
              <Select>
                <SelectTrigger className="h-10 bg-muted/30">
                  <SelectValue placeholder="Choose employee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EMP-001">John Doe (EMP-001)</SelectItem>
                  <SelectItem value="EMP-002">Sarah Smith (EMP-002)</SelectItem>
                  <SelectItem value="EMP-003">Mike Johnson (EMP-003)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Date</Label>
                <Input type="date" defaultValue={new Date().toISOString().split('T')[0]} className="h-10 bg-muted/30" />
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select defaultValue="present">
                  <SelectTrigger className="h-10 bg-muted/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                    <SelectItem value="late">Late</SelectItem>
                    <SelectItem value="half_day">Half Day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Check-In Time</Label>
                <Input type="time" className="h-10 bg-muted/30" />
              </div>
              <div className="space-y-1.5">
                <Label>Check-Out Time</Label>
                <Input type="time" className="h-10 bg-muted/30" />
              </div>
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
