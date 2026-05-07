import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { StatCard } from '@/components/common/StatCard';
import { ModalForm } from '@/components/common/ModalForm';
import { mockStaff } from '@/data/mockData';
import { Staff } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, UserCheck, Clock, IndianRupee, Mail, Phone, Calendar } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';

export default function RestaurantStaff() {
  const [staff, setStaff] = useState<Staff[]>(mockStaff.filter(s => s.department === 'F&B' || s.role.includes('Chef') || s.role.includes('Waiter')));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const { toast } = useToast();
  
  const columns: Column<Staff>[] = [
    {
      key: 'name',
      header: 'Employee',
      cell: (s) => (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback className="bg-primary/10 text-primary">
              {s.name.split(' ').map((n) => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{s.name}</p>
            <p className="text-sm text-muted-foreground">{s.role}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      cell: (s) => (
        <div className="text-sm">
          <div className="flex items-center gap-1">
            <Mail className="h-3 w-3 text-muted-foreground" />
            <span>{s.email}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Phone className="h-3 w-3" />
            <span>{s.phone}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'shift',
      header: 'Shift',
      cell: (s) => <span className="capitalize">{s.shift}</span>,
    },
    {
      key: 'performance',
      header: 'Performance',
      cell: () => (
        <div className="flex items-center gap-1">
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <span key={star} className={star <= 4 ? "text-yellow-400" : "text-gray-300"}>★</span>
            ))}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (s) => (
        <Button variant="outline" size="sm" onClick={() => handleEdit(s)}>Manage</Button>
      ),
    },
  ];

  const handleAdd = () => {
    setSelectedStaff(null);
    setIsModalOpen(true);
  };

  const handleEdit = (s: Staff) => {
    setSelectedStaff(s);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: `Staff member ${selectedStaff ? 'updated' : 'added'} successfully` });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Staff Management"
          description="Manage restaurant employees, shifts, and performance"
        />
        <div className="flex gap-2">
           <Button variant="outline" className="w-fit flex items-center gap-2" onClick={() => toast({ title: "Opening Duty Roaster", description: "The weekly shift schedule is being generated." })}>
            <Calendar className="h-4 w-4" />
            Shift Schedule
          </Button>
          <Button className="w-fit flex items-center gap-2" onClick={handleAdd}>
            <Users className="h-4 w-4" />
            Add Staff
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Restaurant Staff"
          value={staff.length}
          icon={<Users className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="On Duty"
          value={staff.filter(s => s.status === 'active').length}
          icon={<UserCheck className="h-5 w-5 text-success" />}
        />
        <StatCard
          title="Total Shifts"
          value={3}
          icon={<Clock className="h-5 w-5 text-warning" />}
        />
        <StatCard
          title="Avg Rating"
          value="4.8/5"
          icon={<UserCheck className="h-5 w-5 text-info" />}
        />
      </div>

      <DataTable
        data={staff}
        columns={columns}
        searchPlaceholder="Search staff..."
        searchKey="name"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedStaff ? 'Staff Details' : 'Add New Staff Member'}
        description="Manage restaurant employee information and roles"
        onSubmit={handleSubmit}
        submitLabel={selectedStaff ? 'Update' : 'Add Member'}
        size="lg"
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input defaultValue={selectedStaff?.name} placeholder="Employee name" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" defaultValue={selectedStaff?.email} placeholder="email@restaurant.com" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input defaultValue={selectedStaff?.phone} placeholder="+91 ..." />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Input defaultValue={selectedStaff?.role} placeholder="e.g. Head Chef, Waiter" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Shift</Label>
              <Select defaultValue={selectedStaff?.shift || 'Morning'}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Morning">Morning</SelectItem>
                  <SelectItem value="Evening">Evening</SelectItem>
                  <SelectItem value="Night">Night</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Salary (₹)</Label>
              <Input type="number" defaultValue={selectedStaff?.salary} placeholder="Monthly salary" />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
