import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, Users, UserCheck, Clock, IndianRupee, Mail, Phone, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getStaff as getOwnerStaff, getStaffAssignments } from '@/services/staffService';
import { getStaff as getHotelStaff } from '@/services/hotelAdminStaffService';
import { getStaff as getRestaurantStaff } from '@/services/restaurantAdminStaffService';
import { useAuthStore } from '@/stores/authStore';

export default function StaffPage() {
  const { user } = useAuthStore();
  const [staff, setStaff] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any | null>(null);
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      if (user?.role === 'hotel_admin') {
        const staffData = await getHotelStaff();
        setStaff(staffData);
      } else if (user?.role === 'restaurant_admin') {
        const staffData = await getRestaurantStaff();
        setStaff(staffData);
      } else {
        const [staffData, assignmentData] = await Promise.all([
          getOwnerStaff(),
          getStaffAssignments()
        ]);
        setStaff(staffData);
        setAssignments(assignmentData);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch staff data', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.role]);

  const activeCount = staff.filter((s) => (s.user?.is_active !== false && s.status !== 'INACTIVE')).length;
  const onLeaveCount = staff.filter((s) => s.status === 'ON_LEAVE' || s.status === 'on_leave').length;

  const columns: Column<any>[] = [
    {
      key: 'name',
      header: 'Employee',
      cell: (s) => (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback className="bg-primary/10 text-primary">
              {(s.user?.name || s.user?.email || 'U').split(' ').map((n: string) => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{s.user?.name || 'Unnamed'}</p>
            <p className="text-sm text-muted-foreground">{s.role?.name || s.role || s.designation || 'No Role'}</p>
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
            <span>{s.user?.email}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Phone className="h-3 w-3" />
            <span>{s.user?.mobile || s.user?.phone || '-'}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'branch',
      header: 'Assigned Branch',
      cell: (s) => {
        if (user?.role === 'hotel_admin') return <span>Current Hotel</span>;
        const assignment = assignments.find(a => a.staff === s.id);
        const branchName = assignment?.hotel_name || assignment?.restaurant_name || 'Unassigned';
        return <span>{branchName}</span>;
      },
    },
    {
      key: 'joining_date',
      header: 'Join Date',
      cell: (s) => <span className="text-muted-foreground">{s.joining_date || '-'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (s) => <StatusBadge status={(s.status || (s.user?.is_active ? 'ACTIVE' : 'INACTIVE')).toLowerCase()} />,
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

  const handleView = (s: any) => {
    setSelectedStaff(s);
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    toast({ title: 'Staff data synced' });
    setIsModalOpen(false);
    fetchData();
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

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
          value={staff.reduce((acc, s) => acc + (s.salary || 0), 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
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
              <Input defaultValue={selectedStaff?.user?.name} placeholder="Employee name" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" defaultValue={selectedStaff?.user?.email} placeholder="email@hotel.com" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input defaultValue={selectedStaff?.user?.mobile} placeholder="+1 555 0100" />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Input defaultValue={selectedStaff?.role?.name || selectedStaff?.role || selectedStaff?.designation} placeholder="Job title" />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
