import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Rooms from "./pages/Rooms";
import Bookings from "./pages/Bookings";
import Guests from "./pages/Guests";
import Inventory from "./pages/Inventory";
import Vendors from "./pages/Vendors";
import StaffPage from "./pages/Staff";
import Housekeeping from "./pages/Housekeeping";
import Restaurant from "./pages/Restaurant";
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
import RoomStatus from "./pages/RoomStatus";
import AttendancePage from "./pages/Attendance";
import MonthlyReports from "./pages/MonthlyReports";
import Profile from "./pages/Profile";
import Organizations from "./pages/organization/Organizations";
import OrganizationDashboard from "./pages/organization/Dashboard";
import AddOrganization from "./pages/organization/AddOrganization";
import EditOrganization from "./pages/organization/EditOrganization";
import OrganizationOwners from "./pages/organization-owner/OrganizationOwners";
import AddOwner from "./pages/organization-owner/AddOwner";
import EditOwner from "./pages/organization-owner/EditOwner";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          
          {/* Dashboard Routes */}
          <Route path="/dashboard" element={<DashboardLayout><Dashboard /></DashboardLayout>} />
          <Route path="/superadmin" element={<DashboardLayout><SuperAdminDashboard /></DashboardLayout>} />
          
          {/* Organization Routes */}
          <Route path="/organization/dashboard" element={<DashboardLayout><OrganizationDashboard /></DashboardLayout>} />
          <Route path="/organizations" element={<DashboardLayout><Organizations /></DashboardLayout>} />
          <Route path="/organizations/add" element={<DashboardLayout><AddOrganization /></DashboardLayout>} />
          <Route path="/organizations/edit/:id" element={<DashboardLayout><EditOrganization /></DashboardLayout>} />
          
          {/* Organization Owner Routes */}
          <Route path="/organization-owners" element={<DashboardLayout><OrganizationOwners /></DashboardLayout>} />
          <Route path="/organization-owners/add" element={<DashboardLayout><AddOwner /></DashboardLayout>} />
          <Route path="/organization-owners/edit/:id" element={<DashboardLayout><EditOwner /></DashboardLayout>} />
          
          <Route path="/hotels" element={<DashboardLayout><Hotels /></DashboardLayout>} />
          <Route path="/hotel-admins" element={<DashboardLayout><HotelAdmins /></DashboardLayout>} />
          <Route path="/restaurants" element={<DashboardLayout><Restaurants /></DashboardLayout>} />
          <Route path="/restaurant-admins" element={<DashboardLayout><RestaurantAdmins /></DashboardLayout>} />
          <Route path="/restaurant-orders" element={<DashboardLayout><RestaurantOrders /></DashboardLayout>} />
          <Route path="/menu-management" element={<DashboardLayout><GlobalMenuManagement /></DashboardLayout>} />    
          <Route path="/table-reservations" element={<DashboardLayout><TableReservations /></DashboardLayout>} />
          <Route path="/users" element={<DashboardLayout><UsersManagement /></DashboardLayout>} />
          <Route path="/role-management" element={<DashboardLayout><Roles /></DashboardLayout>} />
          <Route path="/rooms" element={<DashboardLayout><Rooms /></DashboardLayout>} />
          <Route path="/bookings" element={<DashboardLayout><Bookings /></DashboardLayout>} />
          <Route path="/bookings/new" element={<DashboardLayout><Bookings /></DashboardLayout>} />
          <Route path="/guests" element={<DashboardLayout><Guests /></DashboardLayout>} />
          <Route path="/inventory" element={<DashboardLayout><Inventory /></DashboardLayout>} />
          <Route path="/vendors" element={<DashboardLayout><Vendors /></DashboardLayout>} />
          <Route path="/staff" element={<DashboardLayout><StaffPage /></DashboardLayout>} />
          <Route path="/housekeeping" element={<DashboardLayout><Housekeeping /></DashboardLayout>} />
          
          {/* Restaurant Routes (Specific Admin) */}
          {/* <Route path="/restaurant" element={<DashboardLayout><Restaurant /></DashboardLayout>} /> */}
          <Route path="/restaurant/dashboard" element={<DashboardLayout><RestaurantDashboard /></DashboardLayout>} />
          <Route path="/restaurant/orders" element={<DashboardLayout><OrderManagement /></DashboardLayout>} />
          <Route path="/restaurant/history" element={<DashboardLayout><OrderManagement /></DashboardLayout>} />
          <Route path="/restaurant/kitchen" element={<DashboardLayout><div className="p-8 text-center">Kitchen Display Mode Active</div></DashboardLayout>} />
          <Route path="/restaurant/devices" element={<DashboardLayout><div className="p-8 text-center">Connected Devices Management</div></DashboardLayout>} />
          <Route path="/restaurant/menu" element={<DashboardLayout><MenuManagement /></DashboardLayout>} />
          <Route path="/restaurant/tables" element={<DashboardLayout><TableManagement /></DashboardLayout>} />
          <Route path="/restaurant/inventory" element={<DashboardLayout><InventoryManagement /></DashboardLayout>} />
          <Route path="/restaurant/staff" element={<DashboardLayout><StaffManagement /></DashboardLayout>} />
          <Route path="/restaurant/billing" element={<DashboardLayout><RestaurantBilling /></DashboardLayout>} />
          <Route path="/restaurant/reports" element={<DashboardLayout><RestaurantReports /></DashboardLayout>} />
          <Route path="/restaurant/customers" element={<DashboardLayout><CRMDashboard /></DashboardLayout>} />
          <Route path="/restaurant/offers" element={<DashboardLayout><OffersPromotions /></DashboardLayout>} />
          <Route path="/restaurant/settings" element={<DashboardLayout><RestaurantSettings /></DashboardLayout>} />
          <Route path="/restaurant/notifications" element={<DashboardLayout><RestaurantNotifications /></DashboardLayout>} />

          <Route path="/reports" element={<DashboardLayout><Reports /></DashboardLayout>} />
          <Route path="/subscriptions" element={<DashboardLayout><Subscriptions /></DashboardLayout>} />
          <Route path="/settings" element={<DashboardLayout><Settings /></DashboardLayout>} />
          <Route path="/purchase-orders" element={<DashboardLayout><Inventory /></DashboardLayout>} />
          <Route path="/check-in" element={<DashboardLayout><Bookings /></DashboardLayout>} />
          <Route path="/check-out" element={<DashboardLayout><Bookings /></DashboardLayout>} />
          <Route path="/payments" element={<DashboardLayout><Bookings /></DashboardLayout>} />
          <Route path="/my-tasks" element={<DashboardLayout><Housekeeping /></DashboardLayout>} />
          <Route path="/room-status" element={<DashboardLayout><RoomStatus /></DashboardLayout>} />
          <Route path="/attendance" element={<DashboardLayout><AttendancePage /></DashboardLayout>} />
          <Route path="/monthlyreports" element={<DashboardLayout><MonthlyReports /></DashboardLayout>} />
          <Route path="/profile" element={<DashboardLayout><Profile /></DashboardLayout>} />
          <Route path="/my-orders" element={<DashboardLayout><Inventory /></DashboardLayout>} />
          <Route path="/order-history" element={<DashboardLayout><Inventory /></DashboardLayout>} />
          <Route path="/upload-invoice" element={<DashboardLayout><Settings /></DashboardLayout>} />
          <Route path="/payment-status" element={<DashboardLayout><Reports /></DashboardLayout>} />
          <Route path="/profile" element={<DashboardLayout><Profile /></DashboardLayout>} />
          <Route path="/ManagerDashboard" element={<DashboardLayout><ManagerDashboard /></DashboardLayout>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
