import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  Bell, Send, History, CheckCircle2, Clock, 
  AlertCircle, Users, MessageSquare, Info 
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getMessageHistory, sendMessage } from '@/services/bulkMessageService';
import { BulkMessage } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';

const SendMessage = () => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<BulkMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  // Form State
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [selectedAudiences, setSelectedAudiences] = useState<string[]>([]);

  const audiences = ['All Guests', 'Current In-House Guests', 'Staff Members', 'Management Team'];

  useEffect(() => {
    const fetchHistory = async () => {
      const history = await getMessageHistory();
      setMessages(history);
      setLoading(false);
    };
    fetchHistory();
  }, []);

  const handleAudienceToggle = (aud: string) => {
    setSelectedAudiences(prev => 
      prev.includes(aud) ? prev.filter(a => a !== aud) : [...prev, aud]
    );
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message || selectedAudiences.length === 0) {
      toast({ title: "Validation Error", description: "Please fill in all fields and select an audience", variant: "destructive" });
      return;
    }
    setIsSending(true);
    try {
      const newMsg = await sendMessage({ subject, message, sendTo: selectedAudiences });
      setMessages(prev => [newMsg, ...prev]);
      setSubject('');
      setMessage('');
      setSelectedAudiences([]);
      toast({ title: "Sent!", description: "Your announcement has been broadcasted successfully." });
    } finally {
      setIsSending(false);
    }
  };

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
    { key: 'createdAt', header: 'Timestamp', cell: (item: BulkMessage) => new Date(item.createdAt).toLocaleString() }
  ], []);

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 space-y-6 bg-slate-50/50 min-h-screen">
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
            <form onSubmit={handleSendMessage} className="space-y-6">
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
                      <Checkbox checked={selectedAudiences.includes(aud)} />
                      <span className="text-sm font-medium text-slate-600">{aud}</span>
                    </div>
                  ))}
                </div>
              </div>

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
                  type="submit" 
                  disabled={isSending}
                  className="w-full h-12 text-lg bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-700 hover:to-emerald-600 shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
                >
                  {isSending ? 'Broadcasting...' : 'Send Broadcast Message'}
                  {!isSending && <Send className="w-5 h-5 ml-2" />}
                </Button>
              </div>
            </form>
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
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-slate-600" /> Recent Message History
            </CardTitle>
            <CardDescription>Track the delivery status and reach of your sent announcements</CardDescription>
          </div>
          <Button variant="outline" size="sm" className="bg-white/50">
            View Analytics
          </Button>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={columns}
            data={messages}
            searchPlaceholder="Search message history..."
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default SendMessage;
