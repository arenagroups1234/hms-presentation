import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import apiClient from '@/api/client';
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
  User,
  Check,
  X,
  Play,
  Lock,
  CheckSquare,
  Phone,
  Mail,
  Calendar,
  Building2
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

const Support = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([
    { id: 'REQ-1024', subject: 'Billing Issue - Grand Palace', status: 'Pending', priority: 'High', date: '2026-06-12', user: 'Amit Sharma', hotelName: 'Grand Palace Hotel', hotelId: 'hotel-1', description: 'We are facing a billing calculation error for our recent invoices.' },
    { id: 'REQ-1025', subject: 'Login problem for staff', status: 'In Progress', priority: 'Medium', date: '2026-06-11', user: 'Suresh Raina', hotelName: 'Ocean View Resort', hotelId: 'hotel-2', description: 'Some of our front desk staff are unable to login to the system.' },
    { id: 'REQ-1026', subject: 'Request for custom report', status: 'Closed', priority: 'Low', date: '2026-06-10', user: 'Priya Singh', hotelName: 'Mountain Lodge', hotelId: 'hotel-3', description: 'We need a custom formatted report for our monthly audit.' },
    { id: 'REQ-1027', subject: 'API Integration failed', status: 'Pending', priority: 'High', date: '2026-06-12', user: 'Vikram Seth', hotelName: 'City Center Inn', hotelId: 'hotel-4', description: 'Our third-party booking engine integration is failing with a 500 error.' },
  ]);

  const [inquiries, setInquiries] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'tickets' | 'inquiries'>('tickets');
  const [selectedInquiry, setSelectedInquiry] = useState<any>(null);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);

  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch support tickets and inquiries on component mount
  useEffect(() => {
    // 1. Fetch support tickets
    apiClient.get('/support/')
      .then(res => {
        if (res.data && Array.isArray(res.data)) {
          const mappedTickets = res.data.map((t: any) => ({
            id: t.id,
            subject: t.subject,
            status: t.status,
            priority: t.priority.charAt(0).toUpperCase() + t.priority.slice(1),
            date: t.created_at ? t.created_at.split('T')[0] : 'N/A',
            user: t.created_by_name || 'System',
            hotelName: t.hotel_details?.name || 'N/A',
            hotelId: t.hotel,
            description: t.message,
            rejectionReason: t.rejection_reason,
            lastReply: t.last_reply
          }));
          setTickets(mappedTickets);
        }
      })
      .catch(err => {
        console.warn("Could not fetch support tickets from API, using mock.", err);
      });

    // 2. Fetch inquiries
    const fetchInquiries = async () => {
      let apiData: any[] = [];
      try {
        const res = await apiClient.get('/support/inquiries/');
        apiData = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
      } catch (err) {
        console.warn("Could not fetch landing inquiries from API.", err);
      }

      // Merge with localStorage inquiries
      const localInquiriesRaw = localStorage.getItem('hms-landing-inquiries');
      let combined = [...apiData];
      if (localInquiriesRaw) {
        try {
          const localParsed = JSON.parse(localInquiriesRaw);
          if (Array.isArray(localParsed)) {
            localParsed.forEach((localInq: any) => {
              if (!combined.some(item => item.id === localInq.id || (item.email === localInq.email && item.phone === localInq.phone))) {
                combined.unshift(localInq);
              }
            });
          }
        } catch (e) {
          console.warn("Error parsing local inquiries", e);
        }
      }
      setInquiries(combined);
    };

    fetchInquiries();
  }, []);

  const handleViewInquiry = (inquiry: any) => {
    setSelectedInquiry(inquiry);
    setIsInquiryModalOpen(true);
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await apiClient.delete(`/support/inquiries/${id}/`);
      setInquiries(prev => prev.filter(inq => inq.id !== id));
      toast({ title: "Inquiry Deleted", description: "The inquiry has been deleted successfully." });
    } catch (err) {
      setInquiries(prev => prev.filter(inq => inq.id !== id));
      const localInquiries = localStorage.getItem('hms-landing-inquiries');
      if (localInquiries) {
        const parsed = JSON.parse(localInquiries);
        const filtered = parsed.filter((inq: any) => inq.id !== id);
        localStorage.setItem('hms-landing-inquiries', JSON.stringify(filtered));
      }
      toast({ title: "Inquiry Deleted", description: "The inquiry has been removed." });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending': return <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/20">Pending</Badge>;
      case 'Accepted': return <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/20">Accepted</Badge>;
      case 'Rejected': return <Badge className="bg-rose-500/20 text-rose-500 border-rose-500/20">Rejected</Badge>;
      case 'In Progress': return <Badge className="bg-blue-500/20 text-blue-500 border-blue-500/20">In Progress</Badge>;
      case 'Solved': return <Badge className="bg-indigo-500/20 text-indigo-500 border-indigo-500/20">Solved</Badge>;
      case 'Closed': return <Badge className="bg-slate-500/20 text-slate-500 border-slate-500/20">Closed</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const handleView = (ticket: any) => {
    setSelectedTicket(ticket);
    setIsModalOpen(true);
  };

  const handleAccept = async (ticketId: string) => {
    try {
      await apiClient.post(`/support/${ticketId}/accept/`);
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: 'Accepted' } : t));
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket((prev: any) => prev ? { ...prev, status: 'Accepted' } : null);
      }

      // Send notification
      const ticket = tickets.find(t => t.id === ticketId);
      if (ticket) {
        const heading = "Support Request Accepted";
        const message = `Your support request ${ticket.id} (${ticket.subject}) has been accepted by the Super Admin.`;
        const hotelId = ticket.hotelId || 'hotel-1';

        const payload = {
          title: heading,
          message: message,
          level: "success",
          send_to: "specific",
          target_hotel: hotelId
        };

        apiClient.post('/communication/notifications/', payload)
          .then(() => console.log("Notification sent successfully to server"))
          .catch(err => console.warn("Notification API call failed", err))
          .finally(() => {
            const localNotifs = localStorage.getItem('hms-notifications');
            const notifs = localNotifs ? JSON.parse(localNotifs) : [];
            notifs.unshift({
              id: `notif-${Math.floor(Math.random() * 100000)}`,
              title: heading,
              message: message,
              level: "success",
              is_read: false,
              created_at: new Date().toISOString(),
              hotelId: hotelId,
              type: "staff"
            });
            localStorage.setItem('hms-notifications', JSON.stringify(notifs));
          });
      }

      toast({ 
        title: 'Request Accepted', 
        description: 'The support request has been accepted. A notification has been sent to the user.' 
      });
    } catch (err: any) {
      console.error("Failed to accept ticket:", err);
      toast({ 
        title: 'Error', 
        description: err?.response?.data?.detail || 'Failed to accept the request. Please try again.', 
        variant: 'destructive' 
      });
    }
  };

  const handleRejectClick = (ticket: any) => {
    setSelectedTicket(ticket);
    setIsRejectModalOpen(true);
    setRejectionReason('');
  };

  const handleConfirmReject = async () => {
    if (!rejectionReason.trim()) {
      toast({ title: 'Reason Required', description: 'Please provide a reason for rejection.', variant: 'destructive' });
      return;
    }

    const ticketId = selectedTicket.id;
    try {
      await apiClient.post(`/support/${ticketId}/reject/`, { rejection_reason: rejectionReason });
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: 'Rejected', rejectionReason: rejectionReason } : t));
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket((prev: any) => prev ? { ...prev, status: 'Rejected', rejectionReason: rejectionReason } : null);
      }
      setIsRejectModalOpen(false);
      toast({ 
        title: 'Request Rejected', 
        description: 'The request has been rejected with the provided reason.', 
        variant: 'destructive' 
      });
    } catch (err: any) {
      console.error("Failed to reject ticket:", err);
      toast({ 
        title: 'Error', 
        description: err?.response?.data?.detail || 'Failed to reject the request. Please try again.', 
        variant: 'destructive' 
      });
    }
  };

  const handleNextStatus = async (ticketId: string, currentStatus: string) => {
    let nextStatus = '';
    if (currentStatus === 'Accepted') nextStatus = 'In Progress';
    else if (currentStatus === 'In Progress') nextStatus = 'Solved';
    else if (currentStatus === 'Solved' || currentStatus === 'Rejected') nextStatus = 'Closed';

    if (!nextStatus) return;

    try {
      await apiClient.post(`/support/${ticketId}/next_status/`);
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: nextStatus } : t));
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket((prev: any) => prev ? { ...prev, status: nextStatus } : null);
      }
      toast({ title: 'Status Updated', description: `Request status updated to ${nextStatus}.` });
    } catch (err: any) {
      console.error("Failed to update ticket status:", err);
      toast({ 
        title: 'Error', 
        description: err?.response?.data?.detail || 'Failed to update status. Please try again.', 
        variant: 'destructive' 
      });
    }
  };

  const filteredTickets = tickets.filter(ticket => 
    ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) || 
    ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ticket.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (ticket.hotelName && ticket.hotelName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredInquiries = inquiries.filter(inq => 
    (inq.fullName && inq.fullName.toLowerCase().includes(searchTerm.toLowerCase())) || 
    (inq.hotelName && inq.hotelName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (inq.email && inq.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (inq.message && inq.message.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-3 space-y-3 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-3 p-4 bg-white dark:bg-card rounded-2xl shadow-sm border border-slate-100 dark:border-border/40">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">Support Requests</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Manage and resolve technical support requests.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <Input 
              className="pl-9 h-9 text-xs" 
              placeholder="Search requests..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button size="sm" className="h-9 font-bold text-xs">Export</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Request', value: tickets.length.toString(), icon: MessageSquare, color: 'text-blue-500' },
          { label: 'Pending', value: tickets.filter(t => t.status === 'Pending').length.toString(), icon: AlertCircle, color: 'text-red-500' },
          { label: 'In Progress', value: tickets.filter(t => t.status === 'In Progress').length.toString(), icon: Clock, color: 'text-amber-500' },
          { label: 'Solve', value: tickets.filter(t => t.status === 'Solved').length.toString(), icon: CheckCircle2, color: 'text-emerald-500' },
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
        <CardHeader className="bg-muted/50 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle className="text-xl font-black">
            {activeTab === 'tickets' ? 'Active Support Requests' : 'Landing Page Inquiries'}
          </CardTitle>
          <div className="flex gap-4">
            <button 
              onClick={() => setActiveTab('tickets')}
              className={cn(
                "pb-1 text-xs font-black uppercase tracking-widest border-b-2 transition-all",
                activeTab === 'tickets' 
                  ? "border-orange-500 text-orange-600 font-bold" 
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              Hotel Support ({tickets.length})
            </button>
            <button 
              onClick={() => setActiveTab('inquiries')}
              className={cn(
                "pb-1 text-xs font-black uppercase tracking-widest border-b-2 transition-all",
                activeTab === 'inquiries' 
                  ? "border-orange-500 text-orange-600 font-bold" 
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              Landing Inquiries ({inquiries.length})
            </button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            {activeTab === 'tickets' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-muted/30 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                    <th className="px-6 py-4">Request ID</th>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Hotel</th>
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
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-foreground/80">{ticket.hotelName || 'N/A'}</span>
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
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Status flow actions */}
                          {ticket.status === 'Pending' && (
                            <>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleAccept(ticket.id)} 
                                className="h-8 w-8 rounded text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 p-0"
                                title="Accept Request"
                              >
                                <Check size={16} />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleRejectClick(ticket)} 
                                className="h-8 w-8 rounded text-rose-600 hover:text-rose-700 hover:bg-rose-50 p-0"
                                title="Reject Request"
                              >
                                <X size={16} />
                              </Button>
                            </>
                          )}
                          {ticket.status === 'Accepted' && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleNextStatus(ticket.id, 'Accepted')} 
                              className="h-8 w-8 rounded text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-0"
                              title="Start Work (In Progress)"
                            >
                              <Play size={16} fill="currentColor" />
                            </Button>
                          )}
                          {ticket.status === 'In Progress' && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleNextStatus(ticket.id, 'In Progress')} 
                              className="h-8 w-8 rounded text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 p-0"
                              title="Mark as Solved"
                            >
                              <CheckSquare size={16} />
                            </Button>
                          )}
                          {(ticket.status === 'Solved' || ticket.status === 'Rejected') && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleNextStatus(ticket.id, ticket.status)} 
                              className="h-8 w-8 rounded text-slate-500 hover:text-slate-600 hover:bg-slate-100 p-0"
                              title="Close Request"
                            >
                              <Lock size={16} />
                            </Button>
                          )}

                          {/* Reply / Send Message action */}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => {
                              navigate('/notifications', { 
                                state: { 
                                  targetHotelId: ticket.hotelId, 
                                  targetHotelName: ticket.hotelName 
                                } 
                              });
                            }} 
                            className="h-8 w-8 rounded text-amber-600 hover:text-amber-700 hover:bg-amber-50 p-0"
                            title="Reply to Hotel via Message"
                          >
                            <MessageSquare size={16} />
                          </Button>

                          {/* View details action */}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleView(ticket)} 
                            className="h-8 w-8 rounded text-slate-600 hover:text-slate-100 p-0"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-8 text-center text-muted-foreground font-bold text-sm">
                        No support requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-muted/30 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Hotel Name</th>
                    <th className="px-6 py-4">Phone</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Message</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredInquiries.length > 0 ? filteredInquiries.map((inquiry) => {
                    const phoneVal = inquiry.phone || inquiry.phone_number || inquiry.mobile || 'N/A';
                    const nameVal = inquiry.fullName || inquiry.full_name || inquiry.name || 'Anonymous';
                    const hotelVal = inquiry.hotelName || inquiry.hotel_name || 'N/A';

                    return (
                      <tr key={inquiry.id} className="hover:bg-muted/20 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center text-xs font-black text-orange-600 uppercase">
                              {nameVal ? nameVal[0] : 'U'}
                            </div>
                            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{nameVal}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{hotelVal}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-bold font-mono text-blue-600 dark:text-blue-400">{phoneVal}</span>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-slate-600 dark:text-slate-300">{inquiry.email || 'N/A'}</td>
                        <td className="px-6 py-4 text-sm max-w-xs truncate text-slate-500 dark:text-slate-400">{inquiry.message}</td>
                        <td className="px-6 py-4 text-xs font-bold text-slate-400">
                          {inquiry.created_at ? new Date(inquiry.created_at).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleViewInquiry(inquiry)} 
                              className="h-8 w-8 rounded text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 p-0"
                              title="View Message"
                            >
                              <Eye size={16} />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleDeleteInquiry(inquiry.id)} 
                              className="h-8 w-8 rounded text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-900/30 p-0"
                              title="Delete Inquiry"
                            >
                              <X size={16} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground font-bold text-sm">
                        No inquiries found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Details Modal */}
      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={`Request ${selectedTicket?.id}`}
        description="View and update support request details"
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
                <Label className="text-muted-foreground text-xs uppercase tracking-widest font-black">Hotel</Label>
                <div className="font-bold text-primary">{selectedTicket.hotelName || 'N/A'}</div>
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

            {selectedTicket.status === 'Rejected' && selectedTicket.rejectionReason && (
              <div className="space-y-2 p-4 bg-red-50 rounded-lg border border-red-100">
                <Label className="text-red-500 text-xs uppercase tracking-widest font-black">Rejection Reason</Label>
                <div className="text-sm font-bold text-red-700">{selectedTicket.rejectionReason}</div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 items-start">
              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-widest font-black">Priority</Label>
                <div>
                  <span className={cn(
                    "text-[10px] font-black uppercase px-3 py-1 rounded inline-block",
                    selectedTicket.priority === 'High' ? 'text-red-500 bg-red-500/10' : 
                    selectedTicket.priority === 'Medium' ? 'text-amber-500 bg-amber-500/10' : 
                    'text-emerald-500 bg-emerald-500/10'
                  )}>
                    {selectedTicket.priority}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-widest font-black">Current Status</Label>
                <div>
                  {getStatusBadge(selectedTicket.status)}
                </div>
              </div>
            </div>

            {/* Action buttons inside Modal depending on state */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Update Request Status</span>
              
              {selectedTicket.status === 'Pending' && (
                <div className="flex gap-3">
                  <Button 
                    onClick={() => handleAccept(selectedTicket.id)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-10 border-none"
                  >
                    <Check className="w-4 h-4 mr-2" /> Accept Request
                  </Button>
                  <Button 
                    onClick={() => handleRejectClick(selectedTicket)}
                    variant="outline"
                    className="flex-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200 font-bold h-10"
                  >
                    <X className="w-4 h-4 mr-2" /> Reject Request
                  </Button>
                </div>
              )}

              {selectedTicket.status === 'Accepted' && (
                <Button 
                  onClick={() => handleNextStatus(selectedTicket.id, 'Accepted')}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 border-none"
                >
                  <Play className="w-4 h-4 mr-2" fill="currentColor" /> Start Work (In Progress)
                </Button>
              )}

              {selectedTicket.status === 'In Progress' && (
                <Button 
                  onClick={() => handleNextStatus(selectedTicket.id, 'In Progress')}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-10 border-none"
                >
                  <CheckSquare className="w-4 h-4 mr-2" /> Mark as Solved
                </Button>
              )}

              {(selectedTicket.status === 'Solved' || selectedTicket.status === 'Rejected') && (
                <Button 
                  onClick={() => handleNextStatus(selectedTicket.id, selectedTicket.status)}
                  className="w-full bg-slate-700 hover:bg-slate-800 text-white font-bold h-10 border-none"
                >
                  <Lock className="w-4 h-4 mr-2" /> Close Request
                </Button>
              )}

              {selectedTicket.status === 'Closed' && (
                <div className="text-sm text-slate-500 text-center py-2 font-medium">
                  This request has been closed. No further actions are required.
                </div>
              )}
            </div>
          </div>
        )}
      </ModalForm>

      {/* Reject Reason Modal */}
      <ModalForm
        open={isRejectModalOpen}
        onOpenChange={setIsRejectModalOpen}
        title="Reason for Rejection"
        description="Please provide a clear reason why this request is being rejected."
        onSubmit={handleConfirmReject}
        submitLabel="Confirm Rejection"
      >
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Rejection Reason</Label>
            <Input 
              placeholder="e.g. Invalid request, Duplicate ticket, Out of scope..." 
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="h-12 font-medium"
            />
          </div>
          <p className="text-[10px] text-muted-foreground font-medium">
            Note: This reason will be recorded in the system and visible in the request history.
          </p>
        </div>
      </ModalForm>

      {/* Inquiry Details Modal */}
      <ModalForm
        open={isInquiryModalOpen}
        onOpenChange={setIsInquiryModalOpen}
        title="Landing Page Inquiry Details"
        description="Comprehensive guest lead details submitted from website contact form"
        onSubmit={() => setIsInquiryModalOpen(false)}
        submitLabel="Close"
        size="lg"
      >
        {selectedInquiry && (
          <div className="space-y-6 pt-2">
            {/* Header Summary Banner */}
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-white dark:from-slate-900 dark:to-slate-800 p-5 rounded-2xl border border-blue-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center shadow-md">
                  {(selectedInquiry.fullName || selectedInquiry.full_name || 'G')[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {selectedInquiry.fullName || selectedInquiry.full_name || 'Guest Lead'}
                  </h3>
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {selectedInquiry.hotelName || selectedInquiry.hotel_name || 'Hotel / Resort Inquiry'}
                  </p>
                </div>
              </div>
              <Badge className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-bold px-3 py-1 text-xs">
                Website Inquiry
              </Badge>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-extrabold text-slate-400">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" /> Phone Number
                </div>
                <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {(selectedInquiry.phone || selectedInquiry.phone_number || selectedInquiry.mobile) ? (
                    <a href={`tel:${selectedInquiry.phone || selectedInquiry.phone_number || selectedInquiry.mobile}`} className="text-blue-600 dark:text-blue-400 hover:underline font-mono text-base">
                      {selectedInquiry.phone || selectedInquiry.phone_number || selectedInquiry.mobile}
                    </a>
                  ) : (
                    <span className="text-slate-400 font-normal">Not Provided</span>
                  )}
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-extrabold text-slate-400">
                  <Mail className="w-3.5 h-3.5 text-indigo-600" /> Email Address
                </div>
                <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {selectedInquiry.email ? (
                    <a href={`mailto:${selectedInquiry.email}`} className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                      {selectedInquiry.email}
                    </a>
                  ) : (
                    <span className="text-slate-400 font-normal">N/A</span>
                  )}
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-extrabold text-slate-400">
                  <Building2 className="w-3.5 h-3.5 text-slate-500" /> Business Type / Hotel
                </div>
                <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {selectedInquiry.hotelName || selectedInquiry.hotel_name || 'Hotel / Resort'}
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-extrabold text-slate-400">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" /> Date Submitted
                </div>
                <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {selectedInquiry.created_at ? new Date(selectedInquiry.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'N/A'}
                </div>
              </div>
            </div>

            {/* Message Box */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-extrabold text-slate-500">
                <MessageSquare className="w-3.5 h-3.5 text-blue-600" /> Inquiry Message / Requirement
              </div>
              <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl text-sm leading-relaxed border border-slate-200 dark:border-slate-800 shadow-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap font-medium">
                {selectedInquiry.message || 'No message content provided.'}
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
