import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, type Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { mockAttendance } from '@/data/mockData';
import type { Attendance } from '@/types';
import { StatCard } from '@/components/common/StatCard';
import { Users, UserCheck, UserMinus, Clock } from 'lucide-react';

export default function AttendancePage() {
  const stats = {
    total: mockAttendance.length,
    present: mockAttendance.filter(a => a.status === 'present' || a.status === 'late').length,
    absent: mockAttendance.filter(a => a.status === 'absent').length,
    onLeave: mockAttendance.filter(a => a.status === 'on_leave').length,
  };

  const columns: Column<Attendance>[] = [
    {
      key: 'staffName',
      header: 'Staff Member',
      cell: (att) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
            {att.staffName.split(' ').map(n => n[0]).join('')}
          </div>
          <span className="font-medium">{att.staffName}</span>
        </div>
      ),
    },
  
    {
      key: 'checkIn',
      header: 'Check In',
      cell: (att) => att.checkIn || '-',
    },
    {
      key: 'checkOut',
      header: 'Check Out',
      cell: (att) => att.checkOut || '-',
    },
    {
      key: 'status',
      header: 'Status',
      cell: (att) => <StatusBadge status={att.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Attendance"
        description="Track and manage daily staff presence"
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Total Staff"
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

      <DataTable<Attendance>
        data={mockAttendance}
        columns={columns}
        searchPlaceholder="Search staff name..."
        searchKey="staffName"
      />
    </div>
  );
}
