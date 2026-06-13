import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/stores/authStore";

const Notifications = () => {
  const { toast } = useToast();
  const { user } = useAuthStore();
  
  // View State
  const [activeView, setActiveView] = useState<'compose' | 'history'>('compose');
  
  // Data State
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Form State
  const [sendTo, setSendTo] = useState('all');
  const [heading, setHeading] = useState('');
  const [message, setMessage] = useState('');

  // API Config
  const token = localStorage.getItem("auth-token");
  const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
  const isSuperAdmin = user?.role === "super_admin";
  const apiUrl = isSuperAdmin
    ? `${BASE_URL}/api/superadmin/notifications/`
    : `${BASE_URL}/api/notifications/`;
    
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Token ${token}`,
  };

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl, { method: "GET", headers });
      const data = await res.json();
      if (Array.isArray(data)) {
        setNotifications(data);
      } else if (Array.isArray(data?.data)) {
        setNotifications(data.data);
      } else if (Array.isArray(data?.results)) {
        setNotifications(data.results);
      } else {
        setNotifications([]);
      }
    } catch (err) {
      console.error("Error fetching notifications", err);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!heading || !message) {
      toast({ 
        title: "Error", 
        description: "Please fill all required fields.", 
        variant: "destructive" 
      });
      return;
    }

    const payload = {
      is_deleted: false,
      title: heading,
      message: message,
      level: "info",
      is_read: false,
      created_by: user?.id,
      updated_by: user?.id,
      user: user?.id, // Default assignment based on existing backend structure
    };

    try {
      let endpoint = apiUrl;
      if (sendTo === 'all' && isSuperAdmin) {
        endpoint = `${apiUrl}notify_all_owners/`;
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to send");

      toast({
        title: "Message Sent",
        description: "Your notification has been sent successfully.",
      });
      
      setHeading('');
      setMessage('');
      setSendTo('all');
      fetchNotifications();
      setActiveView('history');

    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: "Failed to broadcast notification.",
        variant: "destructive"
      });
    }
  };

  const formatDate = (isoString: string) => {
    if (!isoString) return '-';
    const date = new Date(isoString);
    return date.toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="p-6 max-w-5xl mx-auto font-sans text-foreground animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground mb-2">Notifications</h1>
        <hr className="border-border" />
      </div>

      {/* Top Actions */}
      <div className="mb-6 flex gap-3">
        {activeView === 'compose' ? (
          <Button 
            variant="outline" 
            onClick={() => setActiveView('history')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 border-border rounded shadow-sm"
          >
            View History
          </Button>
        ) : (
          <Button 
            variant="outline" 
            onClick={() => setActiveView('compose')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 border-border rounded shadow-sm"
          >
            ← Back to Compose
          </Button>
        )}
      </div>

      {/* Compose View */}
      {activeView === 'compose' && (
        <div className="bg-card border border-border rounded-md p-6 max-w-2xl shadow-sm">
          <form onSubmit={handleSendMessage} className="space-y-5 text-left">
            
            {/* Send To Dropdown */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Send To
              </label>
              <select 
                value={sendTo}
                onChange={(e) => setSendTo(e.target.value)}
                className="w-full h-10 px-3 py-2 rounded-md border border-border bg-card text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">Send To All</option>
                <option value="hotels">All Hotels</option>
                <option value="staff">All Staff</option>
                <option value="admins">Admins</option>
                <option value="managers">Managers</option>
                <option value="receptionists">Receptionists</option>
              </select>
            </div>

            {/* Heading Input */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Heading Message (30 Character max)
              </label>
              <Input 
                placeholder="Enter heading..." 
                value={heading}
                onChange={(e) => {
                  if (e.target.value.length <= 30) setHeading(e.target.value);
                }}
                className="border-border rounded-md shadow-sm h-10 focus-visible:ring-1 focus-visible:ring-blue-500 focus-visible:border-blue-500" 
                required 
              />
              <p className="text-xs text-muted-foreground mt-1">
                Character Count: {heading.length}/30
              </p>
            </div>

            {/* Message Textarea */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Message (Max 180 Characters)
              </label>
              <Textarea 
                placeholder="Enter your message..." 
                value={message}
                onChange={(e) => {
                  if (e.target.value.length <= 180) setMessage(e.target.value);
                }}
                className="min-h-[120px] border-border rounded-md shadow-sm focus-visible:ring-1 focus-visible:ring-blue-500 focus-visible:border-blue-500 resize-none" 
                required 
              />
              <p className="text-xs text-muted-foreground mt-1">
                Character Count: {message.length}/180
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <Button 
                type="submit" 
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-md px-6 py-2 shadow-sm font-medium"
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Message'}
              </Button>
            </div>

          </form>
        </div>
      )}

      {/* History View */}
      {activeView === 'history' && (
        <div className="bg-card border border-border rounded-md shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-700 border-r border-border w-48">Date</th>
                <th className="px-4 py-3 font-semibold text-slate-700 border-r border-border w-1/3">Heading</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading && notifications.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">Loading history...</td>
                </tr>
              ) : notifications.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">No notifications found in history.</td>
                </tr>
              ) : (
                notifications.map((n) => (
                  <tr key={n.id} className="hover:bg-muted">
                    <td className="px-4 py-3 border-r border-border text-slate-600 whitespace-nowrap">
                      {formatDate(n.created_at)}
                    </td>
                    <td className="px-4 py-3 border-r border-border font-medium text-foreground">
                      {n.title}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {n.message}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};

export default Notifications;
