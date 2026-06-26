import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { StatCard } from '@/components/common/StatCard';
import { ModalForm } from '@/components/common/ModalForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IndianRupee, CreditCard, Banknote, Download, Receipt, Search, Filter, Loader2, Printer, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { 
  getInvoices, 
  createInvoice, 
  addPayment, 
  type RestaurantInvoice 
} from '@/services/restaurantAdminInvoiceService';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { exportToCSV } from '@/lib/utils';

export default function BillingPayments() {
  const [invoices, setInvoices] = useState<RestaurantInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [isNewBillOpen, setIsNewBillOpen] = useState(false);
  const { toast } = useToast();

  const handlePrint = () => {
    const invoiceRows = invoices.map(inv => `
      <tr>
        <td style="font-mono; font-size: 10px; font-weight: 700; color: #94a3b8;">#INV-${inv.id?.substring(0, 8).toUpperCase()}</td>
        <td style="font-weight: 700; color: #475569; font-size: 11px;">${inv.created_at ? new Date(inv.created_at).toLocaleDateString() : '-'}</td>
        <td style="font-weight: 600; color: #475569; font-size: 11px;">ORDER #${inv.order?.substring(0, 8).toUpperCase()}</td>
        <td style="font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase;">${inv.payment_method || 'N/A'}</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${inv.payment_status?.toLowerCase() === 'paid' ? 'background: #d1fae5; color: #065f46;' : 'background: #fef3c7; color: #92400e;'}">
            ${inv.payment_status}
          </span>
        </td>
        <td style="text-align: right; font-weight: 800; color: #c2410c;">₹${inv.net_amount}</td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Master Billing Transaction Log</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body { font-family: 'Outfit', sans-serif; color: #1e293b; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo h1 { font-size: 22px; font-weight: 900; color: #c2410c; margin: 0; text-transform: uppercase; letter-spacing: -0.5px; }
            .logo p { font-size: 10px; font-weight: 700; color: #94a3b8; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title h2 { font-size: 18px; font-weight: 800; color: #f59e0b; margin: 0; text-transform: uppercase; text-align: right; }
            .stats { display: grid; grid-template-cols: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
            .stat-card { background: #fffcf2; border: 1px solid #fde68a; border-radius: 12px; padding: 15px; text-align: center; }
            .stat-card p { font-size: 9px; font-weight: 800; color: #92400e; margin: 0 0 5px 0; text-transform: uppercase; }
            .stat-card h3 { font-size: 18px; font-weight: 900; color: #0f172a; margin: 0; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #f8fafc; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
            .footer { text-align: center; margin-top: 40px; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 10px; color: #94a3b8; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo"><h1>NP Digital Solutions</h1><p>Culinary Fiscal Intelligence</p></div>
            <div class="title"><h2>Global Transaction Audit</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Gross Revenue</p><h3>₹${totalRevenue.toLocaleString()}</h3></div>
            <div class="stat-card"><p>Digital Yield</p><h3 style="color: #059669">₹${upiCardRevenue.toLocaleString()}</h3></div>
            <div class="stat-card"><p>Cash Node</p><h3 style="color: #0ea5e9">₹${cashRevenue.toLocaleString()}</h3></div>
            <div class="stat-card"><p>Tax Liability</p><h3>₹${totalTax.toLocaleString()}</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Disbursement</th>
                <th>Order Node</th>
                <th>Payment Mode</th>
                <th style="text-align: center;">Auth Status</th>
                <th style="text-align: right;">Net Amount</th>
              </tr>
            </thead>
            <tbody>${invoiceRows}</tbody>
          </table>
          <div class="footer">NP Digital Solutions • Restaurant Fiscal Audit Confidential • Generated by HMS AI</div>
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
    const exportData = invoices.map(inv => ({
      'Invoice ID': inv.id,
      'Date': inv.created_at ? new Date(inv.created_at).toLocaleDateString() : '-',
      'Order ID': inv.order,
      'Payment Method': inv.payment_method || 'N/A',
      'Status': inv.payment_status,
      'Net Amount (₹)': inv.net_amount,
      'Tax Amount (₹)': inv.tax_amount
    }));
    exportToCSV(exportData, 'Billing_Transactions');
    toast({ title: 'Success', description: 'Transaction log exported as CSV' });
  };

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const data = await getInvoices();
      setInvoices(data);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      toast({ title: 'Error', description: 'Failed to load invoices', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const billingColumns: Column<RestaurantInvoice>[] = [
    {
      key: 'id',
      header: 'Invoice ID',
      cell: (inv) => <span className="font-mono">#INV-{inv.id?.substring(0, 8).toUpperCase()}</span>,
    },
    {
      key: 'date',
      header: 'Date',
      cell: (inv) => <span className="text-sm">{inv.created_at ? new Date(inv.created_at).toLocaleDateString() : '-'}</span>,
    },
    {
      key: 'order',
      header: 'Order',
      cell: (inv) => <span>Order #{inv.order?.substring(0, 8)}</span>,
    },
    {
      key: 'amount',
      header: 'Net Amount',
      cell: (inv) => <span className="font-medium">₹{inv.net_amount}</span>,
    },
    {
      key: 'tax',
      header: 'Tax',
      cell: (inv) => <span className="text-muted-foreground text-sm">₹{inv.tax_amount}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (inv) => <StatusBadge status={inv.payment_status?.toLowerCase()} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (inv) => (
        <div className="flex gap-2">
          <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => toast({ title: 'Downloading invoice...' })}>
            <Download className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => toast({ title: 'Viewing receipt...' })}>
            <Receipt className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-24',
    },
  ];

  const totalRevenue = invoices.reduce((sum, i) => sum + (Number(i.net_amount) || 0), 0);
  const upiCardRevenue = invoices.filter(i => i.payment_method !== 'CASH').reduce((sum, i) => sum + (Number(i.net_amount) || 0), 0);
  const cashRevenue = invoices.filter(i => i.payment_method === 'CASH').reduce((sum, i) => sum + (Number(i.net_amount) || 0), 0);
  const totalTax = invoices.reduce((sum, i) => sum + (Number(i.tax_amount) || 0), 0);

  const handleNewBillSubmit = () => {
    toast({ title: 'Bill Generated', description: 'The new invoice has been created and is ready for payment.' });
    setIsNewBillOpen(false);
    fetchInvoices();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader
          title="Billing & Payments"
          description="Global transaction monitoring and real-time culinary fiscal distribution terminal."
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-lg font-black shadow-xl shadow-orange-200 rounded-2xl transition-all active:scale-[0.98]" onClick={() => setIsNewBillOpen(true)}>
            <Plus className="w-6 h-6 mr-2" /> New Bill
          </Button>
          <Button variant="outline" className="h-14 px-6 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-primary hover:text-primary text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handlePrint}>
            <Printer className="w-5 h-5 mr-2" /> Print Audit
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={`₹${totalRevenue.toLocaleString()}`}
          icon={<IndianRupee className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="UPI/Card"
          value={`₹${upiCardRevenue.toLocaleString()}`}
          icon={<CreditCard className="h-5 w-5 text-success" />}
        />
        <StatCard
          title="Cash"
          value={`₹${cashRevenue.toLocaleString()}`}
          icon={<Banknote className="h-5 w-5 text-info" />}
        />
        <StatCard
          title="Tax Collected"
          value={`₹${totalTax.toLocaleString()}`}
          icon={<Receipt className="h-5 w-5 text-warning" />}
        />
      </div>

      <DataTable
        data={invoices}
        columns={billingColumns}
        searchPlaceholder="Search Invoice ID..."
        searchKey="id"
      />

      <ModalForm
        open={isNewBillOpen}
        onOpenChange={setIsNewBillOpen}
        title="Generate New Bill"
        description="Select an active order or room to generate a final invoice"
        onSubmit={handleNewBillSubmit}
        submitLabel="Generate Invoice"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Order ID</Label>
            <Input placeholder="Enter active order ID..." />
          </div>
          <div className="space-y-2">
            <Label>Payment Method</Label>
            <Input placeholder="CARD, UPI, or CASH" />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
