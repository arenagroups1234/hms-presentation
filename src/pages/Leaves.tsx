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
  Filter,Upload
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getLeaves, approveLeave, rejectLeave, applyLeave } from '@/services/leaveService';
import { LeaveRequest } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function Leaves() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [filteredLeaves, setFilteredLeaves] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const { toast } = useToast();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const data = await getLeaves();
      setLeaves(data);
      setFilteredLeaves(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch leave requests', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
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
    setFilteredLeaves(result);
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
      header: 'Staff Member',
      cell: (l) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20">
            {l.staffName.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <p className="font-bold text-foreground/90">{l.staffName}</p>
            <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono uppercase text-muted-foreground tracking-tighter">
              {l.staffId}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'leaveType',
      header: 'Leave Type',
      cell: (l) => (
        <div className="flex items-center gap-2">
          <FileText className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm capitalize">{l.leaveType}</span>
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Duration',
      cell: (l) => (
        <div className="space-y-0.5">
          <p className="text-sm font-medium">{l.startDate} to {l.endDate}</p>
          <p className="text-[11px] text-muted-foreground">{l.days} total days</p>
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
      header: 'Actions',
      cell: (l) => (
        <div className="flex items-center justify-end gap-1">
          {l.status === 'pending' ? (
            <>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-emerald-600 hover:bg-emerald-500/10"
                onClick={() => handleApprove(l.id)}
              >
                <CheckCircle2 className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-rose-500 hover:bg-rose-500/10"
                onClick={() => handleRejectClick(l)}
              >
                <XCircle className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10">
              <Eye className="h-4 w-4" />
            </Button>
          )}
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
    pending: leaves.filter(l => l.status === 'pending').length,
    approved: leaves.filter(l => l.status === 'approved').length,
    rejected: leaves.filter(l => l.status === 'rejected').length,
    totalBalance: 45 // Mock total remaining balance for team
  };

  return (
    <div className="space-y-8 pb-10">
      <PageHeader
        title="Leave Management"
        description="Review and manage staff leave requests and balances"
        action={{ label: 'Apply Leave', onClick: () => setIsModalOpen(true), icon: <Plus className="h-4 w-4 mr-2" /> }}
      >
        <Button variant="outline" size="sm" className="h-9 shadow-sm">
          <Download className="h-4 w-4 mr-2" /> Export
        </Button>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Pending Approvals"
          value={stats.pending}
          icon={<Clock className="h-6 w-6 text-amber-500" />}
          variant="warning"
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Approved Leaves"
          value={stats.approved}
          icon={<CheckCircle2 className="h-6 w-6 text-emerald-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Rejected Requests"
          value={stats.rejected}
          icon={<XCircle className="h-6 w-6 text-rose-500" />}
          variant="destructive"
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Total Leave Balance"
          value={stats.totalBalance}
          icon={<Calendar className="h-6 w-6 text-blue-500" />}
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
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="h-11 bg-background/50 border-muted-foreground/20">
                  <SelectValue placeholder="Leave Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="sick">Sick Leave</SelectItem>
                  <SelectItem value="casual">Casual Leave</SelectItem>
                  <SelectItem value="annual">Annual Leave</SelectItem>
                  <SelectItem value="unpaid">Unpaid Leave</SelectItem>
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
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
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
          data={filteredLeaves}
          columns={columns}
          className="border-none"
        />
      </div>

      {/* Apply Leave Modal */}
      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Apply New Leave"
        description="Submit a new leave request for an employee"
        onSubmit={() => {
          toast({ title: 'Success', description: 'Leave application submitted' });
          setIsModalOpen(false);
          fetchData();
        }}
        submitLabel="Submit Application"
        className="max-w-2xl"
      >
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-2 gap-6">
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
            <div className="space-y-1.5">
              <Label>Leave Type</Label>
              <Select>
                <SelectTrigger className="h-10 bg-muted/30">
                  <SelectValue placeholder="Choose type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sick">Sick Leave</SelectItem>
                  <SelectItem value="casual">Casual Leave</SelectItem>
                  <SelectItem value="annual">Annual Leave</SelectItem>
                  <SelectItem value="unpaid">Unpaid Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <Label>Start Date</Label>
              <Input type="date" className="h-10 bg-muted/30" />
            </div>
            <div className="space-y-1.5">
              <Label>End Date</Label>
              <Input type="date" className="h-10 bg-muted/30" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Reason for Leave</Label>
            <Textarea placeholder="Brief explanation..." className="bg-muted/30 resize-none h-24" />
          </div>
          <div className="space-y-1.5 pt-2">
            <Label>Supporting Documents (Optional)</Label>
            <div className="border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors cursor-pointer">
              <Upload className="h-6 w-6 mb-2" />
              <span className="text-xs">Drag & drop or click to upload PDF/Image</span>
            </div>
          </div>
        </div>
      </ModalForm>

      {/* Reject Modal */}
      <ModalForm
        open={isRejectModalOpen}
        onOpenChange={setIsRejectModalOpen}
        title="Reject Leave Request"
        description="Please provide a reason for rejecting this request"
        onSubmit={handleRejectConfirm}
        submitLabel="Confirm Rejection"
        submitVariant="destructive"
      >
        <div className="py-4 space-y-4">
          <div className="space-y-1.5">
            <Label>Rejection Reason</Label>
            <Textarea 
              value={rejectionReason} 
              onChange={e => setRejectionReason(e.target.value)} 
              placeholder="e.g., Critical project deadline, Insufficient staff..." 
              className="bg-muted/30 resize-none h-24"
              required
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
