import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { mockMenuItems } from '@/data/mockData';
import { MenuItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Tag, Utensils, Timer, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function MenuManagement() {
  const [menu, setMenu] = useState<MenuItem[]>(mockMenuItems);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const { toast } = useToast();

  const menuColumns: Column<MenuItem>[] = [
    {
      key: 'name',
      header: 'Item',
      cell: (item) => (
        <div className="flex flex-col">
          <p className="font-medium">{item.name}</p>
          <p className="text-xs text-muted-foreground line-clamp-1">{item.description}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      cell: (item) => (
        <Badge variant="secondary" className="flex items-center gap-1 w-fit">
          <Tag className="h-3 w-3" />
          {item.category}
        </Badge>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      cell: (item) => <span className="font-medium text-success">₹{item.price.toFixed(2)}</span>,
    },
    {
      key: 'time',
      header: 'Prep Time',
      cell: (item) => (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Timer className="h-3 w-3" />
          {item.preparationTime}m
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (item) => (
        <Badge variant={item.available ? 'default' : 'secondary'}>
          {item.available ? 'Available' : 'Out of Stock'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (item) => (
        <div className="flex gap-2">
          <Button size="icon" variant="outline" className="h-8 w-8 text-info" onClick={() => handleEdit(item)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="outline" className="h-8 w-8 text-destructive" onClick={() => toast({ title: 'Delete clicked' })}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-24',
    },
  ];

  const categories = useMemo(() => Array.from(new Set(menu.map(m => m.category))), [menu]);

  const handleAdd = () => {
    setSelectedItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item: MenuItem) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: `Menu item ${selectedItem ? 'updated' : 'added'} successfully` });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Menu Management"
          description="Create and manage your restaurant menu items"
        />
        <Button className="w-fit flex items-center gap-2" onClick={handleAdd}>
          <Plus className="h-4 w-4" />
          Add Item
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-muted-foreground uppercase">Filter Category</label>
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
          <label className="text-xs font-semibold text-muted-foreground uppercase">Availability</label>
          <Select defaultValue="all">
            <SelectTrigger>
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="out-of-stock">Out of Stock</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable 
        data={menu} 
        columns={menuColumns} 
        searchPlaceholder="Search menu items..." 
        searchKey="name" 
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedItem ? 'Edit Menu Item' : 'Add New Menu Item'}
        description="Fill in the details for the menu item"
        onSubmit={handleSubmit}
        submitLabel={selectedItem ? 'Update Item' : 'Add Item'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Item Name</Label>
              <Input defaultValue={selectedItem?.name} placeholder="e.g. Butter Chicken" />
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
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Price (₹)</Label>
              <Input type="number" defaultValue={selectedItem?.price} />
            </div>
            <div className="space-y-2">
              <Label>Prep Time (mins)</Label>
              <Input type="number" defaultValue={selectedItem?.preparationTime} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea defaultValue={selectedItem?.description} placeholder="Short description of the dish..." />
          </div>
          <div className="space-y-2">
            <Label>Availability Status</Label>
            <Select defaultValue={selectedItem ? (selectedItem.available ? "available" : "out-of-stock") : "available"}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="out-of-stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
