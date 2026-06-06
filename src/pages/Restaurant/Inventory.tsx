import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Boxes, Plus, Edit, AlertTriangle, Truck, ShoppingCart, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getInventory, type InventoryItem } from '@/services/restaurantAdminInventoryService';

export default function InventoryManagement() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await getInventory();
      setInventory(data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      toast({ title: 'Error', description: 'Failed to load inventory data', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const inventoryColumns: Column<InventoryItem>[] = [
    {
      key: 'name',
      header: 'Item',
      cell: (item) => (
        <div className="flex flex-col">
          <p className="font-medium">{item.name}</p>
          <p className="text-xs text-muted-foreground">{item.category}</p>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Stock Level',
      cell: (item) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className={`font-medium ${item.current_stock_level <= item.min_stock_level ? 'text-destructive' : 'text-success'}`}>
              {item.current_stock_level} {item.unit}
            </span>
            {item.current_stock_level <= item.min_stock_level && (
              <AlertTriangle className="h-4 w-4 text-destructive" />
            )}
          </div>
          <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className={`h-full ${item.current_stock_level <= item.min_stock_level ? 'bg-destructive' : 'bg-success'}`}
              style={{ width: `${Math.min((item.current_stock_level / (item.min_stock_level * 2 || 1)) * 100, 100)}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'min_stock',
      header: 'Min Stock',
      cell: (item) => <span>{item.min_stock_level} {item.unit}</span>,
    },
    {
      key: 'actions',
      header: '',
      cell: (item) => (
        <div className="flex gap-2">
          <Button size="icon" variant="outline" className="h-8 w-8 text-info" onClick={() => handleEdit(item)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="outline" className="h-8 w-8 text-primary" onClick={() => toast({ title: 'Order stock clicked' })}>
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-24',
    },
  ];

  const lowStockCount = inventory.filter(i => i.current_stock_level <= i.min_stock_level).length;
  const categories = useMemo(() => Array.from(new Set(inventory.map(i => i.category))), [inventory]);

  const handleAdd = () => {
    setSelectedItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item: InventoryItem) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: `Inventory item ${selectedItem ? 'updated' : 'added'} successfully` });
    setIsModalOpen(false);
    fetchData();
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
          title="Inventory Management"
          description="Track raw materials and ingredient stock levels"
        />
        <div className="flex gap-2">
          <Button variant="outline" className="w-fit flex items-center gap-2" onClick={() => navigate('/vendors')}>
            <Truck className="h-4 w-4" />
            Manage Suppliers
          </Button>
          <Button className="w-fit flex items-center gap-2" onClick={handleAdd}>
            <Plus className="h-4 w-4" />
            Add New Item
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Items" value={inventory.length} icon={<Boxes className="h-5 w-5 text-primary" />} />
        <StatCard title="Low Stock Alerts" value={lowStockCount} icon={<AlertTriangle className="h-5 w-5 text-destructive" />} variant={lowStockCount > 0 ? 'destructive' : 'default'} />
        <StatCard title="Categories" value={categories.length} icon={<Boxes className="h-5 w-5 text-info" />} variant="info" />
      </div>

      <DataTable 
        data={inventory} 
        columns={inventoryColumns} 
        searchPlaceholder="Search raw materials..." 
        searchKey="name" 
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedItem ? 'Edit Inventory Item' : 'Add New Inventory Item'}
        description="Manage stock levels for ingredients and raw materials"
        onSubmit={handleSubmit}
        submitLabel={selectedItem ? 'Update Item' : 'Add Item'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Item Name</Label>
              <Input defaultValue={selectedItem?.name} placeholder="e.g. Tomato" />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Input defaultValue={selectedItem?.category} placeholder="e.g. Vegetables" />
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
              <Input defaultValue={selectedItem?.unit} placeholder="kg, L, etc." />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
