import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { mockHousekeepingTasks, mockStaff, mockRooms } from '@/data/mockData';
import { HousekeepingTask, TaskStatus, TaskPriority } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Pencil, Sparkles, CheckCircle, Clock, AlertCircle, BedDouble } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

const priorityColors: Record<TaskPriority, string> = {
  low: 'bg-muted text-muted-foreground',
  medium: 'bg-info/10 text-info border-info/20',
  high: 'bg-warning/10 text-warning border-warning/20',
  urgent: 'bg-destructive/10 text-destructive border-destructive/20',
};

export default function Housekeeping() {
  const [tasks, setTasks] = useState<HousekeepingTask[]>(mockHousekeepingTasks);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<HousekeepingTask | null>(null);
  const { toast } = useToast();

  const pendingTasks = tasks.filter((t) => t.status === 'pending').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;

  const columns: Column<HousekeepingTask>[] = [
    {
      key: 'room',
      header: 'Room',
      cell: (task) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BedDouble className="h-5 w-5 text-primary" />
          </div>
          <span className="font-medium">Room {task.roomNumber}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Task Type',
      cell: (task) => <span className="font-medium">{task.taskType}</span>,
    },
    {
      key: 'description',
      header: 'Description',
      cell: (task) => (
        <span className="text-sm text-muted-foreground max-w-xs truncate block">
          {task.description}
        </span>
      ),
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      cell: (task) => <span>{task.assignedToName}</span>,
    },
    {
      key: 'priority',
      header: 'Priority',
      cell: (task) => (
        <Badge variant="outline" className={priorityColors[task.priority]}>
          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
        </Badge>
      ),
    },
    {
      key: 'scheduledDate',
      header: 'Scheduled',
      cell: (task) => <span className="text-muted-foreground">{task.scheduledDate}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (task) => <StatusBadge status={task.status} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (task) => (
        <Button variant="ghost" size="icon" onClick={() => handleEdit(task)}>
          <Pencil className="h-4 w-4" />
        </Button>
      ),
      className: 'w-16',
    },
  ];

  const handleAdd = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const handleEdit = (task: HousekeepingTask) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    toast({ title: 'Task saved successfully' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Housekeeping"
        description="Manage cleaning and maintenance tasks"
        action={{ label: 'Add Task', onClick: handleAdd }}
      />

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <StatCard
          title="Total Tasks"
          value={tasks.length}
          icon={<Sparkles className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Pending"
          value={pendingTasks}
          icon={<Clock className="h-5 w-5 text-warning" />}
        />
        <StatCard
          title="In Progress"
          value={inProgressTasks}
          icon={<AlertCircle className="h-5 w-5 text-info" />}
        />
        <StatCard
          title="Completed"
          value={completedTasks}
          icon={<CheckCircle className="h-5 w-5 text-success" />}
        />
      </div>

      <DataTable
        data={tasks}
        columns={columns}
        searchPlaceholder="Search tasks..."
        searchKey="roomNumber"
      />

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedTask ? 'Edit Task' : 'Add New Task'}
        description="Manage housekeeping task details"
        onSubmit={handleSubmit}
        submitLabel={selectedTask ? 'Update' : 'Add Task'}
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Room</Label>
              <Select defaultValue={selectedTask?.roomId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  {mockRooms.map((room) => (
                    <SelectItem key={room.id} value={room.id}>
                      Room {room.number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Task Type</Label>
              <Select defaultValue={selectedTask?.taskType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cleaning">Cleaning</SelectItem>
                  <SelectItem value="Turndown">Turndown</SelectItem>
                  <SelectItem value="Deep Cleaning">Deep Cleaning</SelectItem>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Assigned To</Label>
              <Select defaultValue={selectedTask?.assignedTo}>
                <SelectTrigger>
                  <SelectValue placeholder="Select staff" />
                </SelectTrigger>
                <SelectContent>
                  {mockStaff.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select defaultValue={selectedTask?.priority || 'medium'}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Scheduled Date</Label>
              <Input type="date" defaultValue={selectedTask?.scheduledDate} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select defaultValue={selectedTask?.status || 'pending'}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              defaultValue={selectedTask?.description}
              placeholder="Task description..."
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}