import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { getInventory as getHotelInventory, type InventoryItem } from '@/services/inventoryService';
import { getInventory as getRestaurantInventory } from '@/services/restaurantAdminInventoryService';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pencil, Boxes, AlertTriangle, Package, TrendingDown, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

export default function Inventory() {
  const { user } = useAuthStore();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const { toast } = useToast();

  const fetchInventory = async () => {
    try {
      setIsLoading(true);
      const data = user?.role === 'restaurant_admin'
        ? await getRestaurantInventory()
        : await getHotelInventory();
      setInventory(data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      toast({ title: 'Error', description: 'Failed to load inventory', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [user?.role]);

  const lowStockItems = inventory.filter((i) => i.current_stock_level < i.min_stock_level);
  const totalItemsCount = inventory.length;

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
        const percentage = (item.current_stock_level / (item.min_stock_level || 1)) * 100;
        const isLow = item.current_stock_level < item.min_stock_level;
        return (
          <div className="space-y-1 w-32">
            <div className="flex items-center justify-between text-sm">
              <span className={isLow ? 'text-destructive font-medium' : ''}>
                {item.current_stock_level} {item.unit}
              </span>
              {isLow && <AlertTriangle className="h-4 w-4 text-destructive" />}
            </div>
            <Progress
              value={Math.min(percentage, 100)}
              className={isLow ? '[&>div]:bg-destructive' : ''}
            />
            <p className="text-xs text-muted-foreground">Min: {item.min_stock_level}</p>
          </div>
        );
      },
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

  const handleSubmit = async () => {
    toast({ title: 'Inventory updated successfully' });
    setIsModalOpen(false);
    fetchInventory();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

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
          value={totalItemsCount}
          icon={<Boxes className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Low Stock Alerts"
          value={lowStockItems.length}
          icon={<TrendingDown className="h-5 w-5 text-destructive" />}
          variant={lowStockItems.length > 0 ? 'warning' : 'default'}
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
              <Input type="number" defaultValue={selectedItem?.current_stock_level} />
            </div>
            <div className="space-y-2">
              <Label>Min Stock</Label>
              <Input type="number" defaultValue={selectedItem?.min_stock_level} />
            </div>
            <div className="space-y-2">
              <Label>Unit</Label>
              <Input defaultValue={selectedItem?.unit} placeholder="pcs" />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
