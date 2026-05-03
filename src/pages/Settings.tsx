import { PageHeader } from "@/components/common/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { useUIStore } from "@/stores/uiStore";
import { useAuthStore } from "@/stores/authStore";
import { useLocation } from "react-router-dom";
import apiClient from "@/api/client";
import {
  Building2,
  Bell,
  Shield,
  Palette,
  Globe,
  CreditCard,
  User,
  Eye,
  EyeOff,
} from "lucide-react";
import { useEffect, useState } from "react";

export default function Settings() {
  const { toast } = useToast();
  const { theme, toggleTheme } = useUIStore();
  const { user } = useAuthStore();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [isVisible, setisVisible] = useState(false);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [orgData, setOrgData] = useState<any>(null);
  const isSuperAdmin = user?.role === "super_admin";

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

  const defaultTab = location.pathname === "/profile" ? "general" : "profile";
  const BASE_URL = import.meta.env.VITE_API_BASE_URL;
 const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `token ${localStorage.getItem("auth-token")}`, // ✅ FIXED
});

  const handleSave = () => {
    toast({ title: "Settings saved successfully" });
  };

  const getProfileData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/api/accounts/me/`, {
        method: "GET",
        headers: getHeaders(),
      });
      if (!response.ok) {
        throw new Error("Failed to fetch profile data");
      }
      const data = await response.json();
      setFormData(data); // Initialize form data with fetched profile data
      // console.log("Profile Data 👉 ", data);
    } catch (error) {
      console.log(error);
      toast({
        title: "Error",
        description: "Failed to load profile data.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (updatedData: any) => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/api/accounts/me/`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify(updatedData),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to update profile data");
      }
      const data = await response.json();
      setFormData(data); // Also update formData to reflect server's response
      console.log("Updated Profile Data 👉 ", data);
      toast({ title: "Profile Updated successfully" });
    } catch (error: any) {
      console.log(" Error updating profile data: ", error.message);
      toast({
        title: "Error",
        description: error.message || "Failed to update profile data.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (passData) => {
    if (passData.new_password !== passData.confirm_password) {
      toast({
        title: "Error",
        description: "New password and confirm password do not match.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        `${BASE_URL}/api/accounts/change-password/`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(passData),
        },
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to change the password");
      }
      const data = await response.json();
      console.log("Updated Password 👉 ", data);
      toast({ title: "Password Changed successfully ✅" });
      setPasswordData({
        old_password: "",
        new_password: "",
        confirm_password: "",
      });
    } catch (error: any) {
      console.log("Error in changing password", error);
      toast({
        title: "Error",
        description: error.message || "Failed to change Password.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setisVisible(false);
    }
  };

  const handlePasswordReset = async (passData) => {
    if (!selectedUserId) {
      toast({
        title: "Error",
        description: "Please select a user to reset password.",
        variant: "destructive",
      });
      return;
    }

    if (passData.new_password !== passData.confirm_password) {
      toast({
        title: "Error",
        description: "New password and confirm password do not match.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        `${BASE_URL}/api/accounts/users/${selectedUserId}/reset_password/`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            new_password: passData.new_password,
            confirm_password: passData.confirm_password,
          }),
        },
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to reset the password");
      }
      const data = await response.json();
      console.log("Reset Password 👉 ", data);
      toast({ title: data.message || "Password Reset successfully ✅" });
      setPasswordData({
        old_password: "",
        new_password: "",
        confirm_password: "",
      });
      setSelectedUserId("");
    } catch (error: any) {
      console.log("Error in resetting password", error);
      toast({
        title: "Error",
        description: error.message || "Failed to reset Password.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setisVisible(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/accounts/users/`, {
        method: "GET",
        headers: getHeaders(),
      });

      const data = await res.json();
      // API usually returns results in 'results' or as a direct array
      const usersData = Array.isArray(data) ? data : data?.results || [];
      setAllUsers(usersData);
      console.log("FETCHED Users 👉", usersData);
    } catch (err) {
      console.error("Error fetching users for organizations:", err);
    }
  };

  // const getmyOrganization = async () => {
  //   try {
  //     const response = await fetch(`${BASE_URL}/organizations/my/`,{
  //       method: "GET",
  //       headers: getHeaders(),
  //     });
  //     const data = await response.json();
  //     if(!response.ok){
  //       console.error('Failed to fetch organization data:', data);
  //     }
  //     setOrgData(data);
  //     console.log("Your Organization Data 👉 ", data);
  //   } catch (error: any) {
  //     console.error(
  //       "Error in fetching Your Organization Data 👉 ",
  //       error.response?.data || error.message,
  //     );
  //   }
  // };

  const getmyOrganization = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/api/organizations/my/`, {
        method: "GET",
        headers: getHeaders(),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Error Data 👉 ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      setOrgData(data);
      console.log("Your Organization Data 👉 ", data);
    } catch (error: any) {
      console.error("Error fetching organization ", error);

      const errorMessage = error.message || "No organization found.";

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      setOrgData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfileData();
    if (isSuperAdmin) {
      fetchUsers();
    }
    if (user?.role === "org_owner") {
      getmyOrganization();
    }
  }, [isSuperAdmin, user?.role]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={location.pathname === "/profile" ? "My Profile" : "Settings"}
        description={
          location.pathname === "/profile"
            ? "Manage your personal information"
            : "Manage your account and system preferences"
        }
      />

      <Tabs defaultValue={defaultTab} className="space-y-6">
        <TabsList className="bg-muted w-full sm:w-max justify-start gap-1 p-1 overflow-x-auto flex-nowrap scrollbar-hide">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          {user.role === "org_owner" && (
            <TabsTrigger value="org_info">Organization Info</TabsTrigger>
          )}

          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          {isSuperAdmin && (
            <TabsTrigger value="resetPass">Reset User Password</TabsTrigger>
          )}
          {user?.role === "hotel_admin" && (
            <>
              <TabsTrigger value="general">Hotel Info</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="profile">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Personal Information
              </CardTitle>
              <CardDescription>
                Update your personal details and how others see you
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center border-2 border-dashed border-primary/20">
                    <User className="h-12 w-12 text-primary/40" />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      toast({
                        title: "Profile Photo",
                        description: "Upload feature coming soon.",
                      })
                    }
                  >
                    Change Avatar
                  </Button>
                </div>
                <div className="flex-1 grid gap-4 w-full">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={formData?.name || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData?.email || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="mobile">Phone Number</Label>
                      <Input
                        id="mobile"
                        value={formData.mobile || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, mobile: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="role">Role</Label>
                      <Input id="role" value={formData?.role || ""} disabled />
                    </div>
                  </div>
                </div>
              </div>
              <Separator /> {/* Line 179 in the original file */}
              <Button
                onClick={() => handleProfileUpdate(formData)}
                disabled={loading}
              >
                Update Profile
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {!isSuperAdmin && (
          <TabsContent value="general">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Hotel Information
                </CardTitle>
                <CardDescription>
                  Update your hotel details and contact information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Hotel Name</Label>
                    <Input defaultValue="Grand Palace Hotel" />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" defaultValue="info@grandpalace.com" />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input defaultValue="+1 234 567 8900" />
                  </div>
                  <div className="space-y-2">
                    <Label>Website</Label>
                    <Input defaultValue="https://grandpalace.com" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Input defaultValue="123 Luxury Avenue, New York, NY 10001" />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Timezone</p>
                    <p className="text-sm text-muted-foreground">
                      Set your local timezone
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <span>India (IST)</span>
                  </div>
                </div>
                <Button onClick={handleSave}>Save Changes</Button>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {user.role === "org_owner" && (
          <TabsContent value="org_info">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Organization Information
                </CardTitle>
                <CardDescription>
                  View and manage your organization details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Organization Name</Label>
                    <Input value={orgData?.name || ""} readOnly />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" value={orgData?.email || ""} readOnly />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input value={orgData?.phone_number || ""} readOnly />
                  </div>
                  <div className="space-y-2">
                    <Label>Business Type</Label>
                    <Input value={orgData?.business_type || ""} readOnly className="capitalize" />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Registration Number</Label>
                    <Input value={orgData?.registration_number || ""} readOnly />
                  </div>
                  <div className="space-y-2">
                    <Label>Tax ID</Label>
                    <Input value={orgData?.tax_id || ""} readOnly />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Input 
                    value={`${orgData?.street_address || ""}, ${orgData?.city || ""}, ${orgData?.state || ""}, ${orgData?.country || ""} - ${orgData?.postal_code || ""}`} 
                    readOnly 
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Payroll Payment Day</p>
                    <p className="text-sm text-muted-foreground">
                      Day of the month for payroll
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg">{orgData?.payroll_payment_day || "-"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        <TabsContent value="notifications">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Choose what notifications you want to receive
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">New Bookings</p>
                  <p className="text-sm text-muted-foreground">
                    Get notified when a new booking is made
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Check-in Reminders</p>
                  <p className="text-sm text-muted-foreground">
                    Receive reminders for upcoming check-ins
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Low Inventory Alerts</p>
                  <p className="text-sm text-muted-foreground">
                    Get alerts when inventory is running low
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <Button onClick={handleSave}>Save Preferences</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Appearance
              </CardTitle>
              <CardDescription>
                Customize how the dashboard looks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Dark Mode</p>
                  <p className="text-sm text-muted-foreground">
                    Switch between light and dark themes
                  </p>
                </div>
                <Switch
                  checked={theme === "dark"}
                  onCheckedChange={toggleTheme}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Animations</p>
                  <p className="text-sm text-muted-foreground">
                    Enable smooth transitions and animations
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card className="shadow-card">
            <div className="flex items-center justify-between">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security
                </CardTitle>
                <CardDescription>
                  Manage your account security settings
                </CardDescription>
              </CardHeader>
              <div className=" px-8">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button onClick={() => setisVisible(!isVisible)}>
                      {isVisible ? <EyeOff /> : <Eye />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{isVisible ? "Hide Password" : "Show Password"}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Current Password</Label>
                <Input
                  type={isVisible ? "text" : "password"}
                  placeholder="••••••••"
                  value={passwordData.old_password}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      old_password: e.target.value,
                    })
                  }
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>New Password</Label>
                  <Input
                    type={isVisible ? "text" : "password"}
                    placeholder="••••••••"
                    value={passwordData.new_password}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        new_password: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Confirm Password</Label>
                  <Input
                    type={isVisible ? "text" : "password"}
                    placeholder="••••••••"
                    value={passwordData.confirm_password}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        confirm_password: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <Button
                onClick={() => handlePasswordChange(passwordData)}
                disabled={loading}
              >
                Update Password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resetPass">
          <Card className="shadow-card">
            <div className="flex items-center justify-between">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security Update
                </CardTitle>
                <CardDescription>
                  Manage your Users security Key
                </CardDescription>
              </CardHeader>
              <div className=" px-8">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button onClick={() => setisVisible(!isVisible)}>
                      {isVisible ? <EyeOff /> : <Eye />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{isVisible ? "Hide Password" : "Show Password"}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <select
                    name="user"
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="w-full border p-2 rounded bg-background"
                  >
                    <option value="">Select User</option>
                    {allUsers
                      ?.filter(
                        (u) =>
                          u.role !== "super_admin" && u.role !== "superadmin",
                      )
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name || u.username || u.email}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>New Password</Label>
                  <Input
                    type={isVisible ? "text" : "password"}
                    placeholder="••••••••"
                    value={passwordData.new_password}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        new_password: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Confirm Password</Label>
                  <Input
                    type={isVisible ? "text" : "password"}
                    placeholder="••••••••"
                    value={passwordData.confirm_password}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        confirm_password: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <Button
                onClick={() => handlePasswordReset(passwordData)}
                disabled={loading}
              >
                Reset Password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Billing & Subscription
              </CardTitle>
              <CardDescription>
                Manage your subscription and payment methods
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-primary">
                      Professional Plan
                    </p>
                    <p className="text-sm text-muted-foreground">
                      ₹12,500/month
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() =>
                      toast({
                        title: "Billing",
                        description: "Redirecting to plan selection...",
                      })
                    }
                  >
                    Upgrade
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
