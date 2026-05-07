import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { StatCard } from '@/components/common/StatCard';
import { ModalForm } from '@/components/common/ModalForm';
import { mockOrders } from '@/data/mockData';
import { Order } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { IndianRupee, CreditCard, Banknote, Download, Receipt, Search, Filter } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export default function BillingPayments() {
  const [invoices] = useState<Order[]>(mockOrders.filter(o => o.status === 'completed' || o.status === 'served'));
  const [isNewBillOpen, setIsNewBillOpen] = useState(false);
  const { toast } = useToast();

  const billingColumns: Column<Order>[] = [
    {
      key: 'id',
      header: 'Invoice ID',
      cell: (order) => <span className="font-mono">#INV-{order.id.split('-')[1].toUpperCase()}</span>,
    },
    {
      key: 'date',
      header: 'Date',
      cell: (order) => <span className="text-sm">{new Date(order.createdAt).toLocaleDateString()}</span>,
    },
    {
      key: 'type',
      header: 'Type',
      cell: (order) => <Badge variant="outline">{order.type.replace('_', ' ')}</Badge>,
    },
    {
      key: 'table',
      header: 'Source',
      cell: (order) => <span>{order.tableNumber || `Room ${order.roomNumber}`}</span>,
    },
    {
      key: 'amount',
      header: 'Amount',
      cell: (order) => <span className="font-medium">₹{order.totalAmount.toFixed(2)}</span>,
    },
    {
      key: 'tax',
      header: 'GST (5%)',
      cell: (order) => <span className="text-muted-foreground text-sm">₹{(order.totalAmount * 0.05).toFixed(2)}</span>,
    },
    {
      key: 'method',
      header: 'Method',
      cell: () => (
        <div className="flex items-center gap-1">
          <CreditCard className="h-3 w-3 text-muted-foreground" />
          <span className="text-sm">Card/UPI</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (order) => (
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

  const totalRevenue = invoices.reduce((sum, i) => sum + i.totalAmount, 0);

  const handleNewBillSubmit = () => {
    toast({ title: 'Bill Generated', description: 'The new invoice has been created and is ready for payment.' });
    setIsNewBillOpen(false);
  };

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
          value={`₹${(totalRevenue * 0.7).toLocaleString()}`}
          icon={<CreditCard className="h-5 w-5 text-success" />}
        />
        <StatCard
          title="Cash"
          value={`₹${(totalRevenue * 0.3).toLocaleString()}`}
          icon={<Banknote className="h-5 w-5 text-info" />}
        />
        <StatCard
          title="GST Collected"
          value={`₹${(totalRevenue * 0.05).toLocaleString()}`}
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
            <Label>Select Order/Table</Label>
            <Input placeholder="Search active orders..." />
          </div>
          <div className="space-y-2">
            <Label>Payment Method</Label>
            <Input placeholder="Card, UPI, or Cash" />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
