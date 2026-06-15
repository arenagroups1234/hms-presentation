import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Sparkles, 
  BedDouble, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Search, 
  RotateCcw, 
  Download, 
  Plus, 
  Loader2, 
  UserCircle, 
  Brush, 
  Hammer, 
  Flag,
  Calendar,
  Layers,
  Trash2,
  Pencil,
  Eye,
  MoreVertical
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getMaintenanceTasks, createMaintenanceTask, updateMaintenanceTask, deleteMaintenanceTask } from '@/services/hotelAdminMaintenanceService';
import { HousekeepingTask } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

export default function Housekeeping() {
  const [tasks, setTasks] = useState<HousekeepingTask[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<HousekeepingTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedTask, setSelectedTask] = useState<HousekeepingTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const { toast } = useToast();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [floorFilter, setFloorFilter] = useState('all');

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const data = await getMaintenanceTasks();
      setTasks(data);
      setFilteredTasks(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch housekeeping tasks', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let result = tasks;
    if (searchTerm) {
      result = result.filter(t => 
        t.roomNumber.includes(searchTerm) || 
        (t.staffName && t.staffName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    if (statusFilter !== 'all') {
      result = result.filter(t => t.status === statusFilter);
    }
    if (priorityFilter !== 'all') {
      result = result.filter(t => t.priority === priorityFilter);
    }
    if (floorFilter !== 'all') {
      result = result.filter(t => t.floor === floorFilter);
    }
    setFilteredTasks(result);
  }, [searchTerm, statusFilter, priorityFilter, floorFilter, tasks]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setFloorFilter('all');
  };

  const handleAdd = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const handleEdit = (task: HousekeepingTask) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const columns: Column<HousekeepingTask>[] = [
    {
      key: 'roomNumber',
      header: 'Room',
      cell: (t) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <BedDouble className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-bold text-foreground/90">Room {t.roomNumber}</p>
            <span className="text-[11px] text-muted-foreground">{t.floor || 'Unknown Floor'}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'taskType',
      header: 'Cleaning Type',
      cell: (t) => (
        <div className="flex items-center gap-2">
          {t.taskType === 'routine' ? <Brush className="h-3.5 w-3.5 text-blue-500" /> : 
           t.taskType === 'maintenance' ? <Hammer className="h-3.5 w-3.5 text-amber-500" /> : 
           <Sparkles className="h-3.5 w-3.5 text-emerald-500" />}
          <span className="text-sm capitalize">{t.taskType}</span>
        </div>
      ),
    },
    {
      key: 'staffName',
      header: 'Assigned Staff',
      cell: (t) => (
        <div className="flex items-center gap-2">
          <UserCircle className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{t.staffName || 'Unassigned'}</span>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      cell: (t) => {
        const priorityColors: Record<string, string> = {
          low: 'bg-slate-100 text-slate-600 border-slate-200',
          medium: 'bg-blue-50 text-blue-600 border-blue-100',
          high: 'bg-amber-50 text-amber-600 border-amber-100',
          urgent: 'bg-rose-50 text-rose-600 border-rose-100'
        };
        return (
          <Badge variant="outline" className={`capitalize ${priorityColors[t.priority]}`}>
            <Flag className="h-3 w-3 mr-1 fill-current" />
            {t.priority}
          </Badge>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      cell: (t) => (
        <StatusBadge 
          status={t.status} 
          variant={t.status === 'completed' ? 'success' : t.status === 'in_progress' ? 'info' : t.status === 'pending' ? 'warning' : 'secondary'} 
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (t) => (
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10">
            <CheckCircle2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10" onClick={() => handleEdit(t)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-32',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const stats = {
    total: 120, // Mock total rooms
    clean: 85,
    dirty: 25,
    maintenance: 10,
    staffOnDuty: 12
  };

  return (
    <div className="space-y-8 pb-10">
      <PageHeader
        title="Housekeeping Management"
        description="Monitor cleaning schedules and staff assignments"
        action={{ label: 'Assign Task', onClick: handleAdd, icon: <Plus className="h-4 w-4 mr-2" /> }}
      >
        <Button variant="outline" size="sm" className="h-9 shadow-sm">
          <Download className="h-4 w-4 mr-2" /> Export
        </Button>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
        <StatCard
          title="Total Rooms"
          value={stats.total}
          icon={<BedDouble className="h-6 w-6 text-primary" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Clean Rooms"
          value={stats.clean}
          icon={<Sparkles className="h-6 w-6 text-emerald-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Dirty Rooms"
          value={stats.dirty}
          icon={<AlertCircle className="h-6 w-6 text-rose-500" />}
          variant="destructive"
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Maintenance"
          value={stats.maintenance}
          icon={<Hammer className="h-6 w-6 text-amber-500" />}
          variant="warning"
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Staff On Duty"
          value={stats.staffOnDuty}
          icon={<UserCircle className="h-6 w-6 text-blue-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
      </div>

      {/* Advanced Filters */}
      <Card className="border-none shadow-sm bg-card/50 backdrop-blur-md">
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-5">
            <div className="relative col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search by Room Number or Staff Name..." 
                className="pl-10 h-11 bg-background/50 border-muted-foreground/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-11 bg-background/50 border-muted-foreground/20">
                  <SelectValue placeholder="Cleaning Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">Cleaning</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="h-11 bg-background/50 border-muted-foreground/20">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" className="h-11 border-dashed" onClick={handleResetFilters}>
              <RotateCcw className="h-4 w-4 mr-2" /> Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="bg-card rounded-2xl shadow-xl border-none overflow-hidden glassmorphism">
        <DataTable
          data={filteredTasks}
          columns={columns}
          className="border-none"
        />
      </div>

      {/* Task Assignment Modal */}
      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedTask ? 'Update Cleaning Task' : 'New Housekeeping Assignment'}
        description="Assign room cleaning or maintenance tasks to staff"
        onSubmit={() => {
          toast({ title: 'Success', description: 'Task assigned successfully' });
          setIsModalOpen(false);
          fetchData();
        }}
        submitLabel={selectedTask ? 'Update Assignment' : 'Assign Task'}
        className="max-w-2xl"
      >
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <Label>Room Number</Label>
              <Select>
                <SelectTrigger className="h-10 bg-muted/30">
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="101">Room 101 (Deluxe)</SelectItem>
                  <SelectItem value="102">Room 102 (Deluxe)</SelectItem>
                  <SelectItem value="201">Room 201 (Suite)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Assign Staff</Label>
              <Select>
                <SelectTrigger className="h-10 bg-muted/30">
                  <SelectValue placeholder="Choose staff" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EMP-002">Sarah Smith</SelectItem>
                  <SelectItem value="EMP-005">David Wilson</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <Label>Task Type</Label>
              <Select defaultValue="routine">
                <SelectTrigger className="h-10 bg-muted/30">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="routine">Routine Cleaning</SelectItem>
                  <SelectItem value="deep">Deep Cleaning</SelectItem>
                  <SelectItem value="checkout">Checkout Cleaning</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select defaultValue="medium">
                <SelectTrigger className="h-10 bg-muted/30">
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
            <div className="space-y-1.5">
              <Label>Scheduled Time</Label>
              <Input type="time" className="h-10 bg-muted/30" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Instructions / Notes</Label>
            <Textarea placeholder="Specific instructions for the staff..." className="bg-muted/30 resize-none h-24" />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
