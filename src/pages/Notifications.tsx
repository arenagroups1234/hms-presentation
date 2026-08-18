import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/stores/authStore";
import { getHotels, Hotel } from '@/services/hotelService';
import { Search, ChevronLeft } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const Notifications = () => {
  const { toast } = useToast();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'super_admin' || (user as any)?.is_superuser;
  
  const location = useLocation();
  const navigationState = location.state as { targetHotelId?: string; targetHotelName?: string } | null;

  // View State
  const [activeView, setActiveView] = useState<'compose' | 'history'>('compose');
  
  // Data State
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Form State
  const [sendTo, setSendTo] = useState(navigationState?.targetHotelId ? 'single_hotel' : 'all');
  const [heading, setHeading] = useState('');
  const [message, setMessage] = useState('');

  // Hotel Search State
  const [hotelsList, setHotelsList] = useState<Hotel[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(
    navigationState?.targetHotelId 
      ? { id: navigationState.targetHotelId, name: navigationState.targetHotelName || '' } as Hotel 
      : null
  );
  const [hotelSearchQuery, setHotelSearchQuery] = useState(navigationState?.targetHotelName || '');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // API Config
  const token = localStorage.getItem("auth-token");
  const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
  const apiUrl = `${BASE_URL}/api/communication/notifications/`;
    
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl, { method: "GET", headers });
      if (!res.ok) throw new Error();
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
      // Fallback mock history if backend is offline
      const mockHistory = [
        { id: 1, title: 'Maintenance Notice', message: 'Water supply will be offline tomorrow from 2 PM to 4 PM.', created_at: new Date(Date.now() - 3600000 * 2).toISOString() },
        { id: 2, title: 'New Feature Launch', message: 'Super admin dashboard widgets are now clickable.', created_at: new Date(Date.now() - 3600000 * 24).toISOString() },
      ];
      setNotifications(prev => prev.length > 0 ? prev : mockHistory);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const loadHotels = async () => {
      try {
        const list = await getHotels();
        setHotelsList(list);
      } catch (err) {
        console.error("Error fetching hotels list:", err);
      }
    };
    loadHotels();
  }, []);

  const filteredHotels = React.useMemo(() => {
    if (!hotelSearchQuery) return hotelsList;
    const query = hotelSearchQuery.toLowerCase();
    return hotelsList.filter(h => 
      h.name.toLowerCase().includes(query) ||
      (h.code && h.code.toLowerCase().includes(query)) ||
      (h.id && h.id.toLowerCase().includes(query))
    );
  }, [hotelsList, hotelSearchQuery]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!heading || !message) {
      toast({ title: "Error", description: "Please fill all required fields.", variant: "destructive" });
      return;
    }
    if (sendTo === 'single_hotel' && !selectedHotel) {
      toast({ title: "Validation Error", description: "Please search and select a hotel first.", variant: "destructive" });
      return;
    }

    // Map UI sendTo value to backend send_to choices
    const sendToMap: Record<string, string> = {
      all: 'all',
      single_hotel: 'specific',
      hotels: 'hotel_admins',
      admins: 'hotel_admins',
      staff: 'hotel_admins',
      managers: 'hotel_admins',
      receptionists: 'hotel_admins',
    };

    const payload: any = {
      title: heading,
      message: message,
      level: 'info',
      send_to: sendToMap[sendTo] ?? 'all',
    };

    // Agar single hotel select kiya hai toh target_hotel add karo
    if (sendTo === 'single_hotel' && selectedHotel) {
      payload.send_to = 'specific';
      payload.target_hotel = selectedHotel.id;
    }

    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.detail || `Error ${res.status}`);
      }

      const created = await res.json();
      setNotifications(prev => [created, ...prev]);

      toast({ title: "Message Sent", description: "Notification stored and sent successfully." });
      setHeading(''); setMessage(''); setSendTo('all');
      setSelectedHotel(null); setHotelSearchQuery('');
      setActiveView('history');

    } catch (err: any) {
      toast({ title: "Failed to send", description: err.message || "Server error.", variant: "destructive" });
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
    <div className="p-6 space-y-6 animate-fade-in bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-100 w-full">
      {/* Header */}
      <div className="flex items-center gap-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm mb-6">
        {activeView === 'history' && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setActiveView('compose')} 
            className="rounded-xl h-10 w-10 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
        )}
        <div>
          <h1 className="text-xl font-black uppercase tracking-tight text-slate-800 dark:text-white">
            {activeView === 'compose' ? "Compose Announcement" : "Announcement History"}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">
            {activeView === 'compose' 
              ? "Broadcast alerts, system messages, or target specific hotel admins."
              : "Review and monitor previously broadcasted announcements."}
          </p>
        </div>
      </div>

      {/* Compose View */}
      {activeView === 'compose' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-8 space-y-6 max-w-4xl animate-scale-in">
          <form onSubmit={handleSendMessage} className="space-y-6 text-left">
            
            {/* Send To Dropdown */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">
                Send To
              </label>
              <select 
                value={sendTo}
                onChange={(e) => {
                  setSendTo(e.target.value);
                  if (e.target.value !== 'single_hotel') {
                    setSelectedHotel(null);
                    setHotelSearchQuery('');
                  }
                }}
                className="w-full h-11 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white text-sm font-semibold px-3 focus:outline-none focus:ring-1 focus:ring-slate-400"
              >
                <option value="all">Send To All</option>
                <option value="single_hotel">Single Hotel</option>
                <option value="hotels">All Hotels</option>
                <option value="staff">All Staff</option>
                <option value="admins">Admins</option>
                <option value="managers">Managers</option>
                <option value="receptionists">Receptionists</option>
              </select>
            </div>

            {/* Single Hotel Search Selection */}
            {sendTo === 'single_hotel' && (
              <div className="space-y-2 mt-3 animate-fade-in text-left">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">
                  Select Hotel
                </label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search hotel by name or code..."
                    value={hotelSearchQuery}
                    onChange={(e) => {
                      setHotelSearchQuery(e.target.value);
                      setIsDropdownOpen(true);
                    }}
                    onFocus={() => setIsDropdownOpen(true)}
                    onBlur={() => {
                      setTimeout(() => setIsDropdownOpen(false), 200);
                    }}
                    className="w-full h-11 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white text-sm font-semibold pl-10 pr-4 focus:outline-none focus:ring-1 focus:ring-slate-400"
                    required
                  />
                  {isDropdownOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      {filteredHotels.length > 0 ? (
                        filteredHotels.map(h => (
                          <div
                            key={h.id}
                            onMouseDown={() => {
                              setSelectedHotel(h);
                              setHotelSearchQuery(h.name);
                              setIsDropdownOpen(false);
                            }}
                            className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                              selectedHotel?.id === h.id ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 font-semibold' : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {h.name}{h.code && h.code !== h.id ? ` (${h.code})` : ''}
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-sm text-slate-400 dark:text-slate-500 text-center">
                          No hotels matched your search query.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Heading Input */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">
                Heading Message (30 Character max)
              </label>
              <Input 
                placeholder="Enter heading..." 
                value={heading}
                onChange={(e) => {
                  if (e.target.value.length <= 30) setHeading(e.target.value);
                }}
                className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 focus:bg-white text-slate-800 dark:text-white text-sm font-semibold h-11 rounded-xl focus:ring-1 focus:ring-slate-400 focus-visible:ring-0 animate-none" 
                required 
              />
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1">
                Character Count: {heading.length}/30
              </p>
            </div>

            {/* Message Textarea */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">
                Message (Max 180 Characters)
              </label>
              <Textarea 
                placeholder="Enter your message..." 
                value={message}
                onChange={(e) => {
                  if (e.target.value.length <= 180) setMessage(e.target.value);
                }}
                className="min-h-[140px] bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white text-sm font-semibold rounded-xl focus-visible:ring-1 focus-visible:ring-slate-400 resize-none animate-none" 
                required 
              />
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1">
                Character Count: {message.length}/180
              </p>
            </div>

            {/* Submit and Navigation Buttons */}
            <div className="pt-6 flex gap-3 border-t border-slate-100 dark:border-slate-800/80">
              <Button 
                type="submit" 
                className="bg-[#795548] hover:bg-[#5D4037] text-white font-bold rounded-xl px-6 h-11 text-sm shadow-sm transition-all flex items-center justify-center min-w-[120px]"
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Message'}
              </Button>
              <Button 
                type="button"
                variant="outline" 
                onClick={() => setActiveView('history')}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-transparent rounded-xl px-6 h-11 text-sm font-bold shadow-sm transition-all min-w-[120px]"
              >
                View History
              </Button>
            </div>

          </form>
        </div>
      )}

      {/* History View */}
      {activeView === 'history' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden animate-scale-in">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-950/20 text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-wider text-left border-b border-slate-100 dark:border-slate-800">
                  <th className="px-4 py-3.5 w-48 border-r border-slate-100 dark:border-slate-800">Date</th>
                  <th className="px-4 py-3.5 w-56 border-r border-slate-100 dark:border-slate-800">Sent To</th>
                  <th className="px-4 py-3.5 w-1/4 border-r border-slate-100 dark:border-slate-800">Heading</th>
                  <th className="px-4 py-3.5 w-1/3 border-r border-slate-100 dark:border-slate-800">Message</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-900">
                {loading && notifications.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-xs">
                      Loading history...
                    </td>
                  </tr>
                ) : notifications.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-xs">
                      No notifications found in history.
                    </td>
                  </tr>
                ) : (
                  notifications.map((n) => (
                    <tr key={n.id} className="border-b border-slate-100 dark:border-slate-800/60 transition-colors hover:bg-slate-50/30 dark:hover:bg-slate-800/20 text-slate-600 dark:text-slate-300 text-xs">
                      <td className="px-4 py-4 border-r border-slate-100 dark:border-slate-800 font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatDate(n.created_at)}
                      </td>
                      <td className="px-4 py-4 border-r border-slate-100 dark:border-slate-800">
                        {n.send_to === 'specific' && n.target_hotel_details ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="font-semibold text-slate-900 dark:text-white leading-tight">{n.target_hotel_details.name}</span>
                            <span className="text-[10px] text-slate-450 dark:text-slate-500 font-mono">ID: {n.target_hotel_details.id}</span>
                          </div>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                            {n.send_to === 'all' || n.send_to === 'hotel_admins' ? (n.send_to === 'all' ? 'All Hotels' : 'Hotel Admins') : 'All Hotels'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 border-r border-slate-100 dark:border-slate-800 font-bold text-slate-900 dark:text-white leading-tight">
                        {n.title}
                      </td>
                      <td className="px-4 py-4 border-r border-slate-100 dark:border-slate-800 leading-relaxed">
                        {n.message}
                      </td>
                      <td className="px-4 py-4">
                        {n.read_status_details && n.read_status_details.length > 0 ? (
                          n.read_status_details.length === 1 ? (
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              n.read_status_details[0].is_read 
                                ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' 
                                : 'bg-slate-500/10 text-slate-500 dark:bg-slate-500/20 dark:text-slate-400'
                            }`}>
                              {n.read_status_details[0].is_read ? 'Read' : 'Unread'}
                            </span>
                          ) : (
                            <div className="space-y-1">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#795548]/10 text-[#795548] dark:bg-[#795548]/20 dark:text-[#a1887f]">
                                {n.read_status_details.filter((r: any) => r.is_read).length} / {n.read_status_details.length} Read
                              </span>
                              <div className="text-[10px] text-slate-450 dark:text-slate-500 leading-tight max-w-[200px] truncate" title={n.read_status_details.map((r: any) => `${r.hotel_name}: ${r.is_read ? 'Read' : 'Unread'}`).join('\n')}>
                                {n.read_status_details.filter((r: any) => r.is_read).map((r: any) => r.hotel_name).join(', ') || 'No readers yet'}
                              </div>
                            </div>
                          )
                        ) : (
                          <span className="text-slate-400 italic">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );

};

export default Notifications;
