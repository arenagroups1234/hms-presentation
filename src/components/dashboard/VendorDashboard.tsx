import { StatCard } from '@/components/common/StatCard';
import { 
  Package, 
  Clock, 
  CheckCircle2
} from 'lucide-react';
import { mockPurchaseOrders } from '@/data/mockData';

export default function VendorDashboard() {
  // Mocking vendor specific stats based on purchase orders
  const totalSupplies = mockPurchaseOrders.length;
  const pendingPayments = mockPurchaseOrders.filter(po => po.status === 'pending').length;
  const approvedPayments = mockPurchaseOrders.filter(po => po.status === 'approved').length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Supplies"
          value={totalSupplies}
          icon={<Package className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Pending Payments"
          value={pendingPayments}
          icon={<Clock className="h-5 w-5 text-warning" />}
          variant="warning"
        />
        <StatCard
          title="Approved Payments"
          value={approvedPayments}
          icon={<CheckCircle2 className="h-5 w-5 text-success" />}
          variant="success"
        />
      </div>
    </div>
  );
}
