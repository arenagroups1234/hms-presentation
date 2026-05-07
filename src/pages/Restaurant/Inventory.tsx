import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { mockRestaurantInventory, mockVendors } from '@/data/mockData';
import { RestaurantInventoryItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Boxes, Plus, Edit, Trash2, AlertTriangle, Truck, ShoppingCart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function InventoryManagement() {
  const [inventory, setInventory] = useState<RestaurantInventoryItem[]>(mockRestaurantInventory);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<RestaurantInventoryItem | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const inventoryColumns: Column<RestaurantInventoryItem>[] = [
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
            <span className={`font-medium ${item.quantity <= item.minStock ? 'text-destructive' : 'text-success'}`}>
              {item.quantity} {item.unit}
            </span>
            {item.quantity <= item.minStock && (
              <AlertTriangle className="h-4 w-4 text-destructive" />
            )}
          </div>
          <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className={`h-full ${item.quantity <= item.minStock ? 'bg-destructive' : 'bg-success'}`}
              style={{ width: `${Math.min((item.quantity / (item.minStock * 2)) * 100, 100)}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'minStock',
      header: 'Min Stock',
      cell: (item) => <span>{item.minStock} {item.unit}</span>,
    },
    {
      key: 'price',
      header: 'Unit Price',
      cell: (item) => <span className="font-medium">₹{item.price.toFixed(2)}</span>,
    },
    {
      key: 'lastRestocked',
      header: 'Last Restock',
      cell: (item) => <span className="text-sm text-muted-foreground">{new Date(item.lastRestocked).toLocaleDateString()}</span>,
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

  const lowStockItems = inventory.filter(i => i.quantity <= i.minStock).length;
  const categories = useMemo(() => Array.from(new Set(inventory.map(i => i.category))), [inventory]);

  const handleAdd = () => {
    setSelectedItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item: RestaurantInventoryItem) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: `Inventory item ${selectedItem ? 'updated' : 'added'} successfully` });
    setIsModalOpen(false);
  };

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
        {/* <StatCard title="Low Stock Alerts" value={lowStockItems} icon={<AlertTriangle className="h-5 w-5 text-destructive" />} variant="Destructive" /> */}
        <StatCard title="Pending Orders" value={2} icon={<ShoppingCart className="h-5 w-5 text-warning" />} variant="warning" />
        <StatCard title="Inventory Value" value="₹42,500" icon={<Boxes className="h-5 w-5 text-success" />} variant="success" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="flex flex-col gap-2">
          <Label className="text-xs font-semibold text-muted-foreground uppercase">Filter Category</Label>
          <Select defaultValue="all">
            <SelectTrigger>
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label className="text-xs font-semibold text-muted-foreground uppercase">Stock Status</Label>
          <Select defaultValue="all">
            <SelectTrigger>
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="low">Low Stock</SelectItem>
              <SelectItem value="in-stock">In Stock</SelectItem>
            </SelectContent>
          </Select>
        </div>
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
              <Select defaultValue={selectedItem?.category}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
              <Input defaultValue={selectedItem?.unit} placeholder="kg, L, etc." />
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
                <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
                <SelectContent>
                  {mockVendors.map(v => (
                    <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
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
