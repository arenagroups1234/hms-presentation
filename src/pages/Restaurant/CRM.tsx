import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { mockRestaurantCustomers } from '@/data/mockData';
import { RestaurantCustomer } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Plus, 
  Star, 
  Mail, 
  Phone, 
  Award,
  History,
  MessageSquare,
  Search,
  Filter
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { StatCard } from '@/components/common/StatCard';

export default function CRMDashboard() {
  const [customers] = useState<RestaurantCustomer[]>(mockRestaurantCustomers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<RestaurantCustomer | null>(null);
  const { toast } = useToast();

  const customerColumns: Column<RestaurantCustomer>[] = [
    {
      key: 'name',
      header: 'Customer',
      cell: (customer) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary/10 text-primary font-bold">
              {customer.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">{customer.name}</span>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><Mail className="h-2.5 w-2.5" /> {customer.email}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      cell: (customer) => <span className="text-xs">{customer.phone}</span>,
    },
    {
      key: 'loyalty',
      header: 'Loyalty Points',
      cell: (customer) => (
        <div className="flex items-center gap-1.5">
          <Award className="h-4 w-4 text-warning" />
          <span className="font-bold text-sm">{customer.loyaltyPoints}</span>
        </div>
      ),
    },
    {
      key: 'orders',
      header: 'Total Orders',
      cell: (customer) => (
        <div className="flex flex-col">
          <span className="font-medium text-xs">{customer.totalOrders} visits</span>
          <span className="text-[10px] text-muted-foreground">Spent ₹{customer.totalSpent.toLocaleString()}</span>
        </div>
      ),
    },
    {
      key: 'lastVisit',
      header: 'Last Visit',
      cell: (customer) => (
        <span className="text-xs text-muted-foreground">
          {new Date(customer.lastVisit).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (customer) => (
        <div className="flex gap-1 justify-end">
          <Button size="sm" variant="outline" className="h-8 gap-1 text-[10px] font-bold uppercase tracking-wider" onClick={() => { setSelectedCustomer(customer); setIsModalOpen(true); }}>
            Profile
          </Button>
        </div>
      ),
    },
  ];

  const handleSubmit = () => {
    toast({ title: `Customer ${selectedCustomer ? 'updated' : 'added'} successfully` });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Customer Relationship"
          description="Manage your restaurant's customer database and loyalty programs"
        />
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={() => toast({ title: 'Opening Feedback Portal' })}>
            <MessageSquare className="h-4 w-4" />
            Feedback
          </Button>
          <Button className="gap-2" onClick={() => { setSelectedCustomer(null); setIsModalOpen(true); }}>
            <Plus className="h-4 w-4" />
            Add Customer
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Customers" value={customers.length + 120} icon={<Users className="h-5 w-5 text-primary" />} />
        <StatCard title="Loyalty Members" value={customers.length + 45} icon={<Award className="h-5 w-5 text-warning" />} variant="warning" />
        <StatCard title="Avg Rating" value="4.8/5" icon={<Star className="h-5 w-5 text-success" />} variant="success" />
        <StatCard title="New this Month" value="+12" icon={<History className="h-5 w-5 text-info" />} variant="info" />
      </div>

      <div className="bg-card rounded-xl border shadow-sm">
        <DataTable 
          data={customers} 
          columns={customerColumns} 
          searchKey="name" 
          searchPlaceholder="Search customers by name or phone..." 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Recent Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {customers.filter(c => c.feedback && c.feedback.length > 0).map(customer => (
                customer.feedback?.map((f, i) => (
                  <div key={`${customer.id}-${i}`} className="p-4 rounded-xl border bg-muted/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{customer.name}</span>
                        <div className="flex text-warning">
                          {[...Array(f.rating)].map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}
                        </div>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{f.date}</span>
                    </div>
                    <p className="text-xs text-muted-foreground italic">"{f.comment}"</p>
                  </div>
                ))
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Customer Preferences</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {['Spicy food', 'Window seat', 'Vegan', 'Outdoor seating', 'Quiet zone', 'Fast service'].map(pref => (
                <Badge key={pref} variant="secondary" className="bg-primary/5 text-primary border-none hover:bg-primary/10">
                  {pref}
                </Badge>
              ))}
            </div>
            <div className="mt-6 space-y-4">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Top Spenders</p>
              {customers.sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 3).map(c => (
                <div key={c.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-warning/10 text-warning flex items-center justify-center font-bold text-xs">
                      {c.name[0]}
                    </div>
                    <span className="text-sm font-medium">{c.name}</span>
                  </div>
                  <span className="text-sm font-bold">₹{c.totalSpent.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedCustomer ? 'Customer Profile' : 'Add New Customer'}
        description="Manage customer details and loyalty preferences"
        onSubmit={handleSubmit}
        submitLabel={selectedCustomer ? 'Update' : 'Add Customer'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input defaultValue={selectedCustomer?.name} placeholder="Guest Name" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" defaultValue={selectedCustomer?.email} placeholder="email@example.com" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Phone Number</Label>
            <Input defaultValue={selectedCustomer?.phone} placeholder="+91 ..." />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
