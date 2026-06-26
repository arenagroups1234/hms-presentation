import { useState, useEffect, useMemo } from 'react';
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
  MoreVertical,
  Printer,
  ChevronRight,
  TrendingUp,
  Info,
  MapPin,
  Filter
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getMaintenanceTasks, createMaintenanceTask, updateMaintenanceTask, deleteMaintenanceTask } from '@/services/hotelAdminMaintenanceService';
import { HousekeepingTask } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn, exportToCSV } from '@/lib/utils';

export default function HousekeepingPage() {
  const [tasks, setTasks] = useState<HousekeepingTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingTask, setViewingTask] = useState<HousekeepingTask | null>(null);
  const { toast } = useToast();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const data = await getMaintenanceTasks();
      setTasks(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch housekeeping tasks', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredTasks = useMemo(() => {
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
    if (typeFilter !== 'all') {
        result = result.filter(t => t.taskType === typeFilter);
    }
    return result;
  }, [searchTerm, statusFilter, priorityFilter, typeFilter, tasks]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setTypeFilter('all');
  };

  const handleView = (t: HousekeepingTask) => {
    setViewingTask(t);
    setIsViewModalOpen(true);
  };

  const handleExport = () => {
    if (filteredTasks.length === 0) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }

    const exportData = filteredTasks.map(t => ({
      'Room Number': t.roomNumber,
      'Floor': t.floor || '1',
      'Task Type': t.taskType,
      'Assigned Asset': t.staffName || 'Unassigned',
      'Priority': t.priority,
      'Status': t.status,
      'Remarks': t.remarks || ''
    }));

    exportToCSV(exportData, 'Housekeeping_Tasks_Export');
  };

  const handlePrint = () => {
    const taskRows = filteredTasks.map(t => `
      <tr>
        <td style="font-weight: 800; color: #0f172a;">ROOM ${t.roomNumber}</td>
        <td style="font-weight: 700; color: #475569; text-transform: uppercase; font-size: 11px;">${t.taskType}</td>
        <td style="font-weight: 600; color: #475569; font-size: 11px;">${t.staffName || 'UNASSIGNED'}</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${t.priority === 'urgent' ? 'background: #fee2e2; color: #991b1b;' : t.priority === 'high' ? 'background: #fef3c7; color: #92400e;' : 'background: #f1f5f9; color: #475569;'}">
            ${t.priority}
          </span>
        </td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${t.status === 'completed' ? 'background: #d1fae5; color: #065f46;' : t.status === 'in_progress' ? 'background: #dbeafe; color: #1e40af;' : 'background: #fef3c7; color: #92400e;'}">
            ${t.status.replace('_', ' ')}
          </span>
        </td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Housekeeping Operational Log</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body { font-family: 'Outfit', sans-serif; color: #1e293b; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo h1 { font-size: 22px; font-weight: 900; color: #0f172a; margin: 0; text-transform: uppercase; letter-spacing: -0.5px; }
            .logo p { font-size: 10px; font-weight: 700; color: #94a3b8; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title h2 { font-size: 18px; font-weight: 800; color: #10b981; margin: 0; text-transform: uppercase; text-align: right; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #f8fafc; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
            .footer { text-align: center; margin-top: 40px; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 10px; color: #94a3b8; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo"><h1>NP Digital Solutions</h1><p>Facility Management Systems</p></div>
            <div class="title"><h2>Housekeeping Active Log</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Room</th>
                <th>Task Type</th>
                <th>Assigned To</th>
                <th style="text-align: center;">Priority</th>
                <th style="text-align: center;">Live Status</th>
              </tr>
            </thead>
            <tbody>${taskRows}</tbody>
          </table>
          <div class="footer">NP Digital Solutions • Facility Management Operational Audit • Confidential</div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(reportHtml);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        document.body.removeChild(iframe);
      }, 500);
    }
  };

  const columns: Column<HousekeepingTask>[] = [
    {
      key: 'roomNumber',
      header: 'Facility Node',
      cell: (t) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/20 shadow-sm group-hover:scale-110 transition-transform">
            <BedDouble className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="font-black text-slate-800 uppercase tracking-tighter leading-none mb-1">Room {t.roomNumber}</p>
            <div className="flex items-center gap-1 text-[9px] font-black text-slate-400 uppercase tracking-widest">
               <MapPin className="w-2.5 h-2.5" /> Floor {t.floor || '1'}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'taskType',
      header: 'Protocol Type',
      cell: (t) => (
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
            {t.taskType === 'routine' ? <Brush className="h-3.5 w-3.5 text-blue-500" /> : 
             t.taskType === 'maintenance' ? <Hammer className="h-3.5 w-3.5 text-amber-500" /> : 
             <Sparkles className="h-3.5 w-3.5 text-emerald-500" />}
          </div>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-tight">{t.taskType}</span>
        </div>
      ),
    },
    {
      key: 'staffName',
      header: 'Assigned Asset',
      cell: (t) => (
        <div className="flex items-center gap-2">
          <UserCircle className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-black text-slate-700 uppercase tracking-tighter">{t.staffName || 'UNASSIGNED'}</span>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      cell: (t) => {
        const priorityStyles: Record<string, string> = {
          low: 'bg-slate-100 text-slate-600 border-slate-200',
          medium: 'bg-blue-100 text-blue-600 border-blue-200',
          high: 'bg-amber-100 text-amber-600 border-amber-200',
          urgent: 'bg-rose-100 text-rose-600 border-rose-200'
        };
        return (
          <Badge variant="outline" className={cn("capitalize font-black text-[9px] px-2 py-0.5 rounded-full tracking-widest", priorityStyles[t.priority])}>
            <Flag className="h-2.5 w-2.5 mr-1 fill-current" />
            {t.priority}
          </Badge>
        );
      },
    },
    {
      key: 'status',
      header: 'Live Status',
      cell: (t) => (
        <StatusBadge 
          status={t.status.replace('_', ' ')} 
          variant={t.status === 'completed' ? 'success' : t.status === 'in_progress' ? 'info' : t.status === 'pending' ? 'warning' : 'secondary'} 
        />
      ),
    },
    {
      key: 'actions',
      header: 'Control',
      cell: (t) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all hover:scale-110" onClick={() => handleView(t)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-100 transition-all hover:scale-110">
            <CheckCircle2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-amber-600 hover:bg-amber-50 border border-transparent hover:border-amber-100 transition-all hover:scale-110">
            <Pencil className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-36',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Synchronizing Facility Nodes...</p>
        </div>
      </div>
    );
  }

  const stats = {
    total: 120,
    clean: 85,
    dirty: 25,
    maintenance: 10,
    staffOnDuty: 12
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20 animate-fade-in">
      {/* Premium Glass Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader
          title="Housekeeping Console"
          description="Real-time facility cleaning status, maintenance alerts and staff distribution hub."
          icon={Brush}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-lg font-black shadow-xl shadow-emerald-200 rounded-2xl transition-all active:scale-[0.98]" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-6 h-6 mr-2" /> Assign Protocol
          </Button>
          <Button variant="outline" className="h-14 px-6 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-primary hover:text-primary text-lg font-black shadow-lg rounded-2xl transition-all" onClick={handlePrint}>
            <Printer className="w-5 h-5 mr-2" /> Print Active Log
          </Button>
        </div>
      </div>

      {/* Facility Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Inventory', value: stats.total, icon: BedDouble, color: 'text-blue-500', bg: 'bg-blue-50', progress: 100 },
          { label: 'Sanitized Ready', value: stats.clean, icon: Sparkles, color: 'text-emerald-500', bg: 'bg-emerald-50', progress: (stats.clean / stats.total) * 100 },
          { label: 'Action Required', value: stats.dirty, icon: AlertCircle, color: 'text-rose-500', bg: 'bg-rose-50', progress: (stats.dirty / stats.total) * 100 },
          { label: 'Repair Nodes', value: stats.maintenance, icon: Hammer, color: 'text-amber-500', bg: 'bg-amber-50', progress: (stats.maintenance / stats.total) * 100 },
          { label: 'Active Crew', value: stats.staffOnDuty, icon: UserCircle, color: 'text-indigo-500', bg: 'bg-indigo-50', progress: 75 },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
             <CardContent className="p-5">
                <div className={cn("p-2.5 w-10 h-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform", stat.bg)}>
                   <stat.icon className={cn("w-5 h-5", stat.color)} />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                   <h3 className="text-2xl font-black mt-1 text-slate-800">{stat.value}</h3>
                   <span className="text-[10px] font-black text-slate-300">/ {stats.total}</span>
                </div>
                <Progress value={stat.progress} className="h-1 mt-3 bg-slate-100" />
             </CardContent>
          </Card>
        ))}
      </div>

      {/* Advanced Control Console */}
      <div className="space-y-6">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-white/80 backdrop-blur-md border-2 border-white p-1.5 rounded-2xl shadow-xl overflow-x-auto no-scrollbar">
              <Button 
                variant={statusFilter === 'all' ? 'default' : 'ghost'} 
                onClick={() => setStatusFilter('all')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${statusFilter === 'all' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                Global Queue
              </Button>
              {['pending', 'in_progress', 'completed'].map(status => (
                <Button 
                  key={status}
                  variant={statusFilter === status ? 'default' : 'ghost'} 
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 capitalize ${statusFilter === status ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
                >
                  {status.replace('_', ' ')}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-3">
               <div className="relative group">
                  <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                  <Input 
                    placeholder="Search Room # or Crew..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 h-12 w-72 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-primary transition-all font-bold" 
                  />
               </div>
               <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="h-12 w-48 bg-white border-2 border-white rounded-2xl shadow-xl font-bold">
                    <div className="flex items-center gap-2">
                       <Flag className="w-4 h-4 text-slate-400" />
                       <SelectValue placeholder="Priority" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-none shadow-2xl">
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
               </Select>
               <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="h-12 w-48 bg-white border-2 border-white rounded-2xl shadow-xl font-bold">
                    <div className="flex items-center gap-2">
                       <Filter className="w-4 h-4 text-slate-400" />
                       <SelectValue placeholder="Protocol" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-none shadow-2xl">
                    <SelectItem value="all">All Protocols</SelectItem>
                    <SelectItem value="routine">Routine</SelectItem>
                    <SelectItem value="deep">Deep Clean</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
               </Select>
               <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl" onClick={handleResetFilters}><RotateCcw className="w-5 h-5 text-slate-400" /></Button>
            </div>
         </div>

         <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
            <CardContent className="p-0">
                <DataTable
                  data={filteredTasks}
                  columns={columns}
                  className="border-none"
                />
            </CardContent>
         </Card>
      </div>

      {/* Task Assignment Modal */}
      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Establish Facility Protocol"
        description="Initiate new room sanitization or maintenance sequence."
        onSubmit={() => {
          toast({ title: 'Success', description: 'Protocol authorized and assigned.' });
          setIsModalOpen(false);
          fetchData();
        }}
        submitLabel="Authorize Sequence"
        className="max-w-2xl rounded-[2rem]"
      >
        <div className="grid gap-6 py-2">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Target Node (Room) *</Label>
              <Select>
                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                  <SelectValue placeholder="Identify Node" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="101">Room 101 (Deluxe)</SelectItem>
                  <SelectItem value="102">Room 102 (Deluxe)</SelectItem>
                  <SelectItem value="201">Room 201 (Suite)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Assigned Personnel *</Label>
              <Select>
                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                  <SelectValue placeholder="Identify Asset" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="EMP-002">Sarah Smith</SelectItem>
                  <SelectItem value="EMP-005">David Wilson</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Protocol Type</Label>
              <Select defaultValue="routine">
                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="routine">Routine</SelectItem>
                  <SelectItem value="deep">Deep Clean</SelectItem>
                  <SelectItem value="checkout">Checkout</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Priority Class</Label>
              <Select defaultValue="medium">
                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Target Start</Label>
              <Input type="time" className="h-12 rounded-xl bg-muted/30 border-slate-100" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Node Instructions</Label>
            <Textarea placeholder="Define specific sanitization parameters..." className="bg-muted/30 rounded-xl resize-none h-28 border-slate-100" />
          </div>
        </div>
      </ModalForm>

      {/* Advanced Details Modal (EYE BUTTON) */}
      <ModalForm
        open={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        title="Protocol Diagnostic Report"
        description="Detailed analysis of node sanitization and crew performance."
        showFooter={false}
        className="max-w-lg rounded-[2rem]"
      >
        {viewingTask && (
          <div className="space-y-8 animate-in fade-in zoom-in duration-300 pt-2">
            <div className="flex items-center gap-4 p-5 rounded-[1.5rem] bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10">
              <div className="h-14 w-14 rounded-2xl bg-white shadow-xl flex items-center justify-center text-primary font-black text-xl border border-primary/10">
                {viewingTask.roomNumber}
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800 tracking-tighter uppercase">Room {viewingTask.roomNumber}</h3>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">FACILITY NODE</p>
              </div>
              <div className="ml-auto">
                <StatusBadge 
                  status={viewingTask.status.replace('_', ' ')} 
                  variant={viewingTask.status === 'completed' ? 'success' : viewingTask.status === 'in_progress' ? 'info' : 'warning'} 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center group hover:bg-slate-100 transition-all">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-2">Protocol Category</p>
                <div className="flex items-center justify-center gap-2 text-slate-800 font-black text-lg uppercase">
                  {viewingTask.taskType === 'routine' ? <Brush className="h-4 w-4" /> : <Hammer className="h-4 w-4" />}
                  <span>{viewingTask.taskType}</span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center group hover:bg-slate-100 transition-all">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-2">Priority Level</p>
                <p className="text-lg font-black text-rose-500 uppercase tracking-tighter">{viewingTask.priority}</p>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Asset Intelligence</Label>
              <div className="space-y-3 p-5 rounded-[1.5rem] bg-slate-50 border border-slate-100">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-bold uppercase">Assigned Asset</span>
                  <span className="text-xs font-black text-slate-800 uppercase">{viewingTask.staffName || 'UNASSIGNED'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-bold uppercase">Activation Node</span>
                  <span className="text-xs font-black text-slate-800 uppercase">LOG-7724</span>
                </div>
                {viewingTask.remarks && (
                  <div className="pt-2 border-t border-slate-200 mt-1">
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest block mb-2">Commander Instructions</span>
                    <p className="text-xs text-slate-600 font-bold leading-relaxed">{viewingTask.remarks}</p>
                  </div>
                )}
              </div>
            </div>

            <Button className="w-full h-12 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg" variant="outline" onClick={() => setIsViewModalOpen(false)}>
              Terminate Report Session
            </Button>
          </div>
        )}
      </ModalForm>
    </div>
  );
}
