import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { 
  Loader2, 
  Eye, 
  EyeOff, 
  ArrowLeft
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { WaitingForApprovalModal } from '@/components/auth/WaitingForApprovalModal';
import { useLoginStatusPolling } from '@/hooks/useLoginStatusPolling';
import { getDeviceInfo } from '@/utils/deviceFingerprint';

import logo from '@/assets/nplogo.jpeg';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isWaitingForApproval, setIsWaitingForApproval] = useState(false);

  const { login, isLoading, pendingToken, pendingEmail, setLoginApproved, cancelPendingLogin } = useAuthStore();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Use the polling hook
  const pollResult = useLoginStatusPolling(pendingToken, pendingEmail, isWaitingForApproval);

  // Handle poll results
  useEffect(() => {
    if (pollResult.status === 'approved' && pollResult.data) {
      setIsWaitingForApproval(false);
      setLoginApproved(pollResult.data);
      // Small delay to let zustand state settle before reading user role
      setTimeout(() => handleLoginRedirect(), 100);
    } else if (pollResult.status === 'denied') {
      setIsWaitingForApproval(false);
      cancelPendingLogin();
      toast({
        title: 'Login Denied',
        description: 'Your login request was denied by the active session.',
        variant: 'destructive',
      });
    } else if (pollResult.status === 'error') {
      setIsWaitingForApproval(false);
      cancelPendingLogin();
      toast({
        title: 'Error',
        description: pollResult.error || 'Failed to check login status',
        variant: 'destructive',
      });
    }
  }, [pollResult.status]);

  const handleLoginRedirect = () => {
    toast({
      title: 'Welcome back!',
      description: 'You have successfully logged in.',
      duration: 2000,
    });

    const loggedInUser = useAuthStore.getState().user;

    switch (loggedInUser?.role) {
      case 'super_admin': navigate('/superadmin'); break;
      case 'org_owner': navigate('/organization/dashboard'); break;
      case 'restaurant_admin': navigate('/restaurant/dashboard'); break;
      case 'staff': navigate('/my-tasks'); break;
      default: navigate('/dashboard'); break;
    }
  };

  const handleCancelWaiting = () => {
    setIsWaitingForApproval(false);
    cancelPendingLogin();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await login(email.toLowerCase(), password);

      if (result === true) {
        handleLoginRedirect();
      } else if (result === 'PENDING_APPROVAL') {
        setIsWaitingForApproval(true);
      } else {
        toast({
          title: 'Login Failed',
          description: 'Invalid email or password.',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Login Failed',
        description: error.message || 'Invalid email or password.',
        variant: 'destructive',
      });
    }
  };

  const handleWhatsAppRedirect = (subject: string) => {
    const message = `Hello, I need assistance with: ${subject}`;
    const encodedText = encodeURIComponent(message);
    window.open(`https://wa.me/919119169822?text=${encodedText}`, '_blank');
  };

  return (
    <div className="h-screen w-screen bg-background text-foreground font-sans selection:bg-orange-100 blueprint-grid overflow-hidden relative flex flex-col items-center justify-center">

      {/* Global Background Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-orange-100/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] left-[-10%] w-[500px] h-[500px] bg-orange-55/30 rounded-full blur-[100px]" />
      </div>

      {/* Back Button */}
      <Link 
        to="/" 
        className="absolute top-6 left-6 z-20 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-black dark:text-slate-400 dark:hover:text-white transition-all bg-card/50 hover:bg-card px-4 py-2 rounded-xl border border-border/50 shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      {/* Login Content */}
      <div className="w-full max-w-[420px] px-4 space-y-6 relative z-10">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center mx-auto">
            <img src={logo} alt="HotelMind Logo" className="h-16 w-auto object-contain" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-foreground uppercase tracking-widest">Login Portal</h1>
          </div>
        </div>

        <Card className="bg-card border-border rounded-sm shadow-2xl p-1 sm:p-2 overflow-hidden relative">
          {/* Card Internal Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-10 mix-blend-multiply overflow-hidden">
             <img src={logo} alt="Watermark" className="w-[80%] max-w-[300px] object-contain blur-[1px] select-none" />
          </div>

          <CardHeader className="space-y-1 text-center border-b border-slate-50 pb-6 mb-4 relative z-10">
            <CardTitle className="text-xl font-bold text-foreground tracking-tighter uppercase tracking-[0.1em]">Welcome Back</CardTitle>
            <CardDescription className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Enter your credentials to access the HMS</CardDescription>
          </CardHeader>

          <CardContent className="pt-2 px-6 pb-6 relative z-10">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-foreground ml-1">Email Address</Label>
                <Input
                  id="email" type="email" placeholder="admin@npds.com"
                  className="bg-secondary border-border h-12 rounded-sm text-foreground placeholder:text-slate-300 focus:border-black transition-all text-xs font-bold tracking-widest"
                  value={email} onChange={(e) => setEmail(e.target.value)} required 
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest text-foreground">Password</Label>
                  <button 
                    type="button"
                    onClick={() => handleWhatsAppRedirect('Password Reset')}
                    className="text-[9px] font-black text-amber-600 uppercase tracking-widest hover:text-amber-700 transition-colors"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••"
                    className="bg-secondary border-border h-12 rounded-sm text-foreground placeholder:text-slate-300 focus:border-black transition-all text-sm tracking-widest"
                    value={password} onChange={(e) => setPassword(e.target.value)} required
                  />
                  <Button
                    type="button" variant="ghost" size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-black"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </Button>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full h-12 rounded-sm bg-black text-white font-black uppercase tracking-[0.3em] text-[10px] hover:bg-slate-800 transition-all shadow-lg"
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="animate-spin" size={18} /> : 'Authorize Login'}
                </Button>
              </div>
            </form>

            {/* Quick Demo Credentials */}
            <div className="mt-5 pt-4 border-t border-border/60">
              <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground text-center mb-2.5">
                Quick Demo Access (Password: password)
              </p>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {[
                  { label: 'Super Admin', email: 'superadmin@hms.com' },
                  { label: 'Hotel Admin', email: 'hoteladmin@hms.com' },
                  { label: 'Restaurant', email: 'restaurantadmin@hms.com' },
                  { label: 'Manager', email: 'manager@hms.com' },
                  { label: 'Receptionist', email: 'receptionist@hms.com' },
                  { label: 'HR', email: 'hr@hms.com' },
                  { label: 'Staff', email: 'staff@hms.com' },
                ].map((demo) => (
                  <button
                    key={demo.email}
                    type="button"
                    onClick={() => {
                      setEmail(demo.email);
                      setPassword('password');
                    }}
                    className="px-2.5 py-1 text-[10px] font-bold rounded border border-border bg-secondary/60 hover:bg-black hover:text-white transition-colors"
                  >
                    {demo.label}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
           <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest flex items-center justify-center gap-2">
             <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
             Enterprise Secure Protocol Active
           </p>
        </div>
      </div>

      {/* Waiting For Approval Modal */}
      <WaitingForApprovalModal
        open={isWaitingForApproval}
        deviceInfo={getDeviceInfo()}
        onCancel={handleCancelWaiting}
      />
    </div>
  );
}