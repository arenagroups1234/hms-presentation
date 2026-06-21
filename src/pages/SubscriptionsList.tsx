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
  status: string;
  endDate: string;
  dueDate: string;
}

const INITIAL_MOCK_DATA: Subscription[] = [
  { id: '1', hotelName: 'Sachi Hotel (9512521270)', userName: 'amol Sheshraoji Devdekar', mobile: '7709234803', createdOn: 'Jun 16, 2026 17:48:36', amount: 5900, status: 'Initialized', endDate: '16-Jun-2026', dueDate: '01-06-2026' },
  { id: '2', hotelName: 'MK ASSOCIATES DAUSA RAJASTHAN', userName: 'Aakib', mobile: '8955716456', createdOn: 'Jun 16, 2026 17:31:19', amount: 4720, status: 'Initialized', endDate: '17-Jun-2026', dueDate: '06-06-2026' },
  { id: '3', hotelName: 'MAHAKAL HOTEL', userName: 'ravish kr', mobile: '8708664768', createdOn: 'Jun 16, 2026 17:23:37', amount: 6500, status: 'Initialized', endDate: '16-Jun-2026', dueDate: '31-05-2026' },
  { id: '4', hotelName: 'MK ASSOCIATES DAUSA RAJASTHAN', userName: 'Sunil Meena', mobile: '9785937327', createdOn: 'Jun 16, 2026 17:22:13', amount: 4720, status: 'Initialized', endDate: '17-Jun-2026', dueDate: '06-06-2026' },
  { id: '5', hotelName: 'MK ASSOCIATES DAUSA RAJASTHAN', userName: 'Sunil Meena', mobile: '9785937327', createdOn: 'Jun 16, 2026 17:22:13', amount: 4720, status: 'Initialized', endDate: '17-Jun-2026', dueDate: '06-06-2026' },
  { id: '6', hotelName: 'MAHADEV SERVICES', userName: 'MAHADEV SERVICES', mobile: '9241846096', createdOn: 'Jun 16, 2026 17:15:48', amount: 5900, status: 'Succeeded', endDate: '11-Jul-2026', dueDate: '05-07-2026' },
  { id: '7', hotelName: 'MAHADEV SERVICES', userName: 'MAHADEV SERVICES', mobile: '9241846096', createdOn: 'Jun 16, 2026 17:11:40', amount: 5900, status: 'Failed', endDate: '11-Jul-2026', dueDate: '05-07-2026' },
  { id: '8', hotelName: 'MAHAKAL HOTEL', userName: 'Ashish Yadav', mobile: '8709328409', createdOn: 'Jun 16, 2026 16:36:39', amount: 6500, status: 'Initialized', endDate: '16-Jun-2026', dueDate: '31-05-2026' },
  { id: '9', hotelName: 'Sachi Hotel (9512521270)', userName: 'yuvarajshih baladevshih rajput', mobile: '7862020488', createdOn: 'Jun 16, 2026 16:16:50', amount: 5900, status: 'Initialized', endDate: '16-Jun-2026', dueDate: '01-06-2026' },
  { id: '10', hotelName: 'Sachi Hotel (9512521270)', userName: 'yuvarajshih baladevshih rajput', mobile: '7862020488', createdOn: 'Jun 16, 2026 16:16:50', amount: 5900, status: 'Initialized', endDate: '16-Jun-2026', dueDate: '01-06-2026' },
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
      header: 'S. No',
      cell: (_, index: number) => <span className="text-xs font-medium text-slate-700">{index + 1}</span>,
      className: 'w-12 text-center'
    },
    {
      key: 'hotelName',
      header: 'Hotel Name',
      cell: (sub) => <span className="text-xs font-medium text-slate-700">{sub.hotelName}</span>,
    },
    {
      key: 'userName',
      header: 'User Name',
      cell: (sub) => <span className="text-xs font-medium text-slate-700">{sub.userName}</span>,
    },
    {
      key: 'mobile',
      header: 'Mobile No.',
      cell: (sub) => <span className="text-xs font-medium text-slate-700">{sub.mobile}</span>,
    },
    {
      key: 'createdOn',
      header: 'Created On',
      cell: (sub) => <span className="text-xs font-medium text-slate-500">{sub.createdOn}</span>,
    },
    {
      key: 'amount',
      header: 'Amount',
      cell: (sub) => <span className="text-xs font-medium text-slate-700">{sub.amount.toLocaleString()}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (sub) => <span className="text-xs font-medium text-slate-700">{sub.status}</span>,
    },
    {
      key: 'endDate',
      header: 'EndDate',
      cell: (sub) => <span className="text-xs font-medium text-slate-500">{sub.endDate}</span>,
    },
    {
      key: 'dueDate',
      header: 'DueDate',
      cell: (sub) => <span className="text-xs font-medium">{sub.dueDate}</span>,
    }
  ];

  return (
    <div className="p-6 space-y-6 text-slate-700 bg-blue-100 dark:bg-slate-950/50">
      {/* Title Header Section */}
      <div className="flex items-center justify-between pb-2 bg-white space-normal p-4 rounded-xl">
        <div className="flex items-center gap-2 text-slate-800">
          <span className="text-lg">👤</span>
          <h1 className="text-xl font-medium tracking-tight">Hotels Payment Info</h1>
        </div>
      </div>

      {/* Filter Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl bg-white p-4 rounded-xl">
        <div className="space-y-1">
          <Label className="text-xs font-semibold text-slate-600">From :</Label>
          <Input 
            type="date" 
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-10 rounded border-slate-300 bg-white text-xs font-medium text-slate-800 shadow-none focus-visible:ring-1 focus-visible:ring-slate-400" 
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-semibold text-slate-600">To :</Label>
          <Input 
            type="date" 
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-10 rounded border-slate-300 bg-white text-xs font-medium text-slate-800 shadow-none focus-visible:ring-1 focus-visible:ring-slate-400" 
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-semibold text-slate-600">Name/Txn Id :</Label>
          <Input 
            placeholder="Name/Txn ID" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-10 rounded border-slate-300 bg-white text-xs font-medium text-slate-800 shadow-none focus-visible:ring-1 focus-visible:ring-slate-400" 
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-semibold text-slate-600">Status:</Label>
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full h-10 px-3 bg-white border border-slate-300 rounded text-slate-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-slate-400"
          >
            <option value="all">Select Status</option>
            <option value="Initialized">Initialized</option>
            <option value="Succeeded">Succeeded</option>
            <option value="Failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className="rounded-lg border border-slate-200 overflow-hidden shadow-none bg-white">
        <style dangerouslySetInnerHTML={{ __html: `
          .classic-admin-table thead tr { background-color: #374151 !important; }
          .classic-admin-table thead th { color: #ffffff !important; font-weight: 700; font-size: 11px; text-transform: uppercase; padding: 10px 14px; border: none; text-align: left; }
          .classic-admin-table tbody tr { border-bottom: 1px solid #e2e8f0; transition: background-color 0.2s; }
          .classic-admin-table tbody tr:hover { background-color: #f8fafc; }
          .classic-admin-table tbody td { padding: 10px 14px; border: none; text-align: left; }
        `}} />
        <div className="classic-admin-table">
          <DataTable 
            data={filteredData} 
            columns={columns} 
            pageSize={15}
          />
        </div>
      </div>

      {/* Footer Details & Export Button */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
        <div className="text-xs font-semibold text-slate-500 pl-1 mx-auto sm:mx-0">
          {filteredData.length} records found
        </div>
        <Button 
          onClick={handleExport} 
          className="bg-[#374151] hover:bg-[#1f2937] text-white font-bold rounded px-6 py-2 h-9 text-xs uppercase tracking-wider border-none shadow-sm ml-auto sm:ml-0"
        >
          Export
        </Button>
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
