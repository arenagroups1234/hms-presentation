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
  IndianRupee, 
  Calculator, 
  Send, 
  Plus, 
  Loader2, 
  FileText, 
  Download, 
  Search, 
  RotateCcw, 
  Building2, 
  Wallet, 
  CreditCard, 
  Receipt,
  Eye,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getPayroll, bulkGeneratePayroll, paySalary } from '@/services/payrollService';
import { Payroll } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Payroll() {
  const [payroll, setPayroll] = useState<Payroll[]>([]);
  const [filteredPayroll, setFilteredPayroll] = useState<Payroll[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const { toast } = useToast();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [monthFilter, setMonthFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const data = await getPayroll();
      setPayroll(data);
      setFilteredPayroll(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch payroll records', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let result = payroll;
    if (searchTerm) {
      result = result.filter(p => 
        p.staffName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.staffId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (monthFilter !== 'all') {
      result = result.filter(p => p.month === monthFilter);
    }
    if (statusFilter !== 'all') {
      result = result.filter(p => p.status === statusFilter);
    }
    if (deptFilter !== 'all') {
      result = result.filter(p => p.department === deptFilter);
    }
    setFilteredPayroll(result);
  }, [searchTerm, monthFilter, statusFilter, deptFilter, payroll]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setMonthFilter('all');
    setStatusFilter('all');
    setDeptFilter('all');
  };

  const handlePaySalary = async (id: string) => {
    try {
      await paySalary(id);
      toast({ title: 'Success', description: 'Salary marked as paid' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Payment processing failed', variant: 'destructive' });
    }
  };

  const columns: Column<Payroll>[] = [
    {
      key: 'staffName',
      header: 'Staff Member',
      cell: (p) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20">
            {p.staffName.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <p className="font-bold text-foreground/90">{p.staffName}</p>
            <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono uppercase text-muted-foreground tracking-tighter">
              {p.staffId}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'month',
      header: 'Period',
      cell: (p) => (
        <div className="flex items-center gap-2">
          <FileText className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm">{p.month} {p.year}</span>
        </div>
      ),
    },
    {
      key: 'netSalary',
      header: 'Net Salary',
      cell: (p) => (
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-emerald-600">${p.netSalary.toLocaleString()}</p>
          <p className="text-[11px] text-muted-foreground">Basic: ${p.basicSalary}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (p) => (
        <StatusBadge 
          status={p.status} 
          variant={p.status === 'paid' ? 'success' : p.status === 'pending' ? 'warning' : 'info'} 
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (p) => (
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10">
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10">
            <Receipt className="h-4 w-4" />
          </Button>
          {p.status !== 'paid' && (
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 text-emerald-600 hover:bg-emerald-500/10"
              onClick={() => handlePaySalary(p.id)}
            >
              <CreditCard className="h-4 w-4" />
            </Button>
          )}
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
    totalPaid: payroll.filter(p => p.status === 'paid').reduce((acc, curr) => acc + curr.netSalary, 0),
    pending: payroll.filter(p => p.status === 'pending').length,
    bonuses: payroll.reduce((acc, curr) => acc + curr.bonus, 0),
    deductions: payroll.reduce((acc, curr) => acc + curr.deductions, 0)
  };

  return (
    <div className="space-y-8 pb-10">
      <PageHeader
        title="Payroll Management"
        description="Manage employee compensation and salary disbursement"
        action={{ label: 'Generate Payroll', onClick: () => setIsGenerateModalOpen(true), icon: <Calculator className="h-4 w-4 mr-2" /> }}
      >
        <Button variant="outline" size="sm" className="h-9 shadow-sm">
          <Download className="h-4 w-4 mr-2" /> Export PDF
        </Button>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Salary Paid"
          value={`$${stats.totalPaid.toLocaleString()}`}
          icon={<Wallet className="h-6 w-6 text-emerald-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Pending Payments"
          value={stats.pending}
          icon={<Clock className="h-6 w-6 text-amber-500" />}
          variant="warning"
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Total Bonuses"
          value={`$${stats.bonuses.toLocaleString()}`}
          icon={<ArrowUpRight className="h-6 w-6 text-blue-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Total Deductions"
          value={`$${stats.deductions.toLocaleString()}`}
          icon={<ArrowDownRight className="h-6 w-6 text-rose-500" />}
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
              <Select value={monthFilter} onValueChange={setMonthFilter}>
                <SelectTrigger className="h-11 bg-background/50 border-muted-foreground/20">
                  <SelectValue placeholder="Select Month" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Months</SelectItem>
                  <SelectItem value="June">June 2024</SelectItem>
                  <SelectItem value="May">May 2024</SelectItem>
                  <SelectItem value="April">April 2024</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-11 bg-background/50 border-muted-foreground/20">
                  <SelectValue placeholder="Payment Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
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
          data={filteredPayroll}
          columns={columns}
          className="border-none"
        />
      </div>

      {/* Generate Payroll Modal */}
      <ModalForm
        open={isGenerateModalOpen}
        onOpenChange={setIsGenerateModalOpen}
        title="Bulk Generate Payroll"
        description="Calculate monthly salary for all active staff"
        onSubmit={() => {
          toast({ title: 'Success', description: 'Bulk payroll generation initiated' });
          setIsGenerateModalOpen(false);
          fetchData();
        }}
        submitLabel="Start Generation"
        className="max-w-xl"
      >
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <Label>Month</Label>
              <Select defaultValue="June">
                <SelectTrigger className="h-10 bg-muted/30">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="June">June</SelectItem>
                  <SelectItem value="July">July</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Year</Label>
              <Select defaultValue="2024">
                <SelectTrigger className="h-10 bg-muted/30">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2024">2024</SelectItem>
                  <SelectItem value="2025">2025</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 border border-blue-100 text-blue-700">
              <Clock className="h-5 w-5" />
              <p className="text-xs">This will calculate salaries based on attendance records and active salary structures for the selected period.</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <span className="text-sm font-medium">Auto-apply Bonus</span>
                <input type="checkbox" className="h-4 w-4 rounded border-gray-300" defaultChecked />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <span className="text-sm font-medium">Deduct Unpaid Leaves</span>
                <input type="checkbox" className="h-4 w-4 rounded border-gray-300" defaultChecked />
              </div>
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
