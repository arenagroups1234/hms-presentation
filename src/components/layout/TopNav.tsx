import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bell, Menu, Building2, Clock, Moon, Sun, LogOut, User as UserIcon } from 'lucide-react';
import { getRoleLabel } from '@/config/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { useNavigate } from 'react-router-dom';

import logo from '@/assets/logo.jpeg';

export function TopNav() {
  const { user, logout } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar, theme, toggleTheme } = useUIStore();
  const { notifications, unreadCount, fetchNotifications } = useNotificationStore();
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const formatDate = (isoString: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + date.toLocaleDateString();
  };

  const roleLabel = user ? getRoleLabel(user.role) : '';
  const isSuperAdmin = user?.role === 'super_admin';

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 h-16 transition-[left] duration-300 ease-in-out border-b',
        isSuperAdmin
          ? 'bg-[#383f93] border-slate-700/50 text-slate-200'
          : 'bg-[#383f93] border-slate-700/50 text-slate-200',
        isMobile ? 'left-0' : (sidebarCollapsed ? 'left-16' : 'left-64')
      )}
    >
      <div className="flex items-center justify-between h-full px-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className={cn("lg:hidden", isSuperAdmin ? "text-slate-300 hover:bg-slate-850 hover:text-white" : "")}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <div className="flex items-center gap-2">
              <div className={cn(
                "h-12 flex items-center justify-center transition-all shrink-0",
                (!sidebarCollapsed && !isMobile) ? "hidden" : "flex"
              )}>
                <img src={logo} alt="Logo" className="h-10 w-auto object-contain" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-4">
          {/* Theme Toggle */}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleTheme} 
            className={cn("flex", isSuperAdmin ? "text-slate-300 hover:bg-slate-800 hover:text-white" : "")}
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          {/* Notifications */}
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn("relative", isSuperAdmin ? "text-slate-300 hover:bg-slate-800 hover:text-white" : "")}
            onClick={() => navigate('/all-notifications')}
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                {unreadCount}
              </Badge>
            )}
          </Button>

          {/* User Menu Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "flex items-center gap-3 ml-2 border-l border-slate-700/50 pl-4 h-10 hover:bg-slate-800/20 hover:text-white transition-all text-inherit font-normal rounded-lg px-3 py-1.5"
                )}
              >
                <div className="hidden md:block text-right">
                  <p className="text-sm font-medium leading-none mb-1 text-inherit">
                    {user?.role === 'super_admin' ? 'npadmin' : user?.name}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">
                    {user?.role === 'super_admin' ? 'SUPER ADMIN' : roleLabel}
                  </p>
                </div>
                <Avatar className="h-9 w-9 border-2 border-white/20">
                  <AvatarImage src={user?.avatar} />
                  <AvatarFallback className="font-bold text-xs bg-white/20 text-white">
                    {user?.role === 'super_admin' ? 'NP' : (user?.name?.split(' ').map((n) => n[0]).join('') || 'U')}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div>
                  <p className="font-medium">{user?.role === 'super_admin' ? 'npadmin' : user?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {user?.role === 'super_admin' ? 'superadmin@hms.com' : user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/profile')}>
                <UserIcon className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
 
