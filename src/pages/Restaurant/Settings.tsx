import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Store, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Percent, 
  CreditCard, 
  ShieldCheck,
  Save,
  Globe
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

export default function RestaurantSettings() {
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: 'Settings Saved',
      description: 'Your restaurant configuration has been updated successfully.'
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <PageHeader
          title="Restaurant Settings"
          description="Configure your restaurant profile, taxes, and payment methods"
        />
        <Button onClick={handleSave} className="gap-2">
          <Save className="h-4 w-4" />
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Store className="h-5 w-5 text-primary" />
                General Information
              </CardTitle>
              <CardDescription>Basic details about your restaurant.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Restaurant Name</Label>
                  <Input id="name" defaultValue="The Grand Bistro" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gst">GST Number</Label>
                  <Input id="gst" defaultValue="07AAAAA0000A1Z5" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" defaultValue="123 Luxury Avenue, Floor 1, New York, USA" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" defaultValue="+1 234 567 8900" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Public Email</Label>
                  <Input id="email" defaultValue="bistro@grandpalace.com" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Operating Hours
              </CardTitle>
              <CardDescription>Set when your restaurant is open for business.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {['Monday - Friday', 'Saturday', 'Sunday'].map((day) => (
                <div key={day} className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg border ">
                  <div className=" flex items-center justify-between ">
                  <div className="text-sm font-medium">{day}</div>
                  <Switch defaultChecked />
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Input className="w-24 h-8 text-xs" defaultValue="10:00 AM" />
                      <span className="text-muted-foreground">-</span>
                      <Input className="w-24 h-8 text-xs" defaultValue="11:00 PM" />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Percent className="h-5 w-5 text-primary" />
                Tax & Service Charges
              </CardTitle>
              <CardDescription>Configure GST and other applicable charges.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="text-sm font-medium">GST (Goods and Services Tax)</p>
                  <p className="text-[10px] text-muted-foreground">Standard GST for F&B services.</p>
                </div>
                <div className="flex items-center gap-2 w-24">
                  <Input defaultValue="5" className="text-right" />
                  <span className="text-sm font-bold">%</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="text-sm font-medium">Service Charge</p>
                  <p className="text-[10px] text-muted-foreground">Optional charge for table service.</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 w-24">
                    <Input defaultValue="0" className="text-right" />
                    <span className="text-sm font-bold">%</span>
                  </div>
                  <Switch />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Payment Gateways
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl border bg-muted/20 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <div className="w-6 h-6 rounded bg-blue-600" /> Razorpay
                  </div>
                  <Badge className="bg-success/20 text-success hover:bg-success/20 border-none">Connected</Badge>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full h-8 text-[10px] font-bold uppercase tracking-wider"
                  onClick={() => toast({ title: 'Gateway Settings', description: 'Opening Razorpay configuration...' })}
                >
                  Configure
                </Button>
              </div>

              <div className="p-4 rounded-xl border border-dashed space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-sm opacity-50">
                    <div className="w-6 h-6 rounded bg-purple-600" /> Stripe
                  </div>
                  <Badge variant="outline" className="text-[10px]">Disconnected</Badge>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full h-8 text-[10px] font-bold uppercase tracking-wider"
                  onClick={() => toast({ title: 'Stripe Integration', description: 'Starting onboarding process...' })}
                >
                  Connect
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Security & Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs">Auto-backup Daily</span>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs">Audit Logs</span>
                <Switch defaultChecked />
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full text-[10px] font-bold uppercase"
                onClick={() => toast({ title: 'Export Started', description: 'Your data is being prepared for download.' })}
              >
                Export All Data
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
