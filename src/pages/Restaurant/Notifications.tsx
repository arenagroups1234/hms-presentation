import { useEffect, useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bell,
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
  // },
  {
    created_at: "2026-04-17T05:03:45.155985Z",
    created_by: "617564c5-2a28-442c-bd98-24c05169352d",
    id: "6c6143f4-7694-47fa-ae09-6e5dddc8918f",
    is_deleted: false,
    is_read: false,
    level: "info",
    link: "string",
    message: "string",
    title: "string",
    updated_at: "2026-04-17T05:03:45.156009Z",
    updated_by: null,
    user: "617564c5-2a28-442c-bd98-24c05169352d",
  },
];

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

// const [notifications, setNotifications] = useState(mockNotifications);

export default function RestaurantNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [allOrg, setAllOrg] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [isNotifyAll, setIsNotifyAll] = useState(false);
  const filteredUsers = "";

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
  const role = user?.role;
  const isSuperAdmin = role === "super_admin";
  // console.log("USER ID 👉", user?.id);
  // console.log("USER ROLE 👉", user?.role);

  // token from local storage
  const token = localStorage.getItem("auth-token");

  const BASE_URL = import.meta.env.VITE_API_BASE_URL;

  // role based URl
  const apiUrl =
    user?.role === "super_admin"
      ? `${BASE_URL}/api/superadmin/notifications/`
      : `${BASE_URL}/api/notifications/`;

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Token ${token}`, // ✅ FIXED
  };
  // console.log("HEADERS 👉", headers);

  // Formate date function
  const formatDate = (isoString) => {
    const date = new Date(isoString);

    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${hours}:${minutes}, ${day}-${month}-${year}`;
  };

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    level: "info",
    link: "",
    user: user?.id || "",
  });

  const handleChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}`, {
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
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizations = async () => {
    if (!isSuperAdmin) return;
    try {
      const res = await fetch(`${BASE_URL}/api/superadmin/organizations/`, {
        method: "GET",
        headers,
      });

      const data = await res.json();

      const usersData = Array.isArray(data) ? data : data?.results || [];
      setAllUsers(usersData);
      console.log("FETCHED Organizations 👉", usersData);
    } catch (err) {
      console.error("Error fetching organizations for superadmin:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/accounts/users/`, {
        method: "GET",
        headers,
      });

      const data = await res.json();
      // API usually returns results in 'results' or as a direct array
      const usersData = Array.isArray(data) ? data : data?.results || [];
      setAllUsers(usersData);
      console.log("FETCHED Users 👉", usersData);
    } catch (err) {
      console.error("Error fetching users for organizations:", err);
    }
  };

  const createNotification = async (payload: any) => {
    try {
      // const url = isSuperAdmin ? `${apiUrl}notify_all_owners/` : `${apiUrl}`;
      console.log("hitting ", apiUrl, " to create notification");

      const res = await fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        console.error("API Error: ", data);
        return;
      }
      console.log("POST API RESPONSE 👉", data); // DEBUG
      fetchNotifications();
    } catch (err) {
      console.error("FETCH ERROR 👉", err);
    }
  };
  
  const createNotificationForAll = async (payload: any) => {
    try {
      // const url = isSuperAdmin ?  : `${apiUrl}`;
      // console.log("hitting ", apiUrl, " to create notification");

      const res = await fetch(`${apiUrl}notify_all_owners/`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        console.error("API Error: ", data);
        return;
      }
      console.log("POST API RESPONSE 👉", data); // DEBUG
      fetchNotifications();
    } catch (err) {
      console.error("FETCH ERROR 👉", err);
    }
  };


  const handleSubmit = async (e: any) => {
    e.preventDefault();

    const payload = {
      is_deleted: false,
      title: formData.title,
      message: formData.message,
      level: formData.level,
      is_read: false,
      link: formData.link,
      created_by: user.id,
      updated_by: user.id,
      user: formData.user || user?.id,
    };

    if (isNotifyAll) {
      await createNotificationForAll(payload);
    } else {
      await createNotification(payload);
    }
    console.log("FINAL PAYLOAD 👉", payload);

    setOpenModal(false); // close popup
    setFormData({
      title: "",
      message: "",
      level: "info",
      link: "",
      user: user?.id || "",
    });
  };

  const handleUpdate = async (method: "PUT" | "PATCH") => {
    const payload = {
      title: formData.title,
      message: formData.message,
      level: formData.level,
      link: formData.link,
      updated_by: user.id,
      user: formData.user || user?.id,
    };

    try {
      const res = await fetch(`${apiUrl}${selectedNotification.id}/`, {
        method: method,
        headers,
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        fetchNotifications();
        setOpenModal(false);
        setIsEditing(false);
        setSelectedNotification(null);
      } else {
        const data = await res.json();
        console.error(`${method} API Error: `, data);
      }
    } catch (err) {
      console.error(`${method} FETCH ERROR 👉`, err);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const url = isSuperAdmin 
        ? `${BASE_URL}/api/superadmin/notifications/${id}/mark_as_read/`
        : `${BASE_URL}/api/notifications/${id}/mark_as_read/`;

      const res = await fetch(url, {
        method: "POST",
        headers,
      });
      if (res.ok) {
        fetchNotifications();
      }
    } catch (err) {
      console.error("Error marking notification as read:", err);
    }
  };

  const handleCardClick = (notification: any) => {
    setSelectedNotification(notification);
    setViewModal(true);

    if (!notification.is_read) {
      markAsRead(notification.id);
    }
  };

  const handleEdit = () => {
    setFormData({
      title: selectedNotification.title,
      message: selectedNotification.message,
      level: selectedNotification.level,
      link: selectedNotification.link,
      user: selectedNotification.user || user?.id,
    });
    setIsEditing(true);
    setIsNotifyAll(false);
    setViewModal(false);
    setOpenModal(true);
  };

  useEffect(() => {
    fetchNotifications();
    if (isSuperAdmin) {
      fetchOrganizations();
    } else {
      fetchUsers();
    }
  }, []);

  const markAllRead = async () => {
    try {
      const res = await fetch(`${apiUrl}mark_all_as_read/`, {
        method: "POST",
        headers,
      });

      if (res.ok) {
        fetchNotifications();
      }
    } catch (err) {
      console.error("Error marking all notifications as read:", err);
    }
  };

  const clearAll = async () => {
    if (notifications.length === 0) return;

    setLoading(true);

    console.log("Calling :", apiUrl, " to clear all notifications");
    try {
      // Execute all delete requests concurrently since there is no bulk delete endpoint
      await Promise.all(
        notifications.map((n) =>
          fetch(`${apiUrl}${n.id}/`, {
            method: "DELETE",
            headers,
          }),
        ),
      );
      fetchNotifications();
    } catch (err) {
      console.error("Error clearing notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  // Delete Notification API call
  const deleteNotificationAPI = async (id: number) => {
    try {
      await fetch(`${apiUrl}${id}/`, {
        method: "DELETE",
        headers,
      });
      fetchNotifications();
    } catch (err) {
      console.error(err);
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
      case "urgent":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "high":
        return "bg-orange-500/10 text-orange-600 border-orange-500/20";
      case "medium":
        return "bg-info/10 text-info border-info/20";
      default:
        return "bg-muted text-muted-foreground border-transparent";
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Notifications"
          description="Stay updated with real-time activities"
        />
        <div className="flex gap-2">
          {!isSuperAdmin ? (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              Mark all as read
            </Button>
          ):(
            <Button
            variant="outline"
            size="sm"
            className="text-primary hover:bg-primary/10"
            onClick={() => {
              setIsEditing(false);
              setIsNotifyAll(true);
              setFormData({
                title: "",
                message: "",
                level: "info",
                link: "",
                user: user?.id || "",
              });
              setOpenModal(true);
            }}
          >
            Notify All Users
          </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="text-primary hover:bg-primary/10"
            onClick={() => {
              setIsEditing(false);
              setIsNotifyAll(false);
              setFormData({
                title: "",
                message: "",
                level: "info",
                link: "",
                user: user?.id || "",
              });
              setOpenModal(true);
            }}
          >
            Post a notification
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
                    <div className="flex items-center gap-1.5 pt-1 text-[10px] text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatDate(notification.created_at)}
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
          <div className="bg-white rounded-lg p-6 w-[500px] space-y-4">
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
              <div className="grid grid-cols-2 gap-4 pt-4 text-xs text-muted-foreground">
                <div>
                  <span className="font-semibold block text-gray-700">
                    Created:
                  </span>
                  {formatDate(selectedNotification.created_at)}
                </div>
                <div>
                  <span className="font-semibold block text-gray-700">ID:</span>
                  {selectedNotification.id}
                </div>
                {selectedNotification.link && (
                  <div className="col-span-2">
                    <span className="font-semibold block text-gray-700">
                      Link:
                    </span>
                    {selectedNotification.link}
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setViewModal(false)}>
                Close
              </Button>
              <Button className="bg-primary text-white" onClick={handleEdit}>
                Edit Notification
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* To add and Update notification */}
      {openModal && (
        <div className="fixed -inset-8 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-[400px] space-y-4">
            <h2 className="text-lg font-bold">
              {isEditing ? "Update Notification" : "Create Notification"}
            </h2>

            <form
              onSubmit={isEditing ? (e) => e.preventDefault() : handleSubmit}
              className="space-y-3"
            >
              <input
                type="text"
                name="title"
                placeholder="Title"
                value={formData.title}
                onChange={handleChange}
                className="w-full border p-2 rounded"
                required
              />
              {!isNotifyAll && (
                <select
                  name="user"
                  value={formData.user}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                >
                  <option value="">Select User</option>

                  {isSuperAdmin
                    ? allUsers.map((org) => (
                        <option key={org.id} value={org.owner}>
                          {org.name}
                        </option>
                      ))
                    : allUsers
                        .filter((user) => user.role !== "superadmin") // ✅ remove superadmin
                        .map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.name}
                          </option>
                        ))}
                </select>
              )}
              <textarea
                name="message"
                placeholder="Message"
                value={formData.message}
                onChange={handleChange}
                className="w-full border p-2 rounded"
                required
              />

              <select
                name="level"
                value={formData.level}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              >
                <option value="error">Error</option>
                <option value="info">Info</option>
                <option value="warning">Warning</option>
              </select>

              <input
                type="text"
                name="link"
                placeholder="Link"
                value={formData.link}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    setOpenModal(false);
                    setIsEditing(false);
                  }}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </Button>

                {!isEditing ? (
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded"
                  >
                    Submit
                  </button>
                ) : (
                  <>
                    <Button
                      type="button"
                      onClick={() => handleUpdate("PUT")}
                      className="px-4 py-2 bg-green-600 text-white rounded"
                    >
                      Update
                    </Button>
                    {/* <button
                      type="button"
                      onClick={() => handleUpdate("PATCH")}
                      className="px-4 py-2 bg-orange-600 text-white rounded"
                    >
                      Update (PATCH)
                    </button> */}
                  </>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
