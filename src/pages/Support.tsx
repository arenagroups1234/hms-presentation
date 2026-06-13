import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ModalForm } from "@/components/common/ModalForm";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  MessageSquare, 
  Search, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  User
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

const Support = () => {
  const { toast } = useToast();

  const [tickets, setTickets] = useState([
    { id: 'TKT-1024', subject: 'Billing Issue - Grand Palace', status: 'New', priority: 'High', date: '2026-06-12', user: 'Amit Sharma', description: 'We are facing a billing calculation error for our recent invoices.' },
    { id: 'TKT-1025', subject: 'Login problem for staff', status: 'In Progress', priority: 'Medium', date: '2026-06-11', user: 'Suresh Raina', description: 'Some of our front desk staff are unable to login to the system.' },
    { id: 'TKT-1026', subject: 'Request for custom report', status: 'Closed', priority: 'Low', date: '2026-06-10', user: 'Priya Singh', description: 'We need a custom formatted report for our monthly audit.' },
    { id: 'TKT-1027', subject: 'API Integration failed', status: 'New', priority: 'High', date: '2026-06-12', user: 'Vikram Seth', description: 'Our third-party booking engine integration is failing with a 500 error.' },
  ]);

  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'New': return <Badge className="bg-purple-500/20 text-purple-500 border-purple-500/20">New</Badge>;
      case 'Open': return <Badge className="bg-red-500/20 text-red-500 border-red-500/20">Open</Badge>;
      case 'In Progress': return <Badge className="bg-blue-500/20 text-blue-500 border-blue-500/20">In Progress</Badge>;
      case 'Closed': return <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/20">Closed</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const handleView = (ticket: any) => {
    let updatedTicket = { ...ticket };
    
    // Automatically change status to 'Open' when viewed if it was 'New'
    if (ticket.status === 'New') {
      updatedTicket.status = 'Open';
      setTickets(prev => prev.map(t => t.id === ticket.id ? { ...t, status: 'Open' } : t));
      toast({ title: 'Ticket Opened', description: 'Status updated to Open automatically.' });
    }
    
    setSelectedTicket(updatedTicket);
    setIsModalOpen(true);
  };

  const handleStatusChange = (newStatus: string) => {
    if (selectedTicket) {
      setSelectedTicket({ ...selectedTicket, status: newStatus });
      setTickets(prev => prev.map(t => t.id === selectedTicket.id ? { ...t, status: newStatus } : t));
      toast({ title: 'Status Updated', description: `Ticket marked as ${newStatus}.` });
    }
  };

  const filteredTickets = tickets.filter(ticket => 
    ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) || 
    ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ticket.user.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Support Requests</h1>
          <p className="text-muted-foreground">Manage and resolve technical support tickets.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <Input 
              className="pl-10" 
              placeholder="Search tickets..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button>Export</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Tickets', value: tickets.length.toString(), icon: MessageSquare, color: 'text-blue-500' },
          { label: 'Open Tickets', value: tickets.filter(t => t.status === 'Open' || t.status === 'New').length.toString(), icon: AlertCircle, color: 'text-red-500' },
          { label: 'In Progress', value: tickets.filter(t => t.status === 'In Progress').length.toString(), icon: Clock, color: 'text-amber-500' },
          { label: 'Resolved Today', value: tickets.filter(t => t.status === 'Closed').length.toString(), icon: CheckCircle2, color: 'text-emerald-500' },
        ].map((stat, i) => (
          <Card key={i} className="shadow-xl border-white/10 hover:border-primary/20 transition-all">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-1">{stat.label}</p>
                  <h3 className="text-3xl font-black">{stat.value}</h3>
                </div>
                <div className={`p-3 rounded-xl bg-muted ${stat.color}`}>
                  <stat.icon size={24} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="shadow-2xl border-white/10 overflow-hidden">
        <CardHeader className="bg-muted/50 border-b border-white/5">
          <CardTitle className="text-xl font-black">Active Support Tickets</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/30 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                  <th className="px-6 py-4">Ticket ID</th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredTickets.length > 0 ? filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-muted/20 transition-colors group">
                    <td className="px-6 py-4 font-mono text-sm font-bold text-primary">{ticket.id}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-black text-primary uppercase">
                          {ticket.user[0]}
                        </div>
                        <span className="text-sm font-bold">{ticket.user}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">{ticket.subject}</td>
                    <td className="px-6 py-4">{getStatusBadge(ticket.status)}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "text-[10px] font-black uppercase px-2 py-0.5 rounded",
                        ticket.priority === 'High' ? 'text-red-500 bg-red-500/10' : 
                        ticket.priority === 'Medium' ? 'text-amber-500 bg-amber-500/10' : 
                        'text-emerald-500 bg-emerald-500/10'
                      )}>
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-muted-foreground">{ticket.date}</td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleView(ticket)} className="hover:bg-primary/10 hover:text-primary">
                        <Eye size={16} />
                      </Button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground font-bold text-sm">
                      No support tickets found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={`Ticket ${selectedTicket?.id}`}
        description="View and update support ticket details"
        onSubmit={() => setIsModalOpen(false)}
        submitLabel="Done"
      >
        {selectedTicket && (
          <div className="space-y-6 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-widest font-black">User</Label>
                <div className="font-bold">{selectedTicket.user}</div>
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-widest font-black">Date</Label>
                <div className="font-bold">{selectedTicket.date}</div>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-widest font-black">Subject</Label>
              <div className="font-bold text-lg">{selectedTicket.subject}</div>
            </div>

            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-widest font-black">Description</Label>
              <div className="p-4 bg-muted/30 rounded-lg text-sm leading-relaxed border border-slate-100">
                {selectedTicket.description}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 items-end">
              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-widest font-black">Priority</Label>
                <div>
                  <span className={cn(
                    "text-[10px] font-black uppercase px-3 py-1 rounded",
                    selectedTicket.priority === 'High' ? 'text-red-500 bg-red-500/10' : 
                    selectedTicket.priority === 'Medium' ? 'text-amber-500 bg-amber-500/10' : 
                    'text-emerald-500 bg-emerald-500/10'
                  )}>
                    {selectedTicket.priority}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-widest font-black">Status</Label>
                <Select value={selectedTicket.status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="font-bold h-10">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="New">New</SelectItem>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}
      </ModalForm>
    </div>
  );
};

const cn = (...classes: (string | undefined | false)[]) => classes.filter(Boolean).join(' ');

export default Support;
