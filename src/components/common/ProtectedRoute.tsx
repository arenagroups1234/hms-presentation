import { ReactNode, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { UserRole } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { useSubscriptionStatus } from '@/hooks/useSubscriptionStatus';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ShoppingBag, AlertTriangle } from 'lucide-react';
import { isMidFeatureActiveForHotel } from '@/lib/utils';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

// Pages accessible even without a subscription
const NO_PLAN_ALLOWED = ['/my-plans', '/support-center', '/superadmin'];

// Pages that require MID feature to be ON
const MID_BLOCKED_ROUTES = ['/restaurant-orders', '/menu-management', '/table-reservations'];

/** Modal shown immediately on login if no plan is purchased */
function NoPlanModal({ open, onGoToPlans }: { open: boolean; onGoToPlans: () => void }) {
  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-md rounded-2xl border-none shadow-2xl [&>button]:hidden"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <div className="flex flex-col items-center text-center gap-4 py-4">
          <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-rose-500" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800">
              No Active Subscription
            </DialogTitle>
            <DialogDescription className="text-slate-500 mt-1">
              Your property doesn't have an active plan. Please purchase a subscription to access all features of HotelMind HMS.
            </DialogDescription>
          </DialogHeader>

          <ul className="text-left space-y-2 w-full px-4 mt-2">
            {['Room Management', 'Guest Management', 'Bookings & Reservations', 'Reports & Analytics'].map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">✓</span>
                {f}
              </li>
            ))}
          </ul>

          <Button
            className="w-full mt-4 h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 font-bold text-white shadow-lg shadow-blue-200 rounded-xl"
            onClick={onGoToPlans}
          >
            <ShoppingBag className="w-4 h-4 mr-2" />
            Purchase a Plan Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const location = useLocation();
  const { toast } = useToast();
  const navigate = useNavigate();

  const isSuperAdminViewingHotel = user?.role === 'super_admin' && !!user?.hotelId;
  const isHotelRole = !!(user && (['hotel_admin', 'manager', 'staff', 'receptionist'].includes(user.role) || isSuperAdminViewingHotel));
  const activeHotelId = user?.hotelId || user?.hotel || user?.hotel_details?.id || localStorage.getItem('active-branch-id') || localStorage.getItem('hotelId') || null;

  // ── Real API subscription check ──────────────────────────────────────────
  const subStatus = useSubscriptionStatus(isHotelRole);
  const hasPlan = (user?.role === 'super_admin' && !user?.hotelId) ? true : (subStatus === 'active');
  const subLoading = (user?.role === 'super_admin' && !user?.hotelId) ? false : (subStatus === 'loading');

  // ── MID Feature check ────────────────────────────────────────────────────
  const isMidActive = isMidFeatureActiveForHotel(activeHotelId, user?.hotel_details);

  // ── Popup modal state ────────────────────────────────────────────────────
  const [showNoPlanModal, setShowNoPlanModal] = useState(false);
  const modalShownRef = useRef(false);

  useEffect(() => {
    if (isLoading || subLoading || !isAuthenticated || !user) return;

    // Show popup + redirect for hotel roles or SuperAdmin in hotel view with no plan, on first protected page hit
    if (isHotelRole && !hasPlan && !NO_PLAN_ALLOWED.includes(location.pathname)) {
      if (!modalShownRef.current) {
        modalShownRef.current = true;
        setShowNoPlanModal(true);
        toast({
          title: 'No Active Subscription Plan',
          description: 'This property does not have an active plan. Please purchase a plan to access features.',
          variant: 'destructive',
        });
      }
      navigate('/my-plans', { replace: true });
      return;
    }

    // MID feature guard
    if (isHotelRole && hasPlan && !isMidActive && MID_BLOCKED_ROUTES.includes(location.pathname)) {
      toast({
        title: 'Access Restricted',
        description: 'MID Feature is disabled for this property. Contact SuperAdmin to activate it.',
        variant: 'destructive',
      });
      navigate('/dashboard', { replace: true });
    }
  }, [isLoading, subLoading, isAuthenticated, user, isHotelRole, hasPlan, location.pathname, isMidActive, navigate, toast]);

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading || (isHotelRole && subLoading)) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-semibold text-sm">Verifying access...</p>
        </div>
      </div>
    );
  }

  // ── Not authenticated ────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // ── Role guard ───────────────────────────────────────────────────────────
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // ── No plan: only allow whitelisted pages ────────────────────────────────
  if (isHotelRole && !hasPlan && !NO_PLAN_ALLOWED.includes(location.pathname)) {
    return (
      <NoPlanModal
        open={showNoPlanModal}
        onGoToPlans={() => { setShowNoPlanModal(false); navigate('/my-plans', { replace: true }); }}
      />
    );
  }

  // ── MID guard: block restricted routes ───────────────────────────────────
  if (isHotelRole && hasPlan && !isMidActive && MID_BLOCKED_ROUTES.includes(location.pathname)) {
    return null;
  }

  return (
    <>
      {/* Show no-plan popup overlay on top of allowed pages (/my-plans) */}
      {isHotelRole && !hasPlan && (
        <NoPlanModal
          open={showNoPlanModal}
          onGoToPlans={() => { setShowNoPlanModal(false); navigate('/my-plans', { replace: true }); }}
        />
      )}
      {children}
    </>
  );
}
