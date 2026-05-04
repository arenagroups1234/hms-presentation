import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Users, Eye, EyeOff } from 'lucide-react';
import { Owner } from '@/types/owner';
import { getOwnerById, updateOwner } from '@/services/ownerService';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const OWNER_ROLES = [
  { value: 'org_owner', label: 'Organization Owner' },
  { value: 'hotel_admin', label: 'Hotel Admin' },
  { value: 'restaurant_admin', label: 'Restaurant Admin' },
];

export default function EditOwner() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<any>({
    id: '',
    name: '',
    email: '',
    mobile: '',
    password: '',
    role: 'org_owner',
    is_active: true,
    is_staff: false,
    is_superuser: false
  });

  useEffect(() => {
    if (id) {
      fetchOwner(id);
    }
  }, [id]);

  const fetchOwner = async (ownerId: string) => {
    try {
      const data: any = await getOwnerById(ownerId);
      setFormData({
        id: data.id,
        name: data.name || '',
        email: data.email || '',
        mobile: data.mobile || '',
        password: '', // Clear password for security
        role: data.role || 'org_owner', 
        is_active: data.is_active ?? true,
        is_staff: data.is_staff ?? false,
        is_superuser: data.is_superuser ?? false
      });
      setIsLoaded(true);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load user details',
        variant: 'destructive',
      });
      navigate('/organization-owners');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const payload: any = {
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        role: formData.role,
        is_active: formData.is_active,
        is_staff: formData.is_staff,
        is_superuser: formData.is_superuser
      };

      if (formData.password) {
        payload.password = formData.password;
      }

      await updateOwner({ id: formData.id, ...payload });
      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
      navigate('/organization-owners');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <Button
        variant="ghost"
        onClick={() => navigate('/organization-owners')}
        className="mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Users
      </Button>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit Profile</h1>
        <p className="text-muted-foreground mt-2">Update administrative profile information</p>
      </div>

      <Card className="border">
        <CardHeader className="bg-muted/50 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100">
              <Users className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <CardTitle>Profile Details</CardTitle>
              <CardDescription>Update account information</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Personal Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-purple-100 text-purple-600 text-xs font-bold">1</span>
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-8">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g., John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-purple-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="owner@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Contact & Authentication */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-purple-100 text-purple-600 text-xs font-bold">2</span>
                Contact & Authentication
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-8">
                <div className="space-y-2">
                  <Label htmlFor="mobile">Mobile Number *</Label>
                  <Input
                    id="mobile"
                    name="mobile"
                    placeholder="+1 (555) 123-4567"
                    value={formData.mobile}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-purple-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Leave blank to keep current password"
                      value={formData.password}
                      onChange={handleChange}
                      className="focus-visible:ring-purple-500 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Role Assignment */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-purple-100 text-purple-600 text-xs font-bold">3</span>
                Role Assignment
              </h3>
              <div className="ml-8">
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select 
                    value={formData.role} 
                    onValueChange={(val) => handleSelectChange('role', val)}
                  >
                    <SelectTrigger className="focus:ring-purple-500">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {OWNER_ROLES.map((role) => (
                        <SelectItem key={role.value} value={role.value}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Section 4: Status */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-purple-100 text-purple-600 text-xs font-bold">4</span>
                Account Status
              </h3>
              <div className="ml-8">
                <div className="space-y-2">
                  <Label htmlFor="is_active">Status *</Label>
                  <Select 
                    value={formData.is_active.toString()} 
                    onValueChange={(value) => handleSelectChange('is_active', value === 'true')}
                  >
                    <SelectTrigger className="focus:ring-purple-500">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Active</SelectItem>
                      <SelectItem value="false">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex gap-4 pt-6 border-t">
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Account
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/organization-owners')}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
