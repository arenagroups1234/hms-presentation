 import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

import BgImage from '@/assets/loginBg.png';
import fullLogo from '@/assets/NP1full.png';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { login, isLoading } = useAuthStore();

  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const success = await login(email, password);

    if (success) {
      toast({
        title: 'Welcome back!',
        description: 'You have successfully logged in.',
        duration: 2000,
      });

      const loggedInUser = useAuthStore.getState().user;

      switch (loggedInUser?.role) {
        case 'super_admin':
          navigate('/superadmin');
          break;

        case 'restaurant_admin':
          navigate('/restaurant/dashboard');
          break;

        case 'staff':
          navigate('/my-tasks');
          break;

        case 'manager':
          navigate('/dashboard');
          break;

        case 'receptionist':
          navigate('/dashboard');
          break;

        case 'vendor':
          navigate('/dashboard');
          break;

        case 'hr':
          navigate('/dashboard');
          break;

        case 'hotel_admin':
          navigate('/dashboard');
          break;

        default:
          navigate('/dashboard');
          break;
      }
    } else {
      toast({
        title: 'Login Failed',
        description: 'Invalid email or password.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${BgImage})`,
      }}
    >
      <div className="w-full max-w-md space-y-8 animate-slide-up">
        {/* Logo */}

        <div className="text-center">
          <img
            src={fullLogo}
            alt="Logo"
            className="h-16 mx-auto"
          />

          <p className="text-muted-foreground">
            Hotel & Restaurant Management System
          </p>
        </div>

        {/* Login Card */}

        <Card className="shadow-2xl bg-white border border-[#001f3f]/10 rounded-[30px] p-2">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-3xl font-black text-center text-[#001f3f]">
              Sign in
            </CardTitle>

            <CardDescription className="text-center font-medium text-slate-500">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form
              onSubmit={handleSubmit}
              className="space-y-6"
            >
              {/* Email */}

              <div className="space-y-2">
                <Label htmlFor="email" className="font-bold text-[#001f3f]">
                  Email Address
                </Label>

                <Input
                  id="email"
                  type="email"
                  placeholder="name@organization.com"
                  className="h-12 border-slate-200 focus:border-[#001f3f] focus:ring-[#001f3f]"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  required
                />
              </div>

              {/* Password */}

              <div className="space-y-2">
                <Label htmlFor="password" className="font-bold text-[#001f3f]">
                  Password
                </Label>

                <div className="relative">
                  <Input
                    id="password"
                    type={
                      showPassword
                        ? 'text'
                        : 'password'
                    }
                    placeholder="••••••••"
                    className="h-12 border-slate-200 focus:border-[#001f3f] focus:ring-[#001f3f]"
                    value={password}
                    onChange={(e) =>
                      setPassword(
                        e.target.value
                      )
                    }
                    required
                  />

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent text-[#001f3f]"
                    onClick={() =>
                      setShowPassword(
                        !showPassword
                      )
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Login Button */}

              <Button
                type="submit"
                className="w-full h-12 bg-[#001f3f] hover:bg-[#002b5b] text-white font-black text-lg transition-all"
                disabled={isLoading}
              >
                {isLoading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}

                Access Dashboard
              </Button>
            </form>

            {/* Stop Loading */}

            {isLoading && (
              <Button
                type="button"
                variant="outline"
                className="w-full mt-2"
                onClick={() =>
                  useAuthStore
                    .getState()
                    .resetLoading()
                }
              >
                Stop Loading
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}