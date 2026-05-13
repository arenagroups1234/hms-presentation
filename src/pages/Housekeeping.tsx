import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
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
import { Pencil, Sparkles, CheckCircle, Clock, AlertCircle, BedDouble, Loader2, Trash2, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { 
  getMaintenanceTasks, 
  createMaintenanceTask, 
  updateMaintenanceTask, 
  deleteMaintenanceTask, 
  type MaintenanceTask 
} from '@/services/hotelAdminMaintenanceService';
import { getRooms, type Room } from '@/services/roomService';
import { getStaff, type Staff } from '@/services/hotelAdminStaffService';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';

const priorityColors: Record<string, string> = {
  LOW: 'bg-muted text-muted-foreground',
  MEDIUM: 'bg-info/10 text-info border-info/20',
  HIGH: 'bg-warning/10 text-warning border-warning/20',
  URGENT: 'bg-destructive/10 text-destructive border-destructive/20',
};

export default function Housekeeping() {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedTask, setSelectedTask] = useState<MaintenanceTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<MaintenanceTask>>({
    room: '',
    staff: '',
    task_type: 'CLEANING',
    priority: 'MEDIUM',
    description: '',
    status: 'PENDING',
    scheduled_date: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [taskData, roomData, staffData] = await Promise.all([
        getMaintenanceTasks(),
        getRooms(),
        getStaff()
      ]);
      setTasks(taskData);
      setRooms(roomData);
      setStaff(staffData);
    } catch (error) {
      console.error('Error fetching housekeeping data:', error);
      toast({ title: 'Error', description: 'Failed to load housekeeping data', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === 'PENDING').length,
    inProgress: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
    completed: tasks.filter((t) => t.status === 'COMPLETED').length,
  };

  const columns: Column<MaintenanceTask>[] = [
    {
      key: 'room',
      header: 'Room',
      cell: (task) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BedDouble className="h-5 w-5 text-primary" />
          </div>
          <span className="font-medium">Room {task.room}</span>
        </div>
      ),
    },
    {
      key: 'task_type',
      header: 'Task Type',
      cell: (task) => <span className="font-medium capitalize">{task.task_type?.toLowerCase()}</span>,
    },
    {
      key: 'staff',
      header: 'Assigned To',
      cell: (task) => <span>{task.staff || 'Unassigned'}</span>,
    },
    {
      key: 'priority',
      header: 'Priority',
      cell: (task) => (
        <Badge variant="outline" className={priorityColors[task.priority]}>
          {task.priority}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (task) => <StatusBadge status={task.status?.toLowerCase()} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (task) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={() => handleEdit(task)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => { setTaskToDelete(task.id!); setIsDeleting(true); }}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-24',
    },
  ];

  const handleAdd = () => {
    setSelectedTask(null);
    setFormData({
      room: rooms[0]?.id || '',
      staff: staff[0]?.id || '',
      task_type: 'CLEANING',
      priority: 'MEDIUM',
      description: '',
      status: 'PENDING',
      scheduled_date: new Date().toISOString().split('T')[0]
    });
    setIsModalOpen(true);
  };

  const handleEdit = (task: MaintenanceTask) => {
    setSelectedTask(task);
    setFormData({
      room: task.room,
      staff: task.staff,
      task_type: task.task_type,
      priority: task.priority,
      description: task.description,
      status: task.status,
      scheduled_date: task.scheduled_date
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (selectedTask?.id) {
        await updateMaintenanceTask(selectedTask.id, formData);
        toast({ title: 'Success', description: 'Task updated successfully' });
      } else {
        await createMaintenanceTask(formData);
        toast({ title: 'Success', description: 'Task added successfully' });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save task', variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    if (!taskToDelete) return;
    try {
      await deleteMaintenanceTask(taskToDelete);
      toast({ title: 'Success', description: 'Task deleted successfully' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete task', variant: 'destructive' });
    } finally {
      setIsDeleting(false);
      setTaskToDelete(null);
    }
  };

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
        title="Housekeeping"
        description="Manage cleaning and maintenance tasks"
        action={{ label: 'Add Task', onClick: handleAdd }}
      />

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <StatCard
          title="Total Tasks"
          value={stats.total}
          icon={<Sparkles className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          icon={<Clock className="h-5 w-5 text-warning" />}
          variant="warning"
        />
        <StatCard
          title="In Progress"
          value={stats.inProgress}
          icon={<AlertCircle className="h-5 w-5 text-info" />}
          variant="info"
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          icon={<CheckCircle className="h-5 w-5 text-success" />}
          variant="success"
        />
      </div>

      <DataTable
        data={tasks}
        columns={columns}
        searchPlaceholder="Search room..."
        searchKey="room"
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
              <Select 
                value={formData.room} 
                onValueChange={(val) => setFormData({ ...formData, room: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  {rooms.map((room) => (
                    <SelectItem key={room.id} value={room.id || ''}>
                      Room {room.room_number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Task Type</Label>
              <Select 
                value={formData.task_type} 
                onValueChange={(val: any) => setFormData({ ...formData, task_type: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CLEANING">Cleaning</SelectItem>
                  <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                  <SelectItem value="DEEP_CLEAN">Deep Cleaning</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Assigned To</Label>
              <Select 
                value={formData.staff} 
                onValueChange={(val) => setFormData({ ...formData, staff: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select staff" />
                </SelectTrigger>
                <SelectContent>
                  {staff.map((s) => (
                    <SelectItem key={s.id} value={s.id || ''}>
                      {s.user?.name || s.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select 
                value={formData.priority} 
                onValueChange={(val: any) => setFormData({ ...formData, priority: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="URGENT">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Scheduled Date</Label>
              <Input 
                type="date" 
                value={formData.scheduled_date} 
                onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })} 
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select 
                value={formData.status} 
                onValueChange={(val: any) => setFormData({ ...formData, status: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Task description..."
            />
          </div>
        </div>
      </ModalForm>

      <ConfirmDialog
        open={isDeleting}
        onOpenChange={setIsDeleting}
        title="Delete Task"
        description="Are you sure you want to delete this task? This action cannot be undone."
        onConfirm={handleDelete}
      />
    </div>
  );
}
