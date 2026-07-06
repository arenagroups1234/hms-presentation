import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  MessageSquare, Send, Paperclip, Phone, Mail, MapPin, 
  MessageCircle, Send as Telegram, Clock, Shield,
  History, CheckCircle2, AlertCircle, Users, Info,
  Download, Edit2, Trash2, Eye, X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getSupportTickets, createSupportTicket, getSuperAdminContact, updateSupportTicket, deleteSupportTicket } from '@/services/hotelAdminSupportService';
import { SupportTicket } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';

const SupportCenter = () => {
  const { toast } = useToast();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [contactInfo, setContactInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState('medium');
  const [message, setMessage] = useState('');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter & Export States
  const [statusFilter, setStatusFilter] = useState('all');

  // Edit/View Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);

  const location = useLocation();

  useEffect(() => {
    const fetchData = async () => {
      const [tkts, contact] = await Promise.all([
        getSupportTickets(),
        getSuperAdminContact()
      ]);
      setTickets(tkts);
      setContactInfo(contact);
      setLoading(false);
    };
    fetchData();
  }, []);

  // Auto-fill form if navigated with pre-filled state (e.g., from Upgrade Plan)
  useEffect(() => {
    const state = location.state as any;
    if (state?.subject) setSubject(state.subject);
    if (state?.priority) setPriority(state.priority);
    if (state?.message) setMessage(state.message);
  }, [location.state]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setAttachedFile(e.target.files[0]);
    }
  };

  const removeFile = () => {
    setAttachedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message) {
      toast({ title: "Error", description: "Please fill in all fields", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      // In a real scenario, you would handle file upload here (e.g., via FormData)
      const newTkt = await createSupportTicket({ subject, priority: priority as any, message });
      setTickets(prev => [newTkt, ...prev]);
      setSubject('');
      setMessage('');
      removeFile();
      toast({ title: "Success", description: "Support request sent successfully!" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedTicket) return;
    setIsSubmitting(true);
    try {
      const updated = await updateSupportTicket(selectedTicket.id, selectedTicket);
      setTickets(prev => prev.map(t => t.id === updated.id ? updated : t));
      toast({ title: "Success", description: "Ticket updated successfully!" });
      setIsModalOpen(false);
    } catch(err) {
      toast({ title: "Error", description: "Failed to update ticket", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this ticket?")) {
      try {
        await deleteSupportTicket(id);
        setTickets(prev => prev.filter(t => t.id !== id));
        toast({ title: "Success", description: "Ticket deleted." });
      } catch(err) {
        toast({ title: "Error", description: "Failed to delete ticket", variant: "destructive" });
      }
    }
  };

  const handleExport = () => {
    if (filteredTickets.length === 0) {
      toast({ title: "Error", description: "No data to export", variant: "destructive" });
      return;
    }
    const headers = ["Ticket ID", "Subject", "Priority", "Status", "Created At", "Last Reply"];
    const csvData = filteredTickets.map(t => [
      t.id, 
      `"${t.subject}"`, 
      t.priority, 
      t.status, 
      t.createdAt, 
      `"${t.lastReply || 'Pending'}"`
    ]);
    const csvContent = [headers, ...csvData].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Support_Tickets_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Exported", description: "Data exported successfully." });
  };

  const filteredTickets = useMemo(() => {
    return tickets.filter(t => statusFilter === 'all' || t.status === statusFilter);
  }, [tickets, statusFilter]);

  const columns = useMemo(() => [
    { key: 'id', header: 'Ticket ID', cell: (item: SupportTicket) => item.id },
    { key: 'subject', header: 'Subject', cell: (item: SupportTicket) => item.subject },
    { 
      key: 'priority', 
      header: 'Priority',
      cell: (item: SupportTicket) => (
        <Badge variant="outline" className={`
          ${item.priority === 'urgent' ? 'border-red-500 text-red-600 bg-red-50' : ''}
          ${item.priority === 'high' ? 'border-orange-500 text-orange-600 bg-orange-50' : ''}
          ${item.priority === 'medium' ? 'border-blue-500 text-blue-600 bg-blue-50' : ''}
          ${item.priority === 'low' ? 'border-slate-500 text-slate-600 bg-slate-50' : ''}
        `}>
          {item.priority.toUpperCase()}
        </Badge>
      )
    },
    { 
      key: 'status', 
      header: 'Status',
      cell: (item: SupportTicket) => {
        const statusConfig: Record<string, { label: string; className: string }> = {
          pending:     { label: 'Pending',     className: 'bg-amber-500' },
          accepted:    { label: 'Accepted',    className: 'bg-blue-500' },
          rejected:    { label: 'Rejected',    className: 'bg-rose-500' },
          in_progress: { label: 'In Progress', className: 'bg-orange-500' },
          resolved:    { label: 'Solved',      className: 'bg-emerald-500' },
          closed:      { label: 'Closed',      className: 'bg-slate-500' },
          open:        { label: 'Open',        className: 'bg-blue-500' },
        };
        const cfg = statusConfig[item.status] || { label: item.status, className: 'bg-slate-400' };
        return <Badge className={cfg.className}>{cfg.label}</Badge>;
      }
    },
    { key: 'createdAt', header: 'Created At', cell: (item: SupportTicket) => item.createdAt },
    { key: 'lastReply', header: 'Last Reply', cell: (item: SupportTicket) => item.lastReply || 'Pending' },
    {
      key: 'actions',
      header: 'Actions',
      cell: (item: SupportTicket) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={() => { setSelectedTicket({...item}); setIsModalOpen(true); }} className="h-8 w-8 text-blue-600">
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="h-8 w-8 text-red-600">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ], []);

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 space-y-6 bg-blue-100 dark:bg-slate-950/50 min-h-screen">
      <PageHeader 
        title="Support Center" 
        description="Get in touch with Super Admin for technical help and billing"
        icon={MessageSquare}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-blue-600" /> New Support Request
            </CardTitle>
            <CardDescription>Describe your issue and we'll get back to you as soon as possible.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Subject</label>
                <Input 
                  placeholder="e.g., POS integration error" 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="bg-white/50 border-slate-200 focus:border-blue-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Priority Level</label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="bg-white/50 border-slate-200">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low - General inquiry</SelectItem>
                    <SelectItem value="medium">Medium - Bug or issue</SelectItem>
                    <SelectItem value="high">High - Feature affecting operation</SelectItem>
                    <SelectItem value="urgent">Urgent - System down</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Detailed Message</label>
                <Textarea 
                  placeholder="Tell us what happened..." 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  className="bg-white/50 border-slate-200 focus:border-blue-500"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <div className="flex flex-wrap items-center gap-3">
                  <Input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleFileChange}
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="border-dashed border-slate-300 w-full sm:w-auto"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Paperclip className="w-4 h-4 mr-2" /> Attach Files
                  </Button>
                  {attachedFile && (
                    <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg text-sm w-full sm:w-auto justify-between">
                      <span className="truncate max-w-[150px] sm:max-w-[200px]">{attachedFile.name}</span>
                      <button type="button" onClick={removeFile} className="text-slate-500 hover:text-red-500 transition-colors">
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-200 w-full sm:w-auto"
                >
                  {isSubmitting ? 'Sending...' : 'Send Request'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-none shadow-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Shield className="w-32 h-32" />
            </div>
            <CardHeader>
              <CardTitle className="text-xl">Super Admin Contact</CardTitle>
              <CardDescription className="text-blue-100">Direct channels for urgent assistance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10 overflow-hidden">
                  <Phone className="w-5 h-5 text-blue-200 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase text-blue-200 font-bold tracking-wider">Call Us</p>
                    <p className="text-sm font-medium break-all">{contactInfo?.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10 overflow-hidden">
                  <Mail className="w-5 h-5 text-blue-200 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase text-blue-200 font-bold tracking-wider">Email Support</p>
                    <p className="text-sm font-medium break-all">{contactInfo?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10 overflow-hidden">
                  <MessageCircle className="w-5 h-5 text-blue-200 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase text-blue-200 font-bold tracking-wider">WhatsApp</p>
                    <p className="text-sm font-medium break-all">{contactInfo?.whatsapp}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10 overflow-hidden">
                  <Telegram className="w-5 h-5 text-blue-200 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase text-blue-200 font-bold tracking-wider">Telegram</p>
                    <p className="text-sm font-medium break-all">{contactInfo?.telegram}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a 
                  href={`tel:${contactInfo?.phone}`}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-white text-blue-600 hover:bg-blue-50 font-bold text-sm rounded-xl shadow-md transition-all active:scale-[0.98] text-center"
                >
                  <Phone className="w-4 h-4 shrink-0" /> Call Now
                </a>
                <a 
                  href={`https://wa.me/${contactInfo?.whatsapp?.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-[#25D366] text-white hover:bg-[#20ba59] font-bold text-sm rounded-xl shadow-md transition-all active:scale-[0.98] text-center"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" /> WhatsApp Chat
                </a>
              </div>
            </CardContent>
            <div className="px-6 pb-6 flex items-center gap-2 text-xs text-blue-100 min-w-0">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="break-words">{contactInfo?.address}</span>
            </div>
          </Card>

          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <Card className="border-none shadow-lg bg-white/80 backdrop-blur-md p-2 sm:p-4 text-center">
              <p className="text-xl sm:text-2xl font-bold text-amber-500">{tickets.filter(t => t.status === 'pending' || t.status === 'accepted').length}</p>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium truncate">Open Tickets</p>
            </Card>
            <Card className="border-none shadow-lg bg-white/80 backdrop-blur-md p-2 sm:p-4 text-center">
              <p className="text-xl sm:text-2xl font-bold text-orange-500">{tickets.filter(t => t.status === 'in_progress').length}</p>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium truncate">In Progress</p>
            </Card>
            <Card className="border-none shadow-lg bg-white/80 backdrop-blur-md p-2 sm:p-4 text-center">
              <p className="text-xl sm:text-2xl font-bold text-emerald-500">{tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length}</p>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium truncate">Resolved</p>
            </Card>
          </div>
        </div>
      </div>

      <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <History className="w-5 h-5 text-slate-600 shrink-0" /> Recent Support History
            </CardTitle>
            <CardDescription>Review the status and replies of your previous requests</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-36 bg-white/50 h-9">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="accepted">Accepted</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Solved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={handleExport} className="bg-white/50 gap-2 w-full sm:w-auto justify-center">
              <Download className="w-4 h-4" /> Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={columns}
            data={filteredTickets}
            searchPlaceholder="Search tickets by subject..."
            searchKey="subject"
          />
        </CardContent>
      </Card>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Update Support Ticket"
        description="Modify ticket subject, priority, or status."
        onSubmit={handleUpdate}
        submitLabel="Save Changes"
        isLoading={isSubmitting}
      >
        {selectedTicket && (
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>Subject</Label>
              <Input 
                value={selectedTicket.subject} 
                onChange={(e) => setSelectedTicket({ ...selectedTicket, subject: e.target.value })} 
              />
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select 
                value={selectedTicket.priority} 
                onValueChange={(val: any) => setSelectedTicket({ ...selectedTicket, priority: val })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <p className="text-xs text-slate-500 mb-1">Current Status (managed by Super Admin)</p>
                <Badge className={`
                  ${selectedTicket.status === 'pending' ? 'bg-amber-500' : ''}
                  ${selectedTicket.status === 'accepted' ? 'bg-blue-500' : ''}
                  ${selectedTicket.status === 'rejected' ? 'bg-rose-500' : ''}
                  ${selectedTicket.status === 'in_progress' ? 'bg-orange-500' : ''}
                  ${selectedTicket.status === 'resolved' ? 'bg-emerald-500' : ''}
                  ${selectedTicket.status === 'closed' ? 'bg-slate-500' : ''}
                `}>
                  {selectedTicket.status.replace('_', ' ').toUpperCase()}
                </Badge>
                {selectedTicket.rejectionReason && (
                  <p className="mt-2 text-xs text-rose-600 font-medium">Reason: {selectedTicket.rejectionReason}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </ModalForm>
    </div>
  );
};

export default SupportCenter;
