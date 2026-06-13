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

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 h-16 bg-sidebar border-b border-sidebar-border transition-all duration-300 text-sidebar-foreground',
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
              className="lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <div className="flex items-center gap-2">
              <div className={cn(
                "w-10 h-10 bg-card rounded-full flex items-center justify-center shadow-sm border border-sidebar-border overflow-hidden transition-all",
                (!sidebarCollapsed && !isMobile) ? "hidden" : "flex"
              )}>
                <img src={logo} alt="Logo" className="w-full h-full object-contain p-1" />
              </div>
              <div className={cn(
                "flex flex-col leading-tight transition-all",
                (!sidebarCollapsed && !isMobile) ? "hidden" : "flex"
              )}>
                <span className="font-bold text-xs uppercase tracking-tight text-foreground">NP Digital</span>
                <span className="text-[6px] font-black text-primary uppercase tracking-[0.2em]">Enterprise</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-4">
          {/* Theme Toggle */}
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="flex">
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          {/* Notifications */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="relative"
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
          <div className="flex items-center gap-3 ml-2 border-l pl-4">
            <div className="hidden md:block text-right">
              <p className="text-sm font-medium leading-none mb-1">{user?.name}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{user?.role?.replace('_', ' ')}</p>
            </div>
            <Avatar className="h-9 w-9 border-2 border-primary/20">
              <AvatarImage src={user?.avatar} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs">
                {user?.name?.split(' ').map((n) => n[0]).join('') || 'U'}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
    </header>
  );
}
 