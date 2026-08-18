import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Rooms from "./pages/Rooms";
import RoomTypes from "./pages/RoomTypes";
import Amenities from "./pages/Amenities";
import Bookings from "./pages/Bookings";
import Guests from "./pages/Guests"; 
import Inventory from "./pages/Inventory";
import InventoryCategories from "./pages/InventoryCategories";
import Vendors from "./pages/Vendors";
import StaffPage from "./pages/Staff";
import Housekeeping from "./pages/Housekeeping";
import RestaurantDashboard from "./pages/Restaurant/Dashboard";
import OrderManagement from "./pages/Restaurant/Orders";
import MenuManagement from "./pages/Restaurant/Menu";
import TableManagement from "./pages/Restaurant/Tables";
import InventoryManagement from "./pages/Restaurant/Inventory";
import StaffManagement from "./pages/Restaurant/Staff";
import RestaurantBilling from "./pages/Restaurant/Billing";
import RestaurantReports from "./pages/Restaurant/Reports";
import CRMDashboard from "./pages/Restaurant/CRM";
import OffersPromotions from "./pages/Restaurant/Offers";
import RestaurantSettings from "./pages/Restaurant/Settings";
import RestaurantNotifications from "./pages/Restaurant/Notifications";
import Hotels from "./pages/Hotels";
import HotelAdmins from "./pages/HotelAdmins";
import Subscriptions from "./pages/Subscriptions";
import SubscriptionsList from "./pages/SubscriptionsList";
import SubscriptionPlans from "./pages/SubscriptionPlans";
import Settings from "./pages/Settings";
import Reports from "./pages/Reports";
import NotFound from "./pages/NotFound";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import ManagerDashboard from "./components/dashboard/ManagerDashboard";
import RestaurantAdmins from "./pages/RestaurantAdmins";
import Restaurants from "./pages/Restaurants";
import RestaurantOrders from "./pages/RestaurantOrders";
import GlobalMenuManagement from "./pages/MenuManagement";
import TableReservations from "./pages/TableReservations";
import UsersManagement from "./pages/UsersManagement";
import Roles from "./pages/Roles";
import StandardRooms from "./pages/StandardRooms";
import DeluxeRooms from "./pages/DeluxeRooms";
import Suites from "./pages/Suites";
import RoomStatus from "./pages/RoomStatus";
import AttendancePage from "./pages/Attendance";
import Leaves from "./pages/Leaves";
import Payroll from "./pages/Payroll";
import MonthlyReports from "./pages/MonthlyReports";
import Profile from "./pages/Profile";
import Unauthorized from "./pages/Unauthorized";
import Landing from "./pages/Landing";
import Explore from "./pages/Explore";
import Notifications from "./pages/Notifications";
import Support from "./pages/Support";
import Terms from "./pages/Terms";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import MyPlans from "./pages/MyPlans";
import SupportCenter from "./pages/SupportCenter";
// import SendMessage from "./pages/SendMessage"; // temporarily hidden
import EventManagement from "./pages/EventManagement";
 


import { useUIStore } from "./stores/uiStore";
import { useEffect } from "react";
import AddStandardRoomPage from "./pages/AddStandardRoomPage";
import AddDeluxeRoomPage from "./pages/AddDeluxeRoomPage";
import AddSuiteRoomPage from "./pages/AddSuiteRoomPage";
import EditSuiteRoomPage from "./pages/EditSuiteRoomPage";
import EditDeluxeRoomPage from "./pages/EditDeluxeRoomPage";
import EditStandardRoomPage from "./pages/EditStandardRoomPage"; 
import EditBookingPage from "./pages/EditBookingPage";
import NewBookiingPage from "./pages/NewBookingPage"
import NewGuestPage from "./pages/NewGuestPage";
import EditGuestPage from "./pages/EditGuestPage";
import RestaurantNewOrder from "./pages/RestaurantNewOrder";
import AddMenuItem from "./pages/AddMenuItem";
import EditMenuItem from "./pages/EditMenuItem";
import AddTable from "./pages/AddTable";
import EditTable from "./pages/EditTable";
import TableReservationsForm from "./pages/TableReservationForm";

