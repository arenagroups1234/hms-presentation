// src/pages/restaurant-admin/AddMenuItem.tsx

import React, { useState } from "react";
import { ArrowLeft, Sparkles, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { createMenuItem } from "@/services/restaurantAdminMenuService";
import { cn } from "@/lib/utils";

export default function AddMenuItem() {
  const navigate = useNavigate();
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
    stockStatus: "in_stock",
    description: "",
    featured: false,
  });

  const handleSubmit = async () => {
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
      await createMenuItem({
        name: formData.name.trim(),
        category: formData.category as any,
        foodType: formData.foodType as any,
        price: parseFloat(formData.price),
        discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : undefined,
        preparationTime: parseInt(formData.prepTime),
        spiceLevel: formData.spiceLevel as any,
        available: formData.stockStatus === 'in_stock',
        isFeatured: formData.featured,
        description: formData.description.trim(),
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&q=80',
      });
      toast({ title: "Menu Item Added!", description: `${formData.name} has been added successfully.` });
      navigate("/menu-management");
    } catch (err: any) {
      const msg = err?.response?.data
        ? Object.entries(err.response.data).map(([k, v]) => `${k}: ${v}`).join(' | ')
        : 'Failed to add menu item.';
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-100 dark:bg-slate-950/50 p-6">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              Add New Menu Item
            </h1>

            <p className="text-slate-500 mt-1">
              Add a new dish or beverage to the restaurant master menu.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl border shadow-sm p-8">

          {/* Name */}
          <div className="mb-5">
            <Label>Culinary Name</Label>

            <Input
              placeholder="e.g. Miso-Glazed Atlantic Salmon"
              value={formData.name}
              onChange={(e) => {
                setFormData({
                  ...formData,
                  name: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20),
                });
                setNameError(false);
              }}
              className={cn("mt-2 h-12 rounded-xl transition-all", nameError ? "border-red-500 ring-2 ring-red-500/20 focus-visible:ring-red-500 bg-red-50/10" : "")}
            />
          </div>

          {/* Category & Food Type */}
          <div className="grid md:grid-cols-2 gap-5 mb-5">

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
                <SelectTrigger className="mt-2 h-12 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="starter">
                    Starter
                  </SelectItem>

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
                <SelectTrigger className="mt-2 h-12 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="veg">
                    Pure Vegetarian
                  </SelectItem>

                  <SelectItem value="non_veg">
                    Non Vegetarian
                  </SelectItem>

                  <SelectItem value="vegan">
                    Vegan
                  </SelectItem>

                  <SelectItem value="jain">
                    Jain Friendly
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

          </div>

          {/* Price */}
          <div className="grid md:grid-cols-2 gap-5 mb-5">

            <div>
              <Label>Base Price (₹)</Label>

              <Input
                type="number"
                placeholder="0.00"
                className="mt-2 h-12 rounded-xl"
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
                placeholder="Optional"
                className="mt-2 h-12 rounded-xl"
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

          {/* Extra Settings */}
          <div className="grid md:grid-cols-3 gap-5 mb-5">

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
                <SelectTrigger className="mt-2 h-12 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="5">
                    Rapid (5m)
                  </SelectItem>

                  <SelectItem value="15">
                    Standard (15m)
                  </SelectItem>

                  <SelectItem value="30">
                    Premium (30m)
                  </SelectItem>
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
                <SelectTrigger className="mt-2 h-12 rounded-xl">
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
                value={formData.stockStatus}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    stockStatus: value,
                  })
                }
              >
                <SelectTrigger className="mt-2 h-12 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="in_stock">
                    In Stock
                  </SelectItem>

                  <SelectItem value="out_stock">
                    Out Of Stock
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

          </div>

          {/* Featured */}
          <div className="mb-5 p-5 rounded-2xl border border-orange-200 bg-orange-50 flex items-center justify-between">
            <div>
              <h4 className="font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-orange-500" />
                Featured Item
              </h4>

              <p className="text-sm text-slate-500">
                Promote on main guest dashboard
              </p>
            </div>

            <Switch
              checked={formData.featured}
              onCheckedChange={(checked) =>
                setFormData({
                  ...formData,
                  featured: checked,
                })
              }
            />
          </div>

          {/* Description */}
          <div className="mb-8">
            <Label>Item Narrative / Description</Label>

            <Textarea
              rows={5}
              placeholder="Tell the story of this dish, ingredients and flavor profile..."
              className="mt-2 rounded-2xl"
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
                })
              }
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3">

            <Button
              variant="outline"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>

            <Button
              className="bg-black hover:bg-slate-800"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {submitting ? 'Adding...' : 'Add To Menu'}
            </Button>

          </div>

        </div>
      </div>
    </div>
  );
}