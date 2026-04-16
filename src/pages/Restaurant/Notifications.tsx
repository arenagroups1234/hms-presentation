import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Bell, 
  ShoppingCart, 
  AlertTriangle, 
  Calendar, 
  CheckCircle2, 
  Info,
  Clock,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const mockNotifications = [
  // {
  //   id: 1,
  //   title: 'New Online Order',
  //   description: 'Order #ORD-1254 received from Zomato.',
  //   time: '2 minutes ago',
  //   type: 'order',
  //   priority: 'high',
  //   read: false
  // },
  // {
  //   id: 2,
  //   title: 'Low Stock Alert',
  //   description: 'Chicken Breast is below minimum stock level (5kg remaining).',
  //   time: '15 minutes ago',
  //   type: 'inventory',
  //   priority: 'urgent',
  //   read: false
  // },
  // {
  //   id: 3,
  //   title: 'Table Reservation',
  //   description: 'Table T6 reserved for Alice Johnson at 7:00 PM.',
  //   time: '1 hour ago',
  //   type: 'reservation',
  //   priority: 'medium',
  //   read: true
  // },
  // {
  //   id: 4,
  //   title: 'Staff Shift Started',
  //   description: 'Chef Diana Rose checked in for the morning shift.',
  //   time: '2 hours ago',
  //   type: 'staff',
  //   priority: 'low',
  //   read: true
  // },
  // {
  //   id: 5,
  //   title: 'Payment Successful',
  //   description: 'Payment of ₹1,250 received for Bill #INV-882.',
  //   time: '3 hours ago',
  //   type: 'billing',
  //   priority: 'medium',
  //   read: true
  // }
];



export default function RestaurantNotifications() {
  // const [notifications, setNotifications] = useState(mockNotifications);


const [notifications, setNotifications] = useState<any[]>([]);

const BASE_URL = import.meta.env.VITE_API_BASE_URL; // from .env
const token = localStorage.getItem("auth-token");
console.log('token: ',token)
const headers = {
  "Content-Type": "application/json",
  "Authorization": `Token ${token}`, // ✅ FIXED
};
console.log("HEADERS 👉", headers);

// const fetchNotifications = async () => {
//   try {
//     const res = await fetch(`${BASE_URL}/api/notifications/`, {
//       method: "GET",
//       headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`
//         },
//     });
//     const data = await res.json();
//     setNotifications(data?.data || data);
//   } catch (err) {
//     console.error("Error fetching notifications", err);
//   }
// };

// const createNotification = async (payload: any) => {
//   try {
//     const res = await fetch(`${BASE_URL}/api/notifications/`, {
//       method: "POST",
//       headers,
//       body: JSON.stringify(payload),
//     });
//     const data = await res.json();
//     fetchNotifications();
//   } catch (err) {
//     console.error(err);
//   }
// };

// const getNotificationById = async (id: number) => {
//   try {
//     const res = await fetch(`${BASE_URL}/api/notifications/${id}/`, {
//       headers,
//     });
//     return await res.json();
//   } catch (err) {
//     console.error(err);
//   }
// };

// const updateNotification = async (id: number, payload: any) => {
//   try {
//     await fetch(`${BASE_URL}/api/notifications/${id}/`, {
//       method: "PUT",
//       headers,
//       body: JSON.stringify(payload),
//     });
//     fetchNotifications();
//   } catch (err) {
//     console.error(err);
//   }
// };

// const patchNotification = async (id: number, payload: any) => {
//   try {
//     await fetch(`${BASE_URL}/api/notifications/${id}/`, {
//       method: "PATCH",
//       headers,
//       body: JSON.stringify(payload),
//     });
//     fetchNotifications();
//   } catch (err) {
//     console.error(err);
//   }
// };

// const deleteNotificationAPI = async (id: number) => {
//   try {
//     await fetch(`${BASE_URL}/api/notifications/${id}/`, {
//       method: "DELETE",
//       headers,
//     });
//     fetchNotifications();
//   } catch (err) {
//     console.error(err);
//   }
// };


// const markAsRead = async (id: number) => {
//   try {
//     await fetch(`${BASE_URL}/api/notifications/${id}/mark_as_read/`, {
//       method: "POST",
//       headers,
//     });
//     fetchNotifications();
//   } catch (err) {
//     console.error(err);
//   }
// };

// const markAllRead = async () => {
//   try {
//     await fetch(`${BASE_URL}/api/notifications/mark_all_as_read/`, {
//       method: "POST",
//       headers,
//     });
//     fetchNotifications();
//   } catch (err) {
//     console.error(err);
//   }
// };


const fetchNotifications = async () => {
  try {
    const res = await fetch(`https://hms-bac.npdigitalsolution.com/api/notifications/`, {
      method: "GET",
      headers,
    });

    const data = await res.json();

    console.log("API RESPONSE 👉", data); // DEBUG

    if (Array.isArray(data)) {
      setNotifications(data);
    } else if (Array.isArray(data?.data)) {
      setNotifications(data.data);
    } else {
      setNotifications([]); // fallback
    }

  } catch (err) {
    console.error("Error fetching notifications", err);
    setNotifications([]); // fallback
  }
};
useEffect(() => {
  fetchNotifications();
}, []);


  const markAllRead = () => setNotifications(notifications.map(n => ({ ...n, read: true })));
  const clearAll = () => setNotifications([]);
  const deleteNotification = (id: number) => setNotifications(notifications.filter(n => n.id !== id));

// const deleteNotification = (id: number) => {
//   deleteNotificationAPI(id);
// };

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return <ShoppingCart className="h-4 w-4 text-primary" />;
      case 'inventory': return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case 'reservation': return <Calendar className="h-4 w-4 text-info" />;
      case 'staff': return <CheckCircle2 className="h-4 w-4 text-success" />;
      default: return <Info className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'high': return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
      case 'medium': return 'bg-info/10 text-info border-info/20';
      default: return 'bg-muted text-muted-foreground border-transparent';
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Notifications"
          description="Stay updated with real-time restaurant activities"
        />
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={markAllRead}>Mark all as read</Button>
          <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10" onClick={clearAll}>
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <Card key={notification.id} className={`transition-all hover:shadow-md ${!notification.read ? 'border-l-4 border-l-primary' : ''}`}>
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className={`p-2 rounded-full bg-muted/50 ${!notification.read ? 'ring-2 ring-primary/20' : ''}`}>
                  {getIcon(notification.type)}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className={`text-sm font-bold ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {notification.title}
                    </h4>
                    <Badge variant="outline" className={`text-[10px] uppercase font-bold px-1.5 h-5 ${getPriorityColor(notification.priority)}`}>
                      {notification.priority}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {notification.description}
                  </p>
                  <div className="flex items-center gap-1.5 pt-1 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {notification.time}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {!notification.read && (
                    <div className="w-2 h-2 rounded-full bg-primary mx-auto" />
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100" onClick={() => deleteNotification(notification.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="pt-6 text-center">
        <Button variant="link" className="text-xs text-muted-foreground font-medium">
          View Notification History
        </Button>
      </div>
    </div>
  );
}