const queryClient = new QueryClient();

const App = () => {
  const { theme } = useUIStore();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/explore" element={<Explore />} />
          <Route path="/login" element={<Login />} />
          <Route path="/restaurant/new-order-public" element={<RestaurantNewOrder />} />
          
          {/* Dashboard & Profile */}
          <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'receptionist', 'vendor', 'hr', 'super_admin']}><DashboardLayout><Dashboard /></DashboardLayout></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute allowedRoles={['super_admin', 'hotel_admin', 'restaurant_admin', 'manager', 'staff', 'hr', 'receptionist', 'vendor']}><DashboardLayout><Profile /></DashboardLayout></ProtectedRoute>} />
          {/* <Route path="/settings" element={<ProtectedRoute allowedRoles={['super_admin', 'hotel_admin', 'restaurant_admin', 'manager', 'hr']}><DashboardLayout><Settings /></DashboardLayout></ProtectedRoute>} /> */}
          
          {/* Super Admin Routes */}
          <Route path="/superadmin" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><SuperAdminDashboard /></DashboardLayout></ProtectedRoute>} />
          <Route path="/hotels" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><Hotels /></DashboardLayout></ProtectedRoute>} />
          <Route path="/hotel-admins" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><HotelAdmins /></DashboardLayout></ProtectedRoute>} />
          <Route path="/hotel_admins" element={<Navigate to="/hotel-admins" replace />} />
          <Route path="/restaurants" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><Restaurants /></DashboardLayout></ProtectedRoute>} />
          <Route path="/restaurant-admins" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><RestaurantAdmins /></DashboardLayout></ProtectedRoute>} />
          <Route path="/subscriptions" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><Subscriptions /></DashboardLayout></ProtectedRoute>} />
          <Route path="/subscriptions/active" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><SubscriptionsList /></DashboardLayout></ProtectedRoute>} />
          <Route path="/subscription-plans" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><SubscriptionPlans /></DashboardLayout></ProtectedRoute>} />
          <Route path="/role-management" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><Roles /></DashboardLayout></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><Notifications /></DashboardLayout></ProtectedRoute>} />
          <Route path="/support" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><Support /></DashboardLayout></ProtectedRoute>} />
          <Route path="/terms" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><Terms /></DashboardLayout></ProtectedRoute>} />

          {/* Hotel Admin & Manager Routes */}
          <Route path="/users" element={<ProtectedRoute allowedRoles={['super_admin', 'hotel_admin']}><DashboardLayout><UsersManagement /></DashboardLayout></ProtectedRoute>} />
          <Route path="/rooms" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><Rooms /></DashboardLayout></ProtectedRoute>} />
          <Route path="/standard-rooms" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><StandardRooms /></DashboardLayout></ProtectedRoute>} />
          <Route path="/add-standard-room" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><AddStandardRoomPage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/edit-standard-room/:id" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><EditStandardRoomPage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/deluxe-rooms" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><DeluxeRooms /></DashboardLayout></ProtectedRoute>} />
          <Route path="/add-deluxe-room" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><AddDeluxeRoomPage /></DashboardLayout></ProtectedRoute>} />
          <Route  path="/edit-deluxe-room/:id" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><EditDeluxeRoomPage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/suites" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><Suites /></DashboardLayout></ProtectedRoute>} />
          <Route path="/add-suite-room" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><AddSuiteRoomPage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/edit-suite/:id" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><EditSuiteRoomPage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/room-types" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><RoomTypes /></DashboardLayout></ProtectedRoute>} />
          <Route path="/room-status" element={<ProtectedRoute allowedRoles={['staff', 'manager', 'super_admin']}><DashboardLayout><RoomStatus /></DashboardLayout></ProtectedRoute>} />
          <Route path="/amenities" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><Amenities /></DashboardLayout></ProtectedRoute>} />
          <Route path="/bookings" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'receptionist', 'super_admin']}><DashboardLayout><Bookings /></DashboardLayout></ProtectedRoute>} />
          <Route path="/new-booking" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'receptionist', 'super_admin']}><DashboardLayout><NewBookiingPage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/edit-booking/:id" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'receptionist', 'super_admin']}><DashboardLayout><EditBookingPage /></DashboardLayout></ProtectedRoute>} />
           <Route path="/guests" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'receptionist', 'super_admin']}><DashboardLayout><Guests /></DashboardLayout></ProtectedRoute>} />
          <Route path="/guests/new" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'receptionist', 'super_admin']}><DashboardLayout><NewGuestPage /></DashboardLayout></ProtectedRoute>} />
          <Route  path="/guests/edit/:id" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'receptionist', 'super_admin']}><DashboardLayout><EditGuestPage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/inventory" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><Inventory /></DashboardLayout></ProtectedRoute>} />
          <Route path="/inventory-categories" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><InventoryCategories /></DashboardLayout></ProtectedRoute>} />
          <Route path="/vendors" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'super_admin']}><DashboardLayout><Vendors /></DashboardLayout></ProtectedRoute>} />
          <Route path="/staff" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'hr', 'super_admin']}><DashboardLayout><StaffPage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/housekeeping" element={<ProtectedRoute allowedRoles={['hotel_admin', 'manager', 'staff', 'super_admin']}><DashboardLayout><Housekeeping /></DashboardLayout></ProtectedRoute>} />
          <Route path="/my-tasks" element={<ProtectedRoute allowedRoles={['staff', 'super_admin']}><DashboardLayout><Housekeeping /></DashboardLayout></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute allowedRoles={['super_admin', 'hotel_admin', 'manager', 'hr']}><DashboardLayout><Reports /></DashboardLayout></ProtectedRoute>} />
          <Route path="/monthlyreports" element={<ProtectedRoute allowedRoles={['manager', 'super_admin']}><DashboardLayout><MonthlyReports /></DashboardLayout></ProtectedRoute>} />
          
          {/* HR & Operations */}
          <Route path="/attendance" element={<ProtectedRoute allowedRoles={['staff', 'manager', 'hr', 'super_admin', 'hotel_admin']}><DashboardLayout><AttendancePage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/leaves" element={<ProtectedRoute allowedRoles={['staff', 'manager', 'hr', 'super_admin', 'hotel_admin']}><DashboardLayout><Leaves /></DashboardLayout></ProtectedRoute>} />
          <Route path="/payroll" element={<ProtectedRoute allowedRoles={['staff', 'manager', 'hr', 'super_admin', 'hotel_admin']}><DashboardLayout><Payroll /></DashboardLayout></ProtectedRoute>} />

          {/* Restaurant Management (Admin Perspective) */}
          <Route path="/restaurant-orders" element={<ProtectedRoute allowedRoles={['hotel_admin', 'restaurant_admin', 'super_admin']}><DashboardLayout><RestaurantOrders /></DashboardLayout></ProtectedRoute>} />
          <Route  path="/restaurant/new-order" element={<ProtectedRoute allowedRoles={['hotel_admin', 'restaurant_admin', 'super_admin']}><DashboardLayout><RestaurantNewOrder /></DashboardLayout></ProtectedRoute>} />
          <Route path="/menu-management" element={<ProtectedRoute allowedRoles={['hotel_admin', 'restaurant_admin', 'super_admin']}><DashboardLayout><GlobalMenuManagement /></DashboardLayout></ProtectedRoute>} />    
          <Route path="/add-menu-item" element={<ProtectedRoute allowedRoles={['hotel_admin', 'restaurant_admin', 'super_admin']}><DashboardLayout><AddMenuItem /></DashboardLayout></ProtectedRoute>} />
          <Route path="/edit-menu-item/:id" element={<ProtectedRoute allowedRoles={['hotel_admin', 'restaurant_admin', 'super_admin']}><DashboardLayout><EditMenuItem /></DashboardLayout></ProtectedRoute>} />
          <Route path="/table-reservations" element={<ProtectedRoute allowedRoles={['hotel_admin', 'restaurant_admin', 'super_admin']}><DashboardLayout><TableReservations /></DashboardLayout></ProtectedRoute>} />
          <Route path="/add-table" element={<ProtectedRoute allowedRoles={['hotel_admin', 'restaurant_admin', 'super_admin']}><DashboardLayout><AddTable /></DashboardLayout></ProtectedRoute>} />
          <Route path="/edit-table/:id" element={<ProtectedRoute allowedRoles={['hotel_admin', 'restaurant_admin', 'super_admin']}><DashboardLayout><EditTable /></DashboardLayout></ProtectedRoute>} />
          <Route path="/table-reservation" element={<ProtectedRoute allowedRoles={['hotel_admin', 'restaurant_admin', 'super_admin']}><DashboardLayout><TableReservationsForm /></DashboardLayout></ProtectedRoute>} />

          {/* Restaurant App Routes */}
          <Route path="/restaurant/dashboard" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><RestaurantDashboard /></DashboardLayout></ProtectedRoute>} />
          <Route path="/restaurant/orders" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><OrderManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/history" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><OrderManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/menu" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><MenuManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/tables" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><TableManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/inventory" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><InventoryManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/staff" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><StaffManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/billing" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><RestaurantBilling /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/reports" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><RestaurantReports /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/customers" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><CRMDashboard /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/offers" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><OffersPromotions /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/settings" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><RestaurantSettings /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/notifications" element={<ProtectedRoute allowedRoles={['restaurant_admin', 'super_admin']}><DashboardLayout><RestaurantNotifications /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/all-notifications" element={<ProtectedRoute allowedRoles={['super_admin', 'hotel_admin', 'restaurant_admin', 'manager', 'staff', 'hr', 'receptionist', 'vendor']}><DashboardLayout><RestaurantNotifications /></DashboardLayout></ProtectedRoute>} />

          {/* Vendor Routes */}
          <Route path="/my-orders" element={<ProtectedRoute allowedRoles={['vendor', 'super_admin']}><DashboardLayout><Inventory /></DashboardLayout></ProtectedRoute>} />
          <Route path="/order-history" element={<ProtectedRoute allowedRoles={['vendor', 'super_admin']}><DashboardLayout><Inventory /></DashboardLayout></ProtectedRoute>} />
          <Route path="/upload-invoice" element={<ProtectedRoute allowedRoles={['vendor', 'super_admin']}><DashboardLayout><Settings /></DashboardLayout></ProtectedRoute>} />
          <Route path="/payment-status" element={<ProtectedRoute allowedRoles={['vendor', 'super_admin']}><DashboardLayout><Reports /></DashboardLayout></ProtectedRoute>} />

          {/* Receptionist Routes */}
          <Route path="/check-in" element={<ProtectedRoute allowedRoles={['receptionist', 'manager', 'super_admin']}><DashboardLayout><Bookings /></DashboardLayout></ProtectedRoute>} />
          <Route path="/check-out" element={<ProtectedRoute allowedRoles={['receptionist', 'manager', 'super_admin']}><DashboardLayout><Bookings /></DashboardLayout></ProtectedRoute>} />
          <Route path="/payments" element={<ProtectedRoute allowedRoles={['receptionist', 'manager', 'super_admin']}><DashboardLayout><Bookings /></DashboardLayout></ProtectedRoute>} />

          {/* Manager Specific */}
          <Route path="/ManagerDashboard" element={<ProtectedRoute allowedRoles={['manager', 'super_admin']}><DashboardLayout><ManagerDashboard /></DashboardLayout></ProtectedRoute>} />

          {/* Hotel Admin Specific Routes */}
          <Route path="/my-plans" element={<ProtectedRoute allowedRoles={['hotel_admin', 'super_admin']}><DashboardLayout><MyPlans /></DashboardLayout></ProtectedRoute>} />
          <Route path="/support-center" element={<ProtectedRoute allowedRoles={['hotel_admin', 'super_admin']}><DashboardLayout><SupportCenter /></DashboardLayout></ProtectedRoute>} />
          {/* <Route path="/send-message" element={<ProtectedRoute allowedRoles={['hotel_admin', 'super_admin']}><DashboardLayout><SendMessage /></DashboardLayout></ProtectedRoute>} /> */}
          <Route path="/events" element={<ProtectedRoute allowedRoles={['hotel_admin', 'super_admin']}><DashboardLayout><EventManagement /></DashboardLayout></ProtectedRoute>} />

          {/* System Routes */}
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
  
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
