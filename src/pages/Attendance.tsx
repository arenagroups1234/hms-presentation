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
  Briefcase,
  Eye,
  Filter,
  CheckCircle2,
  AlertCircle,
  TrendingUp
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getAttendance, markAttendance, updateAttendance } from '@/services/attendanceService';
import { Attendance } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn, exportToCSV } from '@/lib/utils';

export default function AttendancePage() {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingAttendance, setViewingAttendance] = useState<Attendance | null>(null);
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
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch attendance records', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredAttendance = useMemo(() => {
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
    return result;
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

  const handlePrint = () => {
    if (filteredAttendance.length === 0) {
      toast({ title: 'No data to print', variant: 'destructive' });
      return;
    }

    const attendanceRows = filteredAttendance.map(a => `
      <tr>
        <td>
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border-radius: 8px; background: #f1f5f9; display: flex; align-items: center; justify-center; font-weight: 800; font-size: 12px; color: #10b981; border: 1px solid #e2e8f0;">
              ${a.staffName.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${a.staffName}</div>
              <div style="font-size: 9px; color: #64748b; font-weight: 600;">ID: ${a.staffId}</div>
            </div>
          </div>
        </td>
        <td style="font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase;">${a.department || 'GENERAL'}</td>
        <td style="font-weight: 800; color: #059669; font-size: 11px;">${a.checkIn || '--:--'}</td>
        <td style="font-weight: 800; color: #dc2626; font-size: 11px;">${a.checkOut || '--:--'}</td>
        <td style="text-align: center; font-weight: 800; color: #0f172a;">${a.workingHours} hrs</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${a.status === 'present' ? 'background: #d1fae5; color: #065f46;' : a.status === 'late' ? 'background: #fef3c7; color: #92400e;' : 'background: #fee2e2; color: #991b1b;'}">
            ${a.status.replace('_', ' ')}
          </span>
        </td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Attendance Pulse Report</title>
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
            <div class="logo"><h1>NP Digital Solutions</h1><p>Workforce Access Intelligence</p></div>
            <div class="title"><h2>Daily Attendance Report</h2><p>${dateFilter || new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Total Personnel</p><h3>${stats.total}</h3></div>
            <div class="stat-card"><p>Present</p><h3 style="color: #059669">${stats.present}</h3></div>
            <div class="stat-card"><p>Absent</p><h3 style="color: #dc2626">${stats.absent}</h3></div>
            <div class="stat-card"><p>On Leave</p><h3 style="color: #d97706">${stats.onLeave}</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Personnel Asset</th>
                <th>Operational Sector</th>
                <th>Entry Time</th>
                <th>Exit Time</th>
                <th style="text-align: center;">Pulse Duration</th>
                <th style="text-align: center;">Live Status</th>
              </tr>
            </thead>
            <tbody>${attendanceRows}</tbody>
          </table>
          <div class="footer">NP Digital Solutions • Personnel Access Confidential Audit • Generated by HMS AI</div>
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
    const exportData = filteredAttendance.map(a => ({
      'Staff ID': a.staffId,
      'Staff Name': a.staffName,
      'Department': a.department,
      'Date': a.date,
      'Check In': a.checkIn,
      'Check Out': a.checkOut,
      'Working Hours': a.workingHours,
      'Overtime': a.overtime,
      'Status': a.status
    }));
    exportToCSV(exportData, 'Attendance_Log');
    toast({ title: 'Success', description: 'Attendance log exported as CSV' });
  };

  const handleView = (a: Attendance) => {
    setViewingAttendance(a);
    setIsViewModalOpen(true);
  };

  const columns: Column<Attendance>[] = [
    {
      key: 'staffName',
      header: 'Employee Node',
      cell: (a) => (
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-primary/5 flex items-center justify-center text-primary font-black border border-primary/20 group-hover:scale-110 transition-transform shadow-sm">
            {a.staffName.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <p className="font-black text-slate-800 uppercase tracking-tighter leading-none mb-1">{a.staffName}</p>
            <span className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded font-black uppercase text-slate-500 tracking-widest">
              {a.staffId}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Sector',
      cell: (a) => (
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
            <Building2 className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-tight">{a.department || 'GENERAL'}</span>
        </div>
      ),
    },
    {
      key: 'checkIn',
      header: 'Access Entry',
      cell: (a) => (
        <div className="flex items-center gap-2 text-emerald-600 font-black text-xs">
          <LogIn className="h-3.5 w-3.5" />
          <span>{a.checkIn || '--:--'}</span>
        </div>
      ),
    },
    {
      key: 'checkOut',
      header: 'Access Exit',
      cell: (a) => (
        <div className="flex items-center gap-2 text-rose-500 font-black text-xs">
          <LogOut className="h-3.5 w-3.5" />
          <span>{a.checkOut || '--:--'}</span>
        </div>
      ),
    },
    {
      key: 'workingHours',
      header: 'Pulse Duration',
      cell: (a) => (
        <div className="flex items-center gap-2">
          <Timer className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-black text-slate-800 text-xs">{a.workingHours || 0} hrs</span>
          {a.overtime && a.overtime > 0 ? (
            <Badge className="text-[8px] font-black bg-emerald-500/10 text-emerald-600 border-emerald-500/20 px-1 rounded uppercase">+{a.overtime} OT</Badge>
          ) : null}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Live Status',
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
      header: 'Control',
      cell: (a) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all hover:scale-110" onClick={() => handleView(a)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 transition-all hover:scale-110">
            <Calendar className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-600 hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-all hover:scale-110">
            <History className="h-4 w-4" />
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
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Loading Access Intelligence...</p>
        </div>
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
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20 animate-fade-in">
      {/* Premium Glass Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader
          title="Attendance Management"
          description="Daily staff presence tracking and working hours analysis terminal."
          icon={UserCheck}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-lg font-black shadow-xl shadow-emerald-200 rounded-2xl transition-all active:scale-[0.98]" onClick={handleMarkAttendance}>
            <Plus className="w-6 h-6 mr-2" /> Mark Entry
          </Button>
          <Button variant="outline" className="h-14 px-6 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-primary hover:text-primary text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handlePrint}>
            <Printer className="w-5 h-5 mr-2" /> Print
          </Button>
        </div>
      </div>

      {/* Access Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Present Today', value: stats.present, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50', progress: (stats.present / stats.total) * 100 },
          { label: 'Late Arrivals', value: stats.late, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', progress: (stats.late / stats.total) * 100 },
          { label: 'Missing Assets', value: stats.absent, icon: UserX, color: 'text-rose-500', bg: 'bg-rose-50', progress: (stats.absent / stats.total) * 100 },
          { label: 'Partial Shifts', value: stats.halfDay, icon: Timer, color: 'text-blue-500', bg: 'bg-blue-50', progress: (stats.halfDay / stats.total) * 100 },
          { label: 'Authorized Leave', value: stats.onLeave, icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-50', progress: (stats.onLeave / stats.total) * 100 },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
             <CardContent className="p-5">
                <div className={cn("p-2.5 w-10 h-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform", stat.bg)}>
                   <stat.icon className={cn("w-5 h-5", stat.color)} />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                   <h3 className="text-2xl font-black mt-1 text-slate-800">{stat.value}</h3>
                   <span className="text-[10px] font-black text-slate-300">/ {stats.total}</span>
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
                Global Log
              </Button>
              {['present', 'late', 'absent', 'on_leave'].map(status => (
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
                    placeholder="Search Personnel ID or Name..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 h-12 w-72 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-primary transition-all font-bold" 
                  />
               </div>
               <div className="relative group">
                  <Input 
                    type="date" 
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="h-12 w-48 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-primary transition-all font-bold px-4" 
                  />
               </div>
               <Select value={deptFilter} onValueChange={setDeptFilter}>
                  <SelectTrigger className="h-12 w-48 bg-white border-2 border-white rounded-2xl shadow-xl font-bold">
                    <div className="flex items-center gap-2">
                       <Filter className="w-4 h-4 text-slate-400" />
                       <SelectValue placeholder="Sector" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-none shadow-2xl">
                    <SelectItem value="all">All Sectors</SelectItem>
                    {Array.from(new Set(attendance.map(a => a.department))).filter(Boolean).map(dept => (
                      <SelectItem key={dept} value={dept!}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
               </Select>
               <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl" onClick={handleResetFilters}><RotateCcw className="w-5 h-5 text-slate-400" /></Button>
            </div>
         </div>

         <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
            <CardContent className="p-0">
                <DataTable
                  data={filteredAttendance}
                  columns={columns}
                  className="border-none"
                />
            </CardContent>
         </Card>
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Mark Manual Entry"
        description="Override system protocols for manual attendance registration."
        onSubmit={() => {
          toast({ title: 'Success', description: 'Access entry registered successfully' });
          setIsModalOpen(false);
          fetchData();
        }}
        submitLabel="Authorize Entry"
        className="rounded-[2rem] max-w-lg"
      >
        <div className="grid gap-6 py-2">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Target Personnel *</Label>
              <Select>
                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                  <SelectValue placeholder="Identify Personnel" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="EMP-001">John Doe (EMP-001)</SelectItem>
                  <SelectItem value="EMP-002">Sarah Smith (EMP-002)</SelectItem>
                  <SelectItem value="EMP-003">Mike Johnson (EMP-003)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Operational Date</Label>
                <Input type="date" defaultValue={new Date().toISOString().split('T')[0]} className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Protocol Status</Label>
                <Select defaultValue="present">
                  <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl">
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                    <SelectItem value="late">Late</SelectItem>
                    <SelectItem value="half_day">Half Day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Access Entry Time</Label>
                <Input type="time" className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Access Exit Time</Label>
                <Input type="time" className="h-12 rounded-xl bg-muted/30 border-slate-100" />
              </div>
            </div>
          </div>
        </div>
      </ModalForm>

      {/* Advanced Details Modal (EYE BUTTON) */}
      <ModalForm
        open={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        title="Shift Diagnostic Report"
        description="Detailed analysis of shift duration and access patterns."
        showFooter={false}
        className="max-w-md rounded-[2rem]"
      >
        {viewingAttendance && (
          <div className="space-y-8 animate-in fade-in zoom-in duration-300 pt-2">
            <div className="flex items-center gap-4 p-5 rounded-[1.5rem] bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10">
              <div className="h-14 w-14 rounded-2xl bg-white shadow-xl flex items-center justify-center text-primary font-black text-xl border border-primary/10">
                {viewingAttendance.staffName.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800 tracking-tighter uppercase">{viewingAttendance.staffName}</h3>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{viewingAttendance.staffId}</p>
              </div>
              <div className="ml-auto">
                <StatusBadge 
                  status={viewingAttendance.status.replace('_', ' ')} 
                  variant={viewingAttendance.status === 'present' ? 'success' : viewingAttendance.status === 'absent' ? 'destructive' : 'warning'} 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-center group hover:bg-emerald-100 transition-all">
                <p className="text-[9px] font-black uppercase tracking-widest text-emerald-600 mb-2">Access Entry</p>
                <div className="flex items-center justify-center gap-2 text-emerald-600 font-black text-xl">
                  <LogIn className="h-5 w-5" />
                  <span>{viewingAttendance.checkIn || '--:--'}</span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 text-center group hover:bg-rose-100 transition-all">
                <p className="text-[9px] font-black uppercase tracking-widest text-rose-500 mb-2">Access Exit</p>
                <div className="flex items-center justify-center gap-2 text-rose-500 font-black text-xl">
                  <LogOut className="h-5 w-5" />
                  <span>{viewingAttendance.checkOut || '--:--'}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {[
                { label: 'Operational Sector', value: viewingAttendance.department, icon: Building2 },
                { label: 'Shift Duration', value: `${viewingAttendance.workingHours} Hours`, icon: Timer },
                { label: 'Extra Duty (OT)', value: `+${viewingAttendance.overtime || 0} Hours`, icon: TrendingUp, color: 'text-emerald-600' },
                { label: 'Operational Cycle', value: new Date(viewingAttendance.date).toLocaleDateString(undefined, { dateStyle: 'long' }), icon: Calendar },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center py-3 border-b border-slate-50 last:border-0 group">
                  <div className="flex items-center gap-2">
                    <item.icon className="h-4 w-4 text-slate-400 group-hover:text-primary transition-colors" />
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-tight">{item.label}</span>
                  </div>
                  <span className={cn("text-xs font-black uppercase", item.color || "text-slate-800")}>{item.value}</span>
                </div>
              ))}
            </div>

            <Button className="w-full h-12 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg" variant="outline" onClick={() => setIsViewModalOpen(false)}>
              Close Intelligence Report
            </Button>
          </div>
        )}
      </ModalForm>
    </div>
  );
}
