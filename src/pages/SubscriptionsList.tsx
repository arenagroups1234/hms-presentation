import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Search, Calendar, Filter, FileText, CheckCircle2, Clock, IndianRupee, User, Building2, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ModalForm } from '@/components/common/ModalForm';

interface Subscription {
  id: string;
  hotelName: string;
  userName: string;
  mobile: string;
  createdOn: string;
  amount: number;
  status: 'initialize' | 'paid' | 'pending' | 'expired';
  endDate: string;
  dueDate: string;
}

const INITIAL_MOCK_DATA: Subscription[] = [
  { id: 'TXN-1001', hotelName: 'Grand Plaza Resort', userName: 'John Doe', mobile: '9876543210', createdOn: '2024-05-01', amount: 2999, status: 'paid', endDate: '2025-05-01', dueDate: '2024-05-15' },
  { id: 'TXN-1002', hotelName: 'Seaside Luxury', userName: 'Sarah Smith', mobile: '8765432109', createdOn: '2024-05-10', amount: 6999, status: 'pending', endDate: '2025-05-10', dueDate: '2024-05-25' },
  { id: 'TXN-1003', hotelName: 'Mountain View Lodge', userName: 'Mike Ross', mobile: '7654321098', createdOn: '2024-04-15', amount: 4999, status: 'expired', endDate: '2024-04-15', dueDate: '2024-04-30' },
  { id: 'TXN-1004', hotelName: 'City Center Inn', userName: 'Harvey Specter', mobile: '6543210987', createdOn: '2024-06-01', amount: 1999, status: 'initialize', endDate: '2025-06-01', dueDate: '2024-06-15' },
];

