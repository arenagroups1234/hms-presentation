import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Building2, CreditCard, Plus } from 'lucide-react';
import { CreateOrganizationDTO } from '@/types/organization';
import { createOrganization } from '@/services/organizationService';
import { getAvailableOwners } from '@/services/ownerService';
import { getMembershipPlans, assignSubscriptionToOrganization, MembershipPlan } from '@/services/subscriptionService';
import { Owner } from '@/types/owner';
import { Separator } from '@/components/ui/separator';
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

      // Check for empty fields that might be required by backend
      const requiredFields = ['street_address', 'city', 'state', 'country', 'postal_code', 'registration_number', 'tax_id'];
      for (const field of requiredFields) {
        if (!formData[field as keyof CreateOrganizationDTO]) {
          toast({ 
            title: 'Missing Information', 
            description: `${field.replace('_', ' ')} is required`, 
            variant: 'destructive' 
          });
          setIsLoading(false);
          return;
        }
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
    } catch (error: any) {
      console.error('Submission error:', error);
      let errorMsg = 'Failed to create organization';
      try {
        const parsed = JSON.parse(error.message);
        errorMsg = Object.entries(parsed).map(([key, val]) => `${key}: ${val}`).join(', ');
      } catch (e) {
        errorMsg = error.message || errorMsg;
      }
      
      toast({ 
        title: 'Error', 
        description: errorMsg, 
        variant: 'destructive' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate('/organizations')} className="hover:bg-slate-100 dark:border dark:hover:bg-slate-800 rounded-xl">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Organizations
        </Button>
      </div>

      <div className="space-y-1">
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100">Add New Organization</h1>
        <p className="text-slate-500 dark:text-slate-400">Scale your business by creating a new management entity.</p>
      </div>

      <Card className="border-none shadow-sm shadow-slate-200/50 rounded-[2.5rem] overflow-hidden dark:bg-slate-900">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-8 pt-8 px-10 dark:bg-slate-800">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-3xl bg-indigo-600 shadow-xl dark:shadow-none shadow-indigo-100">
              <Building2 className="h-7 w-7 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl font-black text-slate-800 dark:text-slate-100">Organization Profile</CardTitle>
              <CardDescription className="text-slate-500 dark:text-slate-300 font-medium">Complete all sections to ensure proper setup</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-10">
          <form onSubmit={handleSubmit} className="space-y-12">
            
            {/* Section 1: Basic & Contact */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
                <span className="flex items-center justify-center h-10 w-10 rounded-2xl bg-indigo-50 text-indigo-600 font-black">01</span>
                <h3 className="font-black text-slate-800 dark:text-slate-200  text-lg uppercase tracking-tight">Basic & Contact Info</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Organization Name *</Label>
                  <Input id="name" name="name" value={formData.name} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10 transition-all bg-slate-50/30" placeholder="e.g. Royal Hotels Group" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Official Email *</Label>
                  <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10 transition-all bg-slate-50/30" placeholder="contact@org.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone_number" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Phone Number *</Label>
                  <Input id="phone_number" name="phone_number" value={formData.phone_number} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10 transition-all bg-slate-50/30" placeholder="+91 00000 00000" />
                </div>
              </div>
            </div>

            {/* Section 2: Business & Assignment */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
                <span className="flex items-center justify-center h-10 w-10 rounded-2xl bg-amber-50 text-amber-600 font-black">02</span>
                <h3 className="font-black text-slate-800 dark:text-slate-200 text-lg uppercase tracking-tight">Business & Assignment</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <Label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Business Type *</Label>
                  <Select value={formData.business_type} onValueChange={(value) => handleSelectChange('business_type', value)}>
                    <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50/30">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-slate-100 shadow-xl">
                      {BUSINESS_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value} className="rounded-xl my-1">{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Assign Owner *</Label>
                  <Select value={formData.owner_id} onValueChange={(value) => handleSelectChange('owner_id', value)}>
                    <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50/30">
                      <SelectValue placeholder={ownersLoading ? "Loading owners..." : "Select owner"} />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-slate-100 shadow-xl">
                      {owners.map((owner) => (
                        <SelectItem key={owner.id} value={owner.id} className="rounded-xl my-1">{owner.name} ({owner.email})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Status *</Label>
                  <Select value={formData.is_active.toString()} onValueChange={(value) => handleSelectChange('is_active', value)}>
                    <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-slate-100 shadow-xl">
                      {STATUS_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value} className="rounded-xl my-1">{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Section 3: Location Details */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
                <span className="flex items-center justify-center h-10 w-10 rounded-2xl bg-emerald-50 text-emerald-600 font-black">03</span>
                <h3 className="font-black text-slate-800 dark:text-slate-200 text-lg uppercase tracking-tight">Location Details</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="md:col-span-2 lg:col-span-1 space-y-2">
                  <Label htmlFor="street_address" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Street Address *</Label>
                  <Input id="street_address" name="street_address" value={formData.street_address} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" placeholder="Full street address" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">City *</Label>
                  <Input id="city" name="city" value={formData.city} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" placeholder="e.g. Mumbai" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">State *</Label>
                  <Input id="state" name="state" value={formData.state} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" placeholder="e.g. Maharashtra" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Country *</Label>
                  <Input id="country" name="country" value={formData.country} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" placeholder="e.g. India" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postal_code" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Postal Code *</Label>
                  <Input id="postal_code" name="postal_code" value={formData.postal_code} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" placeholder="000000" />
                </div>
              </div>
            </div>

            {/* Section 4: Legal & Operations */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
                <span className="flex items-center justify-center h-10 w-10 rounded-2xl bg-rose-50 text-rose-600 font-black">04</span>
                <h3 className="font-black text-slate-800 dark:text-slate-200 text-lg uppercase tracking-tight">Legal & Operations</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <Label htmlFor="registration_number" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Registration No. *</Label>
                  <Input id="registration_number" name="registration_number" value={formData.registration_number} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" placeholder="Company Reg. No" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tax_id" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Tax ID / GSTIN *</Label>
                  <Input id="tax_id" name="tax_id" value={formData.tax_id} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" placeholder="Tax Identification" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payroll_payment_day" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Payroll Day (1-31)</Label>
                  <Input id="payroll_payment_day" name="payroll_payment_day" type="number" min="1" max="31" value={formData.payroll_payment_day} onChange={handleChange} className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" />
                </div>
              </div>
            </div>

            <Separator className="bg-slate-100" />

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                type="submit" 
                disabled={isLoading} 
                className="h-14 flex-1 bg-primary hover:bg-primary/90 text-white rounded-[1rem] font-black text-lg hover:shadow-md hover:shadow-indigo-200 transition-all active:scale-[0.98]"
              >
                {isLoading ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : <Plus className="mr-2 h-6 w-6" />}
                Create Organization
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate('/organizations')} 
                className="h-14 px-10 rounded-[1.25rem] border-slate-200 font-bold "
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
