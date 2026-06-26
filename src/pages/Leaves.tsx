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
import { Textarea } from '@/components/ui/textarea';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Search, 
  RotateCcw, 
  Download, 
  Plus, 
  Loader2, 
  FileText,
  Eye,
  Building2,
  Filter,
  Upload,
  Printer,
  ChevronRight,
  TrendingUp,
  Info,
  AlertCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getLeaves, approveLeave, rejectLeave, applyLeave } from '@/services/leaveService';
import { LeaveRequest } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn, exportToCSV } from '@/lib/utils';

export default function LeavesPage() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [viewingLeave, setViewingLeave] = useState<LeaveRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const { toast } = useToast();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');

  const handleView = (l: LeaveRequest) => {
    setViewingLeave(l);
    setIsViewModalOpen(true);
  };

  const handleExport = () => {
    if (filteredLeaves.length === 0) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }

    const exportData = filteredLeaves.map(l => ({
      'Staff ID': l.staffId,
      'Staff Name': l.staffName,
      'Department': l.department || 'General',
      'Leave Type': l.leaveType,
      'Start Date': l.startDate,
      'End Date': l.endDate,
      'Days': l.days,
      'Status': l.status,
      'Reason': l.reason || ''
    }));

    exportToCSV(exportData, 'Leave_Requests_Export');
  };

  const handlePrint = () => {
    if (filteredLeaves.length === 0) {
      toast({ title: 'No data to print', variant: 'destructive' });
      return;
    }

    const leaveRows = filteredLeaves.map(l => `
      <tr>
        <td>
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border-radius: 8px; background: #f1f5f9; display: flex; align-items: center; justify-center; font-weight: 800; font-size: 12px; color: #6366f1; border: 1px solid #e2e8f0;">
              ${l.staffName.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${l.staffName}</div>
              <div style="font-size: 9px; color: #64748b; font-weight: 600;">ID: ${l.staffId}</div>
            </div>
          </div>
        </td>
        <td style="font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase;">${l.department || 'GENERAL'}</td>
        <td style="font-weight: 600; color: #475569; font-size: 11px; text-transform: uppercase;">${l.leaveType}</td>
        <td style="font-weight: 800; color: #0f172a; font-size: 10px; text-transform: uppercase;">${l.startDate} ➔ ${l.endDate}</td>
        <td style="text-align: center; font-weight: 800; color: #6366f1;">${l.days} Days</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${l.status === 'approved' ? 'background: #d1fae5; color: #065f46;' : l.status === 'pending' ? 'background: #fef3c7; color: #92400e;' : 'background: #fee2e2; color: #991b1b;'}">
            ${l.status}
          </span>
        </td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Absence Window Audit Report</title>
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
            <div class="logo"><h1>NP Digital Solutions</h1><p>Absence Window Intelligence</p></div>
            <div class="title"><h2>Personnel Leave Report</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Pending Requests</p><h3>${stats.pending}</h3></div>
            <div class="stat-card"><p>Approved Windows</p><h3 style="color: #059669">${stats.approved}</h3></div>
            <div class="stat-card"><p>Rejected Protocols</p><h3 style="color: #dc2626">${stats.rejected}</h3></div>
            <div class="stat-card"><p>Roster Balance</p><h3>${stats.totalBalance}</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Personnel Asset</th>
                <th>Operational Sector</th>
                <th>Category</th>
                <th>Temporal Window</th>
                <th style="text-align: center;">Duration</th>
                <th style="text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody>${leaveRows}</tbody>
          </table>
          <div class="footer">NP Digital Solutions • Personnel Absence Confidential Audit • Generated by HMS AI</div>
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

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const data = await getLeaves();
      setLeaves(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch leave requests', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredLeaves = useMemo(() => {
    let result = leaves;
    if (searchTerm) {
      result = result.filter(l => 
        l.staffName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        l.staffId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (typeFilter !== 'all') {
      result = result.filter(l => l.leaveType === typeFilter);
    }
    if (statusFilter !== 'all') {
      result = result.filter(l => l.status === statusFilter);
    }
    if (deptFilter !== 'all') {
      result = result.filter(l => l.department === deptFilter);
    }
    return result;
  }, [searchTerm, typeFilter, statusFilter, deptFilter, leaves]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
    setStatusFilter('all');
    setDeptFilter('all');
  };

  const handleApprove = async (id: string) => {
    try {
      await approveLeave(id);
      toast({ title: 'Success', description: 'Leave request approved' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to approve request', variant: 'destructive' });
    }
  };

  const handleRejectClick = (leave: LeaveRequest) => {
    setSelectedLeave(leave);
    setIsRejectModalOpen(true);
  };

  const handleRejectConfirm = async () => {
    if (!selectedLeave || !rejectionReason) return;
    try {
      await rejectLeave(selectedLeave.id, rejectionReason);
      toast({ title: 'Success', description: 'Leave request rejected' });
      setIsRejectModalOpen(false);
      setRejectionReason('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to reject request', variant: 'destructive' });
    }
  };

  const columns: Column<LeaveRequest>[] = [
    {
      key: 'staffName',
      header: 'Personnel Node',
      cell: (l) => (
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-primary/5 flex items-center justify-center text-primary font-black border border-primary/20 group-hover:scale-110 transition-transform shadow-sm">
            {l.staffName.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <p className="font-black text-slate-800 uppercase tracking-tighter leading-none mb-1">{l.staffName}</p>
            <span className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded font-black uppercase text-slate-500 tracking-widest">
              {l.staffId}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'leaveType',
      header: 'Leave Category',
      cell: (l) => (
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
            <FileText className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-tight capitalize">{l.leaveType}</span>
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Temporal Window',
      cell: (l) => (
        <div className="space-y-1">
          <p className="text-xs font-black text-slate-800 uppercase tracking-tighter">{l.startDate} ➔ {l.endDate}</p>
          <div className="flex items-center gap-2">
             <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-slate-200 bg-slate-50/50">{l.days} total days</Badge>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (l) => (
        <StatusBadge 
          status={l.status} 
          variant={l.status === 'approved' ? 'success' : l.status === 'pending' ? 'warning' : 'destructive'} 
        />
      ),
    },
    {
      key: 'actions',
      header: 'Control',
      cell: (l) => (
        <div className="flex items-center justify-end gap-1.5">
          {l.status === 'pending' ? (
            <>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-9 w-9 rounded-xl text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-100 transition-all hover:scale-110"
                onClick={() => handleApprove(l.id)}
              >
                <CheckCircle2 className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-9 w-9 rounded-xl text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-all hover:scale-110"
                onClick={() => handleRejectClick(l)}
              >
                <XCircle className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all hover:scale-110" onClick={() => handleView(l)}>
              <Eye className="h-4 w-4" />
            </Button>
          )}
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
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Processing Absence Requests...</p>
        </div>
      </div>
    );
  }

  const stats = {
    pending: leaves.filter(l => l.status === 'pending').length,
    approved: leaves.filter(l => l.status === 'approved').length,
    rejected: leaves.filter(l => l.status === 'rejected').length,
    totalBalance: 45 // Mock total remaining balance for team
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20 animate-fade-in">
      {/* Premium Glass Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader
          title="Leave Management"
          description="Review and manage personnel absence requests, authorized windows, and balance audit terminal."
          icon={Calendar}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-lg font-black shadow-xl shadow-primary/20 rounded-2xl transition-all active:scale-[0.98]" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-6 h-6 mr-2" /> Apply Leave
          </Button>
          <Button variant="outline" className="h-14 px-6 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-primary hover:text-primary text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handlePrint}>
            <Printer className="w-5 h-5 mr-2" /> Print
          </Button>
        </div>
      </div>

      {/* Absence Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Pending Authorizations', value: stats.pending, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', progress: 45 },
          { label: 'Approved Windows', value: stats.approved, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50', progress: 85 },
          { label: 'Rejected Protocols', value: stats.rejected, icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-50', progress: 15 },
          { label: 'Roster Balance', value: stats.totalBalance, icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-50', progress: 65 },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
             <CardContent className="p-5">
                <div className={cn("p-2.5 w-10 h-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform", stat.bg)}>
                   <stat.icon className={cn("w-5 h-5", stat.color)} />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                   <h3 className="text-2xl font-black mt-1 text-slate-800">{stat.value}</h3>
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
                Global Requests
              </Button>
              {['pending', 'approved', 'rejected'].map(status => (
                <Button 
                  key={status}
                  variant={statusFilter === status ? 'default' : 'ghost'} 
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 capitalize ${statusFilter === status ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
                >
                  {status}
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
               <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="h-12 w-48 bg-white border-2 border-white rounded-2xl shadow-xl font-bold">
                    <div className="flex items-center gap-2">
                       <FileText className="w-4 h-4 text-slate-400" />
                       <SelectValue placeholder="Category" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-none shadow-2xl">
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="sick">Sick Leave</SelectItem>
                    <SelectItem value="casual">Casual Leave</SelectItem>
                    <SelectItem value="annual">Annual Leave</SelectItem>
                    <SelectItem value="unpaid">Unpaid Leave</SelectItem>
                  </SelectContent>
               </Select>
               <Select value={deptFilter} onValueChange={setDeptFilter}>
                  <SelectTrigger className="h-12 w-48 bg-white border-2 border-white rounded-2xl shadow-xl font-bold">
                    <div className="flex items-center gap-2">
                       <Filter className="w-4 h-4 text-slate-400" />
                       <SelectValue placeholder="Sector" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-none shadow-2xl">
                    <SelectItem value="all">All Sectors</SelectItem>
                    {Array.from(new Set(leaves.map(l => l.department))).filter(Boolean).map(dept => (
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
                  data={filteredLeaves}
                  columns={columns}
                  className="border-none"
                />
            </CardContent>
         </Card>
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Submit New Absence Request"
        description="Establish a new leave protocol for authorized absence window."
        onSubmit={() => {
          toast({ title: 'Success', description: 'Leave application submitted' });
          setIsModalOpen(false);
          fetchData();
        }}
        submitLabel="Submit Application"
        className="max-w-2xl rounded-[2rem]"
      >
        <div className="grid gap-6 py-2">
          <div className="grid grid-cols-2 gap-6">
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
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Leave Category *</Label>
              <Select>
                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                  <SelectValue placeholder="Choose type" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="sick">Sick Leave</SelectItem>
                  <SelectItem value="casual">Casual Leave</SelectItem>
                  <SelectItem value="annual">Annual Leave</SelectItem>
                  <SelectItem value="unpaid">Unpaid Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Window Activation (Start)</Label>
              <Input type="date" className="h-12 rounded-xl bg-muted/30 border-slate-100" />
            </div>
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Window Termination (End)</Label>
              <Input type="date" className="h-12 rounded-xl bg-muted/30 border-slate-100" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Justification Reason</Label>
            <Textarea placeholder="Provide detailed context for absence..." className="bg-muted/30 rounded-xl resize-none h-28 border-slate-100" />
          </div>
          <div className="space-y-2 pt-2">
            <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Verification Documents (Optional)</Label>
            <div className="border-2 border-dashed rounded-[1.5rem] p-8 flex flex-col items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all cursor-pointer bg-muted/20 group">
              <div className="p-3 rounded-full bg-white shadow-sm mb-3 group-hover:scale-110 transition-transform">
                <Upload className="h-6 w-6 text-slate-400 group-hover:text-primary" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest">Authorize Cloud Upload</span>
            </div>
          </div>
        </div>
      </ModalForm>

      {/* Reject Modal */}
      <ModalForm
        open={isRejectModalOpen}
        onOpenChange={setIsRejectModalOpen}
        title="Protocol: Revoke Leave Request"
        description="Identify justification for rejection of absence window."
        onSubmit={handleRejectConfirm}
        submitLabel="Authorize Rejection"
        submitVariant="destructive"
        className="rounded-[2rem]"
      >
        <div className="py-2 space-y-6">
          <div className="space-y-2">
            <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Rejection Justification *</Label>
            <Textarea 
              value={rejectionReason} 
              onChange={e => setRejectionReason(e.target.value)} 
              placeholder="Critical project deadline, insufficient sector coverage, etc." 
              className="bg-muted/30 rounded-xl resize-none h-32 border-slate-100"
              required
            />
          </div>
        </div>
      </ModalForm>

      {/* View Modal */}
      <ModalForm
        open={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        title="Absence Diagnostic Report"
        description="Detailed analysis of leave request and personnel balance."
        showFooter={false}
        className="max-w-lg rounded-[2rem]"
      >
        {viewingLeave && (
          <div className="space-y-8 animate-in fade-in zoom-in duration-300 pt-2">
            <div className="flex items-center gap-4 p-5 rounded-[1.5rem] bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10">
              <div className="h-14 w-14 rounded-2xl bg-white shadow-xl flex items-center justify-center text-primary font-black text-xl border border-primary/10">
                {viewingLeave.staffName.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800 tracking-tighter uppercase">{viewingLeave.staffName}</h3>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{viewingLeave.staffId}</p>
              </div>
              <div className="ml-auto">
                <StatusBadge 
                  status={viewingLeave.status} 
                  variant={viewingLeave.status === 'approved' ? 'success' : viewingLeave.status === 'pending' ? 'warning' : 'destructive'} 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center group hover:bg-slate-100 transition-all">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-2">Temporal Window</p>
                <p className="text-xs font-black text-slate-800 uppercase tracking-tighter">{viewingLeave.startDate} ➔ {viewingLeave.endDate}</p>
              </div>
              <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 text-center group hover:bg-primary/10 transition-all">
                <p className="text-[9px] font-black uppercase tracking-widest text-primary mb-2">Duration</p>
                <p className="text-xl font-black text-primary tracking-tighter">{viewingLeave.days} DAYS</p>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Request Intelligence</Label>
              <div className="space-y-3 p-5 rounded-[1.5rem] bg-slate-50 border border-slate-100">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-bold uppercase">Sector Node</span>
                  <span className="text-xs font-black text-slate-800 uppercase">{viewingLeave.department || 'GENERAL'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-bold uppercase">Category</span>
                  <span className="text-xs font-black text-slate-800 uppercase">{viewingLeave.leaveType}</span>
                </div>
                {viewingLeave.reason && (
                  <div className="pt-2 border-t border-slate-200 mt-1">
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest block mb-2">Justification</span>
                    <p className="text-xs text-slate-600 font-bold leading-relaxed">{viewingLeave.reason}</p>
                  </div>
                )}
              </div>
            </div>

            <Button className="w-full h-12 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg" variant="outline" onClick={() => setIsViewModalOpen(false)}>
              Terminate Report Session
            </Button>
          </div>
        )}
      </ModalForm>
    </div>
  );
}
