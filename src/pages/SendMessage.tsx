import React, { useState, useEffect, useMemo } from 'react';
import {
  Bell, Send, History, CheckCircle2, Clock,
  AlertCircle, Users, MessageSquare, Info,
  Download, Search, Trash2, Eye, User
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ModalForm } from '@/components/common/ModalForm';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Services
import { getMessageHistory, sendMessage, deleteMessage, updateMessage } from '@/services/bulkMessageService';
import {
  getDirectMessages, sendDirectMessage, deleteDirectMessage,
  getHotelAdmins, type DirectMessage
} from '@/services/directMessageService';
import { BulkMessage } from '@/types';

const SendMessage = () => {
  const { toast } = useToast();

  // ── Bulk Message State ────────────────────────────────────────────────────
  const [messages, setMessages] = useState<BulkMessage[]>([]);
  const [bulkLoading, setBulkLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [selectedAudiences, setSelectedAudiences] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<BulkMessage | null>(null);

  // ── Direct Message State ──────────────────────────────────────────────────
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([]);
  const [directLoading, setDirectLoading] = useState(true);
  const [adminsList, setAdminsList] = useState<{ id: string; name: string; email: string; hotel_name: string }[]>([]);
  const [selectedAdmin, setSelectedAdmin] = useState('');
  const [dmSubject, setDmSubject] = useState('');
  const [dmMessage, setDmMessage] = useState('');
  const [isSendingDm, setIsSendingDm] = useState(false);
  const [dmSearch, setDmSearch] = useState('');
  const [isViewDmOpen, setIsViewDmOpen] = useState(false);
  const [selectedDm, setSelectedDm] = useState<DirectMessage | null>(null);

  const audiences = ['All Hotel Admins', 'Specific Hotel', 'Staff Members', 'Management Team'];

  // ── Fetch Data ────────────────────────────────────────────────────────────
  useEffect(() => {
    const loadBulk = async () => {
      try {
        const history = await getMessageHistory();
        setMessages(history);
      } catch {
        toast({ title: 'Failed to load bulk messages', variant: 'destructive' });
      } finally {
        setBulkLoading(false);
      }
    };
    loadBulk();
  }, []);

  useEffect(() => {
    const loadDirect = async () => {
      try {
        const [dms, admins] = await Promise.all([
          getDirectMessages(),
          getHotelAdmins(),
        ]);
        setDirectMessages(dms);
        setAdminsList(admins);
      } catch {
        toast({ title: 'Failed to load direct messages', variant: 'destructive' });
      } finally {
        setDirectLoading(false);
      }
    };
    loadDirect();
  }, []);

  // ── Bulk Message Handlers ─────────────────────────────────────────────────
  const handleAudienceToggle = (aud: string) => {
    setSelectedAudiences(prev =>
      prev.includes(aud) ? prev.filter(a => a !== aud) : [...prev, aud]
    );
  };

  const handleSendBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message || selectedAudiences.length === 0) {
      toast({ title: 'Validation Error', description: 'Fill all fields and select audience.', variant: 'destructive' });
      return;
    }
    setIsSending(true);
    try {
      const newMsg = await sendMessage({ subject, message, sendTo: selectedAudiences });
      setMessages(prev => [newMsg, ...prev]);
      setSubject(''); setMessage(''); setSelectedAudiences([]);
      toast({ title: 'Sent!', description: 'Broadcast sent successfully.' });
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Failed to send.';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteBulk = async (id: string) => {
    try {
      await deleteMessage(id);
      setMessages(prev => prev.filter(m => m.id !== id));
      toast({ title: 'Deleted' });
    } catch {
      toast({ title: 'Delete failed', variant: 'destructive' });
    }
  };

  const handleEditSubmit = async () => {
    if (!selectedMessage) return;
    setIsSending(true);
    try {
      const updated = await updateMessage(selectedMessage.id, selectedMessage);
      setMessages(prev => prev.map(m => m.id === updated.id ? updated : m));
      setIsEditModalOpen(false);
      toast({ title: 'Updated' });
    } finally {
      setIsSending(false);
    }
  };

  // ── Direct Message Handlers ───────────────────────────────────────────────
  const handleSendDirect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmin || !dmSubject || !dmMessage) {
      toast({ title: 'Validation Error', description: 'Select a recipient and fill all fields.', variant: 'destructive' });
      return;
    }
    setIsSendingDm(true);
    try {
      const sent = await sendDirectMessage({ recipient: selectedAdmin, subject: dmSubject, message: dmMessage });
      setDirectMessages(prev => [sent, ...prev]);
      setSelectedAdmin(''); setDmSubject(''); setDmMessage('');
      toast({ title: 'Message Sent!', description: 'Direct message delivered successfully.' });
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Failed to send direct message.';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    } finally {
      setIsSendingDm(false);
    }
  };

  const handleDeleteDm = async (id: string) => {
    try {
      await deleteDirectMessage(id);
      setDirectMessages(prev => prev.filter(m => m.id !== id));
      toast({ title: 'Message removed' });
    } catch {
      toast({ title: 'Delete failed', variant: 'destructive' });
    }
  };

  // ── Filtered data ─────────────────────────────────────────────────────────
  const filteredMessages = useMemo(() =>
    messages.filter(m => {
      const matchSearch = m.subject?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || m.status === statusFilter;
      return matchSearch && matchStatus;
    }), [messages, search, statusFilter]);

  const filteredDms = useMemo(() =>
    directMessages.filter(m =>
      m.subject?.toLowerCase().includes(dmSearch.toLowerCase()) ||
      m.recipient_name?.toLowerCase().includes(dmSearch.toLowerCase()) ||
      m.recipient_email?.toLowerCase().includes(dmSearch.toLowerCase())
    ), [directMessages, dmSearch]);

  // ── Table columns ─────────────────────────────────────────────────────────
  const bulkColumns = useMemo(() => [
    { key: 'subject', header: 'Subject', cell: (i: BulkMessage) => <span className="font-semibold">{i.subject}</span> },
    { key: 'sendTo', header: 'Audience', cell: (i: BulkMessage) => i.sendTo?.join(', ') },
    { key: 'status', header: 'Status', cell: (i: BulkMessage) => (
      <div className="flex items-center gap-2">
        {i.status === 'sent' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
        {i.status === 'pending' && <Clock className="w-4 h-4 text-blue-500" />}
        {i.status === 'failed' && <AlertCircle className="w-4 h-4 text-red-500" />}
        <span className="capitalize">{i.status}</span>
      </div>
    )},
    { key: 'deliveryCount', header: 'Reached', cell: (i: BulkMessage) => `${i.deliveryCount ?? 0} users` },
    { key: 'createdAt', header: 'Sent At', cell: (i: BulkMessage) => new Date(i.createdAt).toLocaleString() },
    { key: 'actions', header: 'Actions', cell: (i: BulkMessage) => (
      <div className="flex gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600" onClick={() => { setSelectedMessage(i); setIsViewModalOpen(true); }}><Eye className="w-4 h-4" /></Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600" onClick={() => handleDeleteBulk(i.id)}><Trash2 className="w-4 h-4" /></Button>
      </div>
    )},
  ], [messages]);

  const dmColumns = useMemo(() => [
    { key: 'recipient', header: 'To', cell: (i: DirectMessage) => (
      <div>
        <div className="font-semibold text-sm">{i.recipient_name}</div>
        <div className="text-xs text-slate-400">{i.recipient_email}</div>
      </div>
    )},
    { key: 'subject', header: 'Subject', cell: (i: DirectMessage) => <span className="font-semibold">{i.subject}</span> },
    { key: 'status', header: 'Status', cell: (i: DirectMessage) => (
      <Badge className={i.status === 'read' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}>
        {i.status === 'read' ? '✓ Read' : '• Sent'}
      </Badge>
    )},
    { key: 'createdAt', header: 'Sent At', cell: (i: DirectMessage) => new Date(i.created_at).toLocaleString() },
    { key: 'actions', header: 'Actions', cell: (i: DirectMessage) => (
      <div className="flex gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600" onClick={() => { setSelectedDm(i); setIsViewDmOpen(true); }}><Eye className="w-4 h-4" /></Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600" onClick={() => handleDeleteDm(i.id)}><Trash2 className="w-4 h-4" /></Button>
      </div>
    )},
  ], [directMessages]);

  return (
    <div className="p-6 space-y-6 bg-blue-100 dark:bg-slate-950/50 min-h-screen">
      <div className="flex items-center gap-3 mb-2">
        <Bell className="w-6 h-6 text-blue-600" />
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase">Message Center</h1>
          <p className="text-xs text-muted-foreground">Send bulk broadcasts or direct messages to hotel admins</p>
        </div>
      </div>

      <Tabs defaultValue="direct">
        <TabsList className="bg-white border border-slate-200 rounded-xl p-1 h-auto">
          <TabsTrigger value="direct" className="rounded-lg px-6 font-bold text-sm data-[state=active]:bg-slate-900 data-[state=active]:text-white">
            <User className="w-4 h-4 mr-2" /> Direct Message
          </TabsTrigger>
          <TabsTrigger value="bulk" className="rounded-lg px-6 font-bold text-sm data-[state=active]:bg-slate-900 data-[state=active]:text-white">
            <Users className="w-4 h-4 mr-2" /> Bulk Broadcast
          </TabsTrigger>
        </TabsList>

        {/* ── DIRECT MESSAGE TAB ── */}
        <TabsContent value="direct" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 border-none shadow-xl bg-white/70 backdrop-blur-md">
              <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-500" />
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><User className="w-5 h-5 text-indigo-600" /> Send Direct Message</CardTitle>
                <CardDescription>Send a private message to a specific hotel admin.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSendDirect} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Select Recipient Admin *</label>
                    <Select value={selectedAdmin} onValueChange={setSelectedAdmin}>
                      <SelectTrigger className="h-11 bg-white border-slate-200">
                        <SelectValue placeholder="Choose a hotel admin..." />
                      </SelectTrigger>
                      <SelectContent>
                        {adminsList.length === 0
                          ? <SelectItem value="_none" disabled>No admins found</SelectItem>
                          : adminsList.map(a => (
                            <SelectItem key={a.id} value={a.id}>
                              <div className="flex flex-col">
                                <span className="font-semibold">{a.name}</span>
                                <span className="text-xs text-slate-400">{a.email} — {a.hotel_name}</span>
                              </div>
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <label className="text-sm font-semibold text-slate-700">Subject *</label>
                      <span className="text-xs text-slate-400">{dmSubject.length}/100</span>
                    </div>
                    <Input
                      placeholder="e.g. Important Update"
                      value={dmSubject}
                      onChange={e => setDmSubject(e.target.value.slice(0, 100))}
                      className="h-11 bg-white/50 border-slate-200"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <label className="text-sm font-semibold text-slate-700">Message *</label>
                      <span className="text-xs text-slate-400">{dmMessage.length}/500</span>
                    </div>
                    <Textarea
                      placeholder="Write your message here..."
                      value={dmMessage}
                      onChange={e => setDmMessage(e.target.value.slice(0, 500))}
                      rows={5}
                      className="bg-white/50 border-slate-200 resize-none"
                    />
                  </div>

                  <Button type="submit" disabled={isSendingDm || !selectedAdmin || !dmSubject || !dmMessage}
                    className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold shadow-lg">
                    {isSendingDm ? 'Sending...' : 'Send Direct Message'}
                    {!isSendingDm && <Send className="w-4 h-4 ml-2" />}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl bg-gradient-to-br from-slate-800 to-slate-900 text-white">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Info className="w-5 h-5 text-indigo-400" /> How it works</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-slate-300">
                <p>Select a hotel admin from the list, write your message, and send.</p>
                <div className="space-y-2 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Message stored in DB</div>
                  <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Recipient sees read/unread status</div>
                  <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Full history tracked</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Direct Message History */}
          <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md">
            <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2"><History className="w-5 h-5 text-slate-600" /> Direct Message History</CardTitle>
                <CardDescription>All direct messages you have sent</CardDescription>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input placeholder="Search messages..." value={dmSearch} onChange={e => setDmSearch(e.target.value)} className="pl-9 h-9 w-52 bg-white border-slate-200 rounded-lg" />
              </div>
            </CardHeader>
            <CardContent>
              {directLoading
                ? <div className="py-10 text-center text-slate-400">Loading...</div>
                : <DataTable columns={dmColumns} data={filteredDms} searchPlaceholder="Search..." />}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── BULK MESSAGE TAB ── */}
        <TabsContent value="bulk" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 border-none shadow-xl bg-white/70 backdrop-blur-md">
              <div className="h-2 bg-gradient-to-r from-blue-600 to-emerald-500" />
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><MessageSquare className="w-5 h-5 text-blue-600" /> New Broadcast</CardTitle>
                <CardDescription>Send bulk announcements to a targeted group.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSendBulk} className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-slate-700">Target Audience *</label>
                    <div className="grid grid-cols-2 gap-3">
                      {audiences.map(aud => (
                        <div key={aud} onClick={() => handleAudienceToggle(aud)}
                          className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${selectedAudiences.includes(aud) ? 'bg-blue-50 border-blue-200' : 'bg-white/50 border-slate-200 hover:border-blue-200'}`}>
                          <Checkbox checked={selectedAudiences.includes(aud)} className="pointer-events-none" />
                          <span className="text-sm font-medium text-slate-600">{aud}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <label className="text-sm font-semibold text-slate-700">Subject *</label>
                      <span className="text-xs text-slate-400">{subject.length}/60</span>
                    </div>
                    <Input placeholder="e.g. System Maintenance Notice" value={subject} onChange={e => setSubject(e.target.value.slice(0, 60))} className="h-11 bg-white/50 border-slate-200" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <label className="text-sm font-semibold text-slate-700">Message *</label>
                      <span className="text-xs text-slate-400">{message.length}/180</span>
                    </div>
                    <Textarea placeholder="Write your announcement here..." value={message} onChange={e => setMessage(e.target.value.slice(0, 180))} rows={4} className="bg-white/50 border-slate-200 resize-none" />
                  </div>

                  <Button type="submit" disabled={isSending || !subject || !message || selectedAudiences.length === 0}
                    className="w-full h-12 bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-700 hover:to-emerald-600 font-bold shadow-lg">
                    {isSending ? 'Broadcasting...' : 'Send Broadcast'}
                    {!isSending && <Send className="w-4 h-4 ml-2" />}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl bg-gradient-to-br from-slate-800 to-slate-900 text-white">
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Users className="w-5 h-5 text-blue-400" /> Delivery Channels</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-300">
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-400" /> Mobile Push Notification</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400" /> Email Newsletter</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-400" /> SMS (Global)</div>
              </CardContent>
            </Card>
          </div>

          {/* Bulk History */}
          <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md">
            <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2"><History className="w-5 h-5 text-slate-600" /> Broadcast History</CardTitle>
                <CardDescription>Track delivery status of your broadcasts</CardDescription>
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9 w-48 bg-white border-slate-200 rounded-lg" />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-9 w-32 bg-white border-slate-200 rounded-lg"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="sent">Sent</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {bulkLoading
                ? <div className="py-10 text-center text-slate-400">Loading...</div>
                : <DataTable columns={bulkColumns} data={filteredMessages} searchPlaceholder="Search broadcasts..." />}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* View Direct Message Modal */}
      <ModalForm open={isViewDmOpen} onOpenChange={setIsViewDmOpen} title="Message Details"
        description="Direct message content" onSubmit={() => setIsViewDmOpen(false)} submitLabel="Close">
        {selectedDm && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-xs font-bold text-slate-500 uppercase">To</label><p className="font-semibold">{selectedDm.recipient_name}</p><p className="text-xs text-slate-400">{selectedDm.recipient_email}</p></div>
              <div><label className="text-xs font-bold text-slate-500 uppercase">Sent At</label><p className="text-sm">{new Date(selectedDm.created_at).toLocaleString()}</p></div>
            </div>
            <div><label className="text-xs font-bold text-slate-500 uppercase">Subject</label><p className="font-semibold mt-1">{selectedDm.subject}</p></div>
            <div><label className="text-xs font-bold text-slate-500 uppercase">Message</label>
              <div className="p-3 bg-slate-50 rounded-lg border text-sm mt-1">{selectedDm.message}</div>
            </div>
            <div><label className="text-xs font-bold text-slate-500 uppercase">Status</label>
              <Badge className={`mt-1 ${selectedDm.status === 'read' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                {selectedDm.status === 'read' ? '✓ Read' : '• Sent'}
              </Badge>
            </div>
          </div>
        )}
      </ModalForm>

      {/* View Bulk Message Modal */}
      <ModalForm open={isViewModalOpen} onOpenChange={setIsViewModalOpen} title="Broadcast Details"
        description="Bulk message content" onSubmit={() => setIsViewModalOpen(false)} submitLabel="Close">
        {selectedMessage && (
          <div className="space-y-4">
            <div><label className="text-xs font-bold text-slate-500 uppercase">Subject</label><p className="font-semibold mt-1">{selectedMessage.subject}</p></div>
            <div><label className="text-xs font-bold text-slate-500 uppercase">Content</label>
              <div className="p-3 bg-slate-50 rounded-lg border text-sm mt-1">{selectedMessage.message}</div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-xs font-bold text-slate-500 uppercase">Audience</label>
                <div className="flex flex-wrap gap-1 mt-1">{selectedMessage.sendTo?.map(a => <Badge key={a} variant="secondary" className="text-xs">{a}</Badge>)}</div>
              </div>
              <div><label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                <Badge className={`mt-1 ${selectedMessage.status === 'sent' ? 'bg-emerald-500 text-white' : 'bg-slate-200'}`}>{selectedMessage.status}</Badge>
              </div>
            </div>
          </div>
        )}
      </ModalForm>
    </div>
  );
};

export default SendMessage;
