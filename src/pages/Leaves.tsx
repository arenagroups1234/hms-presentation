import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { 
  getLeaves as getHotelLeaves, 
  approveLeave as approveHotelLeave, 
  rejectLeave as rejectHotelLeave, 
  type LeaveRequest 
} from '@/services/leaveService';
import { 
  getLeaves as getRestaurantLeaves, 
  approveLeave as approveRestaurantLeave, 
  rejectLeave as rejectRestaurantLeave 
} from '@/services/restaurantAdminLeaveService';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Clock, Calendar, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Leaves() {
  const { user } = useAuthStore();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();

  const fetchLeaves = async () => {
    try {
      setIsLoading(true);
      const data = user?.role === 'restaurant_admin'
        ? await getRestaurantLeaves()
        : await getHotelLeaves();
      setLeaves(data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
      toast({ title: 'Error', description: 'Failed to load leaves', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [user?.role]);

  const stats = {
    total: leaves.length,
    pending: leaves.filter(l => l.status === 'PENDING').length,
    approved: leaves.filter(l => l.status === 'APPROVED').length,
    rejected: leaves.filter(l => l.status === 'REJECTED').length,
  };

  const handleApprove = async (id: string) => {
    try {
      if (user?.role === 'restaurant_admin') {
        await approveRestaurantLeave(id);
      } else {
        await approveHotelLeave(id);
      }
      toast({ title: 'Success', description: 'Leave approved successfully' });
      fetchLeaves();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to approve leave', variant: 'destructive' });
    }
  };

  const handleReject = async (id: string) => {
    try {
      if (user?.role === 'restaurant_admin') {
        await rejectRestaurantLeave(id);
      } else {
        await rejectHotelLeave(id);
      }
      toast({ title: 'Success', description: 'Leave rejected successfully' });
      fetchLeaves();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to reject leave', variant: 'destructive' });
    }
  };

  const columns: Column<LeaveRequest>[] = [
    {
      key: 'staff',
      header: 'Staff Member',
      cell: (leave) => <span className="font-medium">{leave.staff}</span>,
    },
    {
      key: 'leave_type',
      header: 'Type',
      cell: (leave) => <span className="capitalize">{leave.leave_type.replace('_', ' ')}</span>,
    },
    {
      key: 'dates',
      header: 'Dates',
      cell: (leave) => (
        <div className="text-sm">
          {leave.start_date} to {leave.end_date}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (leave) => <StatusBadge status={leave.status?.toLowerCase()} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (leave) => (
        <div className="flex gap-2">
          {leave.status === 'PENDING' && leave.id && (
            <>
              <Button size="sm" variant="outline" className="text-success border-success hover:bg-success/10" onClick={() => handleApprove(leave.id!)}>
                <CheckCircle className="h-4 w-4 mr-1" /> Approve
              </Button>
              <Button size="sm" variant="outline" className="text-destructive border-destructive hover:bg-destructive/10" onClick={() => handleReject(leave.id!)}>
                <XCircle className="h-4 w-4 mr-1" /> Reject
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const handleSubmit = async () => {
    toast({ title: 'Success', description: 'Leave request submitted' });
    setIsModalOpen(false);
    fetchLeaves();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Management"
        description="Review and manage staff leave requests"
        action={{ label: 'Request Leave', onClick: () => setIsModalOpen(true) }}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Total Requests"
          value={stats.total}
          icon={<Calendar className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          icon={<Clock className="h-5 w-5 text-warning" />}
          variant="warning"
        />
        <StatCard
          title="Approved"
          value={stats.approved}
          icon={<CheckCircle className="h-5 w-5 text-success" />}
          variant="success"
        />
        <StatCard
          title="Rejected"
          value={stats.rejected}
          icon={<XCircle className="h-5 w-5 text-destructive" />}
          variant="destructive"
        />
      </div>

      <DataTable
        data={leaves}
        columns={columns}
        searchPlaceholder="Search staff..."
        searchKey="staff"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="New Leave Request"
        description="Submit a new leave request for a staff member"
        onSubmit={handleSubmit}
        submitLabel="Submit Request"
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Staff Member</Label>
            <Input placeholder="Staff ID or Name" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input type="date" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Leave Type</Label>
            <Input placeholder="e.g., SICK_LEAVE, CASUAL_LEAVE" />
          </div>
          <div className="space-y-2">
            <Label>Reason</Label>
            <Textarea placeholder="Reason for leave..." />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
