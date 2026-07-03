import { ReactNode, useEffect, useRef } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { UserRole } from '@/types';
import { useToast } from '@/hooks/use-toast';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const location = useLocation();
  const { toast } = useToast();
  const navigate = useNavigate();
  const toastShownRef = useRef(false);

  const activeHotelId = localStorage.getItem('active-branch-id') || localStorage.getItem('hotelId') || 'hotel-default';
  const isHotelRole = user && ['hotel_admin', 'manager', 'staff', 'receptionist'].includes(user.role);

  // Check subscription status
  let hasPlan = true;
  if (isHotelRole) {
    const localKey = `hms-active-sub-${activeHotelId}`;
    const localData = localStorage.getItem(localKey);
    if (localData) {
      try {
        const parsed = JSON.parse(localData);
        hasPlan = parsed.status === 'active';
      } catch (e) {
        hasPlan = false;
      }
    } else {
      hasPlan = false;
    }
  }

  // Check MID feature status
  let isMidFeatureActive = false;
  if (isHotelRole) {
    try {
      const localMidActive = localStorage.getItem('hms-mid-active-hotels');
      const midActiveIds = localMidActive ? JSON.parse(localMidActive) : [];
      isMidFeatureActive = midActiveIds.includes(activeHotelId);
    } catch (e) {
      isMidFeatureActive = false;
    }
  }

  useEffect(() => {
    if (isLoading || !isAuthenticated || !user) return;

    // Trigger redirection / toast if no plan
    if (isHotelRole && !hasPlan && location.pathname !== '/my-plans') {
      if (!toastShownRef.current) {
        toast({
          title: 'Subscription Required',
          description: 'Please purchase a plan to continue. First time? Purchase a plan to get started.',
          variant: 'destructive'
        });
        toastShownRef.current = true;
        setTimeout(() => { toastShownRef.current = false; }, 3000);
      }
      navigate('/my-plans', { replace: true });
    }

    // Trigger redirection / toast if MID is off but accessing blocked pages
    const blockedRoutes = ['/restaurant-orders', '/menu-management', '/table-reservations', '/bookings'];
    if (isHotelRole && !isMidFeatureActive && blockedRoutes.includes(location.pathname)) {
      toast({
        title: 'Access Restricted',
        description: 'Upgrade your subscription or contact admin to enable premium features.',
        variant: 'destructive'
      });
      navigate('/dashboard', { replace: true });
    }
  }, [isLoading, isAuthenticated, user, isHotelRole, hasPlan, location.pathname, isMidFeatureActive, navigate, toast]);

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center font-bold text-slate-500">Loading HMS Grid...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (isHotelRole && !hasPlan && location.pathname !== '/my-plans') {
    return null;
  }

  const blockedRoutes = ['/restaurant-orders', '/menu-management', '/table-reservations', '/bookings'];
  if (isHotelRole && !isMidFeatureActive && blockedRoutes.includes(location.pathname)) {
    return null;
  }

  return <>{children}</>;
}
