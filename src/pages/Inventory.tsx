import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { 
  getInventory as getHotelInventory, 
  getInventoryCategories,
  createInventoryItem,
  updateInventoryItem,
  type InventoryItem,
  type InventoryCategory 
} from '@/services/inventoryService';
import { getInventory as getRestaurantInventory } from '@/services/restaurantAdminInventoryService';
import { useAuthStore } from '@/stores/authStore';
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
import { Pencil, Boxes, AlertTriangle, Package, TrendingDown, Loader2, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

export default function Inventory() {
  const { user } = useAuthStore();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    current_stock_level: 0,
    min_stock_level: 0,
    unit: 'pcs'
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [inventoryData, categoriesData] = await Promise.all([
        user?.role === 'restaurant_admin' ? getRestaurantInventory() : getHotelInventory(),
        getInventoryCategories()
      ]);
      console.log('RAW INVENTORY DATA FROM API =>', inventoryData);
      setInventory(inventoryData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({ title: 'Error', description: 'Failed to load inventory data', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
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
            <p className="text-sm text-muted-foreground">
              {categories.find(c => c.id === item.category || c.name === item.category)?.name || item.category}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Stock Level',
      cell: (item: any) => {
        // Try all possible field names from various API versions
        const current = item.current_stock_level ?? 
                        item.current_stock ?? 
                        item.quantity ?? 
                        item.stock_level ?? 
                        item.stock ?? 
                        0;

        const min = item.min_stock_level ?? 
                    item.min_stock ?? 
                    item.minimum_stock ?? 
                    0;

        const unit = item.unit || 'pcs';
        const percentage = min > 0 ? (Number(current) / Number(min)) * 100 : 100;
        const isLow = Number(current) < Number(min);
        
        return (
          <div className="space-y-1 w-32">
            <div className="flex items-center justify-between text-sm">
              <span className={isLow ? 'text-destructive font-medium' : 'font-medium'}>
                {current} {unit}
              </span>
              {isLow && <AlertTriangle className="h-4 w-4 text-destructive" />}
            </div>
            <Progress
              value={Math.min(percentage, 100)}
              className={isLow ? '[&>div]:bg-destructive' : ''}
            />
            <p className="text-[10px] text-muted-foreground flex justify-between">
              <span>Min: {min}</span>
              {(item.quantity !== undefined && item.current_stock_level !== undefined) && (
                <span>Total: {item.quantity}</span>
              )}
            </p>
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
    setFormData({
      name: '',
      category: categories[0]?.id || '',
      current_stock_level: 0,
      min_stock_level: 0,
      unit: 'pcs'
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: InventoryItem) => {
    setSelectedItem(item);
    // Find matching category ID if item.category is a name
    const categoryId = categories.find(c => c.name === item.category || c.id === item.category)?.id || item.category;
    setFormData({
      name: item.name,
      category: categoryId,
      current_stock_level: item.current_stock_level,
      min_stock_level: item.min_stock_level,
      unit: item.unit
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      // Final safeguard: Ensure we are sending an ID, not a name
      const categoryId = categories.find(c => c.id === formData.category || c.name === formData.category)?.id || formData.category;
      const finalPayload = { ...formData, category: categoryId };
      
      console.log('SUBMITTING INVENTORY PAYLOAD =>', finalPayload);
      if (selectedItem?.id) {
        await updateInventoryItem(selectedItem.id, finalPayload);
        toast({ title: 'Success', description: 'Item updated successfully' });
      } else {
        await createInventoryItem(finalPayload);
        toast({ title: 'Success', description: 'Item added successfully' });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      console.error('INVENTORY SAVE ERROR =>', error?.response?.data);
      toast({ 
        title: 'Error', 
        description: error?.response?.data ? JSON.stringify(error.response.data) : 'Failed to save item', 
        variant: 'destructive' 
      });
    }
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
        action={{ label: 'Add Item', onClick: handleAdd, icon: <Plus className="h-4 w-4" /> }}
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
          value={categories.length}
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
              <Input 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                placeholder="Item name" 
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select 
                value={formData.category} 
                onValueChange={val => setFormData({...formData, category: val})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id!}>
                      {cat.name}
                    </SelectItem>
                  ))}
                  {categories.length === 0 && (
                    <div className="p-2 text-sm text-muted-foreground text-center">
                      No categories found.
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input 
                type="number" 
                value={formData.current_stock_level} 
                onChange={e => setFormData({...formData, current_stock_level: Number(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <Label>Min Stock</Label>
              <Input 
                type="number" 
                value={formData.min_stock_level} 
                onChange={e => setFormData({...formData, min_stock_level: Number(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <Label>Unit</Label>
              <Input 
                value={formData.unit} 
                onChange={e => setFormData({...formData, unit: e.target.value})}
                placeholder="pcs" 
              />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
