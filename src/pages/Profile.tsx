import { useAuthStore } from "@/stores/authStore";
import {
  Card, CardContent, CardHeader, CardTitle, CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip, TooltipContent, TooltipTrigger, TooltipProvider,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  User, Mail, Shield, Building, Save, Key, Eye, EyeOff, RefreshCw, X, Check, Pencil, Phone, MapPin, Globe, Hash, Laptop, CreditCard,
} from "lucide-react";
import { getRoleLabel } from "@/config/navigation";
import { useState, useEffect } from "react";
import apiClient from "@/api/client";

export default function Profile() {
  const [loading, setLoading] = useState(false);
  const [isVisible, setisVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [hotelDetails, setHotelDetails] = useState<any>(null);

  const [formData, setFormData] = useState<any>({
    name: "",
    email: "",
    mobile: "",
  });
  const [passwordData, setPasswordData] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  const { user } = useAuthStore();
  // console.log(user);
  const { toast } = useToast();

  const getProfileData = async () => {
    try {
      setLoading(true);
      // Try /accounts/profile/ first (new backend), fallback to /accounts/me/
      let data: any = null;
      try {
        const r = await apiClient.get('/accounts/profile/');
        data = r.data;
      } catch {
        const r = await apiClient.get('/accounts/me/');
        data = r.data;
      }
      setFormData(data);

      if (data?.role === 'super_admin') {
        setHotelDetails(null);
      } else if (data?.hotel_details) {
        setHotelDetails(data.hotel_details);
      } else {
        try {
          const hRes = await apiClient.get('/core/hotels/');
          const hotels = hRes.data;
          if (hotels && hotels.length > 0) {
            const activeHotelId = localStorage.getItem('active-branch-id') || localStorage.getItem('hotelId');
            const activeHotel = hotels.find((h: any) => h.id === activeHotelId);
            setHotelDetails(activeHotel || hotels[0]);
          }
        } catch (err) {
          console.error("Failed to fetch hotels list", err);
        }
      }
    } catch (error) {
      // Fallback: use data already in authStore (always available)
      if (user) {
        setFormData({ name: user.name, email: user.email, mobile: (user as any).mobile || '' });
      } else {
        toast({ title: "Error", description: "Failed to load profile data.", variant: "destructive" });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { getProfileData(); }, []);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    handleProfileUpdate(formData);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    handlePasswordChange(passwordData);
  };

  const handleProfileUpdate = async (updatedData: any) => {
    try {
      setLoading(true);
      const payload = { name: updatedData.name, email: updatedData.email, mobile: updatedData.mobile };
      let data: any = null;
      try {
        const r = await apiClient.patch('/accounts/profile/', payload);
        data = r.data;
      } catch {
        const r = await apiClient.patch('/accounts/me/', payload);
        data = r.data;
      }
      setFormData(data);
      toast({ title: "Profile updated successfully" });
    } catch (error: any) {
      const msg = error?.response?.data ? JSON.stringify(error.response.data) : error.message;
      toast({ title: "Update Failed", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (passData: typeof passwordData) => {
    if (passData.new_password !== passData.confirm_password) {
      toast({ title: "Error", description: "Passwords do not match.", variant: "destructive" });
      return;
    }
    if (!passData.old_password || !passData.new_password) {
      toast({ title: "Error", description: "All fields are required.", variant: "destructive" });
      return;
    }
    try {
      setLoading(true);
      const payload = {
        old_password: passData.old_password,
        new_password: passData.new_password,
        confirm_password: passData.confirm_password,
      };
      // Try both endpoints
      try {
        await apiClient.post('/accounts/change-password/', payload);
      } catch (e: any) {
        // If 404, endpoint doesn't exist on this backend
        if (e?.response?.status === 404) {
          toast({ title: "Not Supported", description: "Password change is not available on this server.", variant: "destructive" });
          return;
        }
        throw e;
      }
      toast({ title: "Password changed successfully ✅" });
      setPasswordData({ old_password: "", new_password: "", confirm_password: "" });
      setisVisible(false);
    } catch (error: any) {
      const msg = error?.response?.data
        ? Object.values(error.response.data).flat().join(' ')
        : "Failed to change password.";
      toast({ title: "Security Update Error", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-6xl mx-auto px-4 py-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-800">User Profile</h1>
        <p className="text-sm text-slate-500 font-medium">Manage your personal settings and account security</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column (Sidebar) */}
        <div className="lg:col-span-4">
          <Card className="border border-slate-100 shadow-sm rounded-2xl overflow-hidden bg-card h-full flex flex-col">
            <CardHeader className="border-b border-slate-100 bg-muted/10 py-4 px-6">
              <CardTitle className="text-sm font-semibold text-slate-500">Profile</CardTitle>
            </CardHeader>
            <CardContent className="p-6 flex flex-col items-center text-center flex-1 justify-start pt-8">
              <Avatar className="h-28 w-28 border-4 border-slate-100 shadow-sm bg-slate-50">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="bg-slate-200 text-slate-700 text-3xl font-bold">
                  {user.role === 'super_admin' ? 'NP' : user.name.split(" ").map((n) => n[0]).join("")}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-bold text-slate-800 mt-4">
                {user.role === 'super_admin' ? 'npadmin' : user.name}
              </h2>
              <p className="text-sm text-slate-400 font-medium mt-1">
                {user.role === 'super_admin' ? 'superadmin@hms.com' : user.email}
              </p>
              <Badge variant="outline" className="mt-3 bg-slate-50 border-slate-200 text-slate-500 text-xs px-3 py-1 font-semibold rounded-md">
                ID: {user.id ? String(user.id).slice(0, 8) : 'N/A'}
              </Badge>
              <Button 
                onClick={() => {
                  localStorage.removeItem('active-branch-id');
                  localStorage.removeItem('hotelId');
                  toast({
                    title: "Device ID Cleared",
                    description: "Local device credentials cleared successfully.",
                  });
                }}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs py-5 mt-6 font-semibold flex items-center justify-center gap-2"
              >
                <Laptop className="h-4 w-4" />
                Clear Device Id
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column (Main Details) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Personal Information */}
          <Card className="border border-slate-100 shadow-sm rounded-2xl overflow-hidden bg-card">
            <CardHeader className="border-b border-slate-100 bg-muted/10 py-4 px-6 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-slate-800">Personal Information</CardTitle>
              {isEditing ? (
                <div className="flex items-center gap-2">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        name: user.name,
                        email: user.email,
                        mobile: (user as any).mobile || '',
                      });
                    }}
                    className="h-8 w-8 p-0 rounded-full hover:bg-slate-100 text-rose-500"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={async () => {
                      await handleProfileUpdate(formData);
                      setIsEditing(false);
                    }}
                    className="h-8 w-8 p-0 rounded-full hover:bg-slate-100 text-emerald-500"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={() => setIsEditing(true)}
                  className="h-8 w-8 p-0 rounded-full hover:bg-slate-100 text-slate-500"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-6 divide-y divide-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                <div className="flex items-center gap-3 text-slate-500">
                  <User className="h-4 w-4" />
                  <span className="text-sm font-medium">Name</span>
                </div>
                {isEditing ? (
                  <Input
                    value={formData?.name || ""}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="h-9 w-full sm:w-64 border-slate-200 focus-visible:ring-slate-300"
                  />
                ) : (
                  <span className="text-sm font-semibold text-slate-800">
                    {user.role === 'super_admin' ? 'npadmin' : (formData?.name || user.name)}
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                <div className="flex items-center gap-3 text-slate-500">
                  <Mail className="h-4 w-4" />
                  <span className="text-sm font-medium">Email</span>
                </div>
                {isEditing ? (
                  <Input
                    type="email"
                    value={formData?.email || ""}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="h-9 w-full sm:w-64 border-slate-200 focus-visible:ring-slate-300"
                  />
                ) : (
                  <span className="text-sm font-semibold text-slate-800">
                    {user.role === 'super_admin' ? 'superadmin@hms.com' : (formData?.email || user.email)}
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                <div className="flex items-center gap-3 text-slate-500">
                  <Phone className="h-4 w-4" />
                  <span className="text-sm font-medium">Phone Number</span>
                </div>
                {isEditing ? (
                  <Input
                    value={formData?.mobile || ""}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="h-9 w-full sm:w-64 border-slate-200 focus-visible:ring-slate-300"
                  />
                ) : (
                  <span className="text-sm font-semibold text-slate-800">{formData?.mobile || 'N/A'}</span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                <div className="flex items-center gap-3 text-slate-500">
                  <Shield className="h-4 w-4" />
                  <span className="text-sm font-medium">Role</span>
                </div>
                <span className="text-sm font-semibold text-slate-800">
                  {user.role === 'super_admin' ? 'SUPER ADMIN' : getRoleLabel(user.role)}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                <div className="flex items-center gap-3 text-slate-500">
                  <Building className="h-4 w-4" />
                  <span className="text-sm font-medium">Hotel Name</span>
                </div>
                <span className="text-sm font-semibold text-slate-800">
                  {(user as any).organizations || (user as any).organization || 'N/A'}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Address Details */}
          <Card className="border border-slate-100 shadow-sm rounded-2xl overflow-hidden bg-card">
            <CardHeader className="border-b border-slate-100 bg-muted/10 py-4 px-6">
              <CardTitle className="text-sm font-bold text-slate-800">Address Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6 divide-y divide-slate-100">
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3 text-slate-500">
                  <MapPin className="h-4 w-4" />
                  <span className="text-sm font-medium">Address</span>
                </div>
                <span className="text-sm font-semibold text-slate-800">{hotelDetails?.address || 'N/A'}</span>
              </div>

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3 text-slate-500">
                  <Building className="h-4 w-4" />
                  <span className="text-sm font-medium">City</span>
                </div>
                <span className="text-sm font-semibold text-slate-800">{hotelDetails?.city || 'N/A'}</span>
              </div>

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3 text-slate-500">
                  <Globe className="h-4 w-4" />
                  <span className="text-sm font-medium">State</span>
                </div>
                <span className="text-sm font-semibold text-slate-800">{hotelDetails?.state || 'N/A'}</span>
              </div>

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3 text-slate-500">
                  <Hash className="h-4 w-4" />
                  <span className="text-sm font-medium">Zip Code</span>
                </div>
                <span className="text-sm font-semibold text-slate-800">{hotelDetails?.pincode || 'N/A'}</span>
              </div>
            </CardContent>
          </Card>

          {/* Documents & Access */}
          <Card className="border border-slate-100 shadow-sm rounded-2xl overflow-hidden bg-card">
            <CardHeader className="border-b border-slate-100 bg-muted/10 py-4 px-6">
              <CardTitle className="text-sm font-bold text-slate-800">Documents & Access</CardTitle>
            </CardHeader>
            <CardContent className="p-6 divide-y divide-slate-100">
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3 text-slate-500">
                  <CreditCard className="h-4 w-4" />
                  <span className="text-sm font-medium">PAN Number</span>
                </div>
                <span className="text-sm font-semibold text-slate-800">{hotelDetails?.gst_number || 'null'}</span>
              </div>
            </CardContent>
          </Card>

          {/* Security Clearance (Password Change) */}
          <Card className="border border-slate-100 shadow-sm rounded-2xl overflow-hidden bg-card">
            <CardHeader className="border-b border-slate-100 bg-muted/10 py-4 px-6 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-slate-800">Security Clearance</CardTitle>
                <CardDescription className="text-xs mt-1">Cryptographic access keys update</CardDescription>
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      type="button"
                      className="rounded-full hover:bg-slate-100 text-slate-500"
                      onClick={() => setisVisible(!isVisible)}
                    >
                      {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-semibold text-xs">{isVisible ? "Obfuscate" : "Reveal"}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="current-password" className="text-xs font-semibold text-slate-600 ml-1">Current Authorization Key</Label>
                  <Input
                    id="current-password"
                    type={isVisible ? "text" : "password"}
                    value={passwordData.old_password}
                    placeholder="••••••••"
                    onChange={(e) => setPasswordData({ ...passwordData, old_password: e.target.value })}
                    className="h-10 rounded-xl border-slate-200 focus-visible:ring-slate-300 font-semibold"
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="new-password" className="text-xs font-semibold text-slate-600 ml-1">New Identity Key</Label>
                    <Input
                      id="new-password"
                      type={isVisible ? "text" : "password"}
                      value={passwordData.new_password}
                      placeholder="••••••••"
                      onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                      className="h-10 rounded-xl border-slate-200 focus-visible:ring-slate-300 font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="confirm-password" className="text-xs font-semibold text-slate-600 ml-1">Verify New Key</Label>
                    <Input
                      id="confirm-password"
                      type={isVisible ? "text" : "password"}
                      value={passwordData.confirm_password}
                      placeholder="••••••••"
                      onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                      className="h-10 rounded-xl border-slate-200 focus-visible:ring-slate-300 font-semibold"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  variant="outline"
                  className="h-10 px-6 rounded-xl font-semibold text-xs border-slate-200 hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2 mt-4"
                  disabled={loading}
                >
                  <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
                  Rotate Access Keys
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
