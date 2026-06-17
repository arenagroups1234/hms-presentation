import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { motion } from 'framer-motion';
import {
  getInventoryCategories,
  createInventoryCategory,
  updateInventoryCategory,
  deleteInventoryCategory,
} from '@/services/inventoryService';
import { InventoryCategory } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Pencil, 
  Trash2, 
  Tag, 
  Loader2, 
  Plus, 
  FolderTree, 
  CheckCircle2, 
  XCircle, 
  FileStack, 
  Eye,
  Download,
  Search,
  RotateCcw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';

export default function InventoryCategories() {
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<InventoryCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<InventoryCategory | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
  const { toast } = useToast();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parentCategoryId: '',
    status: 'active' as 'active' | 'inactive',
    displayOrder: 0,
    icon: 'Tag'
  });

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const data = await getInventoryCategories();
      setCategories(data);
      setFilteredCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast({
        title: 'Error',
        description: 'Failed to load inventory categories',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    let result = categories;
    if (searchTerm) {
      result = result.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (statusFilter !== 'all') {
      result = result.filter(c => c.status === statusFilter);
    }
    setFilteredCategories(result);
  }, [searchTerm, statusFilter, categories]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
  };

  const handleAdd = () => {
    setSelectedCategory(null);
    setFormData({ 
      name: '', 
      description: '', 
      parentCategoryId: '', 
      status: 'active', 
      displayOrder: categories.length + 1,
      icon: 'Tag'
    });
    setIsModalOpen(true);
  };

  const handleEdit = (category: InventoryCategory) => {
    setSelectedCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      parentCategoryId: category.parentCategoryId || '',
      status: category.status,
      displayOrder: category.displayOrder,
      icon: category.icon || 'Tag'
    });
    setIsModalOpen(true);
  };

  const handleView = (category: InventoryCategory) => {
    setSelectedCategory(category);
    setIsViewOpen(true);
  };

  const handleDelete = (id: string) => {
    setCategoryToDelete(id);
    setIsDeleting(true);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    try {
      await deleteInventoryCategory(categoryToDelete);
      setCategories(prev => prev.filter(c => c.id !== categoryToDelete));
      toast({ title: 'Success', description: 'Category deleted successfully' });
      fetchCategories();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete category',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
      setCategoryToDelete(null);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      if (selectedCategory?.id) {
        await updateInventoryCategory(selectedCategory.id, formData);
        setCategories(prev => prev.map(c => c.id === selectedCategory.id ? { ...c, ...formData } : c));
        toast({ title: 'Success', description: 'Category updated successfully' });
      } else {
        const newCat = await createInventoryCategory(formData);
        setCategories(prev => [...prev, {
          id: newCat.id || `cat-${Math.floor(1000 + Math.random() * 9000)}`,
          name: formData.name,
          description: formData.description,
          status: formData.status,
          displayOrder: formData.displayOrder,
          totalItems: 0,
          createdAt: new Date().toISOString()
        }]);
        toast({ title: 'Success', description: 'Category created successfully' });
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save category',
        variant: 'destructive',
      });
    }
  };

  const exportToCSV = () => {
    let headers = ['Category Name', 'Description', 'Total Items Linked', 'Status', 'Created Date'];
    let csvContent = headers.join(',') + '\n';
    
    filteredCategories.forEach(cat => {
      let row = [
        `"${cat.name.replace(/"/g, '""')}"`,
        `"${(cat.description || '').replace(/"/g, '""')}"`,
        cat.totalItems || 0,
        `"${cat.status}"`,
        `"${cat.createdAt ? new Date(cat.createdAt).toLocaleDateString() : 'N/A'}"`
      ];
      csvContent += row.join(',') + '\n';
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStr = new Date().toISOString().slice(0, 10);
    link.setAttribute('download', `Inventory_Categories_Export_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: 'Export Successful',
      description: 'Categories list downloaded as CSV.',
    });
  };

  const columns: Column<InventoryCategory>[] = [
    {
      key: 'name',
      header: 'Category Name',
      cell: (category) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-sm">
            <Tag className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground/90">{category.name}</p>
            {category.description && (
              <p className="text-xs text-muted-foreground line-clamp-1">
                {category.description}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'totalItems',
      header: 'Total Items',
      cell: (category) => (
        <div className="flex items-center gap-2">
          <FileStack className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">{category.totalItems || 0} Items</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (category) => (
        <StatusBadge status={category.status} />
      ),
    },
    {
      key: 'created_at',
      header: 'Created Date',
      cell: (category) => category.createdAt ? new Date(category.createdAt).toLocaleDateString() : 'N/A',
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (category) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary transition-colors" onClick={() => handleView(category)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-primary/10 hover:text-primary transition-colors"
            onClick={() => handleEdit(category)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors"
            onClick={() => handleDelete(category.id!)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-32',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground animate-pulse">Loading inventory categories...</p>
        </div>
      </div>
    );
  }

  const stats = {
    total: categories.length,
    active: categories.filter(c => c.status === 'active').length,
    inactive: categories.filter(c => c.status === 'inactive').length,
    totalItems: categories.reduce((acc, curr) => acc + (curr.totalItems || 0), 0)
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8 pb-10"
    >
      <PageHeader
        title="Inventory Categories"
        description="Organize and manage your inventory items with custom categories"
        action={{ 
          label: 'Add Category', 
          onClick: handleAdd, 
          icon: <Plus className="h-4 w-4 mr-2" /> 
        }}
      >
        <Button variant="outline" className="shadow-sm" onClick={exportToCSV}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Categories"
          value={stats.total}
          icon={<FolderTree className="h-6 w-6 text-primary" />}
          className="border-none shadow-md bg-gradient-to-br from-white to-primary/5 dark:from-slate-950 dark:to-primary/10"
        />
        <StatCard
          title="Active Categories"
          value={stats.active}
          icon={<CheckCircle2 className="h-6 w-6 text-emerald-500" />}
          className="border-none shadow-md bg-gradient-to-br from-white to-emerald-50/50 dark:from-slate-950 dark:to-emerald-500/10"
        />
        <StatCard
          title="Inactive"
          value={stats.inactive}
          icon={<XCircle className="h-6 w-6 text-rose-500" />}
          className="border-none shadow-md bg-gradient-to-br from-white to-rose-50/50 dark:from-slate-950 dark:to-rose-500/10"
        />
        <StatCard
          title="Total Items Linked"
          value={stats.totalItems}
          icon={<FileStack className="h-6 w-6 text-amber-500" />}
          className="border-none shadow-md bg-gradient-to-br from-white to-amber-50/50 dark:from-slate-950 dark:to-amber-500/10"
        />
      </div>

      {/* Filters Section */}
      <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm overflow-hidden">
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="relative col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search Category..." 
                className="pl-10 h-11 bg-background/50 border-muted-foreground/20 focus-visible:ring-primary/30"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-11 bg-background/50 border-muted-foreground/20">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="h-11 flex-1 border-dashed"
                onClick={handleResetFilters}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="bg-card rounded-2xl shadow-xl border-none overflow-hidden glassmorphism">
        <DataTable
          data={filteredCategories}
          columns={columns}
          className="border-none"
        />
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedCategory ? 'Edit Category' : 'Add New Category'}
        description="Enter the details below to organize your inventory"
        onSubmit={handleSubmit}
        submitLabel={selectedCategory ? 'Save Changes' : 'Create Category'}
        className="max-w-xl"
      >
        <div className="space-y-6 pt-4">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-semibold">Category Name</Label>
              <Input
                id="name"
                placeholder="e.g., Housekeeping"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="h-11 bg-muted/30 border-muted-foreground/20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="parent" className="text-sm font-semibold">Parent Category</Label>
              <Select 
                value={formData.parentCategoryId} 
                onValueChange={(val) => setFormData({ ...formData, parentCategoryId: val })}
              >
                <SelectTrigger className="h-11 bg-muted/30 border-muted-foreground/20">
                  <SelectValue placeholder="Select Parent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (Top Level)</SelectItem>
                  {categories.filter(c => c.id !== selectedCategory?.id).map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-semibold">Description</Label>
            <Textarea
              id="description"
              placeholder="Provide a brief overview of this category..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="min-h-[100px] bg-muted/30 border-muted-foreground/20 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-6 items-end">
            <div className="space-y-2">
              <Label htmlFor="order" className="text-sm font-semibold">Display Order</Label>
              <Input
                id="order"
                type="number"
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) })}
                className="h-11 bg-muted/30 border-muted-foreground/20"
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-muted-foreground/10 h-11">
              <Label htmlFor="status" className="font-semibold text-sm">Status (Active)</Label>
              <Switch
                id="status"
                checked={formData.status === 'active'}
                onCheckedChange={(checked) => setFormData({ ...formData, status: checked ? 'active' : 'inactive' })}
              />
            </div>
          </div>
        </div>
      </ModalForm>

      <ModalForm
        open={isViewOpen}
        onOpenChange={setIsViewOpen}
        title="Category Specifications"
        description="Full overview of the selected inventory category"
        onSubmit={() => setIsViewOpen(false)}
        submitLabel="Close"
        className="max-w-md"
      >
        <div className="space-y-4 py-2">
          <div className="flex items-center gap-3 pb-3 border-b border-muted-foreground/10">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-sm">
              <Tag className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h4 className="font-bold text-base text-foreground/90">{selectedCategory?.name}</h4>
              <span className="text-[10px] uppercase font-mono tracking-wider text-muted-foreground">Category Specification</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">Category ID</span>
              <span className="font-medium font-mono text-xs">{selectedCategory?.id}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">Status</span>
              <span className="block mt-0.5">
                <StatusBadge status={selectedCategory?.status === 'active' ? 'active' : 'inactive'} />
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">Display Order</span>
              <span className="font-medium">{selectedCategory?.displayOrder || 'N/A'}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">Total Linked Items</span>
              <span className="font-medium">{selectedCategory?.totalItems || 0} Items</span>
            </div>
            <div className="space-y-1 col-span-2">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">Description</span>
              <p className="text-muted-foreground bg-muted/20 p-2.5 rounded-lg text-xs leading-relaxed mt-0.5">
                {selectedCategory?.description || 'No description provided.'}
              </p>
            </div>
            <div className="space-y-1 col-span-2">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">Created Date</span>
              <span className="font-medium text-xs mt-0.5 block">
                {selectedCategory?.createdAt ? new Date(selectedCategory.createdAt).toLocaleString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </ModalForm>

      <ConfirmDialog
        open={isDeleting}
        onOpenChange={setIsDeleting}
        title="Delete Category"
        description="Are you sure you want to delete this category? All associated items will need to be re-categorized. This action cannot be undone."
        onConfirm={confirmDelete}
        variant="destructive"
      />
    </motion.div>
  );
}

const Hammer = ({ className }: { className?: string }) => <Activity className={className} />;
