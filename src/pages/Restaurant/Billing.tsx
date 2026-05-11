import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { StatCard } from '@/components/common/StatCard';
import { ModalForm } from '@/components/common/ModalForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IndianRupee, CreditCard, Banknote, Download, Receipt, Search, Filter, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { 
  getInvoices, 
  createInvoice, 
  addPayment, 
  type RestaurantInvoice 
} from '@/services/restaurantAdminInvoiceService';

export default function BillingPayments() {
  const [invoices, setInvoices] = useState<RestaurantInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [isNewBillOpen, setIsNewBillOpen] = useState(false);
  const { toast } = useToast();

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
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Billing & Payments"
          description="Generate bills and track all restaurant transactions"
        />
        <div className="flex gap-2">
           <Button variant="outline" className="w-fit flex items-center gap-2" onClick={() => toast({ title: 'Filter applied' })}>
            <Filter className="h-4 w-4" />
            Filter
          </Button>
          <Button className="w-fit flex items-center gap-2" onClick={() => setIsNewBillOpen(true)}>
            <Receipt className="h-4 w-4" />
            New Bill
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

