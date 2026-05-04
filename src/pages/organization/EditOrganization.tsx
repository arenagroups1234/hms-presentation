import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Building2, Save } from 'lucide-react';
import { Organization, UpdateOrganizationDTO } from '@/types/organization';
import { getOrganizationById, updateOrganization } from '@/services/organizationService';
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

export default function EditOrganization() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Organization | null>(null);

  useEffect(() => {
    if (id) {
      fetchOrganization();
    }
  }, [id]);

  const fetchOrganization = async () => {
    try {
      setIsLoading(true);
      const data = await getOrganizationById(id!);
      setFormData(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load organization',
        variant: 'destructive',
      });
      navigate('/organizations');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (formData) {
      setFormData((prev) => ({
        ...prev!,
        [name]: name === 'payroll_payment_day' ? parseInt(value) || 0 : value,
      }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    if (formData) {
      setFormData((prev) => ({
        ...prev!,
        [name]: name === 'is_active' ? value === 'true' : value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData || !id) return;

    try {
      setIsSaving(true);
      const updateData: UpdateOrganizationDTO = {
        ...formData,
        id,
      };
      
      await updateOrganization(updateData);
      toast({
        title: 'Success',
        description: 'Organization updated successfully',
      });
      navigate('/organizations');
    } catch (error: any) {
      console.error('Update error:', error);
      let errorMsg = 'Failed to update organization';
      try {
        const parsed = JSON.parse(error.message);
        errorMsg = Object.entries(parsed).map(([key, val]) => `${key}: ${val}`).join(', ');
      } catch (e) {
        errorMsg = error.message || errorMsg;
      }
      toast({
        title: 'Error',
        description: errorMsg,
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-indigo-600" />
        <p className="text-slate-500 font-medium animate-pulse">Fetching organization data...</p>
      </div>
    );
  }

  if (!formData) return null;

  return (
    <div className="space-y-6 p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate('/organizations')} className="hover:bg-slate-100 rounded-xl">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Organizations
        </Button>
      </div>

      <div className="space-y-1">
        <h1 className="text-3xl font-black tracking-tight text-slate-900">Edit Organization</h1>
        <p className="text-slate-500">Update your organization's core profile and settings.</p>
      </div>

      <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-8 pt-8 px-10">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-3xl bg-indigo-600 shadow-xl shadow-indigo-100">
              <Building2 className="h-7 w-7 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl font-black text-slate-800">{formData.name}</CardTitle>
              <CardDescription className="text-slate-500 font-medium">Organization ID: {id}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-10">
          <form onSubmit={handleSubmit} className="space-y-12">
            
            {/* Section 1: Basic & Contact */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
                <span className="flex items-center justify-center h-10 w-10 rounded-2xl bg-indigo-50 text-indigo-600 font-black">01</span>
                <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">Basic & Contact Info</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Organization Name *</Label>
                  <Input id="name" name="name" value={formData.name} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10 transition-all bg-slate-50/30" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Official Email *</Label>
                  <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10 transition-all bg-slate-50/30" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone_number" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Phone Number *</Label>
                  <Input id="phone_number" name="phone_number" value={formData.phone_number} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10 transition-all bg-slate-50/30" />
                </div>
              </div>
            </div>

            {/* Section 2: Business Settings */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
                <span className="flex items-center justify-center h-10 w-10 rounded-2xl bg-amber-50 text-amber-600 font-black">02</span>
                <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">Business Settings</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Business Type *</Label>
                  <Select value={formData.business_type} onValueChange={(value) => handleSelectChange('business_type', value)}>
                    <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-slate-100 shadow-xl">
                      {BUSINESS_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value} className="rounded-xl my-1">{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Current Status *</Label>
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
                <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">Location Details</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="md:col-span-2 lg:col-span-1 space-y-2">
                  <Label htmlFor="street_address" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Street Address *</Label>
                  <Input id="street_address" name="street_address" value={formData.street_address} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">City *</Label>
                  <Input id="city" name="city" value={formData.city} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">State *</Label>
                  <Input id="state" name="state" value={formData.state} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Country *</Label>
                  <Input id="country" name="country" value={formData.country} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postal_code" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Postal Code *</Label>
                  <Input id="postal_code" name="postal_code" value={formData.postal_code} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" />
                </div>
              </div>
            </div>

            {/* Section 4: Legal & Operations */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
                <span className="flex items-center justify-center h-10 w-10 rounded-2xl bg-rose-50 text-rose-600 font-black">04</span>
                <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">Legal & Operations</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <Label htmlFor="registration_number" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Registration No. *</Label>
                  <Input id="registration_number" name="registration_number" value={formData.registration_number} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tax_id" className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">Tax ID / GSTIN *</Label>
                  <Input id="tax_id" name="tax_id" value={formData.tax_id} onChange={handleChange} required className="h-12 rounded-2xl border-slate-200 bg-slate-50/30" />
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
                disabled={isSaving} 
                className="h-14 flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[1.25rem] font-black text-lg shadow-xl shadow-indigo-200 transition-all active:scale-[0.98]"
              >
                {isSaving ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : <Save className="mr-2 h-6 w-6" />}
                Save Changes
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate('/organizations')} 
                className="h-14 px-10 rounded-[1.25rem] border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-all"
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
