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
  ArrowDownRight,
  Filter,
  TrendingUp,
  Printer,
  ChevronRight,
  Info
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getPayroll, bulkGeneratePayroll, paySalary } from '@/services/payrollService';
import { Payroll } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn, exportToCSV } from '@/lib/utils';

export default function PayrollPage() {
  const [payroll, setPayroll] = useState<Payroll[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingPayroll, setViewingPayroll] = useState<Payroll | null>(null);
  const { toast } = useToast();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [monthFilter, setMonthFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');

  const handleView = (p: Payroll) => {
    setViewingPayroll(p);
    setIsViewModalOpen(true);
  };

  const handleExport = () => {
    if (filteredPayroll.length === 0) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }

    const exportData = filteredPayroll.map(p => ({
      'Staff ID': p.staffId,
      'Staff Name': p.staffName,
      'Department': p.department || 'General',
      'Fiscal Period': `${p.month} ${p.year}`,
      'Basic Salary (INR)': p.basicSalary,
      'Bonus (INR)': p.bonus,
      'Deductions (INR)': p.deductions,
      'Net Salary (INR)': p.netSalary,
      'Status': p.status,
      'Payment Date': p.paymentDate || ''
    }));

    exportToCSV(exportData, 'Payroll_Export');
  };

  const handlePrint = () => {
    if (filteredPayroll.length === 0) {
      toast({ title: 'No data to print', variant: 'destructive' });
      return;
    }

    const payrollRows = filteredPayroll.map(p => `
      <tr>
        <td>
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border-radius: 8px; background: #f1f5f9; display: flex; align-items: center; justify-center; font-weight: 800; font-size: 12px; color: #6366f1; border: 1px solid #e2e8f0;">
              ${p.staffName.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${p.staffName}</div>
              <div style="font-size: 9px; color: #64748b; font-weight: 600;">ID: ${p.staffId}</div>
            </div>
          </div>
        </td>
        <td style="font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase;">${p.department || 'GENERAL'}</td>
        <td style="font-weight: 600; color: #475569; font-size: 11px;">${p.month} ${p.year}</td>
        <td style="text-align: right; font-weight: 600; color: #64748b;">₹${p.basicSalary.toLocaleString()}</td>
        <td style="text-align: right; font-weight: 600; color: #059669;">+₹${p.bonus.toLocaleString()}</td>
        <td style="text-align: right; font-weight: 600; color: #dc2626;">-₹${p.deductions.toLocaleString()}</td>
        <td style="text-align: right; font-weight: 900; color: #0f172a; font-size: 12px;">₹${p.netSalary.toLocaleString()}</td>
        <td style="text-align: center;">
          <span style="font-size: 8px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${p.status === 'paid' ? 'background: #d1fae5; color: #065f46;' : 'background: #fef3c7; color: #92400e;'}">
            ${p.status}
          </span>
        </td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Fiscal Node Disbursement Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body { font-family: 'Outfit', sans-serif; color: #1e293b; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo h1 { font-size: 22px; font-weight: 900; color: #0f172a; margin: 0; text-transform: uppercase; letter-spacing: -0.5px; }
            .logo p { font-size: 10px; font-weight: 700; color: #94a3b8; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title h2 { font-size: 18px; font-weight: 800; color: #4f46e5; margin: 0; text-transform: uppercase; text-align: right; }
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
            <div class="logo"><h1>NP Digital Solutions</h1><p>Fiscal Compensation Systems</p></div>
            <div class="title"><h2>Global Payroll Report</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Total Disbursement</p><h3>₹${stats.totalPaid.toLocaleString()}</h3></div>
            <div class="stat-card"><p>Pending Authorizations</p><h3 style="color: #d97706">${stats.pending}</h3></div>
            <div class="stat-card"><p>Total Incentives</p><h3 style="color: #059669">₹${stats.bonuses.toLocaleString()}</h3></div>
            <div class="stat-card"><p>Asset Deductions</p><h3 style="color: #dc2626">₹${stats.deductions.toLocaleString()}</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Personnel Asset</th>
                <th>Sector</th>
                <th>Fiscal Period</th>
                <th style="text-align: right;">Base</th>
                <th style="text-align: right;">Incentives</th>
                <th style="text-align: right;">Deductions</th>
                <th style="text-align: right;">Net Payable</th>
                <th style="text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody>${payrollRows}</tbody>
          </table>
          <div class="footer">NP Digital Solutions • Fiscal Asset Confidential Audit • Generated by HMS AI</div>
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
      const data = await getPayroll();
      setPayroll(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch payroll records', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredPayroll = useMemo(() => {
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
    return result;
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
          <div className="h-11 w-11 rounded-xl bg-primary/5 flex items-center justify-center text-primary font-black border border-primary/20 group-hover:scale-110 transition-transform shadow-sm">
            {p.staffName.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <p className="font-black text-slate-800 uppercase tracking-tighter leading-none mb-1">{p.staffName}</p>
            <span className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded font-black uppercase text-slate-500 tracking-widest">
              {p.staffId}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'month',
      header: 'Fiscal Period',
      cell: (p) => (
        <div className="flex items-center gap-2">
          <FileText className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-xs font-bold text-slate-600 uppercase tracking-tight">{p.month} {p.year}</span>
        </div>
      ),
    },
    {
      key: 'netSalary',
      header: 'Net Payable',
      cell: (p) => (
        <div className="space-y-1">
          <p className="text-sm font-black text-emerald-600">₹{p.netSalary.toLocaleString()}</p>
          <div className="flex items-center gap-2">
             <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Base: ₹{p.basicSalary.toLocaleString()}</span>
          </div>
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
      header: 'Control',
      cell: (p) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all hover:scale-110" onClick={() => handleView(p)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 transition-all hover:scale-110">
            <Receipt className="h-4 w-4" />
          </Button>
          {p.status !== 'paid' && (
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-9 w-9 rounded-xl text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-100 transition-all hover:scale-110"
              onClick={() => handlePaySalary(p.id)}
            >
              <CreditCard className="h-4 w-4" />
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
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Calculating Fiscal Node Metrics...</p>
        </div>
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
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20 animate-fade-in">
      {/* Premium Glass Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader
          title="Payroll Management"
          description="Manage personnel compensation, fiscal disbursement, and historical audit logs."
          icon={Wallet}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg font-black shadow-xl shadow-blue-200 rounded-2xl transition-all active:scale-[0.98]" onClick={() => setIsGenerateModalOpen(true)}>
            <Calculator className="w-6 h-6 mr-2" /> Generate Payroll
          </Button>
          <Button variant="outline" className="h-14 px-6 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-primary hover:text-primary text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handlePrint}>
            <Printer className="w-5 h-5 mr-2" /> Print
          </Button>
        </div>
      </div>

      {/* Fiscal Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Disbursement', value: `₹${stats.totalPaid.toLocaleString()}`, icon: Wallet, color: 'text-emerald-500', bg: 'bg-emerald-50', progress: 100 },
          { label: 'Pending Authorizations', value: stats.pending, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', progress: 45 },
          { label: 'Total Incentives', value: `₹${stats.bonuses.toLocaleString()}`, icon: ArrowUpRight, color: 'text-blue-500', bg: 'bg-blue-50', progress: 65 },
          { label: 'Asset Deductions', value: `₹${stats.deductions.toLocaleString()}`, icon: ArrowDownRight, color: 'text-rose-500', bg: 'bg-rose-50', progress: 15 },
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
                Full Fiscal Log
              </Button>
              {['paid', 'pending', 'processing'].map(status => (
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
               <Select value={monthFilter} onValueChange={setMonthFilter}>
                  <SelectTrigger className="h-12 w-48 bg-white border-2 border-white rounded-2xl shadow-xl font-bold">
                    <div className="flex items-center gap-2">
                       <FileText className="w-4 h-4 text-slate-400" />
                       <SelectValue placeholder="Period" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-none shadow-2xl">
                    <SelectItem value="all">All Periods</SelectItem>
                    <SelectItem value="June">June 2024</SelectItem>
                    <SelectItem value="May">May 2024</SelectItem>
                    <SelectItem value="April">April 2024</SelectItem>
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
                    {Array.from(new Set(payroll.map(p => p.department))).filter(Boolean).map(dept => (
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
                  data={filteredPayroll}
                  columns={columns}
                  className="border-none"
                />
            </CardContent>
         </Card>
      </div>

      {/* Generate Payroll Modal */}
      <ModalForm
        open={isGenerateModalOpen}
        onOpenChange={setIsGenerateModalOpen}
        title="Protocol: Bulk Fiscal Generation"
        description="Initiate mass salary calculation for all active personnel nodes."
        onSubmit={() => {
          toast({ title: 'Success', description: 'Bulk payroll generation initiated' });
          setIsGenerateModalOpen(false);
          fetchData();
        }}
        submitLabel="Authorize Generation"
        className="max-w-xl rounded-[2rem]"
      >
        <div className="grid gap-6 py-2">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Operational Month</Label>
              <Select defaultValue="June">
                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="June">June</SelectItem>
                  <SelectItem value="July">July</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Fiscal Year</Label>
              <Select defaultValue="2024">
                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="2024">2024</SelectItem>
                  <SelectItem value="2025">2025</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-blue-50 border border-blue-100 text-blue-700">
              <Info className="h-5 w-5 shrink-0" />
              <p className="text-[10px] font-bold uppercase tracking-tight leading-normal">System will cross-reference access logs and active salary structures for this cycle.</p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <div className="flex items-center justify-between p-4 rounded-2xl border bg-muted/20 hover:bg-card transition-colors">
                <span className="text-xs font-black uppercase tracking-widest">Auto-apply Incentives</span>
                <input type="checkbox" className="h-5 w-5 rounded-lg border-slate-300 accent-primary" defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 rounded-2xl border bg-muted/20 hover:bg-card transition-colors">
                <span className="text-xs font-black uppercase tracking-widest">Deduct Unauthorized Absences</span>
                <input type="checkbox" className="h-5 w-5 rounded-lg border-slate-300 accent-primary" defaultChecked />
              </div>
            </div>
          </div>
        </div>
      </ModalForm>

      {/* Advanced Details Modal (EYE BUTTON) */}
      <ModalForm
        open={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        title="Fiscal Diagnostic Breakdown"
        description="Detailed analysis of compensation and node disbursement status."
        showFooter={false}
        className="max-w-md rounded-[2rem]"
      >
        {viewingPayroll && (
          <div className="space-y-8 animate-in fade-in zoom-in duration-300 pt-2">
            <div className="flex items-center gap-4 p-5 rounded-[1.5rem] bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/10">
              <div className="h-14 w-14 rounded-2xl bg-white shadow-xl flex items-center justify-center text-emerald-600 font-black text-xl border border-emerald-500/10">
                {viewingPayroll.staffName.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800 tracking-tighter uppercase">{viewingPayroll.staffName}</h3>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{viewingPayroll.staffId}</p>
              </div>
              <div className="ml-auto">
                <StatusBadge 
                  status={viewingPayroll.status} 
                  variant={viewingPayroll.status === 'paid' ? 'success' : 'warning'} 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-center group hover:bg-emerald-100 transition-all">
                <p className="text-[9px] font-black uppercase tracking-widest text-emerald-600 mb-2">Net Authorized</p>
                <div className="flex items-center justify-center gap-1 text-emerald-600 font-black text-2xl">
                  <span>₹</span>
                  <span>{viewingPayroll.netSalary.toLocaleString()}</span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center group hover:bg-slate-100 transition-all">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-2">Fiscal Period</p>
                <p className="text-lg font-black text-slate-800 uppercase tracking-tighter">{viewingPayroll.month} {viewingPayroll.year}</p>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Comp Breakdown</Label>
              <div className="space-y-3 p-5 rounded-[1.5rem] bg-slate-50 border border-slate-100">
                <div className="flex justify-between items-center group">
                  <span className="text-xs text-slate-500 font-bold uppercase">Basic Structure</span>
                  <span className="text-xs font-black text-slate-800">₹{viewingPayroll.basicSalary.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center group">
                  <span className="text-xs text-emerald-600 font-bold uppercase flex items-center gap-1.5"><ArrowUpRight className="h-3 w-3" /> Incentives</span>
                  <span className="text-xs font-black text-emerald-600">+₹{viewingPayroll.bonus.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center group">
                  <span className="text-xs text-rose-500 font-bold uppercase flex items-center gap-1.5"><ArrowDownRight className="h-3 w-3" /> Deductions</span>
                  <span className="text-xs font-black text-rose-500">-₹{viewingPayroll.deductions.toLocaleString()}</span>
                </div>
                <div className="border-t border-slate-200 pt-3 mt-1 flex justify-between items-center">
                  <span className="text-xs font-black uppercase text-slate-800">Net Payable</span>
                  <span className="text-lg font-black text-emerald-600">₹{viewingPayroll.netSalary.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 text-[10px] px-2">
              <div>
                <span className="text-slate-400 font-black uppercase tracking-widest block mb-1">Disbursement Date</span>
                <p className="font-black text-slate-800 uppercase tracking-tighter">{viewingPayroll.paymentDate || 'PENDING'}</p>
              </div>
              <div>
                <span className="text-slate-400 font-black uppercase tracking-widest block mb-1">Sector Node</span>
                <p className="font-black text-slate-800 uppercase tracking-tighter">{viewingPayroll.department || 'GENERAL'}</p>
              </div>
            </div>

            <Button className="w-full h-12 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg" variant="outline" onClick={() => setIsViewModalOpen(false)}>
              Terminate Audit Session
            </Button>
          </div>
        )}
      </ModalForm>
    </div>
  );
}
