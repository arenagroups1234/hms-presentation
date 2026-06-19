import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { navigationConfig, getRoleLabel } from '@/config/navigation';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useIsMobile } from '@/hooks/use-mobile';
import React, { useState } from 'react';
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
import logo from '@/assets/logo.jpeg'
 

export function AppSidebar() {
  const { user, logout } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar, theme, toggleTheme } = useUIStore();
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  if (!user || !user.role) return null;

  const navigation = navigationConfig[user.role] || navigationConfig.hotel_admin;
  const roleLabel = getRoleLabel(user.role || 'hotel_admin');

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
    ? 'bg-[#1E2A3A] border-slate-700/50 text-slate-200' 
    : 'bg-sidebar border-sidebar-border';

  const logoBorderClass = isSuperAdmin
    ? 'border-slate-700/50'
    : 'border-sidebar-border';

  const toggleBtnClass = isSuperAdmin
    ? 'text-slate-300 hover:bg-slate-800 hover:text-white border-slate-700/50'
    : 'text-sidebar-foreground hover:bg-sidebar-accent border';

  const itemClass = (isActive: boolean) => {
    if (isSuperAdmin) {
      return isActive
        ? 'bg-slate-700 text-white font-medium shadow-sm'
        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white';
    }
    return isActive
      ? 'bg-sidebar-primary text-sidebar-primary-foreground'
      : 'text-sidebar-foreground hover:bg-sidebar-accent';
  };

  const childItemClass = (isActive: boolean) => {
    if (isSuperAdmin) {
      return isActive
        ? 'bg-slate-700 text-white font-medium'
        : 'text-slate-400 hover:text-white hover:bg-slate-800/50';
    }
    return isActive
      ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium'
      : 'text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent';
  };

  const groupBtnClass = isSuperAdmin
    ? 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
    : 'text-sidebar-foreground hover:bg-sidebar-accent';

  const footerBorderClass = isSuperAdmin
    ? 'border-slate-700/50'
    : 'border-sidebar-border';

  const userBtnClass = isSuperAdmin
    ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
    : 'text-sidebar-foreground hover:bg-sidebar-accent';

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
        <div className={cn("flex items-center justify-between h-16 px-4 border-b", logoBorderClass)}>
          {(!sidebarCollapsed || isMobile) && (
            <div className="flex items-center gap-2">
              <img src={logo} alt="Company Logo" className="h-18 w-auto object-contain" />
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
          <nav className="space-y-1">
            {navigation.map((group, index) => (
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

        {/* Footer */}
        <div className={cn("p-3 border-t space-y-2", footerBorderClass)}>
          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  userBtnClass,
                  (sidebarCollapsed && !isMobile) ? 'w-10 h-10 p-0' : 'w-full justify-start px-2'
                )}
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback className={cn("text-xs font-bold", isSuperAdmin ? "bg-white/20 text-white" : "bg-sidebar-primary text-sidebar-primary-foreground")}>
                    {user.name.split(' ').map((n) => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                {(!sidebarCollapsed || isMobile) && (
                  <div className="ml-3 text-left">
                    <p className="text-sm font-medium truncate">{user.name}</p>
                    <p className={cn("text-xs truncate", isSuperAdmin ? "text-slate-400" : "text-sidebar-muted")}>{roleLabel}</p>
                  </div>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/profile')}>
                <UserIcon className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/settings')}>
                <SettingsIcon className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
    </>
  );
}