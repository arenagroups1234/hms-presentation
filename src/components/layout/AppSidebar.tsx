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
  Building2,
  Moon,
  Sun,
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
import logo from '@/assets/favicon1.png'
import fullLogo from '@/assets/NP1full.png'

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
          'fixed left-0 top-0 z-50 h-screen bg-sidebar transition-all duration-300 flex flex-col border-r border-sidebar-border',
          isMobile 
            ? (sidebarCollapsed ? '-translate-x-full w-64' : 'translate-x-0 w-64')
            : (sidebarCollapsed ? 'w-16' : 'w-64')
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
          {(!sidebarCollapsed || isMobile) && (
            <div className="flex items-center gap-1">
              <div className="p-1.5 rounded-lg gradient-primary">
                <Building2 className="h-5 w-5 text-sidebar-primary-foreground" />
              </div>
              <span className="font-bold text-[15px] text-sidebar-foreground ">HotelHub</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent border"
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
          <nav className="space-y-6">
            {navigation.map((group, index) => (
              <div key={`${group.title}-${index}`}>
                {(!sidebarCollapsed || isMobile) && group.title.trim() !== '' && (
                  <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-sidebar-muted">
                    {group.title}
                  </p>
                )}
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
                              'flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-sidebar-foreground hover:bg-sidebar-accent'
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
                                      location.pathname === child.href
                                        ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium'
                                        : 'text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent'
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
                            isActive
                              ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                              : 'text-sidebar-foreground hover:bg-sidebar-accent'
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
      <div className="p-3 border-t border-sidebar-border space-y-2">
        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size={(sidebarCollapsed && !isMobile) ? 'icon' : 'default'}
          onClick={toggleTheme}
          className={cn(
            'text-sidebar-foreground hover:bg-sidebar-accent',
            (!sidebarCollapsed || isMobile) && 'w-full justify-start'
          )}
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
          {(!sidebarCollapsed || isMobile) && (
            <span className="ml-3">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          )}
        </Button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className={cn(
                'text-sidebar-foreground hover:bg-sidebar-accent',
                (sidebarCollapsed && !isMobile) ? 'w-10 h-10 p-0' : 'w-full justify-start px-2'
              )}
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">
                  {user.name.split(' ').map((n) => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              {(!sidebarCollapsed || isMobile) && (
                <div className="ml-3 text-left">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-sidebar-muted truncate">{roleLabel}</p>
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