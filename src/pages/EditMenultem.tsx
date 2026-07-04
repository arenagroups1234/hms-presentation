import React, { useEffect, useState } from "react";
import { useNavigate, useParams,useLocation } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";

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
import { getMenuItem, updateMenuItem } from "@/services/restaurantAdminMenuService";

const EditMenuItem = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);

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

  useEffect(() => {
    const loadMenuItem = async () => {
      const stateItem = location.state?.menuItem;
      if (stateItem) {
        setFormData({
          name: stateItem.name || "",
          category: stateItem.category || "main_course",
          foodType: stateItem.foodType || "veg",
          price: String(stateItem.price || ""),
          discountPrice: String(stateItem.discountPrice || ""),
          prepTime: String(stateItem.preparationTime ?? stateItem.prepTime ?? "15"),
          spiceLevel: stateItem.spiceLevel || "none",
          available: stateItem.available ?? true,
          featured: stateItem.isFeatured ?? stateItem.featured ?? false,
          description: stateItem.description || "",
        });
        return;
      }

      if (id) {
        setLoading(true);
        try {
          const item = await getMenuItem(id);
          setFormData({
            name: item.name || "",
            category: item.category || "main_course",
            foodType: item.foodType || "veg",
            price: String(item.price || ""),
            discountPrice: String(item.discountPrice || ""),
            prepTime: String(item.preparationTime ?? "15"),
            spiceLevel: item.spiceLevel || "none",
            available: item.available ?? true,
            featured: item.isFeatured ?? false,
            description: item.description || "",
          });
        } catch (error) {
          console.error(error);
          toast({
            title: "Error",
            description: "Failed to load menu item details.",
            variant: "destructive",
          });
        } finally {
          setLoading(false);
        }
      }
    };

    loadMenuItem();
  }, [id, location.state]);

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.price) {
      toast({
        title: "Validation Error",
        description: "Name and Price are mandatory",
        variant: "destructive",
      });
      return;
    }
    if (!id) return;

    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        category: formData.category as any,
        foodType: formData.foodType as any,
        price: parseFloat(formData.price),
        discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : undefined,
        preparationTime: parseInt(formData.prepTime),
        spiceLevel: formData.spiceLevel as any,
        isFeatured: formData.featured,
        available: formData.available,
        description: formData.description.trim(),
      };

      await updateMenuItem(id, payload);
      toast({
        title: "Item Updated!",
        description: `${formData.name} has been updated.`,
      });
      navigate("/menu-management");
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to update menu item. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500" />
      </div>
    );
  }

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
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
                className="h-12 rounded-xl"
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
                disabled={isSubmitting}
              >
                Cancel
              </Button>

              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Updating..." : "Update Item"}
              </Button>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditMenuItem;