import { useState, useMemo, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Tag, Timer, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  getMenuItems, 
  getMenuCategories, 
  createMenuItem, 
  updateMenuItem, 
  deleteMenuItem, 
  type MenuItem, 
  type MenuCategory 
} from '@/services/restaurantAdminMenuService';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';

export default function MenuManagement() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<MenuItem>>({
    name: '',
    category: '',
    price: 0,
    preparation_time: 15,
    description: '',
    is_available: true
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [items, cats] = await Promise.all([
        getMenuItems(),
        getMenuCategories()
      ]);
      setMenu(items);
      setCategories(cats);
    } catch (error) {
      console.error('Error fetching menu data:', error);
      toast({ title: 'Error', description: 'Failed to load menu data', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
      cell: (item) => {
        const cat = categories.find(c => c.id === item.category || c.name === item.category);
        return (
          <Badge variant="secondary" className="flex items-center gap-1 w-fit">
            <Tag className="h-3 w-3" />
            {cat?.name || item.category}
          </Badge>
        );
      },
    },
    {
      key: 'price',
      header: 'Price',
      cell: (item) => <span className="font-medium text-success">₹{item.price}</span>,
    },
    {
      key: 'time',
      header: 'Prep Time',
      cell: (item) => (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Timer className="h-3 w-3" />
          {item.preparation_time}m
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (item) => (
        <Badge variant={item.is_available ? 'default' : 'secondary'}>
          {item.is_available ? 'Available' : 'Out of Stock'}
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
          <Button size="icon" variant="outline" className="h-8 w-8 text-destructive" onClick={() => { setItemToDelete(item.id!); setIsDeleting(true); }}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-24',
    },
  ];

  const handleAdd = () => {
    setSelectedItem(null);
    setFormData({
      name: '',
      category: categories[0]?.id || '',
      price: 0,
      preparation_time: 15,
      description: '',
      is_available: true
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: MenuItem) => {
    setSelectedItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      price: item.price,
      preparation_time: item.preparation_time,
      description: item.description,
      is_available: item.is_available
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (selectedItem?.id) {
        await updateMenuItem(selectedItem.id, formData);
        toast({ title: 'Success', description: 'Menu item updated successfully' });
      } else {
        await createMenuItem(formData);
        toast({ title: 'Success', description: 'Menu item added successfully' });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('Error saving menu item:', error);
      toast({ title: 'Error', description: 'Failed to save menu item', variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deleteMenuItem(itemToDelete);
      toast({ title: 'Success', description: 'Menu item deleted successfully' });
      fetchData();
    } catch (error) {
      console.error('Error deleting menu item:', error);
      toast({ title: 'Error', description: 'Failed to delete menu item', variant: 'destructive' });
    } finally {
      setIsDeleting(false);
      setItemToDelete(null);
    }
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
          title="Menu Management"
          description="Create and manage your restaurant menu items"
        />
        <Button className="w-fit flex items-center gap-2" onClick={handleAdd}>
          <Plus className="h-4 w-4" />
          Add Item
        </Button>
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
              <Input 
                value={formData.name} 
                onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                placeholder="e.g. Butter Chicken" 
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select 
                value={formData.category} 
                onValueChange={(val) => setFormData({ ...formData, category: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(c => (
                    <SelectItem key={c.id} value={c.id || ''}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Price (₹)</Label>
              <Input 
                type="number" 
                value={formData.price} 
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} 
              />
            </div>
            <div className="space-y-2">
              <Label>Prep Time (mins)</Label>
              <Input 
                type="number" 
                value={formData.preparation_time} 
                onChange={(e) => setFormData({ ...formData, preparation_time: Number(e.target.value) })} 
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea 
              value={formData.description} 
              onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
              placeholder="Short description of the dish..." 
            />
          </div>
          <div className="space-y-2">
            <Label>Availability Status</Label>
            <Select 
              value={formData.is_available ? 'available' : 'out-of-stock'} 
              onValueChange={(val) => setFormData({ ...formData, is_available: val === 'available' })}
            >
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

      <ConfirmDialog
        open={isDeleting}
        onOpenChange={setIsDeleting}
        title="Delete Menu Item"
        description="Are you sure you want to delete this menu item? This action cannot be undone."
        onConfirm={handleDelete}
      />
    </div>
  );
}

