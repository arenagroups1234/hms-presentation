import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { updateMenuItem } from "@/services/restaurantAdminMenuService";

const EditMenuItem = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const menuItem = location.state?.menuItem; 
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [nameError, setNameError] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    category: "main_course",
    foodType: "veg",
    price: "",
    discountPrice: "",
    prepTime: "15",
    spiceLevel: "none",
    available: true,
    featured: false,
    description: "",
  });

  const handleSubmit = async () => {
    if (!id) return;
    if (!formData.name.trim() || !/^[a-zA-Z\s]{1,20}$/.test(formData.name.trim())) {
      setNameError(true);
      toast({ title: "Validation Error", description: "Culinary Name must contain only alphabets and be 1 to 20 characters.", variant: "destructive" });
      return;
    }
    setNameError(false);
    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast({ title: "Validation Error", description: "Valid price is required.", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      await updateMenuItem(id, {
        name: formData.name.trim(),
        category: formData.category as any,
        foodType: formData.foodType as any,
        price: parseFloat(formData.price),
        discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : undefined,
        preparationTime: parseInt(formData.prepTime),
        spiceLevel: formData.spiceLevel as any,
        available: formData.available,
        isFeatured: formData.featured,
        description: formData.description.trim(),
        image: menuItem?.image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&q=80',
      });
      toast({ title: "Menu Item Updated!", description: `${formData.name} has been updated successfully.` });
      navigate("/menu-management");
    } catch (err: any) {
      const msg = err?.response?.data
        ? Object.entries(err.response.data).map(([k, v]) => `${k}: ${v}`).join(' | ')
        : 'Failed to update menu item.';
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

 useEffect(() => {
  if (menuItem) {
    setFormData({
      name: menuItem.name || "",
      category: menuItem.category || "main_course",
      foodType: menuItem.foodType || "veg",
      price: String(menuItem.price || ""),
      discountPrice: String(menuItem.discountPrice || ""),
      prepTime: String(menuItem.prepTime || "15"),
      spiceLevel: menuItem.spiceLevel || "none",
      available: menuItem.available ?? true,
      featured: menuItem.featured ?? false,
      description: menuItem.description || "",
    });
  }
}, [menuItem]);

  return (
    <div className="p-6  bg-blue-100 dark:bg-slate-950/50 min-h-screen">
      <div className="max-w-4xl mx-auto">

        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/menu-management")}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>

          <div>
            <h1 className="text-2xl font-black">
              Edit Menu Item
            </h1>
            <p className="text-slate-500">
              Update menu item pricing, category classification and details.
            </p>
          </div>
        </div>

        <Card className="rounded-3xl shadow-xl border-0">
          <CardContent className="p-8 space-y-6">

            <div className="space-y-2">
              <Label>Culinary Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    name: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20),
                  });
                  setNameError(false);
                }}
                className={cn("h-12 rounded-xl transition-all", nameError ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "")}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <Label>Category</Label>
                <Select
  value={formData.category}
  onValueChange={(value) =>
    setFormData({
      ...formData,
      category: value,
    })
  }
>
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="starter">Starter</SelectItem>
                    <SelectItem value="main_course">
                      Premium Main Course
                    </SelectItem>
                    <SelectItem value="fast_food">
                      Fast Food
                    </SelectItem>
                    <SelectItem value="dessert">
                      Dessert
                    </SelectItem>
                    <SelectItem value="beverage">
                      Beverage
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Dietary DNA</Label>
                 <Select
  value={formData.foodType}
  onValueChange={(value) =>
    setFormData({
      ...formData,
      foodType: value,
    })
  }
>
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue placeholder="Food Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="veg">
                      Vegetarian
                    </SelectItem>
                    <SelectItem value="non_veg">
                      Non-Vegetarian
                    </SelectItem>
                    <SelectItem value="vegan">
                      Vegan
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <Label>Base Price (₹)</Label>
                <Input
  type="number"
  className="h-12 rounded-xl"
  value={formData.price}
  onChange={(e) =>
    setFormData({
      ...formData,
      price: e.target.value,
    })
  }
/>                
              </div>

              <div>
                <Label>Discount Price (₹)</Label>
               <Input
  type="number"
  className="h-12 rounded-xl"
  value={formData.discountPrice}
  onChange={(e) =>
    setFormData({
      ...formData,
      discountPrice: e.target.value,
    })
  }
/>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              <div>
                <Label>Prep Time</Label>
                <Select
  value={formData.prepTime}
  onValueChange={(value) =>
    setFormData({
      ...formData,
      prepTime: value,
    })
  }
>
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 Min</SelectItem>
                    <SelectItem value="15">15 Min</SelectItem>
                    <SelectItem value="30">30 Min</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Heat Index</Label>
                <Select
  value={formData.spiceLevel}
  onValueChange={(value) =>
    setFormData({
      ...formData,
      spiceLevel: value,
    })
  }
>
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      Zero Spice
                    </SelectItem>
                    <SelectItem value="mild">
                      Mild
                    </SelectItem>
                    <SelectItem value="medium">
                      Medium
                    </SelectItem>
                    <SelectItem value="hot">
                      Hot
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Stock Status</Label>
              <Select
  value={String(formData.available)}
  onValueChange={(value) =>
    setFormData({
      ...formData,
      available: value === "true",
    })
  }
>
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">
                      In Stock
                    </SelectItem>
                    <SelectItem value="false">
                      Out Of Stock
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between p-5 rounded-2xl border bg-orange-50">
              <div>
                <h4 className="font-bold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-orange-500" />
                  Featured Item
                </h4>
                <p className="text-xs text-slate-500">
                  Promote on main guest dashboard
                </p>
              </div>

              <Switch
                checked={formData.featured}
                onCheckedChange={(value) =>
                  setFormData({
                    ...formData,
                    featured: value,
                  })
                }
              />
            </div>

            <div>
              <Label>Item Narrative / Description</Label>
              <Textarea
                rows={5}
                className="rounded-2xl"
                value={formData.description}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    description: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() =>
                  navigate("/menu-management")
                }
              >
                Cancel
              </Button>

              <Button
                className="bg-black hover:bg-slate-800"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {submitting ? 'Updating...' : 'Update Item'}
              </Button>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditMenuItem;