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
import { getStaff, type Staff } from '@/services/restaurantAdminStaffService';

export default function StaffManagement() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await getStaff();
      setStaff(data);
    } catch (error) {
      console.error('Error fetching staff data:', error);
      toast({ title: 'Error', description: 'Failed to load staff data', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns: Column<Staff>[] = [
    {
      key: 'name',
      header: 'Employee',
      cell: (s) => (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback className="bg-primary/10 text-primary">
              {(s.user?.name || 'U').split(' ').map((n: string) => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{s.user?.name || 'Unnamed'}</p>
            <p className="text-sm text-muted-foreground">{s.role || s.designation || 'Staff'}</p>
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
            <span>{s.user?.email || '-'}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Phone className="h-3 w-3" />
            <span>{s.user?.mobile || s.user?.phone || '-'}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'joining_date',
      header: 'Join Date',
      cell: (s) => <span className="text-muted-foreground">{s.joining_date || '-'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (s) => <StatusBadge status={s.status?.toLowerCase()} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (s) => (
        <Button variant="ghost" size="icon" onClick={() => { setSelectedStaff(s); setIsModalOpen(true); }}>
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Management"
        description="Manage your kitchen and service team"
        action={{ label: 'Add Staff', onClick: () => { setSelectedStaff(null); setIsModalOpen(true); } }}
      />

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

      <DataTable data={staff} columns={columns} searchKey="user" searchPlaceholder="Search staff..." />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedStaff ? 'Staff Details' : 'Add New Staff'}
        description="Employee information and role"
        onSubmit={() => { setIsModalOpen(false); fetchData(); }}
        submitLabel={selectedStaff ? 'Update' : 'Add Staff'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input defaultValue={selectedStaff?.user?.name} placeholder="Full Name" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" defaultValue={selectedStaff?.user?.email} placeholder="email@restaurant.com" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Role</Label>
              <Input defaultValue={selectedStaff?.role} placeholder="e.g. Chef" />
            </div>
            <div className="space-y-2">
              <Label>Designation</Label>
              <Input defaultValue={selectedStaff?.designation} placeholder="e.g. Head Chef" />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
