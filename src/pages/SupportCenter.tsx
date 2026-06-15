import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  MessageSquare, Send, Paperclip, Phone, Mail, MapPin, 
  MessageCircle, Send as Telegram, Clock, Shield 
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
import { getSupportTickets, createSupportTicket, getSuperAdminContact } from '@/services/hotelAdminSupportService';
import { SupportTicket } from '@/types';
import { useToast } from '@/hooks/use-toast';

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message) {
      toast({ title: "Error", description: "Please fill in all fields", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const newTkt = await createSupportTicket({ subject, priority: priority as any, message });
      setTickets(prev => [newTkt, ...prev]);
      setSubject('');
      setMessage('');
      toast({ title: "Success", description: "Support request sent successfully!" });
    } finally {
      setIsSubmitting(false);
    }
  };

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
      cell: (item: SupportTicket) => (
        <Badge className={`
          ${item.status === 'open' ? 'bg-blue-500' : ''}
          ${item.status === 'in_progress' ? 'bg-orange-500' : ''}
          ${item.status === 'resolved' ? 'bg-emerald-500' : ''}
        `}>
          {item.status.replace('_', ' ').toUpperCase()}
        </Badge>
      )
    },
    { key: 'createdAt', header: 'Created At', cell: (item: SupportTicket) => item.createdAt },
    { key: 'lastReply', header: 'Last Reply', cell: (item: SupportTicket) => item.lastReply || 'Pending' }
  ], []);

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 space-y-6 bg-slate-50/50 min-h-screen">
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

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="outline" className="border-dashed border-slate-300">
                  <Paperclip className="w-4 h-4 mr-2" /> Attach Files
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-200"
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
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10">
                <Phone className="w-5 h-5 text-blue-200" />
                <div>
                  <p className="text-[10px] uppercase text-blue-200 font-bold tracking-wider">Call Us</p>
                  <p className="text-sm font-medium">{contactInfo?.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10">
                <Mail className="w-5 h-5 text-blue-200" />
                <div>
                  <p className="text-[10px] uppercase text-blue-200 font-bold tracking-wider">Email Support</p>
                  <p className="text-sm font-medium">{contactInfo?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10">
                <MessageCircle className="w-5 h-5 text-blue-200" />
                <div>
                  <p className="text-[10px] uppercase text-blue-200 font-bold tracking-wider">WhatsApp</p>
                  <p className="text-sm font-medium">{contactInfo?.whatsapp}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10">
                <Telegram className="w-5 h-5 text-blue-200" />
                <div>
                  <p className="text-[10px] uppercase text-blue-200 font-bold tracking-wider">Telegram</p>
                  <p className="text-sm font-medium">{contactInfo?.telegram}</p>
                </div>
              </div>
            </CardContent>
            <div className="px-6 pb-6 flex items-center gap-2 text-xs text-blue-100">
              <MapPin className="w-3 h-3 shrink-0" />
              {contactInfo?.address}
            </div>
          </Card>

          <div className="grid grid-cols-3 gap-4">
            <Card className="border-none shadow-lg bg-white/80 backdrop-blur-md p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{tickets.filter(t => t.status === 'open').length}</p>
              <p className="text-xs text-slate-500 font-medium">Open Tickets</p>
            </Card>
            <Card className="border-none shadow-lg bg-white/80 backdrop-blur-md p-4 text-center">
              <p className="text-2xl font-bold text-orange-500">{tickets.filter(t => t.status === 'in_progress').length}</p>
              <p className="text-xs text-slate-500 font-medium">In Progress</p>
            </Card>
            <Card className="border-none shadow-lg bg-white/80 backdrop-blur-md p-4 text-center">
              <p className="text-2xl font-bold text-emerald-500">{tickets.filter(t => t.status === 'resolved').length}</p>
              <p className="text-xs text-slate-500 font-medium">Resolved</p>
            </Card>
          </div>
        </div>
      </div>

      <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-600" /> Recent Support History
            </CardTitle>
            <CardDescription>Review the status and replies of your previous requests</CardDescription>
          </div>
          <Badge variant="outline" className="px-3 py-1 bg-slate-50 text-slate-600">
            Total {tickets.length} Requests
          </Badge>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={columns}
            data={tickets}
            searchPlaceholder="Search tickets by subject..."
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default SupportCenter;
