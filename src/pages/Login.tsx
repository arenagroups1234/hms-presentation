import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Loader2, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UserRole } from '@/types';
import { getRoleLabel } from '@/config/navigation';
import BgImage from '@/assets/loginBg.png'
import logo from '@/assets/favicon1.png'
import fullLogo from '@/assets/NP1full.png'

const demoCredentials: Record<UserRole, { email: string; password: string }> = {
  super_admin: { email: 'superadmin@hotel.com', password: 'demo123' },
  org_owner: { email: 'orgadmin@company.com', password: 'demo123' },
  hotel_admin: { email: 'admin@grandhotel.com', password: 'demo123' },
  restaurant_admin: { email: 'restaurant@hotel.com', password: 'demo123' },
  manager: { email: 'manager@grandhotel.com', password: 'demo123' },
  receptionist: { email: 'reception@grandhotel.com', password: 'demo123' },
  staff: { email: 'staff@grandhotel.com', password: 'demo123' },
  vendor: { email: 'vendor@supplies.com', password: 'demo123' },
  hr: { email: 'hr@company.com', password: 'demo123' },
 };

export default function Login() {
  const [email, setEmail] = useState('admin@grandhotel.com');
  const [password, setPassword] = useState('demo123');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('hotel_admin');
  const { login, isLoading, user } = useAuthStore();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
      toast({
        title: 'Welcome back!',
        description: 'You have successfully logged in.',
      });
      
      const loggedInUser = useAuthStore.getState().user;
      
      switch (loggedInUser?.role) {
        case 'super_admin':
          navigate('/superadmin');
          break;
        case 'org_owner':
          navigate('/organization/dashboard');
          break;
        case 'restaurant_admin':
          navigate('/restaurant/dashboard');
          break;
        case 'staff':
          navigate('/my-tasks');
          break;
        case 'manager':
        case 'receptionist':
        case 'vendor':
        case 'hotel_admin':
        default:
          navigate('/dashboard');
          break;
      }
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(demoCredentials[role].email);
    setPassword(demoCredentials[role].password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url(${BgImage})` }}>
      <div className="w-full max-w-md space-y-8 animate-slide-up">
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl gradient-primary shadow-lg">
              <Building2 className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">HotelHub</h1>
          </div>
          <p className="text-muted-foreground">
            Hotel Management System
          </p>
        </div>

        
        <Card className="shadow-card backdrop-blur-md bg-white/30 border border-white/20">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Sign in</CardTitle>
            <CardDescription className="text-center">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Quick Role Selector (Demo)
              <div className="space-y-2">
                <Label>Quick Login (Demo)</Label>
                <Select value={selectedRole} onValueChange={handleRoleSelect}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(demoCredentials) as UserRole[]).map((role) => (
                      <SelectItem key={role} value={role}>
                        {getRoleLabel(role)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div> */}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@hotel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign in
              </Button>
            </form>

            {isLoading && (
              <Button
                type="button"
                variant="outline"
                className="w-full mt-2"
                onClick={() => useAuthStore.getState().resetLoading()}
              >
                Stop Loading
              </Button>
            )}

            <div className="mt-6 text-center text-sm text-muted-foreground">
              <p>Demo credentials are pre-filled.</p>
              <p>Select a role above to switch accounts.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}