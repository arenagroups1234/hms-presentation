import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { mockRestaurantOffers } from '@/data/mockData';
import { RestaurantOffer } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Tag, 
  Clock, 
  Calendar, 
  Zap,
  Percent,
  Gift,
  Edit
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';

export default function OffersPromotions() {
  const [offers, setOffers] = useState<RestaurantOffer[]>(mockRestaurantOffers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<RestaurantOffer | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const toggleOffer = (id: string) => {
    setOffers(offers.map(off => off.id === id ? { ...off, isActive: !off.isActive } : off));
    toast({ title: 'Status Updated', description: 'Promotion visibility has been changed.' });
  };

  const handleAdd = () => {
    setSelectedOffer(null);
    setIsModalOpen(true);
  };

  const handleEdit = (offer: RestaurantOffer) => {
    setSelectedOffer(offer);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: `Offer ${selectedOffer ? 'updated' : 'created'} successfully` });
    setIsModalOpen(false);
  };

  const offerColumns: Column<RestaurantOffer>[] = [
    {
      key: 'title',
      header: 'Promotion',
      cell: (off) => (
        <div className="flex flex-col">
          <span className="font-bold text-sm">{off.title}</span>
          <span className="text-[10px] text-muted-foreground line-clamp-1">{off.description}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      cell: (off) => (
        <Badge variant="outline" className="text-[10px] bg-muted/30 border-none capitalize">
          {off.type.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'discount',
      header: 'Discount',
      cell: (off) => (
        <div className="flex items-center gap-1 font-bold text-success">
          {off.discountType === 'percentage' ? <Percent className="h-3.5 w-3.5" /> : '₹'}
          {off.discountValue}{off.discountType === 'percentage' ? '%' : ''}
        </div>
      ),
    },
    {
      key: 'validity',
      header: 'Validity',
      cell: (off) => (
        <div className="flex flex-col text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><Calendar className="h-2.5 w-2.5" /> {off.startDate}</span>
          <span className="flex items-center gap-1"><Clock className="h-2.5 w-2.5" /> {off.endDate}</span>
        </div>
      ),
    },
    {
      key: 'isActive',
      header: 'Active',
      cell: (off) => (
        <Switch checked={off.isActive} onCheckedChange={() => toggleOffer(off.id)} />
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (off) => (
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleEdit(off)}>
          <Edit className="h-4 w-4 text-muted-foreground" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Offers & Promotions"
          description="Boost sales with coupons, happy hours, and special deals"
        />
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => navigate('/restaurant/reports')}
          >
            Analytics
          </Button>
          <Button className="gap-2" onClick={handleAdd}>
            <Plus className="h-4 w-4" />
            Create Offer
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 relative overflow-hidden group cursor-pointer">
          <CardContent className="p-6">
            <Gift className="h-12 w-12 text-primary/20 absolute -right-2 -bottom-2 group-hover:scale-110 transition-transform" />
            <div className="p-3 rounded-2xl bg-primary text-primary-foreground w-fit mb-4">
              <Tag className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg">Promo Codes</h3>
            <p className="text-sm text-muted-foreground mb-4">Create custom discount codes for your customers.</p>
            <Button size="sm" variant="secondary" className="w-full">Manage Codes</Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-warning/10 to-warning/5 border-warning/20 relative overflow-hidden group cursor-pointer">
          <CardContent className="p-6">
            <Clock className="h-12 w-12 text-warning/20 absolute -right-2 -bottom-2 group-hover:scale-110 transition-transform" />
            <div className="p-3 rounded-2xl bg-warning text-warning-foreground w-fit mb-4">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg">Happy Hours</h3>
            <p className="text-sm text-muted-foreground mb-4">Schedule recurring time-based discounts.</p>
            <Button size="sm" variant="secondary" className="w-full">Schedule</Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-success/10 to-success/5 border-success/20 relative overflow-hidden group cursor-pointer">
          <CardContent className="p-6">
            <Percent className="h-12 w-12 text-success/20 absolute -right-2 -bottom-2 group-hover:scale-110 transition-transform" />
            <div className="p-3 rounded-2xl bg-success text-success-foreground w-fit mb-4">
              <Plus className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg">Combo Deals</h3>
            <p className="text-sm text-muted-foreground mb-4">Bundle items together for a special price.</p>
            <Button size="sm" variant="secondary" className="w-full">Build Combos</Button>
          </CardContent>
        </Card>
      </div>

      <div className="bg-card rounded-xl border shadow-sm">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-bold text-sm">All Active Promotions</h3>
          <Button variant="ghost" size="sm" className="h-8 text-xs">View Inactive</Button>
        </div>
        <DataTable data={offers} columns={offerColumns} />
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedOffer ? 'Edit Offer' : 'Create New Offer'}
        description="Enter the details for the promotional offer"
        onSubmit={handleSubmit}
        submitLabel={selectedOffer ? 'Update Offer' : 'Create Offer'}
        size="lg"
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Offer Title</Label>
              <Input defaultValue={selectedOffer?.title} placeholder="e.g. Festival Special" />
            </div>
            <div className="space-y-2">
              <Label>Promo Code (Optional)</Label>
              <Input defaultValue={selectedOffer?.code} placeholder="e.g. SAVE20" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea defaultValue={selectedOffer?.description} placeholder="Describe the offer details..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Discount Type</Label>
              <Select defaultValue={selectedOffer?.discountType || 'percentage'}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage (%)</SelectItem>
                  <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Discount Value</Label>
              <Input type="number" defaultValue={selectedOffer?.discountValue} placeholder="0" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" defaultValue={selectedOffer?.startDate} />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input type="date" defaultValue={selectedOffer?.endDate} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Offer Type</Label>
              <Select defaultValue={selectedOffer?.type || 'coupon'}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="coupon">Coupon Code</SelectItem>
                  <SelectItem value="happy_hour">Happy Hour</SelectItem>
                  <SelectItem value="combo">Combo Deal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select defaultValue={selectedOffer ? (selectedOffer.isActive ? "active" : "inactive") : "active"}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
