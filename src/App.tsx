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
import SubscriptionsList from "./pages/SubscriptionsList";
import PlanFeatures from "./pages/PlanFeatures";
import PlanLimits from "./pages/PlanLimits";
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
import Leaves from "./pages/Leaves";
import Payroll from "./pages/Payroll";
import MonthlyReports from "./pages/MonthlyReports";
import Profile from "./pages/Profile";
import Organizations from "./pages/organization/Organizations";
import OrganizationDashboard from "./pages/organization/Dashboard";
import AddOrganization from "./pages/organization/AddOrganization";
import EditOrganization from "./pages/organization/EditOrganization";
import OrganizationMemberships from "./pages/organization/OrganizationMemberships";
import OrganizationOwners from "./pages/organization-owner/OrganizationOwners";
import AddOwner from "./pages/organization-owner/AddOwner";
import EditOwner from "./pages/organization-owner/EditOwner";
import Unauthorized from "./pages/Unauthorized";
import { ProtectedRoute } from "./components/common/ProtectedRoute";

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
          <Route path="/superadmin" element={ <ProtectedRoute allowedRoles={['super_admin']}> <DashboardLayout><SuperAdminDashboard /></DashboardLayout></ProtectedRoute>} />
          
          {/* Organization Routes */}
          <Route path="/organization/dashboard" element={<ProtectedRoute allowedRoles={['org_owner']}><DashboardLayout><OrganizationDashboard /></DashboardLayout></ProtectedRoute>} />
          <Route path="/organizations" element={<ProtectedRoute allowedRoles={['org_owner','super_admin']}><DashboardLayout><Organizations /></DashboardLayout></ProtectedRoute> } />
          <Route path="/organizations/add" element={<ProtectedRoute allowedRoles={['org_owner','super_admin']}><DashboardLayout><AddOrganization /></DashboardLayout></ProtectedRoute>} />
          <Route path="/organizations/edit/:id" element={<ProtectedRoute allowedRoles={['org_owner','super_admin']}><DashboardLayout><EditOrganization /></DashboardLayout></ProtectedRoute>} />
          
          {/* Organization Owner Routes */}
          <Route path="/organization-owners" element={<ProtectedRoute allowedRoles={['org_owner','super_admin']}><DashboardLayout><OrganizationOwners /></DashboardLayout></ProtectedRoute>} />
          <Route path="/organization-memberships" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><OrganizationMemberships /></DashboardLayout></ProtectedRoute>} />
          <Route path="/organization-owners/add" element={<ProtectedRoute allowedRoles={['org_owner','super_admin']}><DashboardLayout><AddOwner /></DashboardLayout></ProtectedRoute>} />
          <Route path="/organization-owners/edit/:id" element={<ProtectedRoute allowedRoles={['org_owner','super_admin']}><DashboardLayout><EditOwner /></DashboardLayout></ProtectedRoute>} />
          
          {/* SuperAdmin Specific Routes */}
          <Route path="/plan-features" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><PlanFeatures /></DashboardLayout></ProtectedRoute>} />
          <Route path="/plan-limits" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><PlanLimits /></DashboardLayout></ProtectedRoute>} />
          
          <Route path="/hotels" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><Hotels /></DashboardLayout></ProtectedRoute>} />
          <Route path="/hotel-admins" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><HotelAdmins /></DashboardLayout></ProtectedRoute>} />
          <Route path="/restaurants" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><Restaurants /></DashboardLayout></ProtectedRoute>} />
          <Route path="/restaurant-admins" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><RestaurantAdmins /></DashboardLayout></ProtectedRoute>} />
          <Route path="/restaurant-orders" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><RestaurantOrders /></DashboardLayout></ProtectedRoute>} />
          <Route path="/menu-management" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><GlobalMenuManagement /></DashboardLayout></ProtectedRoute>} />    
          <Route path="/table-reservations" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><TableReservations /></DashboardLayout></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><UsersManagement /></DashboardLayout></ProtectedRoute>} />
          <Route path="/role-management" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><Roles /></DashboardLayout></ProtectedRoute>} />
          <Route path="/room-types" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><RoomTypes /></DashboardLayout></ProtectedRoute>} />
          <Route path="/amenities" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><Amenities /></DashboardLayout></ProtectedRoute>} />
          <Route path="/rooms" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><Rooms /></DashboardLayout></ProtectedRoute>} />
          <Route path="/bookings" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><Bookings /></DashboardLayout></ProtectedRoute>} />
          <Route path="/bookings/new" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><Bookings /></DashboardLayout></ProtectedRoute>} />
          <Route path="/guests" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><Guests /></DashboardLayout></ProtectedRoute>} />
          <Route path="/inventory" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><Inventory /></DashboardLayout></ProtectedRoute>} />
          <Route path="/inventory-categories" element={<ProtectedRoute allowedRoles={['hotel_admin','super_admin', 'org_owner']}><DashboardLayout><InventoryCategories /></DashboardLayout></ProtectedRoute>} />
          <Route path="/vendors" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><Vendors /></DashboardLayout></ProtectedRoute>} />
          <Route path="/staff" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><StaffPage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/leaves" element={<ProtectedRoute allowedRoles={['hotel_admin', 'restaurant_admin']}><DashboardLayout><Leaves /></DashboardLayout></ProtectedRoute>} />
          <Route path="/payroll" element={<ProtectedRoute allowedRoles={['hotel_admin', 'restaurant_admin']}><DashboardLayout><Payroll /></DashboardLayout></ProtectedRoute>} />
          <Route path="/housekeeping" element={<ProtectedRoute allowedRoles={['hotel_admin','restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><Housekeeping /></DashboardLayout></ProtectedRoute>} />
          
          {/* Restaurant Routes (Specific Admin) */}
          <Route path="/restaurant" element={<DashboardLayout><Restaurant /></DashboardLayout>} />
          <Route path="/restaurant/dashboard" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><RestaurantDashboard /></DashboardLayout></ProtectedRoute>} />
          <Route path="/restaurant/orders" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><OrderManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/history" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><OrderManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/kitchen" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><div className="p-8 text-center">Kitchen Display Mode Active</div></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/devices" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><div className="p-8 text-center">Connected Devices Management</div></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/menu" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><MenuManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/tables" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><TableManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/inventory" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><InventoryManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/staff" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><StaffManagement /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/attendance" element={<ProtectedRoute allowedRoles={['restaurant_admin']}><DashboardLayout><AttendancePage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/restaurant/leaves" element={<ProtectedRoute allowedRoles={['restaurant_admin']}><DashboardLayout><Leaves /></DashboardLayout></ProtectedRoute>} />
          <Route path="/restaurant/payroll" element={<ProtectedRoute allowedRoles={['restaurant_admin']}><DashboardLayout><Payroll /></DashboardLayout></ProtectedRoute>} />
          <Route path="/restaurant/billing" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><RestaurantBilling /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/reports" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><RestaurantReports /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/customers" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><CRMDashboard /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/offers" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><OffersPromotions /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/settings" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><RestaurantSettings /></DashboardLayout> </ProtectedRoute>} />
          <Route path="/restaurant/notifications" element={<ProtectedRoute allowedRoles={['restaurant_admin','super_admin', 'org_owner']}><DashboardLayout><RestaurantNotifications /></DashboardLayout> </ProtectedRoute>} />

          <Route path="/reports" element={<ProtectedRoute allowedRoles={['super_admin', 'org_owner','hotel_admin']}><DashboardLayout><Reports /></DashboardLayout></ProtectedRoute>} />
          <Route path="/subscriptions" element={<ProtectedRoute allowedRoles={['super_admin', 'org_owner']}><DashboardLayout><Subscriptions /></DashboardLayout></ProtectedRoute>} />
          <Route path="/subscriptions/active" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><SubscriptionsList /></DashboardLayout></ProtectedRoute>} />
          <Route path="/subscriptions/expired" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><SubscriptionsList /></DashboardLayout></ProtectedRoute>} />
           
          <Route path="/settings" element={<ProtectedRoute allowedRoles={['super_admin', 'org_owner','hotel_admin','restaurant_admin']}><DashboardLayout><Settings /></DashboardLayout></ProtectedRoute>} />
          <Route path="/purchase-orders" element={<ProtectedRoute allowedRoles={['super_admin','hotel_admin']}><DashboardLayout><Inventory /></DashboardLayout></ProtectedRoute>} />
          <Route path="/check-in" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><Bookings /></DashboardLayout></ProtectedRoute>} />
          <Route path="/check-out" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><Bookings /></DashboardLayout></ProtectedRoute>} />
          <Route path="/payments" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><Bookings /></DashboardLayout></ProtectedRoute>} />
          <Route path="/my-tasks" element={<ProtectedRoute allowedRoles={['super_admin','staff']}><DashboardLayout><Housekeeping /></DashboardLayout></ProtectedRoute>} />
          <Route path="/room-status" element={<ProtectedRoute allowedRoles={['super_admin','staff']}><DashboardLayout><RoomStatus /></DashboardLayout></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute allowedRoles={['super_admin','staff','hotel_admin']}><DashboardLayout><AttendancePage /></DashboardLayout></ProtectedRoute>} />
          <Route path="/monthlyreports" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><MonthlyReports /></DashboardLayout></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute allowedRoles={['super_admin', 'org_owner','hotel_admin','restaurant_admin','staff','hr','receptionist']}><DashboardLayout><Profile /></DashboardLayout></ProtectedRoute>} />
          <Route path="/my-orders" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><Inventory /></DashboardLayout></ProtectedRoute>} />
          <Route path="/ManagerDashboard" element={<ProtectedRoute allowedRoles={['super_admin']}><DashboardLayout><ManagerDashboard /></DashboardLayout></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