export default function SubscriptionsList() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(INITIAL_MOCK_DATA);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const { toast } = useToast();

  // Modal states
  const [selectedSub, setSelectedSub] = useState<Subscription | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<string>('');

  const filteredData = useMemo(() => {
    return subscriptions.filter(s => {
      const matchesSearch = s.hotelName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           s.userName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
      
      let matchesDate = true;
      if (fromDate || toDate) {
        const itemDate = new Date(s.createdOn);
        if (fromDate) {
          matchesDate = matchesDate && itemDate >= new Date(fromDate);
        }
        if (toDate) {
          matchesDate = matchesDate && itemDate <= new Date(toDate);
        }
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [subscriptions, searchTerm, statusFilter, fromDate, toDate]);

  const handleUpdateStatus = () => {
    if (!selectedSub || !newStatus) return;
    
    setSubscriptions(prev => prev.map(s => 
      s.id === selectedSub.id ? { ...s, status: newStatus as any } : s
    ));
    
    toast({ 
      title: "Status Updated", 
      description: `Transaction ${selectedSub.id} marked as ${newStatus}.` 
    });
    setIsUpdateModalOpen(false);
  };

  const openViewModal = (sub: Subscription) => {
    setSelectedSub(sub);
    setIsViewModalOpen(true);
  };

  const openUpdateModal = (sub: Subscription) => {
    setSelectedSub(sub);
    setNewStatus(sub.status);
    setIsUpdateModalOpen(true);
  };

  const handleExport = () => {
    const headers = ["S.No", "Transaction ID", "Hotel Name", "User Name", "Mobile Number", "Created On", "Amount", "Status", "End Date", "Due Date"];
    const csvData = filteredData.map((s, index) => [
      index + 1,
      s.id,
      `"${s.hotelName}"`,
      `"${s.userName}"`,
      s.mobile,
      s.createdOn,
      s.amount,
      s.status,
      s.endDate,
      s.dueDate
    ]);

    const csvContent = [headers, ...csvData].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Subscriptions_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Export Successful", description: "Subscription list downloaded as CSV." });
  };

  const columns: Column<Subscription>[] = [
    {
      key: 'sno',
      header: 'S.No',
      cell: (_, index: number) => <span className="text-xs font-medium text-muted-foreground">{index + 1}</span>,
      className: 'w-12 text-center'
    },
    {
      key: 'hotelName',
      header: 'Hotel Name',
      cell: (sub) => <span className="font-bold text-foreground">{sub.hotelName}</span>,
    },
    {
      key: 'userName',
      header: 'User Name',
      cell: (sub) => <span className="text-sm font-medium">{sub.userName}</span>,
    },
    {
      key: 'mobile',
      header: 'Mobile Number',
      cell: (sub) => <span className="text-sm font-mono">{sub.mobile}</span>,
    },
    {
      key: 'createdOn',
      header: 'Created On',
      cell: (sub) => <span className="text-sm text-muted-foreground">{sub.createdOn}</span>,
    },
    {
      key: 'amount',
      header: 'Amount',
      cell: (sub) => <span className="font-bold text-foreground">₹{sub.amount.toLocaleString()}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (sub) => (
        <StatusBadge 
          status={sub.status as any} 
          className="rounded-lg font-black uppercase text-[10px] px-3 py-1"
        />
      ),
    },
    {
      key: 'endDate',
      header: 'End Date',
      cell: (sub) => <span className="text-sm font-medium text-muted-foreground">{sub.endDate}</span>,
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      cell: (sub) => <span className="text-sm font-bold text-destructive">{sub.dueDate}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (sub) => (
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-blue-600 hover:bg-blue-50" 
            onClick={() => openViewModal(sub)}
            title="View Details"
          >
            <Search className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-emerald-600 hover:bg-emerald-50" 
            onClick={() => openUpdateModal(sub)}
            title="Update Status"
          >
            <FileText className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-6 min-h-screen bg-background text-foreground">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight uppercase">Subscription Management</h1>
          <p className="text-muted-foreground font-medium text-sm">Review and manage hotel payment history and service status.</p>
        </div>
        <Button variant="outline" onClick={handleExport} className="h-10 rounded-xl bg-card border-border font-bold uppercase tracking-widest text-[10px] gap-2 shadow-sm">
          <FileText className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Filter Section */}
      <Card className="border-border shadow-sm rounded-2xl overflow-hidden bg-card">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">From Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input 
                  type="date" 
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="h-9 pl-9 rounded-lg bg-muted border-border text-xs font-bold" 
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">To Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input 
                  type="date" 
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="h-9 pl-9 rounded-lg bg-muted border-border text-xs font-bold" 
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Search Property/Txn</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input 
                  placeholder="e.g. Grand Plaza..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-9 pl-9 rounded-lg bg-muted border-border text-xs font-bold" 
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Payment Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-9 rounded-lg bg-muted border-border text-xs font-bold">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border shadow-xl">
                  <SelectItem value="all" className="text-xs font-bold">All Status</SelectItem>
                  <SelectItem value="initialize" className="text-xs font-bold text-info">Initialize</SelectItem>
                  <SelectItem value="paid" className="text-xs font-bold text-success">Paid</SelectItem>
                  <SelectItem value="pending" className="text-xs font-bold text-warning">Pending</SelectItem>
                  <SelectItem value="expired" className="text-xs font-bold text-destructive">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table Section */}
      <div className="rounded-[1.5rem] border border-border overflow-hidden shadow-sm bg-card">
        <style dangerouslySetInnerHTML={{ __html: `
          .classic-admin-table thead tr { background-color: hsl(var(--primary)) !important; }
          .classic-admin-table thead th { color: hsl(var(--primary-foreground)) !important; font-weight: 800; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; padding: 16px 20px; border: none; }
          .classic-admin-table tbody tr { border-bottom: 1px solid hsl(var(--border)); transition: background-color 0.2s; }
          .classic-admin-table tbody tr:hover { background-color: hsl(var(--muted) / 0.5); }
          .classic-admin-table tbody td { padding: 16px 20px; border: none; }
        `}} />
        <div className="classic-admin-table">
          <DataTable 
            data={filteredData} 
            columns={columns} 
            pageSize={15}
          />
        </div>
      </div>

      {/* View Transaction Modal */}
      <ModalForm
        open={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        title="Transaction Intelligence"
        description="Full audit of payment parameters and cycle details."
        onSubmit={() => setIsViewModalOpen(false)}
        submitLabel="Close Audit"
        className="max-w-xl rounded-[2.5rem]"
      >
        {selectedSub && (
          <div className="space-y-6 pt-4">
            <div className="flex items-center justify-between p-6 rounded-[2rem] bg-muted/50 border border-white/10">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-primary/10 text-primary">
                  <IndianRupee className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Transaction Amount</p>
                  <p className="text-3xl font-black text-foreground tracking-tighter">₹{selectedSub.amount.toLocaleString()}</p>
                </div>
              </div>
              <StatusBadge status={selectedSub.status as any} className="rounded-xl px-4 py-1.5 font-black uppercase" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-card border border-border space-y-3">
                <div className="flex items-center gap-2 text-slate-400">
                  <Building2 size={16} />
                  <span className="text-[9px] font-black uppercase tracking-widest">Property</span>
                </div>
                <p className="font-bold text-sm text-foreground">{selectedSub.hotelName}</p>
              </div>
              <div className="p-5 rounded-2xl bg-card border border-border space-y-3">
                <div className="flex items-center gap-2 text-slate-400">
                  <User size={16} />
                  <span className="text-[9px] font-black uppercase tracking-widest">Payer</span>
                </div>
                <p className="font-bold text-sm text-foreground">{selectedSub.userName}</p>
              </div>
              <div className="p-5 rounded-2xl bg-card border border-border space-y-3">
                <div className="flex items-center gap-2 text-slate-400">
                  <Phone size={16} />
                  <span className="text-[9px] font-black uppercase tracking-widest">Contact</span>
                </div>
                <p className="font-mono font-bold text-xs">{selectedSub.mobile}</p>
              </div>
              <div className="p-5 rounded-2xl bg-card border border-border space-y-3">
                <div className="flex items-center gap-2 text-slate-400">
                  <Clock size={16} />
                  <span className="text-[9px] font-black uppercase tracking-widest">TXN ID</span>
                </div>
                <p className="font-mono font-bold text-xs">{selectedSub.id}</p>
              </div>
            </div>

            <div className="bg-slate-900 rounded-[2rem] p-6 text-white space-y-4 shadow-xl">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-bold uppercase tracking-widest text-[9px]">Billing Cycle Start</span>
                <span className="font-black">{selectedSub.createdOn}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-bold uppercase tracking-widest text-[9px]">Billing Cycle End</span>
                <span className="font-black">{selectedSub.endDate}</span>
              </div>
              <div className="flex justify-between items-center text-xs pt-4 border-t border-white/5">
                <span className="text-rose-400 font-bold uppercase tracking-widest text-[9px]">Strict Due Date</span>
                <span className="font-black text-rose-500">{selectedSub.dueDate}</span>
              </div>
            </div>
          </div>
        )}
      </ModalForm>

      {/* Update Status Modal */}
      <ModalForm
        open={isUpdateModalOpen}
        onOpenChange={setIsUpdateModalOpen}
        title="Override Transaction Status"
        description="Manually authorize payment status transitions."
        onSubmit={handleUpdateStatus}
        submitLabel="Apply Transition"
        className="max-w-md rounded-[2.5rem]"
      >
        {selectedSub && (
          <div className="space-y-6 py-2">
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex gap-3">
              <CheckCircle2 className="w-5 h-5 text-amber-500 mt-1" />
              <p className="text-xs font-medium text-amber-700 leading-relaxed">
                Manually overriding status will bypass standard payment verification. Ensure manual payment confirmation is verified.
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Protocol Transition</Label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger className="h-14 rounded-2xl bg-muted border-none font-bold px-6">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-white/10 shadow-2xl">
                  <SelectItem value="initialize" className="font-bold">Initialize</SelectItem>
                  <SelectItem value="pending" className="font-bold">Pending Approval</SelectItem>
                  <SelectItem value="paid" className="font-bold text-emerald-600">Mark as Paid</SelectItem>
                  <SelectItem value="expired" className="font-bold text-rose-600">Mark as Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </ModalForm>
    </div>
  );
}
