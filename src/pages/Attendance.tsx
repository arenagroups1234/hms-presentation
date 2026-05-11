import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, type Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { StatCard } from '@/components/common/StatCard';
import { Users, UserCheck, UserMinus, Clock, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getAttendance as getHotelAttendance, type AttendanceRecord } from '@/services/attendanceService';
import { getAttendance as getRestaurantAttendance } from '@/services/restaurantAdminAttendanceService';
import { useAuthStore } from '@/stores/authStore';

export default function AttendancePage() {
  const { user } = useAuthStore();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setLoading(true);
        const data = user?.role === 'restaurant_admin' 
          ? await getRestaurantAttendance() 
          : await getHotelAttendance();
        setAttendance(data);
      } catch (error) {
        console.error('Error fetching attendance:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, [user?.role]);

  const stats = {
    total: attendance.length,
    present: attendance.filter(a => a.status === 'PRESENT').length,
    absent: attendance.filter(a => a.status === 'ABSENT').length,
    onLeave: attendance.filter(a => a.status === 'ON_LEAVE').length,
  };

  const columns: Column<AttendanceRecord>[] = [
    {
      key: 'staff',
      header: 'Staff Member',
      cell: (att) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
            {att.staff.substring(0, 2).toUpperCase()}
          </div>
          <span className="font-medium">{att.staff}</span>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      cell: (att) => <span className="text-muted-foreground">{att.date || '-'}</span>,
    },
    {
      key: 'check_in',
      header: 'Check In',
      cell: (att) => att.check_in || '-',
    },
    {
      key: 'check_out',
      header: 'Check Out',
      cell: (att) => att.check_out || '-',
    },
    {
      key: 'status',
      header: 'Status',
      cell: (att) => <StatusBadge status={att.status?.toLowerCase()} />,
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
        title="Staff Attendance"
        description="Track and manage daily staff presence"
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Total Records"
          value={stats.total}
          icon={<Users className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Present"
          value={stats.present}
          icon={<UserCheck className="h-5 w-5 text-success" />}
          variant="success"
        />
        <StatCard
          title="Absent"
          value={stats.absent}
          icon={<UserMinus className="h-5 w-5 text-destructive" />}
          variant="destructive"
        />
        <StatCard
          title="On Leave"
          value={stats.onLeave}
          icon={<Clock className="h-5 w-5 text-warning" />}
          variant="warning"
        />
      </div>

      <DataTable<AttendanceRecord>
        data={attendance}
        columns={columns}
        searchPlaceholder="Search staff..."
        searchKey="staff"
      />
    </div>
  );
}
