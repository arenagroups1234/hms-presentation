import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { mockInventory, mockVendors } from '@/data/mockData';
import { InventoryItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Pencil, Boxes, AlertTriangle, Package, TrendingDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export default function Inventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>(mockInventory);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const { toast } = useToast();

  const lowStockItems = inventory.filter((i) => i.quantity < i.minStock);
  const totalValue = inventory.reduce((sum, i) => sum + i.quantity * i.price, 0);

  const columns: Column<InventoryItem>[] = [
    {
      key: 'name',
      header: 'Item',
      cell: (item) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Package className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-medium">{item.name}</p>
            <p className="text-sm text-muted-foreground">{item.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Stock Level',
      cell: (item) => {
        const percentage = (item.quantity / item.minStock) * 100;
        const isLow = item.quantity < item.minStock;
        return (
          <div className="space-y-1 w-32">
            <div className="flex items-center justify-between text-sm">
              <span className={isLow ? 'text-destructive font-medium' : ''}>
                {item.quantity} {item.unit}
              </span>
              {isLow && <AlertTriangle className="h-4 w-4 text-destructive" />}
            </div>
            <Progress
              value={Math.min(percentage, 100)}
              className={isLow ? '[&>div]:bg-destructive' : ''}
            />
            <p className="text-xs text-muted-foreground">Min: {item.minStock}</p>
          </div>
        );
      },
    },
    {
      key: 'price',
      header: 'Unit Price',
      cell: (item) => <span className="font-medium">₹{item.price}</span>,
    },
    {
      key: 'value',
      header: 'Total Value',
      cell: (item) => (
        <span className="font-medium">₹{(item.quantity * item.price).toFixed(2)}</span>
      ),
    },
    {
      key: 'vendor',
      header: 'Vendor',
      cell: (item) => <span>{item.vendorName}</span>,
    },
    {
      key: 'lastRestocked',
      header: 'Last Restocked',
      cell: (item) => <span className="text-muted-foreground">{item.lastRestocked}</span>,
    },
    {
      key: 'actions',
      header: '',
      cell: (item) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleEdit(item)}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      ),
      className: 'w-16',
    },
  ];

  const handleAdd = () => {
    setSelectedItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item: InventoryItem) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: 'Inventory updated successfully' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Manage stock levels and supplies"
        action={{ label: 'Add Item', onClick: handleAdd }}
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Total Items"
          value={inventory.length}
          icon={<Boxes className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Low Stock Alerts"
          value={lowStockItems.length}
          icon={<TrendingDown className="h-5 w-5 text-destructive" />}
          variant={lowStockItems.length > 0 ? 'warning' : 'default'}
        />
        <StatCard
          title="Total Value"
          value={`₹${totalValue.toLocaleString()}`}
          icon={<Package className="h-5 w-5 text-success" />}
        />
        <StatCard
          title="Categories"
          value={new Set(inventory.map((i) => i.category)).size}
          icon={<Boxes className="h-5 w-5 text-info" />}
        />
      </div>

      <DataTable
        data={inventory}
        columns={columns}
        searchPlaceholder="Search inventory..."
        searchKey="name"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedItem ? 'Edit Item' : 'Add New Item'}
        description="Manage inventory item details"
        onSubmit={handleSubmit}
        submitLabel={selectedItem ? 'Update' : 'Add Item'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Item Name</Label>
              <Input defaultValue={selectedItem?.name} placeholder="Item name" />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Input defaultValue={selectedItem?.category} placeholder="Category" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input type="number" defaultValue={selectedItem?.quantity} />
            </div>
            <div className="space-y-2">
              <Label>Min Stock</Label>
              <Input type="number" defaultValue={selectedItem?.minStock} />
            </div>
            <div className="space-y-2">
              <Label>Unit</Label>
              <Input defaultValue={selectedItem?.unit} placeholder="pcs" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Unit Price (₹)</Label>
              <Input type="number" step="0.01" defaultValue={selectedItem?.price} />
            </div>
            <div className="space-y-2">
              <Label>Vendor</Label>
              <Select defaultValue={selectedItem?.vendorId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select vendor" />
                </SelectTrigger>
                <SelectContent>
                  {mockVendors.map((vendor) => (
                    <SelectItem key={vendor.id} value={vendor.id}>
                      {vendor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}