import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { navigationConfig, getRoleLabel } from '@/config/navigation';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useIsMobile } from '@/hooks/use-mobile';
import React, { useState } from 'react';
import { useSubscriptionStatus } from '@/hooks/useSubscriptionStatus';
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown,
  ChevronUp,
  LogOut, 
  BookOpen,
  X,
  User as UserIcon,
  Settings as SettingsIcon,
  ArrowLeft,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { UserRole } from '@/types';
import logo from '@/assets/HotelLogo.png';
 

export function AppSidebar() {
  const { user, logout, setUser } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar, theme, toggleTheme } = useUIStore();
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const userRole = user?.role;
  const isSuperAdminViewingHotel = userRole === 'super_admin' && !!user?.hotelId;
  const navigation = isSuperAdminViewingHotel 
    ? navigationConfig.hotel_admin 
    : (userRole ? (navigationConfig[userRole] || navigationConfig.hotel_admin) : navigationConfig.hotel_admin);
  
  // Subscription & MID Feature filtering
  const isHotelRole = !!userRole && ['hotel_admin', 'manager', 'staff', 'receptionist'].includes(userRole);
  const subStatus = useSubscriptionStatus(isHotelRole);
  const hasPlan = subStatus === 'active';

  if (!userRole) return null;

  const activeHotelId = localStorage.getItem('active-branch-id') || localStorage.getItem('hotelId');
  let isMidActive = false;
  if (isHotelRole) {
    if (user?.hotel_details && typeof user.hotel_details.mid_feature === 'boolean') {
      isMidActive = user.hotel_details.mid_feature;
    } else if (activeHotelId) {
      try {
        const localMidActive = localStorage.getItem('hms-mid-active-hotels');
        const midActiveIds = localMidActive ? JSON.parse(localMidActive) : [];
        isMidActive = midActiveIds.includes(activeHotelId);
      } catch (e) {
        isMidActive = false;
      }
    }
  }

  let filteredNavigation = navigation;

  if (isHotelRole) {
    if (!hasPlan) {
      // No subscription: only show My Plans and Support Center
      const NO_PLAN_HREFS = ['/my-plans', '/support-center'];
      filteredNavigation = navigation.map(group => ({
        ...group,
        items: group.items.filter(item => NO_PLAN_HREFS.includes(item.href || ''))
      })).filter(group => group.items.length > 0);
    } else if (!isMidActive) {
      // Has plan but MID feature OFF: hide restaurant pages
      const MID_BLOCKED = ['/restaurant-orders', '/menu-management', '/table-reservations'];
      filteredNavigation = navigation.map(group => ({
        ...group,
        items: group.items.filter(item => !MID_BLOCKED.includes(item.href || ''))
      })).filter(group => group.title !== 'RESTAURANT MANAGEMENT' && group.items.length > 0);
    }
  }

  const roleLabel = getRoleLabel(userRole || 'hotel_admin');

  const toggleExpand = (title: string) => {
    setExpandedItems(prev => 
      prev.includes(title) 
        ? prev.filter(t => t !== title) 
        : [...prev, title]
    );
  };

  const isSuperAdmin = user?.role === 'super_admin';

  // Styles based on Super Admin role (light navy color theme)
  const sidebarBgClass = isSuperAdmin 
    ? 'bg-[#383f93] border-slate-700 text-slate-800' 
    : 'bg-[#383f93] border-slate-700 text-slate-800';

  const logoBorderClass = isSuperAdmin
    ? 'border-slate-700/50'
    : 'border-slate-700/50';

  const toggleBtnClass = isSuperAdmin
    ? 'text-slate-300 hover:bg-slate-800 hover:text-white border-slate-700/50'
    : 'text-slate-100 hover:bg-slate-800 hover:text-white border-slate-700/50';

  const itemClass = (isActive: boolean) => {
    if (isSuperAdmin) {
      return isActive
        ? 'bg-slate-700 text-white font-medium shadow-sm'
        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white';
    }
    return isActive
      ? 'bg-slate-700 text-white font-medium shadow-sm'
      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white';
  };

  const childItemClass = (isActive: boolean) => {
    if (isSuperAdmin) {
      return isActive
        ? 'bg-slate-700 text-white font-medium'
        : 'text-slate-400 hover:text-white hover:bg-slate-800/50';
    }
    return isActive
      ? 'bg-slate-700 text-white font-medium'
      : 'text-slate-400 hover:text-white hover:bg-slate-800/50';
  };

  const groupBtnClass = isSuperAdmin
    ? 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white';

  const footerBorderClass = isSuperAdmin
    ? 'border-slate-700/50'
    : 'border-slate-700/50';

  const userBtnClass = isSuperAdmin
    ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
    : 'text-slate-300 hover:bg-slate-800 hover:text-white';

  return (    <>
      {/* Mobile Overlay */}
      {isMobile && !sidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden animate-fade-in"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-screen transition-[width,transform] duration-300 ease-in-out flex flex-col border-r',
          sidebarBgClass,
          isMobile 
            ? (sidebarCollapsed ? '-translate-x-full w-64' : 'translate-x-0 w-64')
            : (sidebarCollapsed ? 'w-16' : 'w-64')
        )}
      >
        {/* Logo */}
        <div className={cn("flex items-center justify-between h-20 p-4 border-b", logoBorderClass)}>
          {(!sidebarCollapsed || isMobile) && (
            <div className="flex items-center gap-2">
              <img src={logo} alt="Company Logo" className="h-12 w-auto object-contain" />
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className={cn("h-8 w-8", toggleBtnClass)}
          >
            {isMobile ? (
              <X className="h-4 w-4" />
            ) : sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 px-3 py-4">
          <nav className=" space-y-1">
            {isSuperAdminViewingHotel && (
              <div className="mb-4">
                <Button 
                  onClick={() => {
                    // Reset target hotel context keys in localStorage
                    localStorage.removeItem('active-branch-id');
                    localStorage.removeItem('hotelId');
                    localStorage.removeItem('restaurantId');
                    localStorage.removeItem('organization_id');
                    localStorage.removeItem('active-org-id');
                    localStorage.removeItem('orgId');
                    localStorage.removeItem('organization_Id');

                    if (user) {
                      setUser({
                        ...user,
                        hotelId: undefined,
                        hotel_details: null,
                      });
                    }
                    navigate('/superadmin');
                  }}
                  className={cn(
                    "w-full justify-start gap-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg py-2.5 px-3 text-sm shadow-md flex items-center",
                    sidebarCollapsed && !isMobile && "justify-center px-0"
                  )}
                  title="Exit Hotel View"
                >
                  <ArrowLeft className="h-5 w-5 flex-shrink-0" />
                  {(!sidebarCollapsed || isMobile) && <span>Exit Hotel View</span>}
                </Button>
              </div>
            )}
            {filteredNavigation.map((group, index) => (
              <div key={`${group.title}-${index}`}>
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const hasChildren = item.children && item.children.length > 0;
                    const isExpanded = expandedItems.includes(item.title);
                    const isActive = item.href ? location.pathname === item.href : false;
                    
                    if (hasChildren) {
                      return (
                        <li key={item.title} className="space-y-1">
                          <button
                            onClick={() => toggleExpand(item.title)}
                            className={cn(
                              'flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                              groupBtnClass
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <item.icon className="h-5 w-5 flex-shrink-0" />
                              {(!sidebarCollapsed || isMobile) && <span>{item.title}</span>}
                            </div>
                            {(!sidebarCollapsed || isMobile) && (
                              isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                            )}
                          </button>
                          {isExpanded && (!sidebarCollapsed || isMobile) && (
                            <ul className="pl-9 space-y-1 mt-1">
                              {item.children?.map((child) => (
                                <li key={child.href}>
                                  <NavLink
                                    to={child.href}
                                    onClick={() => isMobile && toggleSidebar()}
                                    className={cn(
                                      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                                      childItemClass(location.pathname === child.href)
                                    )}
                                  >
                                    {child.icon && <child.icon className="h-4 w-4" />}
                                    <span>{child.title}</span>
                                  </NavLink>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    }

                    return (
                      <li key={item.href}>
                        <NavLink
                          to={item.href || '#'}
                          onClick={() => isMobile && toggleSidebar()}
                          className={cn(
                            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                            itemClass(isActive)
                          )}
                        >
                          <item.icon className="h-5 w-5 flex-shrink-0" />
                          {(!sidebarCollapsed || isMobile) && <span>{item.title}</span>}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </ScrollArea>

      </aside>
    </>
  );
}
