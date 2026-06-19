import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bell, Menu, Building2, Clock, Moon, Sun } from 'lucide-react';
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
  const { user } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar, theme, toggleTheme } = useUIStore();
  const { notifications, unreadCount, fetchNotifications } = useNotificationStore();
  const isMobile = useIsMobile();
  const navigate = useNavigate()

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (isoString: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + date.toLocaleDateString();
  };

  const isSuperAdmin = user?.role === 'super_admin';

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 h-16 transition-[left] duration-300 ease-in-out border-b',
        isSuperAdmin
          ? 'bg-[#1E2A3A] border-slate-700/50 text-slate-200'
          : 'bg-sidebar border-sidebar-border text-sidebar-foreground',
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
                "w-10 h-10 bg-card rounded-full flex items-center justify-center shadow-sm border overflow-hidden transition-all shrink-0",
                isSuperAdmin ? "border-slate-700/50" : "border-sidebar-border",
                (!sidebarCollapsed && !isMobile) ? "hidden" : "flex"
              )}>
                <img src={logo} alt="Logo" className="w-8 h-8 object-contain" />
              </div>
              <div className={cn(
                "flex flex-col leading-tight transition-all",
                (!sidebarCollapsed && !isMobile) ? "hidden" : "flex"
              )}>
                <span className={cn("font-bold text-xs uppercase tracking-tight", isSuperAdmin ? "text-slate-200" : "text-foreground")}>NP Digital</span>
                <span className={cn("text-[6px] font-black uppercase tracking-[0.2em]", isSuperAdmin ? "text-primary-foreground/70" : "text-primary")}>Enterprise</span>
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

          {/* User info */}
          <div className={cn("flex items-center gap-3 ml-2 border-l pl-4", isSuperAdmin ? "border-slate-700/50" : "border-sidebar-border")}>
            <div className="hidden md:block text-right">
              <p className="text-sm font-medium leading-none mb-1 text-inherit">{user?.name}</p>
              <p className={cn("text-[10px] uppercase tracking-wider", isSuperAdmin ? "text-slate-400" : "text-muted-foreground")}>{user?.role?.replace('_', ' ')}</p>
            </div>
            <Avatar className="h-9 w-9 border-2 border-primary/20">
              <AvatarImage src={user?.avatar} />
              <AvatarFallback className={cn("font-bold text-xs", isSuperAdmin ? "bg-white/20 text-white" : "bg-primary/10 text-primary")}>
                {user?.name?.split(' ').map((n) => n[0]).join('') || 'U'}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
    </header>
  );
}
 