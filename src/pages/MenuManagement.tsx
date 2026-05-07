import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatCard } from '@/components/common/StatCard';
import { ModalForm } from '@/components/common/ModalForm';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Edit3, Trash2 } from 'lucide-react';

type MenuCategory = 'Veg' | 'Non-Veg' | 'Drinks';
type Availability = 'available' | 'out_of_stock';

interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  availability: Availability;
  description: string;
  image?: string;
}

const defaultItem: Partial<MenuItem> = {
  name: '',
  category: 'Veg',
  price: 0,
  availability: 'available',
  description: '',
  image: '',
};

export default function MenuManagement() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MenuCategory>('all');
  const [items, setItems] = useState<MenuItem[]>([
    {
      id: 'item-001',
      name: 'Paneer Tikka',
      category: 'Veg',
      price: 320,
      availability: 'available',
      description: 'Grilled paneer cubes with spices.',
      image: '',
    },
    {
      id: 'item-002',
      name: 'Chicken Biryani',
      category: 'Non-Veg',
      price: 420,
      availability: 'available',
      description: 'Aromatic biryani with tender chicken.',
      image: '',
    },
    {
      id: 'item-003',
      name: 'Mango Lassi',
      category: 'Drinks',
      price: 120,
      availability: 'out_of_stock',
      description: 'Refreshing mango yogurt drink.',
      image: '',
    },
  ]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [itemForm, setItemForm] = useState<Partial<MenuItem>>(defaultItem);

  const filteredItems = useMemo(
    () => items.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    }),
    [items, search, categoryFilter]
  );

  const totalItems = items.length;
  const availableItems = items.filter((item) => item.availability === 'available').length;
  const outOfStockItems = items.filter((item) => item.availability === 'out_of_stock').length;

  const columns: Column<MenuItem>[] = [
    {
      key: 'name',
      header: 'Item Name',
      cell: (item) => <span className="font-medium">{item.name}</span>,
    },
    {
      key: 'category',
      header: 'Category',
      cell: (item) => <span>{item.category}</span>,
    },
    {
      key: 'price',
      header: 'Price',
      cell: (item) => <span>₹{item.price}</span>,
    },
    {
      key: 'availability',
      header: 'Availability',
      cell: (item) => <StatusBadge status={item.availability} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (item) => (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedItem(item);
              setItemForm(item);
              setIsModalOpen(true);
            }}
          >
            <Edit3 className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setItems((prev) => prev.filter((menuItem) => menuItem.id !== item.id))}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
      className: 'w-40',
    },
  ];

  const openAddItem = () => {
    setSelectedItem(null);
    setItemForm(defaultItem);
    setIsModalOpen(true);
  };

  const handleSubmitItem = () => {
    if (!itemForm.name || !itemForm.category || itemForm.price === undefined) {
      return;
    }

    if (selectedItem) {
      setItems((prev) => prev.map((item) =>
        item.id === selectedItem.id
          ? { ...item, ...(itemForm as MenuItem) }
          : item
      ));
    } else {
      const nextId = `item-${items.length ? items.length + 1 : 1}`;
      setItems((prev) => [
        {
          id: nextId,
          name: itemForm.name || '',
          category: itemForm.category as MenuCategory,
          price: itemForm.price || 0,
          availability: itemForm.availability as Availability,
          description: itemForm.description || '',
          image: itemForm.image,
        },
        ...prev,
      ]);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menu Management"
        description="Manage restaurant menu items, pricing, and availability."
        action={{ label: 'Add Menu Item', onClick: openAddItem, icon: <Plus className="h-4 w-4" /> }}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Total Items" value={totalItems} variant="default" />
        <StatCard title="Available" value={availableItems} variant="success" />
        <StatCard title="Out of Stock" value={outOfStockItems} variant="warning" />
      </div>

      <div className="grid gap-4 md:grid-cols-3 items-end">
        <div className="md:col-span-2">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu items..."
            className="w-full"
          />
        </div>
        <div>
          <Label>Category</Label>
          <Select value={categoryFilter} onValueChange={(value) => setCategoryFilter(value as 'all' | MenuCategory)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="Veg">Veg</SelectItem>
              <SelectItem value="Non-Veg">Non-Veg</SelectItem>
              <SelectItem value="Drinks">Drinks</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable<MenuItem>
        data={filteredItems}
        columns={columns}
        // searchPlaceholder="Search menu items..."
        // searchKey="name"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedItem ? 'Edit Menu Item' : 'Add Menu Item'}
        description={selectedItem ? 'Update menu details.' : 'Add a new item to the restaurant menu.'}
        onSubmit={handleSubmitItem}
        submitLabel={selectedItem ? 'Save Changes' : 'Create Item'}
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Item Name</Label>
            <Input
              value={itemForm.name || ''}
              onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={itemForm.category || 'Veg'}
                onValueChange={(value) => setItemForm({ ...itemForm, category: value as MenuCategory })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Veg">Veg</SelectItem>
                  <SelectItem value="Non-Veg">Non-Veg</SelectItem>
                  <SelectItem value="Drinks">Drinks</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Price</Label>
              <Input
                type="number"
                min={0}
                value={itemForm.price ?? 0}
                onChange={(e) => setItemForm({ ...itemForm, price: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={itemForm.description || ''}
              onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
              className="min-h-[120px]"
            />
          </div>
          <div className="space-y-2">
            <Label>Image URL (optional)</Label>
            <Input
              value={itemForm.image || ''}
              onChange={(e) => setItemForm({ ...itemForm, image: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Availability</Label>
            <Select
              value={itemForm.availability || 'available'}
              onValueChange={(value) => setItemForm({ ...itemForm, availability: value as Availability })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select availability" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
