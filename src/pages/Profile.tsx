import { useAuthStore } from "@/stores/authStore";
import { PageHeader } from "@/components/common/PageHeader";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import {
  User,
  Mail,
  Shield,
  Building,
  Save,
  Key,
  Eye,
  EyeOff,
} from "lucide-react";
import { getRoleLabel } from "@/config/navigation";
import { useState, useEffect } from "react";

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

  useEffect(() => {
    getProfileData();
  }, []);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    handleProfileUpdate(formData);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    handlePasswordChange(passwordData);
  };

  const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Token ${localStorage.getItem("auth-token")}`,
  });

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

  if (!user) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your account settings and personal information"
      />

      <div className="grid gap-6 md:grid-cols-3">
        {/* User Info Card */}
        <Card className="md:col-span-1 shadow-card h-fit">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                  {user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
            </div>
            <CardTitle>{user.name}</CardTitle>
            <CardDescription>{getRoleLabel(user.role)}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Mail className="h-4 w-4" />
              <span>{user.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span>{getRoleLabel(user.role)}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Building className="h-4 w-4" />
              <span>Grand Palace Hotel</span>
            </div>
          </CardContent>
        </Card>

        {/* Edit Forms */}
        <div className="md:col-span-2 space-y-6">
          {/* Profile Form */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Profile Information
              </CardTitle>
              <CardDescription>
                Update your name and email address
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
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
                <div className="space-y-2">
                  <Label htmlFor="mobile">Phone Number</Label>
                  <Input
                    id="mobile"
                    value={formData?.mobile || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, mobile: e.target.value })
                    }
                  />
                </div>
                <Button type="submit" className="gap-2" disabled={loading}>
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Password Form */}
          <Card className="shadow-card border-destructive/20">
            <div className="flex items-center justify-between">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-primary" />
                  Security
                </CardTitle>
                <CardDescription>Change your password</CardDescription>
              </CardHeader>
              <div className=" px-8">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      type="button"
                      onClick={() => setisVisible(!isVisible)}
                    >
                      {isVisible ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{isVisible ? "Hide Password" : "Show Password"}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current Password</Label>
                  <Input
                    id="current-password"
                    type={isVisible ? "text" : "password"}
                    value={passwordData.old_password}
                    placeholder="••••••••"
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
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type={isVisible ? "text" : "password"}
                      value={passwordData.new_password}
                      placeholder="••••••••"
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          new_password: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">
                      Confirm New Password
                    </Label>
                    <Input
                      id="confirm-password"
                      type={isVisible ? "text" : "password"}
                      value={passwordData.confirm_password}
                      placeholder="••••••••"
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
                  type="submit"
                  variant="outline"
                  className="gap-2"
                  disabled={loading}
                >
                  <Save className="h-4 w-4" />
                  Update Password
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
