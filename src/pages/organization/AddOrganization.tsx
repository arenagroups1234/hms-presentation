import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Building2 } from 'lucide-react';
import { CreateOrganizationDTO } from '@/types/organization';
import { createOrganization } from '@/services/organizationService';
import { getAvailableOwners } from '@/services/ownerService';
import { Owner } from '@/types/owner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const BUSINESS_TYPES = [
  { value: 'hotel', label: 'Hotel' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'both', label: 'Both' },
];

const STATUS_OPTIONS = [
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' },
];

export default function AddOrganization() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [ownersLoading, setOwnersLoading] = useState(true);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [formData, setFormData] = useState<CreateOrganizationDTO>({
    name: '',
    email: '',
    phone_number: '',
    street_address: '',
    city: '',
    state: '',
    country: '',
    postal_code: '',
    registration_number: '',
    tax_id: '',
    business_type: '',
    owner_id: '',
    is_active: true,
    payroll_payment_day: 1,
  });

  useEffect(() => {
    fetchOwners();
  }, []);

  const fetchOwners = async () => {
    try {
      const data = await getAvailableOwners();
      setOwners(data);
    } catch (error) {
      console.error('Failed to load owners:', error);
    } finally {
      setOwnersLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'payroll_payment_day' ? parseInt(value) || 0 : value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'is_active' ? value === 'true' : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      
      if (!formData.owner_id) {
        toast({
          title: 'Error',
          description: 'Please select an owner for the organization',
          variant: 'destructive',
        });
        setIsLoading(false);
        return;
      }

      await createOrganization(formData);
      toast({
        title: 'Success',
        description: 'Organization created successfully',
      });
      navigate('/organizations');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create organization. Please check the details.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <Button
        variant="ghost"
        onClick={() => navigate('/organizations')}
        className="mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Organizations
      </Button>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Add New Organization</h1>
        <p className="text-muted-foreground mt-2">Fill in the details to create a new organization</p>
      </div>

      <Card className="border">
        <CardHeader className="bg-muted/50 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <Building2 className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <CardTitle>Organization Details</CardTitle>
              <CardDescription>Provide basic information about the organization</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Contact Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold">1</span>
                Contact Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-8">
                <div className="space-y-2">
                  <Label htmlFor="name">Organization Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g., Acme Corporation"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="contact@organization.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone_number">Phone Number *</Label>
                  <Input
                    id="phone_number"
                    name="phone_number"
                    placeholder="e.g., +1234567890"
                    value={formData.phone_number}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Business Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold">2</span>
                Business Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-8">
                <div className="space-y-2">
                  <Label htmlFor="business_type">Business Type *</Label>
                  <Select value={formData.business_type} onValueChange={(value) => handleSelectChange('business_type', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select business type" />
                    </SelectTrigger>
                    <SelectContent>
                      {BUSINESS_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="owner_id">Select Owner *</Label>
                  {ownersLoading ? (
                    <div className="flex items-center justify-center p-3 bg-muted rounded">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <Select value={formData.owner_id || ''} onValueChange={(value) => handleSelectChange('owner_id', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an owner" />
                      </SelectTrigger>
                      <SelectContent>
                        {owners.map((owner) => (
                          <SelectItem key={owner.id} value={owner.id}>
                            {owner.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="is_active">Status *</Label>
                  <Select value={formData.is_active.toString()} onValueChange={(value) => handleSelectChange('is_active', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payroll_payment_day">Payroll Payment Day</Label>
                  <Input
                    id="payroll_payment_day"
                    name="payroll_payment_day"
                    type="number"
                    min="1"
                    max="31"
                    value={formData.payroll_payment_day}
                    onChange={handleChange}
                    className="focus-visible:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Legal Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold">3</span>
                Legal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-8">
                <div className="space-y-2">
                  <Label htmlFor="registration_number">Registration Number *</Label>
                  <Input
                    id="registration_number"
                    name="registration_number"
                    placeholder="e.g., REG-2024-001"
                    value={formData.registration_number}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tax_id">Tax ID *</Label>
                  <Input
                    id="tax_id"
                    name="tax_id"
                    placeholder="e.g., 12-3456789"
                    value={formData.tax_id}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 4: Address Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold">4</span>
                Address Information
              </h3>
              <div className="grid grid-cols-1 gap-4 ml-8">
                <div className="space-y-2">
                  <Label htmlFor="street_address">Street Address *</Label>
                  <Input
                    id="street_address"
                    name="street_address"
                    placeholder="e.g., 123 Main Street"
                    value={formData.street_address}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-blue-500"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      name="city"
                      placeholder="e.g., New York"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      className="focus-visible:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State *</Label>
                    <Input
                      id="state"
                      name="state"
                      placeholder="e.g., NY"
                      value={formData.state}
                      onChange={handleChange}
                      required
                      className="focus-visible:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country *</Label>
                    <Input
                      id="country"
                      name="country"
                      placeholder="e.g., USA"
                      value={formData.country}
                      onChange={handleChange}
                      required
                      className="focus-visible:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postal_code">Postal Code *</Label>
                    <Input
                      id="postal_code"
                      name="postal_code"
                      placeholder="e.g., 10001"
                      value={formData.postal_code}
                      onChange={handleChange}
                      required
                      className="focus-visible:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex gap-4 pt-6 border-t">
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Organization
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/organizations')}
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
