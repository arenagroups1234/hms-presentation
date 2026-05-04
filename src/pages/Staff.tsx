import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { mockStaff } from '@/data/mockData';
import { Staff } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Eye, Users, UserCheck, Clock, IndianRupee, Mail, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export default function StaffPage() {
  const [staff] = useState<Staff[]>(mockStaff);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const { toast } = useToast();

  const activeCount = staff.filter((s) => s.status === 'active').length;
  const onLeaveCount = staff.filter((s) => s.status === 'on_leave').length;
  const totalSalary = staff.reduce((sum, s) => sum + s.salary, 0);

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
      key: 'department',
      header: 'Department',
      cell: (s) => <span>{s.department}</span>,
    },
    {
      key: 'shift',
      header: 'Shift',
      cell: (s) => <span className="capitalize">{s.shift}</span>,
    },
    {
      key: 'salary',
      header: 'Salary',
      cell: (s) => <span className="font-medium">₹{s.salary.toLocaleString()}</span>,
    },
    {
      key: 'joinDate',
      header: 'Join Date',
      cell: (s) => <span className="text-muted-foreground">{s.joinDate}</span>,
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
        <Button variant="ghost" size="icon" onClick={() => handleView(s)}>
          <Eye className="h-4 w-4" />
        </Button>
      ),
      className: 'w-16',
    },
  ];

  const handleAdd = () => {
    setSelectedStaff(null);
    setIsModalOpen(true);
  };

  const handleView = (s: Staff) => {
    setSelectedStaff(s);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: 'Staff member saved successfully' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff / HRMS"
        description="Manage employees and human resources"
        action={{ label: 'Add Employee', onClick: handleAdd }}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Staff"
          value={staff.length}
          icon={<Users className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Active"
          value={activeCount}
          icon={<UserCheck className="h-5 w-5 text-success" />}
        />
        <StatCard
          title="On Leave"
          value={onLeaveCount}
          icon={<Clock className="h-5 w-5 text-warning" />}
        />
        <StatCard
          title="Monthly Payroll"
          value={`₹${totalSalary.toLocaleString()}`}
          icon={<IndianRupee className="h-5 w-5 text-info" />}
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
        title={selectedStaff ? 'Employee Details' : 'Add New Employee'}
        description="Manage employee information"
        onSubmit={handleSubmit}
        submitLabel={selectedStaff ? 'Update' : 'Add Employee'}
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
              <Input type="email" defaultValue={selectedStaff?.email} placeholder="email@hotel.com" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input defaultValue={selectedStaff?.phone} placeholder="+1 555 0100" />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Input defaultValue={selectedStaff?.role} placeholder="Job title" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Department</Label>
              <Select defaultValue={selectedStaff?.department}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Front Office">Front Office</SelectItem>
                  <SelectItem value="Housekeeping">Housekeeping</SelectItem>
                  <SelectItem value="F&B">F&B</SelectItem>
                  <SelectItem value="Engineering">Engineering</SelectItem>
                  <SelectItem value="Guest Services">Guest Services</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Shift</Label>
              <Select defaultValue={selectedStaff?.shift}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Morning">Morning</SelectItem>
                  <SelectItem value="Evening">Evening</SelectItem>
                  <SelectItem value="Night">Night</SelectItem>
                  <SelectItem value="Day">Day</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Salary</Label>
              <Input type="number" defaultValue={selectedStaff?.salary} placeholder="Monthly salary" />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}