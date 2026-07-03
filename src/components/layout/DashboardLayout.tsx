import { ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { AppSidebar } from './AppSidebar';
import { TopNav } from './TopNav';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { PendingLoginChecker } from '../auth/PendingLoginChecker';

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const { sidebarCollapsed, setSidebarCollapsed } = useUIStore();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Collapse sidebar on mobile by default
  useEffect(() => {
    if (isMobile) {
      setSidebarCollapsed(true);
    }
  }, [isMobile, setSidebarCollapsed]);

  // Manage Super Admin Theme Body Class
  useEffect(() => {
    const isSuperAdmin = user?.role === 'super_admin';
    if (isSuperAdmin) {
      document.body.classList.add('super-admin-theme');
    } else {
      document.body.classList.remove('super-admin-theme');
    }
    return () => {
      document.body.classList.remove('super-admin-theme');
    };
  }, [user]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="h-screen w-screen  bg-blue-100 dark:bg-slate-950/50 text-black dark:text-back overflow-hidden relative">
      <AppSidebar />
      <TopNav />
      <PendingLoginChecker />
      <main
        className={cn(
          'h-screen pt-16 transition-[padding-left] duration-300 ease-in-out overflow-y-auto overflow-x-hidden',
          isMobile ? 'pl-0' : (sidebarCollapsed ? 'pl-16' : 'pl-64')
        )}
        style={{ scrollbarGutter: 'stable', overscrollBehaviorY: 'contain' }}
      >
        <div className="animate-fade-in">{children}</div>
      </main>
    </div>
  );
}