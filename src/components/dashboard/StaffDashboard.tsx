import { StatCard } from '@/components/common/StatCard';
import { 
  ClipboardList, 
  CheckCircle2, 
  Clock
} from 'lucide-react';
import { mockHousekeepingTasks } from '@/data/mockData';

export default function StaffDashboard() {
  // Mocking staff specific stats based on tasks
  const totalTasks = mockHousekeepingTasks.length;
  const completedTasks = mockHousekeepingTasks.filter(t => t.status === 'completed').length;
  const pendingTasks = mockHousekeepingTasks.filter(t => t.status !== 'completed').length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Tasks"
          value={totalTasks}
          icon={<ClipboardList className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Pending Tasks"
          value={pendingTasks}
          icon={<Clock className="h-5 w-5 text-warning" />}
          variant="warning"
        />
        <StatCard
          title="Completed Tasks"
          value={completedTasks}
          icon={<CheckCircle2 className="h-5 w-5 text-success" />}
          variant="success"
        />
      </div>
    </div>
  );
}
