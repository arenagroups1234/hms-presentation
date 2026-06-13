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
import { Search, Calendar, Filter, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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

const mockSubscriptions: Subscription[] = [
  { id: 'TXN-1001', hotelName: 'Grand Plaza Resort', userName: 'John Doe', mobile: '9876543210', createdOn: '2024-05-01', amount: 2999, status: 'paid', endDate: '2025-05-01', dueDate: '2024-05-15' },
  { id: 'TXN-1002', hotelName: 'Seaside Luxury', userName: 'Sarah Smith', mobile: '8765432109', createdOn: '2024-05-10', amount: 6999, status: 'pending', endDate: '2025-05-10', dueDate: '2024-05-25' },
  { id: 'TXN-1003', hotelName: 'Mountain View Lodge', userName: 'Mike Ross', mobile: '7654321098', createdOn: '2024-04-15', amount: 4999, status: 'expired', endDate: '2024-04-15', dueDate: '2024-04-30' },
  { id: 'TXN-1004', hotelName: 'City Center Inn', userName: 'Harvey Specter', mobile: '6543210987', createdOn: '2024-06-01', amount: 1999, status: 'initialize', endDate: '2025-06-01', dueDate: '2024-06-15' },
];

export default function SubscriptionsList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const { toast } = useToast();

  const filteredData = useMemo(() => {
    return mockSubscriptions.filter(s => {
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
  }, [searchTerm, statusFilter, fromDate, toDate]);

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
    </div>
  );
}
