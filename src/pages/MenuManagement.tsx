import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  UtensilsCrossed, Plus, Search, Filter, Eye, Edit2, Trash2, 
  Flame, Star, CheckCircle2, Info, ChevronRight, TrendingUp,
  ShoppingBag, Zap, Heart, Sparkles, Download, Printer
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { DataTable } from '@/components/common/DataTable';
import { getMenuItems, createMenuItem, updateMenuItem, deleteMenuItem } from '@/services/restaurantAdminMenuService';
import { MenuItem } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ModalForm } from '@/components/common/ModalForm';

const GlobalMenuManagement = () => {
  const { toast } = useToast();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const navigate = useNavigate();

  // Filters State
  const [foodTypeFilter, setFoodTypeFilter] = useState('all');
  const [spiceFilter, setSpiceFilter] = useState('all');

  // Modal States
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [viewingItem, setViewingItem] = useState<MenuItem | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('main_course');
  const [foodType, setFoodType] = useState('veg');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [prepTime, setPreparationTime] = useState('15');
  const [spiceLevel, setSpiceLevel] = useState('none');
  const [isFeatured, setIsFeatured] = useState(false);
  const [available, setAvailable] = useState(true);
  const [description, setDescription] = useState('');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesFood = foodTypeFilter === 'all' || item.foodType === foodTypeFilter;
      const matchesSpice = spiceFilter === 'all' || item.spiceLevel === spiceFilter;
      return matchesSearch && matchesCategory && matchesFood && matchesSpice;
    });
  }, [menuItems, search, activeCategory, foodTypeFilter, spiceFilter]);

  function handlePrintReport() {
    if (filteredItems.length === 0) {
      toast({ title: 'No data to print', variant: 'destructive' });
      return;
    }

    const menuRows = filteredItems.map((item, index) => `
      <tr>
        <td style="text-align: center; font-weight: 800; color: #94a3b8;">${index + 1}</td>
        <td>
          <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${item.name}</div>
          <div style="font-size: 9px; color: #64748b; font-weight: 600;">ID: ${item.id}</div>
        </td>
        <td style="font-weight: 700; color: #475569; text-transform: uppercase; font-size: 10px;">${item.category.replace('_', ' ')}</td>
        <td style="font-weight: 700; color: #475569; text-transform: uppercase; font-size: 10px;">${item.foodType}</td>
        <td style="font-weight: 800; color: #0f172a; font-size: 11px;">₹${item.discountPrice && item.discountPrice < item.price ? item.discountPrice : item.price}</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${item.available ? 'background: #d1fae5; color: #065f46;' : 'background: #fee2e2; color: #991b1b;'}">
            ${item.available ? 'In Stock' : 'Out of Stock'}
          </span>
        </td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Menu Report - ${new Date().toLocaleDateString()}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap');
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; background: #fff; }
            .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 4px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .title-section h1 { margin: 0; font-size: 28px; font-weight: 900; letter-spacing: -1px; color: #0f172a; text-transform: uppercase; }
            .title-section p { margin: 5px 0 0 0; color: #64748b; font-weight: 600; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }
            .meta-info { text-align: right; }
            .meta-info div { font-size: 10px; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 2px; }
            .meta-info span { font-size: 12px; font-weight: 800; color: #0f172a; }
            table { width: 100%; border-collapse: separate; border-spacing: 0; margin-top: 20px; }
            th { background: #f8fafc; color: #64748b; font-weight: 800; text-transform: uppercase; font-size: 10px; padding: 12px 15px; text-align: left; border-bottom: 2px solid #f1f5f9; }
            td { padding: 15px; border-bottom: 1px solid #f1f5f9; }
            .footer { margin-top: 50px; padding-top: 20px; border-top: 2px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; }
            .footer-text { font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title-section">
              <h1>Enterprise Menu</h1>
              <p>Master Directory Report</p>
            </div>
            <div class="meta-info">
              <div>Generated On</div>
              <span>${new Date().toLocaleString()}</span>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th style="width: 40px; text-align: center;">#</th>
                <th>Menu Item</th>
                <th>Category</th>
                <th>Dietary Type</th>
                <th>Price</th>
                <th style="text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${menuRows}
            </tbody>
          </table>
          <div class="footer">
            <div class="footer-text">Confidential Menu Report</div>
            <div class="footer-text">Page 1 of 1</div>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(reportHtml);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  }

  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      try {
        const data = await getMenuItems();
        setMenuItems(data);
      } catch (err: any) {
        toast({ title: 'Failed to load menu', description: err?.response?.data?.detail || 'Server error', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const handleAddClick = () => {
    setEditingItem(null);
    setName('');
    setCategory('main_course');
    setFoodType('veg');
    setPrice('');
    setDiscountPrice('');
    setPreparationTime('15');
    setSpiceLevel('none');
    setIsFeatured(false);
    setAvailable(true);
    setDescription('');
    setIsAddEditModalOpen(true);
  };

  const handleEditClick = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category);
    setFoodType(item.foodType);
    setPrice(item.price.toString());
    setDiscountPrice(item.discountPrice ? item.discountPrice.toString() : '');
    setPreparationTime(item.preparationTime.toString());
    setSpiceLevel(item.spiceLevel);
    setIsFeatured(item.isFeatured);
    setAvailable(item.available);
    setDescription(item.description);
    setIsAddEditModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!name.trim() || !price) {
      toast({ title: "Validation Error", description: "Name and Price are mandatory", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const payload: Partial<MenuItem> = { 
        name: name.trim(), 
        category: category as any, 
        foodType: foodType as any, 
        price: parseFloat(price), 
        discountPrice: discountPrice ? parseFloat(discountPrice) : undefined,
        preparationTime: parseInt(prepTime),
        spiceLevel: spiceLevel as any,
        isFeatured,
        available,
        description: description.trim(),
        image: editingItem?.image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&q=80'
      };

      if (editingItem) {
        const updated = await updateMenuItem(editingItem.id, payload);
        setMenuItems(prev => prev.map(m => m.id === updated.id ? updated : m));
        toast({ title: "Item Updated!", description: `${name} has been updated.` });
      } else {
        const newItem = await createMenuItem(payload);
        setMenuItems(prev => [newItem, ...prev]);
        toast({ title: "Item Added!", description: `${name} has been added to the master menu.` });
      }
      setIsAddEditModalOpen(false);
    } catch (err: any) {
      const msg = err?.response?.data
        ? Object.entries(err.response.data).map(([k, v]) => `${k}: ${v}`).join(' | ')
        : 'Something went wrong.';
      toast({ title: 'Operation Failed', description: msg, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExport = () => {
    if (filteredItems.length === 0) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }
    const headers = ['ID', 'Dish Name', 'Category', 'Dietary Type', 'Price (₹)', 'Discount Price (₹)', 'Prep Time (m)', 'Spice Level', 'Status', 'Featured'];
    const csvContent = [
      headers.join(','),
      ...filteredItems.map(item => [
        item.id,
        item.name,
        item.category,
        item.foodType,
        item.price,
        item.discountPrice || '',
        item.preparationTime,
        item.spiceLevel,
        item.available ? 'In Stock' : 'Out of Stock',
        item.isFeatured ? 'Yes' : 'No'
      ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Menu_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: 'Export Successful', description: 'Menu directory exported as CSV.' });
  };

  

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this menu item?")) {
      await deleteMenuItem(id);
      setMenuItems(menuItems.filter(item => item.id !== id));
      toast({ title: "Removed", description: "Menu item has been deleted from the database." });
    }
  };

  const getFoodTypeBadge = (type: string) => {
    switch (type) {
      case 'veg': return <Badge variant="outline" className="border-emerald-500 text-emerald-600 bg-emerald-50 py-0.5"><div className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5" /> VEG</Badge>;
      case 'non_veg': return <Badge variant="outline" className="border-red-500 text-red-600 bg-red-50 py-0.5"><div className="w-2 h-2 rounded-full bg-red-500 mr-1.5" /> NON-VEG</Badge>;
      case 'vegan': return <Badge variant="outline" className="border-green-600 text-green-700 bg-green-50 py-0.5"><div className="w-2 h-2 rounded-full bg-green-600 mr-1.5" /> VEGAN</Badge>;
      case 'jain': return <Badge variant="outline" className="border-blue-500 text-blue-600 bg-blue-50 py-0.5"><div className="w-2 h-2 rounded-full bg-blue-500 mr-1.5" /> JAIN</Badge>;
      default: return null;
    }
  };

  const getSpiceIcon = (level: string) => {
    if (level === 'none') return null;
    const count = level === 'mild' ? 1 : (level === 'medium' ? 2 : (level === 'hot' ? 3 : 4));
    return (
      <div className="flex gap-0.5">
        {Array.from({ length: count }).map((_, i) => (
          <Flame key={i} className="w-3 h-3 text-orange-500 fill-orange-500" />
        ))}
      </div>
    );
  };

  const columns = useMemo(() => [
    { 
      key: 'image', 
      header: 'Menu Item', 
      cell: (item: MenuItem) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-md border-2 border-white shrink-0">
            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-slate-800 flex items-center gap-2 truncate">
              <span className="truncate">{item.name}</span>
              {item.isFeatured && <Badge className="bg-yellow-400 text-black text-[8px] h-4 font-black shrink-0">FEATURED</Badge>}
            </div>
            <div className="flex items-center gap-2 mt-1 overflow-x-auto scrollbar-hide pb-1">
              {getFoodTypeBadge(item.foodType)}
              {getSpiceIcon(item.spiceLevel)}
            </div>
          </div>
        </div>
      )
    },
    { 
      key: 'category', 
      header: 'Category', 
      cell: (item: MenuItem) => {
        const getLabel = (cat: string) => {
          switch (cat) {
            case 'starter': return 'Starter';
            case 'main_course': return 'Premium Main Course';
            case 'fast_food': return 'Fast Food';
            case 'dessert': return 'Dessert';
            case 'beverage': return 'Beverage';
            case 'combo_meal': return 'Combo Meal';
            default: return cat.replace('_', ' ');
          }
        };
        return <span className="capitalize text-slate-500 font-bold text-xs whitespace-nowrap">{getLabel(item.category)}</span>;
      }
    },
    { 
      key: 'price', 
      header: 'Pricing', 
      cell: (item: MenuItem) => {
        const hasDiscount = !!item.discountPrice && item.discountPrice < item.price;
        const displayPrice = hasDiscount ? item.discountPrice : item.price;
        const originalPrice = item.price;
        
        return (
          <div className="flex flex-col whitespace-nowrap">
            <span className="font-black text-slate-900">₹{displayPrice}</span>
            {hasDiscount && (
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-slate-400 line-through">₹{originalPrice}</span>
                <span className="text-[10px] text-emerald-600 font-bold">
                  -{Math.round((1 - displayPrice / originalPrice) * 100)}%
                </span>
              </div>
            )}
          </div>
        );
      }
    },
    { 
      key: 'available', 
      header: 'Stock Status', 
      cell: (item: MenuItem) => (
        <Badge className={`px-3 py-1 rounded-lg border-none shadow-sm whitespace-nowrap ${item.available ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white' : 'bg-slate-300 text-slate-600'}`}>
          {item.available ? 'In Stock' : 'Out of Stock'}
        </Badge>
      )
    },
    { 
      key: 'popularity', 
      header: 'Performance', 
      cell: (item: MenuItem) => (
        <div className="space-y-1.5 w-24 sm:w-32">
          <div className="flex justify-between items-center text-[10px] font-black text-slate-500">
            <span>POPULARITY</span>
            <span>{item.popularity}/5.0</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600" style={{ width: `${(item.popularity / 5) * 100}%` }} />
          </div>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (item: MenuItem) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 hover:bg-blue-50 rounded-xl transition-all hover:scale-110 shrink-0" onClick={() => setViewingItem(item)}><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all hover:scale-110 shrink-0" onClick={() =>
  navigate(`/edit-menu-item/${item.id}`, {
    state: {
      menuItem: item,
    },
  })
}><Edit2 className="w-4 h-4" /></Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9 text-red-600 hover:bg-red-50 rounded-xl transition-all hover:scale-110 shrink-0"
            onClick={() => handleDelete(item.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ], [menuItems]);

  if (loading) return <div className="p-12 flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500" /></div>;

  return (
    <div className="p-6 space-y-8  bg-blue-100 dark:bg-slate-950/50  min-h-screen pb-20 animate-fade-in">
      {/* Premium Glass Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-6 rounded-[.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Enterprise Menu Management" 
          description="Master control for all restaurant offerings, seasonal specials, and pricing strategies"
          icon={UtensilsCrossed}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-10 px-6 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-lg font-black shadow-xl  rounded-2xl transition-all active:scale-[0.98]" onClick={() => navigate("/add-menu-item")}>
            <Plus className="w-6 h-6 mr-2" /> Add Dish
          </Button>
          <Button variant="outline" className="h-10 px-6 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Menu Intelligence Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-md overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><ShoppingBag className="w-20 h-20 text-orange-500" /></div>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-orange-100 rounded-lg"><Zap className="w-4 h-4 text-orange-600" /></div>
              <span className="text-xs font-black text-slate-400 uppercase tracking-tighter">Master Menu Size</span>
            </div>
            <h3 className="text-4xl font-black text-slate-800">{menuItems.length}</h3>
            <p className="text-[10px] text-slate-400 mt-2 font-bold flex items-center gap-1"><Info className="w-3 h-3" /> Includes combos & beverages</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-md overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Heart className="w-20 h-20 text-emerald-500" /></div>
          <CardContent className="p-6">
             <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-emerald-100 rounded-lg"><CheckCircle2 className="w-4 h-4 text-emerald-600" /></div>
              <span className="text-xs font-black text-slate-400 uppercase tracking-tighter">Active Items</span>
            </div>
            <h3 className="text-4xl font-black text-emerald-600">{menuItems.filter(i => i.available).length}</h3>
            <p className="text-[10px] text-emerald-500 mt-2 font-bold">+5 new dishes added this week</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-md overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500"><Star className="w-20 h-20 text-blue-500" /></div>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-blue-100 rounded-lg"><Sparkles className="w-4 h-4 text-blue-600" /></div>
              <span className="text-xs font-black text-slate-400 uppercase tracking-tighter">Best Seller</span>
            </div>
            <h3 className="text-xl font-black text-slate-800 leading-tight">Truffle Burger</h3>
            <div className="flex items-center gap-1 mt-2">
               {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-3 h-3 text-yellow-500 fill-yellow-500" />)}
            </div>
          </CardContent>
        </Card>

         
      </div>

      <div className="space-y-6">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-white/80 backdrop-blur-md border-2 border-white p-1.5 rounded-2xl shadow-xl overflow-x-auto no-scrollbar">
              <Button 
                variant={activeCategory === 'all' ? 'default' : 'ghost'} 
                onClick={() => setActiveCategory('all')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${activeCategory === 'all' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                All Master Items
              </Button>
              <Button 
                variant={activeCategory === 'starter' ? 'default' : 'ghost'} 
                onClick={() => setActiveCategory('starter')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${activeCategory === 'starter' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                Starter
              </Button>
              <Button 
                variant={activeCategory === 'main_course' ? 'default' : 'ghost'} 
                onClick={() => setActiveCategory('main_course')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${activeCategory === 'main_course' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                Premium Main Course
              </Button>
              <Button 
                variant={activeCategory === 'fast_food' ? 'default' : 'ghost'} 
                onClick={() => setActiveCategory('fast_food')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${activeCategory === 'fast_food' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                Fast Food
              </Button>
              <Button 
                variant={activeCategory === 'dessert' ? 'default' : 'ghost'} 
                onClick={() => setActiveCategory('dessert')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${activeCategory === 'dessert' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                Dessert
              </Button>
              <Button 
                variant={activeCategory === 'beverage' ? 'default' : 'ghost'} 
                onClick={() => setActiveCategory('beverage')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${activeCategory === 'beverage' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                Beverage
              </Button>
            </div>

            <div className="flex items-center gap-3">
               <div className="relative group">
                  <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                  <Input 
                    placeholder="Instant search..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-12 h-12 w-64 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-orange-500 transition-all font-bold" 
                  />
               </div>
               
               <Popover>
                  <PopoverTrigger asChild>
                     <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl relative flex items-center justify-center transition-all hover:scale-105 active:scale-95">
                        <Filter className="w-5 h-5 text-slate-600" />
                        {(foodTypeFilter !== 'all' || spiceFilter !== 'all') && (
                           <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-orange-500 text-white font-bold text-[10px] flex items-center justify-center border-2 border-white">!</span>
                        )}
                     </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 rounded-2xl border-none shadow-2xl p-5 bg-white/95 backdrop-blur-md space-y-4">
                     <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <h4 className="font-black text-slate-800 uppercase tracking-wider text-xs flex items-center gap-2">
                           <Filter className="w-4 h-4 text-orange-500" /> Filter Criteria
                        </h4>
                        <Button variant="ghost" size="sm" onClick={() => { setFoodTypeFilter('all'); setSpiceFilter('all'); }} className="h-8 px-2 text-red-500 hover:bg-red-50 font-black text-[10px] uppercase tracking-wider rounded-lg">Reset</Button>
                     </div>
                     <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dietary Preference</label>
                        <Select value={foodTypeFilter} onValueChange={setFoodTypeFilter}>
                           <SelectTrigger className="h-10 bg-slate-50/50 font-bold border-slate-200 rounded-xl">
                              <SelectValue placeholder="Any Dietary" />
                           </SelectTrigger>
                           <SelectContent className="rounded-xl border-none shadow-2xl">
                              <SelectItem value="all">All</SelectItem>
                              <SelectItem value="veg">Vegetarian</SelectItem>
                              <SelectItem value="non_veg">Non-Vegetarian</SelectItem>
                              <SelectItem value="vegan">Vegan</SelectItem>
                              <SelectItem value="jain">Jain Friendly</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>
                     <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Spice Level</label>
                        <Select value={spiceFilter} onValueChange={setSpiceFilter}>
                           <SelectTrigger className="h-10 bg-slate-50/50 font-bold border-slate-200 rounded-xl">
                              <SelectValue placeholder="Any Spice Level" />
                           </SelectTrigger>
                           <SelectContent className="rounded-xl border-none shadow-2xl">
                              <SelectItem value="all">All</SelectItem>
                              <SelectItem value="none">Zero Spice</SelectItem>
                              <SelectItem value="mild">Mild Spark</SelectItem>
                              <SelectItem value="medium">Classic Heat</SelectItem>
                              <SelectItem value="hot">Intense Fire</SelectItem>
                              <SelectItem value="extra_hot">Explosive</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>
                  </PopoverContent>
               </Popover>
            </div>
         </div>

         <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[.5rem]">
            <CardContent className="p-0">
                <DataTable 
                  columns={columns}
                  data={filteredItems}
                  searchPlaceholder="Filter culinary database..."
                />
            </CardContent>
         </Card>
      </div>

      {/* Health & Performance Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-white">
           <CardHeader>
             <CardTitle className="text-sm font-black flex items-center gap-2 text-blue-800 uppercase tracking-widest"><Info className="w-4 h-4" /> Optimization Tip</CardTitle>
           </CardHeader>
           <CardContent>
             <p className="text-xs text-blue-700 font-bold leading-relaxed">
               Dishes with a <span className="text-orange-600">Featured</span> tag receive 240% more visibility on the digital menu. Consider featuring seasonal specials.
             </p>
           </CardContent>
         </Card>
         <Card className="border-none shadow-xl bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-white">
            <CardHeader>
             <CardTitle className="text-sm font-black flex items-center gap-2 text-emerald-800 uppercase tracking-widest"><TrendingUp className="w-4 h-4" /> Market Trend</CardTitle>
           </CardHeader>
           <CardContent>
             <p className="text-xs text-emerald-700 font-bold leading-relaxed">
               <span className="text-emerald-900 font-black">Vegan</span> offerings have seen a 15% increase in demand this quarter across all premium main courses.
             </p>
           </CardContent>
         </Card>
      </div>

      {/* Modal Form for Add/Edit Menu Item */}
      <ModalForm
         open={isAddEditModalOpen}
         onOpenChange={setIsAddEditModalOpen}
         title={editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
         description={editingItem ? 'Update menu item pricing, category classification, and details.' : 'Add a new dish or beverage to the restaurant master menu.'}
         onSubmit={handleSubmit}
         submitLabel={editingItem ? 'Update Item' : 'Add to Menu'}
         isLoading={isSubmitting}
         size="md"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dish_name">Culinary Name</Label>
            <Input 
              id="dish_name"
              placeholder="e.g., Miso-Glazed Atlantic Salmon" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border-slate-200"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="category" className="rounded-xl border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="starter">Starter</SelectItem>
                  <SelectItem value="main_course">Premium Main Course</SelectItem>
                  <SelectItem value="fast_food">Fast Food</SelectItem>
                  <SelectItem value="dessert">Dessert</SelectItem>
                  <SelectItem value="beverage">Beverage</SelectItem>
                  <SelectItem value="combo_meal">Combo Meal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="foodType">Dietary DNA</Label>
              <Select value={foodType} onValueChange={setFoodType}>
                <SelectTrigger id="foodType" className="rounded-xl border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="veg">Pure Vegetarian</SelectItem>
                  <SelectItem value="non_veg">Non-Vegetarian</SelectItem>
                  <SelectItem value="vegan">100% Vegan</SelectItem>
                  <SelectItem value="jain">Jain Friendly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Base Price (₹)</Label>
              <Input 
                id="price"
                type="number" 
                placeholder="0.00" 
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="rounded-xl border-slate-200"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discountPrice">Discount Price (₹)</Label>
              <Input 
                id="discountPrice"
                type="number" 
                placeholder="Optional" 
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                className="rounded-xl border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="prepTime">Prep Time (Min)</Label>
              <Select value={prepTime} onValueChange={setPreparationTime}>
                <SelectTrigger id="prepTime" className="rounded-xl border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">Rapid (5m)</SelectItem>
                  <SelectItem value="15">Standard (15m)</SelectItem>
                  <SelectItem value="30">Premium (30m+)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="spiceLevel">Heat Index</Label>
              <Select value={spiceLevel} onValueChange={setSpiceLevel}>
                <SelectTrigger id="spiceLevel" className="rounded-xl border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Zero Spice</SelectItem>
                  <SelectItem value="mild">Mild Spark</SelectItem>
                  <SelectItem value="medium">Classic Heat</SelectItem>
                  <SelectItem value="hot">Intense Fire</SelectItem>
                  <SelectItem value="extra_hot">Explosive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="available">Stock Status</Label>
              <Select value={String(available)} onValueChange={(val) => setAvailable(val === 'true')}>
                <SelectTrigger id="available" className="rounded-xl border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">In Stock</SelectItem>
                  <SelectItem value="false">Out of Stock</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-orange-50/50 rounded-2xl border border-orange-100 shadow-inner">
            <div className="space-y-0.5">
              <Label className="text-[11px] font-black text-slate-800 uppercase tracking-tighter flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-orange-500 fill-orange-500" /> Featured Item
              </Label>
              <p className="text-[9px] font-bold text-slate-500">Promote on main guest dashboard</p>
            </div>
            <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Item Narrative / Description</Label>
            <Textarea 
              id="description"
              placeholder="Tell the story of this dish, ingredients, and flavor profile..." 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="rounded-2xl border-slate-200 resize-none"
            />
          </div>
        </div>
      </ModalForm>

      {/* View Details Dialog */}
      <Dialog open={!!viewingItem} onOpenChange={(open) => !open && setViewingItem(null)}>
         <DialogContent className="w-full max-w-lg rounded-[2rem] border-none shadow-2xl overflow-hidden p-0">
            {viewingItem && (
               <>
                  <DialogHeader className="p-6 pb-4 border-b bg-slate-50/50">
                     <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-xl overflow-hidden shadow-md border border-white">
                           <img src={viewingItem.image} alt={viewingItem.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                           <DialogTitle className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
                             {viewingItem.name}
                             {viewingItem.isFeatured && <Badge className="bg-yellow-400 text-black text-[8px] h-4 font-black">FEATURED</Badge>}
                           </DialogTitle>
                           <DialogDescription className="text-xs text-slate-400 font-medium capitalize">{viewingItem.category.replace('_', ' ')}</DialogDescription>
                        </div>
                     </div>
                  </DialogHeader>
                  <div className="p-6 space-y-6">
                     <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col justify-between">
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Price</span>
                           <span className="text-lg font-black text-slate-900">₹{viewingItem.price}</span>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col justify-between">
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Prep Time</span>
                           <span className="text-lg font-black text-slate-950">{viewingItem.preparationTime} mins</span>
                        </div>
                     </div>
                     <div className="space-y-2">
                        <h5 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Description</h5>
                        <p className="text-sm text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100 font-medium leading-relaxed">{viewingItem.description || "No description provided."}</p>
                     </div>
                  </div>
                  <DialogFooter className="p-6 pt-4 border-t bg-slate-50/30">
                     <Button type="button" onClick={() => setViewingItem(null)} className="rounded-xl px-6 w-full md:w-auto">Close details</Button>
                  </DialogFooter>
               </>
            )}
         </DialogContent>
      </Dialog>
    </div>
  );
};

export default GlobalMenuManagement;