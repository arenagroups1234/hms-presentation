import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  Bell, Send, History, CheckCircle2, Clock, 
  AlertCircle, Users, MessageSquare, Info,
  Filter, Download, Search, Trash2, Edit2, Eye, MoreVertical
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getMessageHistory, sendMessage, deleteMessage, updateMessage } from '@/services/bulkMessageService';
import { BulkMessage } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ModalForm } from '@/components/common/ModalForm';
import { getHotels, Hotel } from '@/services/hotelService';

const SendMessage = () => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<BulkMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  // Form State
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [selectedAudiences, setSelectedAudiences] = useState<string[]>([]);

  // Hotel Search Selection State
  const [hotelsList, setHotelsList] = useState<Hotel[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [hotelSearchQuery, setHotelSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Filter & Search State
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Edit/View State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<BulkMessage | null>(null);

  const audiences = ['All Guests', 'Current In-House Guests', 'Staff Members', 'Management Team', 'Single Hotel'];

  useEffect(() => {
    const initData = async () => {
      try {
        const [history, hotelsData] = await Promise.all([
          getMessageHistory(),
          getHotels()
        ]);
        setMessages(history);
        setHotelsList(hotelsData);
      } catch (error) {
        console.error(error);
        toast({ title: "Error", description: "Failed to initialize broadcast data.", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, [toast]);

  const handleAudienceToggle = (aud: string) => {
    setSelectedAudiences(prev => {
      const isAudSelected = prev.includes(aud);
      if (isAudSelected) {
        if (aud === 'Single Hotel') {
          setSelectedHotel(null);
          setHotelSearchQuery('');
        }
        return prev.filter(a => a !== aud);
      } else {
        return [...prev, aud];
      }
    });
  };

  const filteredHotels = useMemo(() => {
    if (!hotelSearchQuery) return hotelsList;
    return hotelsList.filter(h => 
      h.name.toLowerCase().includes(hotelSearchQuery.toLowerCase()) ||
      (h.id && h.id.toLowerCase().includes(hotelSearchQuery.toLowerCase()))
    );
  }, [hotelsList, hotelSearchQuery]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message || selectedAudiences.length === 0) {
      toast({ title: "Validation Error", description: "Please fill in all fields and select an audience", variant: "destructive" });
      return;
    }
    if (selectedAudiences.includes('Single Hotel') && !selectedHotel) {
      toast({ title: "Validation Error", description: "Please search and select a hotel first", variant: "destructive" });
      return;
    }
    setIsSending(true);
    try {
      const finalAudiences = selectedAudiences.map(aud => 
        aud === 'Single Hotel' && selectedHotel 
          ? `Single Hotel (${selectedHotel.name})` 
          : aud
      );
      const newMsg = await sendMessage({ subject, message, sendTo: finalAudiences });
      setMessages(prev => [newMsg, ...prev]);
      setSubject('');
      setMessage('');
      setSelectedAudiences([]);
      setSelectedHotel(null);
      setHotelSearchQuery('');
      toast({ title: "Sent!", description: "Your announcement has been broadcasted successfully." });
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteMessage(id);
    setMessages(prev => prev.filter(m => m.id !== id));
    toast({ title: "Message Deleted", description: "The message has been removed from history." });
  };

  const handleEditSubmit = async () => {
    if (!selectedMessage) return;
    setIsSending(true);
    try {
      const updated = await updateMessage(selectedMessage.id, selectedMessage);
      setMessages(prev => prev.map(m => m.id === updated.id ? updated : m));
      setIsEditModalOpen(false);
      toast({ title: "Message Updated", description: "The message has been successfully updated." });
    } finally {
      setIsSending(false);
    }
  };

  const handleExport = () => {
    if (filteredMessages.length === 0) {
      toast({ title: "No data to export", variant: "destructive" });
      return;
    }
    const headers = ['Message ID', 'Subject', 'Audience', 'Status', 'Reached', 'Timestamp'];
    const csvContent = [
      headers.join(','),
      ...filteredMessages.map(m => [
        m.id,
        `"${m.subject.replace(/"/g, '""')}"`,
        `"${m.sendTo.join(', ')}"`,
        m.status,
        m.deliveryCount,
        new Date(m.createdAt).toLocaleString()
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Messages_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Export Successful", description: "Message history downloaded as CSV." });
  };

  const filteredMessages = useMemo(() => {
    return messages.filter(m => {
      const matchesSearch = m.subject.toLowerCase().includes(search.toLowerCase()) || m.id.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [messages, search, statusFilter]);

  const columns = useMemo(() => [
    { key: 'subject', header: 'Subject', cell: (item: BulkMessage) => item.subject },
    { 
      key: 'sendTo', 
      header: 'Audience',
      cell: (item: BulkMessage) => item.sendTo.join(', ')
    },
    { 
      key: 'status', 
      header: 'Status',
      cell: (item: BulkMessage) => (
        <div className="flex items-center gap-2">
          {item.status === 'sent' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
          {item.status === 'pending' && <Clock className="w-4 h-4 text-blue-500" />}
          {item.status === 'failed' && <AlertCircle className="w-4 h-4 text-red-500" />}
          <span className="capitalize">{item.status}</span>
        </div>
      )
    },
    { key: 'deliveryCount', header: 'Reached', cell: (item: BulkMessage) => `${item.deliveryCount} users` },
    { key: 'createdAt', header: 'Timestamp', cell: (item: BulkMessage) => new Date(item.createdAt).toLocaleString() },
    {
      key: 'actions',
      header: 'Actions',
      cell: (item: BulkMessage) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50" onClick={() => { setSelectedMessage(item); setIsViewModalOpen(true); }}>
            <Eye className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-indigo-600 hover:bg-indigo-50" onClick={() => { setSelectedMessage(item); setIsEditModalOpen(true); }}>
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50" onClick={() => handleDelete(item.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ], []);

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 space-y-6 bg-blue-100 dark:bg-slate-950/50 min-h-screen">
      <PageHeader 
        title="Broadcast Center" 
        description="Send bulk announcements via Push Notifications, SMS, and Email"
        icon={Bell}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-blue-600 to-emerald-500" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" /> New Announcement
            </CardTitle>
            <CardDescription>Compose your message and target the right audience.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-700">Target Audience</label>
                <div className="grid grid-cols-2 gap-3">
                  {audiences.map(aud => (
                    <div 
                      key={aud}
                      onClick={() => handleAudienceToggle(aud)}
                      className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedAudiences.includes(aud) 
                        ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-100' 
                        : 'bg-white/50 border-slate-200 hover:border-blue-200'
                      }`}
                    >
                      <Checkbox 
                        checked={selectedAudiences.includes(aud)} 
                        className="pointer-events-none"
                      />
                      <span className="text-sm font-medium text-slate-600">{aud}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Single Hotel Search Selection */}
              {selectedAudiences.includes('Single Hotel') && (
                <div className="space-y-2 mt-4 animate-fade-in">
                  <label className="text-sm font-medium text-slate-700">Select Target Hotel</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Input
                      placeholder="Search hotel by name or code..."
                      value={hotelSearchQuery}
                      onChange={(e) => {
                        setHotelSearchQuery(e.target.value);
                        setIsDropdownOpen(true);
                      }}
                      onFocus={() => setIsDropdownOpen(true)}
                      onBlur={() => {
                        // Delay closing the dropdown to allow click events to register
                        setTimeout(() => setIsDropdownOpen(false), 200);
                      }}
                      className="pl-9 h-10 bg-white/50 border-slate-200 focus:border-blue-500 rounded-lg shadow-sm"
                    />
                    {isDropdownOpen && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {filteredHotels.length > 0 ? (
                          filteredHotels.map(h => (
                            <div
                              key={h.id}
                              onMouseDown={() => {
                                setSelectedHotel(h);
                                setHotelSearchQuery(h.name);
                                setIsDropdownOpen(false);
                              }}
                              className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-slate-50 transition-colors ${
                                selectedHotel?.id === h.id ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-700'
                              }`}
                            >
                              {h.name} {h.id ? `(${h.id})` : ''}
                            </div>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-sm text-slate-400 text-center">
                            No hotels matched your search query.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-700">Subject</label>
                  <span className="text-[10px] text-slate-400 font-mono">{subject.length}/60</span>
                </div>
                <Input 
                  placeholder="e.g., Happy Holidays or Maintenance Alert" 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value.slice(0, 60))}
                  className="bg-white/50 border-slate-200 focus:border-blue-500 h-12"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-700">Message Content</label>
                  <span className={`text-[10px] font-mono ${message.length > 180 ? 'text-red-500' : 'text-slate-400'}`}>
                    {message.length}/180
                  </span>
                </div>
                <Textarea 
                  placeholder="Write your announcement here..." 
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, 200))}
                  rows={4}
                  className="bg-white/50 border-slate-200 focus:border-blue-500 resize-none text-lg"
                />
                <p className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Info className="w-3 h-3" /> Messages over 160 characters may be split across multiple SMS.
                </p>
              </div>

              <div className="pt-2">
                <Button 
                  onClick={handleSendMessage}
                  disabled={isSending || !subject || !message || selectedAudiences.length === 0}
                  className="w-full h-12 text-lg bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-700 hover:to-emerald-600 shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
                >
                  {isSending ? 'Broadcasting...' : 'Send Broadcast Message'}
                  {!isSending && <Send className="w-5 h-5 ml-2" />}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-none shadow-xl bg-gradient-to-br from-slate-800 to-slate-900 text-white">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-400" /> Potential Reach
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-white/10">
                <span className="text-sm text-slate-400">Total Guests</span>
                <span className="font-bold">1,240</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/10">
                <span className="text-sm text-slate-400">In-House</span>
                <span className="font-bold">156</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-slate-400">Staff</span>
                <span className="font-bold">45</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-white/80 backdrop-blur-md p-6">
            <h4 className="font-bold text-slate-800 mb-2">Delivery Channels</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-500 shadow-sm shadow-blue-200" />
                <span className="text-sm text-slate-600">Mobile Push Notification</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200" />
                <span className="text-sm text-slate-600">Email Newsletters</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-orange-500 shadow-sm shadow-orange-200" />
                <span className="text-sm text-slate-600">Standard SMS (Global)</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md">
        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-slate-600" /> Recent Message History
            </CardTitle>
            <CardDescription>Track the delivery status and reach of your sent announcements</CardDescription>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search messages..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9 w-48 bg-white border-slate-200 rounded-lg shadow-sm"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 w-32 bg-white border-slate-200 rounded-lg shadow-sm">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="bg-white border-slate-200 h-9" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" /> Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={columns}
            data={filteredMessages}
            searchPlaceholder="Search message history..."
          />
        </CardContent>
      </Card>

      <ModalForm
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        title="Edit Message"
        description="Update your broadcast message details."
        onSubmit={handleEditSubmit}
        submitLabel="Save Changes"
        isLoading={isSending}
      >
        {selectedMessage && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <Input 
                value={selectedMessage.subject}
                onChange={(e) => setSelectedMessage({ ...selectedMessage, subject: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Message</label>
              <Textarea 
                value={selectedMessage.message}
                onChange={(e) => setSelectedMessage({ ...selectedMessage, message: e.target.value })}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select 
                value={selectedMessage.status} 
                onValueChange={(val: any) => setSelectedMessage({ ...selectedMessage, status: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </ModalForm>

      <ModalForm
        open={isViewModalOpen}
        onOpenChange={setIsViewModalOpen}
        title="Message Details"
        description="View complete message information"
        onSubmit={() => setIsViewModalOpen(false)}
        submitLabel="Close"
      >
        {selectedMessage && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Message ID</label>
                <p className="font-mono text-sm">{selectedMessage.id}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Created At</label>
                <p className="text-sm">{new Date(selectedMessage.createdAt).toLocaleString()}</p>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase">Subject</label>
              <p className="font-semibold">{selectedMessage.subject}</p>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase">Content</label>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm mt-1">
                {selectedMessage.message}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Audience</label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedMessage.sendTo.map(aud => (
                    <Badge key={aud} variant="secondary" className="text-[10px]">{aud}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                <div className="mt-1">
                  <Badge className={
                    selectedMessage.status === 'sent' ? 'bg-emerald-500 text-white' : 
                    selectedMessage.status === 'pending' ? 'bg-blue-500 text-white' : 'bg-red-500 text-white'
                  }>
                    {selectedMessage.status.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        )}
      </ModalForm>
    </div>
  );
};

export default SendMessage;
