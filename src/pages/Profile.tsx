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
  User, Mail, Shield, Building, Save, Key, Eye, EyeOff, RefreshCw,
} from "lucide-react";
import { getRoleLabel } from "@/config/navigation";
import { useState, useEffect } from "react";
import apiClient from "@/api/client";

export default function Profile() {
  const [loading, setLoading] = useState(false);
  const [isVisible, setisVisible] = useState(false);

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
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-8 py-12 text-white shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <Avatar className="h-32 w-32 border-4 border-white/20 shadow-2xl ring-4 ring-primary/20">
            <AvatarImage src={user.avatar} />
            <AvatarFallback className="bg-primary text-white text-4xl font-black">
              {user.name.split(" ").map((n) => n[0]).join("")}
            </AvatarFallback>
          </Avatar>
          <div className="text-center md:text-left space-y-2">
            <h1 className="text-4xl font-black tracking-tight">{user.name}</h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <Badge className="bg-primary/20 hover:bg-primary/30 text-primary-foreground border-none px-4 py-1 font-bold uppercase tracking-widest text-[10px]">
                {getRoleLabel(user.role)}
              </Badge>
              <Badge variant="outline" className="text-slate-400 border-slate-700 px-4 py-1 font-bold uppercase tracking-widest text-[10px]">
                System Administrator
              </Badge>
            </div>
          </div>
        </div>
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl"></div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* User Info Card */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-card overflow-hidden rounded-2xl">
            <CardHeader className="border-b border-border bg-muted/50">
              <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">Identity Verified</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="flex items-center gap-4 group">
                <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500 group-hover:scale-110 transition-transform">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Email Address</span>
                  <span className="text-sm font-bold text-foreground">{user.email}</span>
                </div>
              </div>
              <div className="flex items-center gap-4 group">
                <div className="p-3 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
                  <Shield className="h-5 w-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Access Tier</span>
                  <span className="text-sm font-bold text-foreground">{getRoleLabel(user.role)}</span>
                </div>
              </div>
              <div className="flex items-center gap-4 group">
                <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform">
                  <Building className="h-5 w-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Organization</span>
                  <span className="text-sm font-bold text-foreground">
                    {(user as any).organizations || (user as any).organization || 'N/A'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Edit Forms */}
        <div className="lg:col-span-2 space-y-8">
          {/* Profile Form */}
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-card rounded-2xl overflow-hidden">
            <CardHeader className="bg-card border-b border-border pb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-lg font-black uppercase tracking-tight">Personal Intelligence</CardTitle>
                  <CardDescription className="font-medium">Master identity record management</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-8">
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Legal Full Name</Label>
                    <Input
                      id="name"
                      value={formData?.name || ""}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="h-12 rounded-xl border-border bg-muted/30 focus:bg-card transition-all font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Verified Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData?.email || ""}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="h-12 rounded-xl border-border bg-muted/30 focus:bg-card transition-all font-bold"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mobile" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Secure Mobile Terminal</Label>
                  <Input
                    id="mobile"
                    value={formData?.mobile || ""}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="h-12 rounded-xl border-border bg-muted/30 focus:bg-card transition-all font-bold"
                  />
                </div>
                <Button type="submit" className="h-12 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20 border-none" disabled={loading}>
                  <Save className="h-4 w-4 mr-2" />
                  Synchronize Profile
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Password Form */}
          <Card className="border-none shadow-xl shadow-slate-200/50 bg-card rounded-2xl overflow-hidden">
            <CardHeader className="bg-card border-b border-border pb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500">
                    <Key className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-black uppercase tracking-tight">Security Clearance</CardTitle>
                    <CardDescription className="font-medium">Cryptographic access keys update</CardDescription>
                  </div>
                </div>
                <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      type="button"
                      className="rounded-xl hover:bg-muted"
                      onClick={() => setisVisible(!isVisible)}
                    >
                      {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-black text-[10px] uppercase tracking-widest">{isVisible ? "Obfuscate" : "Reveal"}</p>
                  </TooltipContent>
                </Tooltip>
                </TooltipProvider>
              </div>
            </CardHeader>
            <CardContent className="pt-8">
              <form onSubmit={handleChangePassword} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="current-password" title="Enter current password" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Current Authorization Key</Label>
                  <Input
                    id="current-password"
                    type={isVisible ? "text" : "password"}
                    value={passwordData.old_password}
                    placeholder="••••••••"
                    onChange={(e) => setPasswordData({ ...passwordData, old_password: e.target.value })}
                    className="h-12 rounded-xl border-border bg-muted/30 focus:bg-card transition-all font-bold"
                  />
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="new-password" title="Enter new password" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">New Identity Key</Label>
                    <Input
                      id="new-password"
                      type={isVisible ? "text" : "password"}
                      value={passwordData.new_password}
                      placeholder="••••••••"
                      onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                      className="h-12 rounded-xl border-border bg-muted/30 focus:bg-card transition-all font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password" title="Confirm new password" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Verify New Key</Label>
                    <Input
                      id="confirm-password"
                      type={isVisible ? "text" : "password"}
                      value={passwordData.confirm_password}
                      placeholder="••••••••"
                      onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                      className="h-12 rounded-xl border-border bg-muted/30 focus:bg-card transition-all font-bold"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  variant="outline"
                  className="h-12 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] border-border hover:bg-muted transition-all shadow-sm"
                  disabled={loading}
                >
                  <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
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
