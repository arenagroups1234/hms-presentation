import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Building2, CreditCard } from 'lucide-react';
import { CreateOrganizationDTO } from '@/types/organization';
import { createOrganization } from '@/services/organizationService';
import { getAvailableOwners } from '@/services/ownerService';
import { getMembershipPlans, assignSubscriptionToOrganization, MembershipPlan } from '@/services/subscriptionService';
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
  const [plansLoading, setPlansLoading] = useState(true);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');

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
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setOwnersLoading(true);
      setPlansLoading(true);
      const [ownersData, plansData] = await Promise.all([
        getAvailableOwners(),
        getMembershipPlans()
      ]);
      setOwners(ownersData);
      setPlans(plansData);
    } catch (error) {
      console.error('Failed to load initial data:', error);
      toast({ title: "Error", description: "Failed to load owners or plans", variant: "destructive" });
    } finally {
      setOwnersLoading(false);
      setPlansLoading(false);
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
        toast({ title: 'Error', description: 'Please select an owner', variant: 'destructive' });
        setIsLoading(false);
        return;
      }

      // 1. Create the organization
      const newOrg = await createOrganization(formData);
      
      // 2. Assign the plan if selected
      if (selectedPlanId && newOrg.id) {
        try {
          await assignSubscriptionToOrganization({
            organization: newOrg.id,
            plan: selectedPlanId
          });
        } catch (planError) {
          console.error('Plan assignment failed:', planError);
          toast({ 
            title: 'Partial Success', 
            description: 'Organization created, but plan assignment failed.',
            variant: 'destructive' 
          });
        }
      }

      toast({ title: 'Success', description: 'Organization created successfully' });
      navigate('/organizations');
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to create organization', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <Button variant="ghost" onClick={() => navigate('/organizations')} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Organizations
      </Button>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Add New Organization</h1>
        <p className="text-muted-foreground mt-2">Fill in the details to create a new organization</p>
      </div>

      <Card className="border shadow-lg rounded-[2rem] overflow-hidden">
        <CardHeader className="bg-slate-50/80 border-b pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-blue-500 shadow-lg shadow-blue-200">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold">Organization Details</CardTitle>
              <CardDescription>Provide basic information about the organization</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-8">
          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Section 1: Contact Information */}
            <div className="space-y-6">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-xl bg-blue-100 text-blue-600 text-sm font-black">1</span>
                Contact Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ml-10">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-xs font-bold uppercase text-slate-400">Organization Name *</Label>
                  <Input id="name" name="name" value={formData.name} onChange={handleChange} required className="rounded-xl border-slate-200" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-bold uppercase text-slate-400">Email Address *</Label>
                  <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required className="rounded-xl border-slate-200" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone_number" className="text-xs font-bold uppercase text-slate-400">Phone Number *</Label>
                  <Input id="phone_number" name="phone_number" value={formData.phone_number} onChange={handleChange} required className="rounded-xl border-slate-200" />
                </div>
              </div>
            </div>

            {/* Section 2: Subscription & Business */}
            <div className="space-y-6">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-xl bg-purple-100 text-purple-600 text-sm font-black">2</span>
                Subscription & Business
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ml-10">
                {/* <div className="space-y-2">
                  <Label htmlFor="plan" className="text-xs font-bold uppercase text-slate-400">Subscription Plan</Label>
                  {plansLoading ? (
                    <div className="flex items-center justify-center p-2 bg-slate-50 rounded-xl"><Loader2 className="h-4 w-4 animate-spin" /></div>
                  ) : (
                    <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
                      <SelectTrigger className="rounded-xl border-slate-200">
                        <SelectValue placeholder="Assign a plan (Optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        {plans.map((plan) => (
                          <SelectItem key={plan.id} value={plan.id!}>
                            <div className="flex items-center gap-2">
                              <CreditCard className="h-4 w-4 text-slate-400" />
                              <span>{plan.name} (₹{plan.price})</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <p className="text-[10px] text-slate-400">You can also assign a plan later from the organizations list.</p>
                </div> */}
                <div className="space-y-2">
                  <Label htmlFor="owner_id" className="text-xs font-bold uppercase text-slate-400">Assign Owner *</Label>
                  {ownersLoading ? (
                    <div className="flex items-center justify-center p-2 bg-slate-50 rounded-xl"><Loader2 className="h-4 w-4 animate-spin" /></div>
                  ) : (
                    <Select value={formData.owner_id || ''} onValueChange={(value) => handleSelectChange('owner_id', value)}>
                      <SelectTrigger className="rounded-xl border-slate-200">
                        <SelectValue placeholder="Select an owner" />
                      </SelectTrigger>
                      <SelectContent>
                        {owners.map((owner) => (
                          <SelectItem key={owner.id} value={owner.id}>{owner.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="business_type" className="text-xs font-bold uppercase text-slate-400">Business Type *</Label>
                  <Select value={formData.business_type} onValueChange={(value) => handleSelectChange('business_type', value)}>
                    <SelectTrigger className="rounded-xl border-slate-200">
                      <SelectValue placeholder="Select business type" />
                    </SelectTrigger>
                    <SelectContent>
                      {BUSINESS_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="is_active" className="text-xs font-bold uppercase text-slate-400">Initial Status *</Label>
                  <Select value={formData.is_active.toString()} onValueChange={(value) => handleSelectChange('is_active', value)}>
                    <SelectTrigger className="rounded-xl border-slate-200">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex gap-4 pt-8 border-t ml-10">
              <Button type="submit" disabled={isLoading} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-8 font-bold">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Organization
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/organizations')} className="rounded-xl px-8 font-bold">
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
