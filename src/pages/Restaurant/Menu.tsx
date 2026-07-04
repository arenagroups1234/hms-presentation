import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  UtensilsCrossed, Plus, Search, Filter, Eye, Edit2, Trash2, 
  Image as ImageIcon, Clock, Star, Flame, Tag, AlertCircle, 
  CheckCircle2, Info, ChevronRight, BarChart3, TrendingUp, Layers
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

const MenuManagement = () => {
  const { toast } = useToast();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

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
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80'
      });
      setMenuItems(prev => [newItem, ...prev]);
      setName('');
      setPrice('');
      setDiscountPrice('');
      setDescription('');
      toast({ title: "Item Added!", description: `${name} has been added to the menu.` });
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteMenuItem(id);
    setMenuItems(menuItems.filter(item => item.id !== id));
    toast({ title: "Removed", description: "Menu item has been deleted." });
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
      header: 'Item', 
      cell: (item: MenuItem) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl overflow-hidden shadow-sm border border-slate-100">
            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              {item.name}
              {item.isFeatured && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
            </div>
            <div className="text-[10px] flex items-center gap-2 mt-0.5">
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
        return <span className="capitalize text-slate-500 font-medium whitespace-nowrap">{getLabel(item.category)}</span>;
      }
    },
    { 
      key: 'price', 
      header: 'Price', 
      cell: (item: MenuItem) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-900">₹{item.price}</span>
          {item.discountPrice && <span className="text-[10px] text-slate-400 line-through">₹{item.discountPrice}</span>}
        </div>
      )
    },
    { 
      key: 'available', 
      header: 'Status', 
      cell: (item: MenuItem) => (
        <Badge className={item.available ? 'bg-emerald-500' : 'bg-slate-300'}>
          {item.available ? 'Available' : 'Sold Out'}
        </Badge>
      )
    },
    { 
      key: 'popularity', 
      header: 'Popularity', 
      cell: (item: MenuItem) => (
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
             <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
             <span className="text-xs font-bold">{item.popularity}</span>
          </div>
          <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500" style={{ width: `${(item.popularity / 5) * 100}%` }} />
          </div>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (item: MenuItem) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50"><Edit2 className="w-4 h-4" /></Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-red-600 hover:bg-red-50"
            onClick={() => handleDelete(item.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ], [menuItems]);

  if (loading) return <div className="p-6">Loading digital menu...</div>;

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen">
      <PageHeader 
        title="Menu Management" 
        description="Craft your culinary offerings, manage pricing, and track dish popularity"
        icon={UtensilsCrossed}
      />

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-none shadow-lg bg-white/70 backdrop-blur-md overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><UtensilsCrossed className="w-16 h-16" /></div>
          <CardContent className="p-6">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Items</p>
            <h3 className="text-3xl font-bold text-slate-800 mt-1">{menuItems.length}</h3>
            <div className="flex items-center gap-1 text-emerald-500 text-xs font-bold mt-2"><TrendingUp className="w-3 h-3" /> 12% vs last month</div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-lg bg-white/70 backdrop-blur-md overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><CheckCircle2 className="w-16 h-16" /></div>
          <CardContent className="p-6">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Active Menu</p>
            <h3 className="text-3xl font-bold text-emerald-600 mt-1">{menuItems.filter(i => i.available).length}</h3>
            <p className="text-xs text-slate-400 mt-2">Currently available for order</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-lg bg-white/70 backdrop-blur-md overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><Star className="w-16 h-16" /></div>
          <CardContent className="p-6">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Top Rated</p>
            <h3 className="text-3xl font-bold text-yellow-600 mt-1">4.9/5</h3>
            <p className="text-xs text-slate-400 mt-2">Signature Truffle Burger</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-lg bg-white/70 backdrop-blur-md overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><BarChart3 className="w-16 h-16" /></div>
          <CardContent className="p-6">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Avg. Prep Time</p>
            <h3 className="text-3xl font-bold text-blue-600 mt-1">14m</h3>
            <p className="text-xs text-slate-400 mt-2">Optimized kitchen workflow</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Creation Form */}
        <Card className="xl:col-span-4 border-none shadow-2xl bg-white/80 backdrop-blur-lg overflow-hidden h-fit sticky top-6">
          <div className="h-2 bg-gradient-to-r from-blue-600 via-orange-500 to-emerald-500" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Plus className="w-6 h-6 text-orange-500" /> Create Menu Item
            </CardTitle>
            <CardDescription>Define specifications for a new culinary addition.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Item Name</label>
                <Input 
                  placeholder="e.g., Spicy Thai Basil Chicken" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white/50 border-slate-200 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Category</label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="bg-white/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="starter">Starter</SelectItem>
                      <SelectItem value="main_course">Premium Main Course</SelectItem>
                      <SelectItem value="fast_food">Fast Food</SelectItem>
                      <SelectItem value="dessert">Dessert</SelectItem>
                      <SelectItem value="beverage">Beverage</SelectItem>
                      <SelectItem value="combo_meal">Combo Meal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Dietary</label>
                  <Select value={foodType} onValueChange={setFoodType}>
                    <SelectTrigger className="bg-white/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="veg">Vegetarian</SelectItem>
                      <SelectItem value="non_veg">Non-Veg</SelectItem>
                      <SelectItem value="vegan">Vegan</SelectItem>
                      <SelectItem value="jain">Jain Friendly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Price (₹)</label>
                  <Input 
                    type="number" 
                    placeholder="999" 
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="bg-white/50 border-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Discount (₹)</label>
                  <Input 
                    type="number" 
                    placeholder="Optional" 
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    className="bg-white/50 border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Prep Time (Min)</label>
                  <Select value={prepTime} onValueChange={setPreparationTime}>
                    <SelectTrigger className="bg-white/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5-10 Min</SelectItem>
                      <SelectItem value="15">15-20 Min</SelectItem>
                      <SelectItem value="30">30+ Min</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Spice Level</label>
                  <Select value={spiceLevel} onValueChange={setSpiceLevel}>
                    <SelectTrigger className="bg-white/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="mild">Mild</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hot">Hot</SelectItem>
                      <SelectItem value="extra_hot">Extreme</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="space-y-0.5">
                  <label className="text-xs font-bold text-slate-700">Featured Item</label>
                  <p className="text-[10px] text-slate-400">Show on landing page</p>
                </div>
                <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Dish Image</label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-orange-400 hover:bg-orange-50/30 transition-all cursor-pointer group">
                  <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-2 group-hover:text-orange-500 transition-colors" />
                  <p className="text-[10px] font-bold text-slate-500">DRAG & DROP OR CLICK</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Description</label>
                <Textarea 
                  placeholder="Ingredients, flavors, allergies..." 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="bg-white/50 border-slate-200 resize-none text-xs"
                />
              </div>

              <Button 
                type="submit" 
                disabled={isAdding}
                className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-lg shadow-xl shadow-orange-200 transition-all active:scale-[0.98]"
              >
                {isAdding ? 'Adding Dish...' : 'Add Menu Item'}
                {!isAdding && <Plus className="w-5 h-5 ml-2" />}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Menu List & Table */}
        <div className="xl:col-span-8 space-y-6">
          <Tabs defaultValue="all" className="w-full">
            <div className="flex items-center justify-between mb-4 overflow-x-auto pb-2 scrollbar-hide">
              <TabsList className="bg-white/50 backdrop-blur-md border p-1 rounded-xl h-12 min-w-max">
                <TabsTrigger value="all" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">All Items</TabsTrigger>
                <TabsTrigger value="starter" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Starter</TabsTrigger>
                <TabsTrigger value="main_course" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Premium Main Course</TabsTrigger>
                <TabsTrigger value="fast_food" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Fast Food</TabsTrigger>
                <TabsTrigger value="dessert" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Dessert</TabsTrigger>
                <TabsTrigger value="beverage" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Beverage</TabsTrigger>
              </TabsList>

              <div className="flex gap-2 ml-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input placeholder="Search dishes..." className="pl-9 h-10 w-48 bg-white border-slate-200 rounded-lg shadow-sm" />
                </div>
                <Button variant="outline" size="icon" className="h-10 w-10 bg-white"><Filter className="w-4 h-4" /></Button>
              </div>
            </div>

            <TabsContent value="all" className="mt-0">
               <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-md overflow-hidden">
                <CardContent className="p-0">
                  <DataTable 
                    columns={columns}
                    data={menuItems}
                    searchPlaceholder="Quick find dishes..."
                  />
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Other tabs can be implemented with filtered data */}
            {['starter', 'main_course', 'fast_food', 'dessert', 'beverage'].map(cat => (
              <TabsContent key={cat} value={cat} className="mt-0">
                <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-md overflow-hidden">
                  <CardContent className="p-0">
                    <DataTable 
                      columns={columns}
                      data={menuItems.filter(item => item.category === cat)}
                      searchPlaceholder={`Search ${cat.replace('_', ' ')}...`}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default MenuManagement;
