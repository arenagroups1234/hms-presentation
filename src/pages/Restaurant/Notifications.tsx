import { useEffect, useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import {
  ShoppingCart,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Info,
  Clock,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function RestaurantNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [viewModal, setViewModal] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Get user data from local storage
  const authData = localStorage.getItem("hotel-auth-storage");
  let user = null;
  if (authData) {
    try {
      const parsed = JSON.parse(authData);
      user = parsed?.state?.user;
    } catch (err) {
      console.error("Error parsing auth data", err);
    }
  }
  const isSuperAdmin = user?.role === "super_admin";

  const token = localStorage.getItem("auth-token");
  const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

  const apiUrl = `${BASE_URL}/api/communication/notifications/`;

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const formatDate = (isoString: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${hours}:${minutes}, ${day}-${month}-${year}`;
  };

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}`, {
        method: "GET",
        headers,
      });
      const data = await res.ok ? await res.json() : null;
      if (data) {
        let list = [];
        if (Array.isArray(data)) {
          list = data;
        } else if (Array.isArray(data?.data)) {
          list = data.data;
        } else if (Array.isArray(data?.results)) {
          list = data.results;
        } else {
          list = [];
        }
        if (isSuperAdmin && user) {
          list = list.filter((n: any) => String(n.created_by) !== String(user.id) && n.created_by_name !== user.name);
        }
        setNotifications(list);
      } else {
        throw new Error();
      }
    } catch (err) {
      console.error("Error fetching notifications, loading from local storage:", err);
      const localNotifs = localStorage.getItem('hms-notifications');
      if (localNotifs) {
        let notifs = JSON.parse(localNotifs);
        const userHotelId = user?.hotelId || localStorage.getItem('active-branch-id') || 'hotel-1';
        if (isSuperAdmin) {
          if (user) {
            notifs = notifs.filter((n: any) => String(n.created_by) !== String(user.id) && n.created_by_name !== user.name);
          }
          setNotifications(notifs);
        } else {
          setNotifications(notifs.filter((n: any) => !n.hotelId || n.hotelId === userHotelId));
        }
      } else {
        const defaultNotifs = [
          { id: '1', title: 'System Update', message: 'The HMS grid has been updated to version 2.4.', level: 'info', is_read: false, created_at: new Date().toISOString(), hotelId: 'hotel-1', type: 'info' },
          { id: '2', title: 'New Booking', message: 'A new reservation has been confirmed for Grand Palace.', level: 'success', is_read: false, created_at: new Date().toISOString(), hotelId: 'hotel-1', type: 'order' },
          { id: '3', title: 'Security Alert', message: 'Multiple failed login attempts detected in Sector 7.', level: 'warning', is_read: true, created_at: new Date().toISOString(), hotelId: 'hotel-2', type: 'inventory' }
        ];
        localStorage.setItem('hms-notifications', JSON.stringify(defaultNotifs));
        const userHotelId = user?.hotelId || localStorage.getItem('active-branch-id') || 'hotel-1';
        if (isSuperAdmin) {
          setNotifications(defaultNotifs);
        } else {
          setNotifications(defaultNotifs.filter((n: any) => !n.hotelId || n.hotelId === userHotelId));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id: string) => {
    // Optimistic update
    setNotifications(prev => prev.map(n => String(n.id) === String(id) ? { ...n, is_read: true } : n));
    try {
      const url = `${BASE_URL}/api/communication/notifications/${id}/read/`;

      const res = await fetch(url, {
        method: "POST",
        headers,
      });
      if (res.ok) {
        fetchNotifications();
      } else {
        throw new Error();
      }
    } catch (err) {
      console.error("Error marking notification as read offline:", err);
      const localNotifs = localStorage.getItem('hms-notifications');
      if (localNotifs) {
        const notifs = JSON.parse(localNotifs).map((n: any) => 
          String(n.id) === String(id) ? { ...n, is_read: true } : n
        );
        localStorage.setItem('hms-notifications', JSON.stringify(notifs));
        fetchNotifications();
      }
    }
  };

  const handleCardClick = (notification: any) => {
    setSelectedNotification(notification);
    setViewModal(true);
    if (!notification.is_read) {
      markAsRead(notification.id);
    }
  };

  const markAllRead = async () => {
    if (notifications.length === 0) return;
    setLoading(true);
    // Optimistic update for instant UI feedback
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    try {
      // Mark all as read
      const markRes = await fetch(`${apiUrl}mark_all_as_read/`, {
        method: "POST",
        headers,
      });
      if (!markRes.ok) throw new Error();
      fetchNotifications();
    } catch (err) {
      console.error("Error in markAllRead offline:", err);
      const localNotifs = localStorage.getItem('hms-notifications');
      if (localNotifs) {
        const userHotelId = user?.hotelId || localStorage.getItem('active-branch-id') || 'hotel-1';
        // Mark as read in local storage
        const notifs = JSON.parse(localNotifs).map((n: any) => {
          if (isSuperAdmin || !n.hotelId || n.hotelId === userHotelId) {
            return { ...n, is_read: true };
          }
          return n;
        });
        localStorage.setItem('hms-notifications', JSON.stringify(notifs));
        fetchNotifications();
      }
    } finally {
      setLoading(false);
    }
  };

  const clearAll = async () => {
    if (notifications.length === 0) return;
    setLoading(true);
    try {
      // Delete all notifications
      await Promise.all(
        notifications.map(async (n) => {
          const res = await fetch(`${apiUrl}${n.id}/`, {
            method: "DELETE",
            headers,
          });
          if (!res.ok) throw new Error("Failed to delete");
        })
      );
      fetchNotifications();
    } catch (err) {
      console.error("Error clearing notifications offline:", err);
      const localNotifs = localStorage.getItem('hms-notifications');
      if (localNotifs) {
        const userHotelId = user?.hotelId || localStorage.getItem('active-branch-id') || 'hotel-1';
        const notifs = JSON.parse(localNotifs).filter((n: any) => {
          if (isSuperAdmin) return false;
          return n.hotelId && n.hotelId !== userHotelId;
        });
        localStorage.setItem('hms-notifications', JSON.stringify(notifs));
        fetchNotifications();
      }
    } finally {
      setLoading(false);
    }
  };

  const deleteNotificationAPI = async (id: number) => {
    try {
      const res = await fetch(`${apiUrl}${id}/`, {
        method: "DELETE",
        headers,
      });
      if (!res.ok) throw new Error();
      fetchNotifications();
    } catch (err) {
      console.error("Error deleting notification offline:", err);
      const localNotifs = localStorage.getItem('hms-notifications');
      if (localNotifs) {
        const notifs = JSON.parse(localNotifs).filter((n: any) => String(n.id) !== String(id));
        localStorage.setItem('hms-notifications', JSON.stringify(notifs));
        fetchNotifications();
      }
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "order":
        return <ShoppingCart className="h-4 w-4 text-primary" />;
      case "inventory":
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case "reservation":
        return <Calendar className="h-4 w-4 text-info" />;
      case "staff":
        return <CheckCircle2 className="h-4 w-4 text-success" />;
      default:
        return <Info className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "error":
      case "urgent":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "warning":
      case "high":
        return "bg-orange-500/10 text-orange-600 border-orange-500/20";
      case "info":
      case "medium":
        return "bg-info/10 text-info border-info/20";
      default:
        return "bg-muted text-muted-foreground border-transparent";
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto   bg-blue-100 dark:bg-slate-950/50 ">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Notifications"
          description="Stay updated with system activities"
        />
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={markAllRead}>
            Mark all as read
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:bg-destructive/10"
            onClick={clearAll}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All
          </Button>
        </div>
      </div>

      {notifications.length === 0 && !loading ? (
        <div className="text-center py-10 text-gray-500">
          No notifications to display.
        </div>
      ) : null}

      {loading ? (
        <div className="text-center py-10 text-gray-500">
          Loading notifications...
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification) => (
            <Card
              key={notification.id}
              onClick={() => handleCardClick(notification)}
              className={`group cursor-pointer transition-all hover:shadow-md ${!notification.is_read ? "border-l-4 border-l-primary" : ""}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div
                    className={`p-2 rounded-full bg-muted/50 ${!notification.is_read ? "ring-2 ring-primary/20" : ""}`}
                  >
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4
                        className={`text-sm font-bold ${!notification.is_read ? "text-foreground" : "text-muted-foreground"}`}
                      >
                        {notification.title}
                      </h4>
                      <Badge
                        variant="outline"
                        className={`text-[10px] uppercase font-bold px-1.5 h-5 ${getPriorityColor(notification.level)}`}
                      >
                        {notification.level}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {notification.message}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1.5 text-[10px] text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <span className="font-bold uppercase tracking-wider text-[8px] text-slate-450 dark:text-slate-500">From:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-350">{notification.created_by_name || 'System'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span className="font-bold uppercase tracking-wider text-[8px] text-slate-450 dark:text-slate-500">Received:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-350">{formatDate(notification.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    {!notification.is_read && (
                      <div className="w-2 h-2 rounded-full bg-primary mx-auto" />
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotificationAPI(notification.id);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* View Notification Detail Modal */}
      {viewModal && selectedNotification && (
        <div className="fixed -inset-8 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-[500px] space-y-4">
            <div className="flex justify-between items-start">
              <h2 className="text-xl font-bold">
                {selectedNotification.title}
              </h2>
              <Badge
                variant="outline"
                className={`uppercase font-bold ${getPriorityColor(selectedNotification.level)}`}
              >
                {selectedNotification.level}
              </Badge>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">
                {selectedNotification.message}
              </p>
              <div className="grid grid-cols-2 gap-4 pt-4 text-xs text-muted-foreground border-t border-slate-100 dark:border-slate-800">
                <div>
                  <span className="font-bold uppercase tracking-wider text-[9px] text-slate-450 dark:text-slate-500 block mb-0.5">
                    Sender:
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {selectedNotification.created_by_name || 'System'}
                  </span>
                </div>
                <div>
                  <span className="font-bold uppercase tracking-wider text-[9px] text-slate-450 dark:text-slate-500 block mb-0.5">
                    Received:
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {formatDate(selectedNotification.created_at)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setViewModal(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}