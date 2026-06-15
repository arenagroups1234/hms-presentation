import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  UtensilsCrossed, Plus, Search, Filter, Eye, Edit2, Trash2, 
  Image as ImageIcon, Clock, Star, Flame, Tag, AlertCircle, 
  CheckCircle2, Info, ChevronRight, BarChart3, TrendingUp, Layers,
  ShoppingBag, Zap, Heart, Sparkles
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { DataTable } from '@/components/common/DataTable';
import { getMenuItems, createMenuItem, deleteMenuItem, toggleMenuItemAvailability } from '@/services/restaurantAdminMenuService';
import { MenuItem } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const GlobalMenuManagement = () => {
  const { toast } = useToast();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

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

  useEffect(() => {
    const fetchMenu = async () => {
      const data = await getMenuItems();
      setMenuItems(data);
      setLoading(false);
    };
    fetchMenu();
  }, []);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) {
      toast({ title: "Validation Error", description: "Name and Price are mandatory", variant: "destructive" });
      return;
    }
    setIsAdding(true);
    try {
      const newItem = await createMenuItem({ 
        name, 
        category: category as any, 
        foodType: foodType as any, 
        price: parseFloat(price), 
        discountPrice: discountPrice ? parseFloat(discountPrice) : undefined,
        preparationTime: parseInt(prepTime),
        spiceLevel: spiceLevel as any,
        isFeatured,
        available,
        description,
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&q=80'
      });
      setMenuItems(prev => [newItem, ...prev]);
      setName('');
      setPrice('');
      setDiscountPrice('');
      setDescription('');
      toast({ title: "Item Added!", description: `${name} has been added to the master menu.` });
    } finally {
      setIsAdding(false);
    }
  };

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [menuItems, search, activeCategory]);

  const handleDelete = async (id: string) => {
    await deleteMenuItem(id);
    setMenuItems(menuItems.filter(item => item.id !== id));
    toast({ title: "Removed", description: "Menu item has been deleted from the database." });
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
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-md border-2 border-white">
            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="font-extrabold text-slate-800 flex items-center gap-2">
              {item.name}
              {item.isFeatured && <Badge className="bg-yellow-400 text-black text-[8px] h-4 font-black">FEATURED</Badge>}
            </div>
            <div className="flex items-center gap-2 mt-1">
              {getFoodTypeBadge(item.foodType)}
              {getSpiceIcon(item.spiceLevel)}
            </div>
          </div>
        </div>
      )
    },
    { key: 'category', header: 'Category', cell: (item: MenuItem) => <span className="capitalize text-slate-500 font-bold text-xs">{item.category.replace('_', ' ')}</span> },
    { 
      key: 'price', 
      header: 'Pricing', 
      cell: (item: MenuItem) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-900">₹{item.price}</span>
          {item.discountPrice && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400 line-through">₹{item.discountPrice}</span>
              <span className="text-[10px] text-emerald-600 font-bold">-{Math.round((1 - item.price / item.discountPrice) * 100)}%</span>
            </div>
          )}
        </div>
      )
    },
    { 
      key: 'available', 
      header: 'Stock Status', 
      cell: (item: MenuItem) => (
        <Badge className={`px-3 py-1 rounded-lg border-none shadow-sm ${item.available ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white' : 'bg-slate-300 text-slate-600'}`}>
          {item.available ? 'In Stock' : 'Out of Stock'}
        </Badge>
      )
    },
    { 
      key: 'popularity', 
      header: 'Performance', 
      cell: (item: MenuItem) => (
        <div className="space-y-1.5 w-32">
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
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 hover:bg-blue-50 rounded-xl transition-all hover:scale-110"><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all hover:scale-110"><Edit2 className="w-4 h-4" /></Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9 text-red-600 hover:bg-red-50 rounded-xl transition-all hover:scale-110"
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
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20">
      <PageHeader 
        title="Enterprise Menu Management" 
        description="Master control for all restaurant offerings, seasonal specials, and pricing strategies"
        icon={UtensilsCrossed}
      />

      {/* Menu Intelligence Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden relative group">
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

        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden relative group">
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

        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden relative group">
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

        <Card className="border-none shadow-2xl bg-gradient-to-br from-indigo-600 to-blue-800 text-white overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-20"><TrendingUp className="w-20 h-20" /></div>
          <CardContent className="p-6">
            <p className="text-xs font-black text-blue-200 uppercase tracking-tighter mb-2">Digital Performance</p>
            <h3 className="text-4xl font-black">92%</h3>
            <p className="text-[10px] text-blue-100 mt-2 font-bold uppercase tracking-widest">Revenue Optimization: ON</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        {/* Advanced Creation Suite */}
        <Card className="xl:col-span-4 border-none shadow-2xl bg-white/90 backdrop-blur-2xl overflow-hidden h-fit sticky top-6 border-t-8 border-orange-500">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3 text-2xl font-black text-slate-800">
              <Plus className="w-8 h-8 p-1.5 bg-orange-500 text-white rounded-xl shadow-lg shadow-orange-200" /> Add New Dish
            </CardTitle>
            <CardDescription className="text-xs font-bold text-slate-400">MASTER MENU REGISTRATION MODULE</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddItem} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Culinany Name</label>
                <Input 
                  placeholder="e.g., Miso-Glazed Atlantic Salmon" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 bg-white border-slate-200 focus:ring-4 focus:ring-orange-100 rounded-xl font-bold text-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Category</label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="h-12 bg-white rounded-xl font-bold border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-none shadow-2xl">
                      <SelectItem value="starter">Appetizers / Starters</SelectItem>
                      <SelectItem value="main_course">Premium Main Course</SelectItem>
                      <SelectItem value="fast_food">Gourmet Fast Food</SelectItem>
                      <SelectItem value="dessert">Signature Desserts</SelectItem>
                      <SelectItem value="beverage">Mixology & Beverages</SelectItem>
                      <SelectItem value="combo_meal">Executive Combos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Dietary DNA</label>
                  <Select value={foodType} onValueChange={setFoodType}>
                    <SelectTrigger className="h-12 bg-white rounded-xl font-bold border-slate-200">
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
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Base Price (₹)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 font-black text-slate-400">₹</span>
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="h-12 pl-8 bg-white border-slate-200 rounded-xl font-black text-slate-800"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Discount Price</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 font-black text-slate-400">₹</span>
                    <Input 
                      type="number" 
                      placeholder="Optional" 
                      value={discountPrice}
                      onChange={(e) => setDiscountPrice(e.target.value)}
                      className="h-12 pl-8 bg-white border-slate-200 rounded-xl font-black text-emerald-600"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Prep Time</label>
                  <Select value={prepTime} onValueChange={setPreparationTime}>
                    <SelectTrigger className="h-12 bg-white rounded-xl font-bold border-slate-200">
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
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Heat Index</label>
                  <Select value={spiceLevel} onValueChange={setSpiceLevel}>
                    <SelectTrigger className="h-12 bg-white rounded-xl font-bold border-slate-200">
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
              </div>

              <div className="flex items-center justify-between p-4 bg-orange-50/50 rounded-2xl border border-orange-100 shadow-inner">
                <div className="space-y-0.5">
                  <label className="text-[11px] font-black text-slate-800 uppercase tracking-tighter flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-orange-500 fill-orange-500" /> Featured Item
                  </label>
                  <p className="text-[9px] font-bold text-slate-500">Promote on main guest dashboard</p>
                </div>
                <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Media Asset</label>
                <div className="border-4 border-dashed border-slate-100 rounded-3xl p-10 text-center hover:border-orange-300 hover:bg-orange-50/30 transition-all duration-300 cursor-pointer group">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl group-hover:scale-110 transition-transform">
                    <ImageIcon className="w-8 h-8 text-slate-300 group-hover:text-orange-500 transition-colors" />
                  </div>
                  <p className="text-xs font-black text-slate-600">DRAG IMAGE ASSET HERE</p>
                  <p className="text-[9px] text-slate-400 mt-2 font-bold tracking-widest uppercase">High Res Required</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Item Narrative</label>
                <Textarea 
                  placeholder="Tell the story of this dish, ingredients, and flavor profile..." 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="bg-white border-slate-200 rounded-2xl font-medium text-slate-600 p-4 resize-none shadow-inner"
                />
              </div>

              <Button 
                type="submit" 
                disabled={isAdding}
                className="w-full h-14 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-orange-600 hover:to-orange-500 text-lg font-black tracking-widest shadow-2xl shadow-orange-200 transition-all active:scale-[0.98] rounded-2xl uppercase"
              >
                {isAdding ? 'Synchronizing...' : 'Commit to Menu'}
                {!isAdding && <ChevronRight className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform" />}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Global Inventory & List */}
        <div className="xl:col-span-8 space-y-8">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <Tabs defaultValue="all" className="w-full md:w-auto">
                <TabsList className="bg-white/80 backdrop-blur-md border-2 border-white p-1.5 rounded-2xl shadow-xl h-14 overflow-x-auto min-w-max no-scrollbar">
                  <TabsTrigger value="all" className="rounded-xl px-8 font-black text-xs uppercase data-[state=active]:bg-slate-900 data-[state=active]:text-white">All Master Items</TabsTrigger>
                  <TabsTrigger value="main_course" className="rounded-xl px-8 font-black text-xs uppercase data-[state=active]:bg-slate-900 data-[state=active]:text-white">Mains</TabsTrigger>
                  <TabsTrigger value="starter" className="rounded-xl px-8 font-black text-xs uppercase data-[state=active]:bg-slate-900 data-[state=active]:text-white">Appetizers</TabsTrigger>
                  <TabsTrigger value="beverage" className="rounded-xl px-8 font-black text-xs uppercase data-[state=active]:bg-slate-900 data-[state=active]:text-white">Drinks</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="flex items-center gap-3">
                 <div className="relative group">
                    <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                    <Input 
                      placeholder="Instant search..." 
                      className="pl-12 h-12 w-64 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-orange-500 transition-all font-bold" 
                    />
                 </div>
                 <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl"><Filter className="w-5 h-5" /></Button>
              </div>
           </div>

           <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
              <CardContent className="p-0">
                  <DataTable 
                    columns={columns}
                    data={menuItems}
                    searchPlaceholder="Filter culinary database..."
                  />
              </CardContent>
           </Card>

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
        </div>
      </div>
    </div>
  );
};

export default GlobalMenuManagement;
