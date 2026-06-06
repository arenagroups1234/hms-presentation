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

        <Card className="shadow-card backdrop-blur-md bg-white/30 border border-white/20">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">
              Sign in
            </CardTitle>

            <CardDescription className="text-center">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {/* Email */}

              <div className="space-y-2">
                <Label htmlFor="email">
                  Email
                </Label>

                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  required
                />
              </div>

              {/* Password */}

              <div className="space-y-2">
                <Label htmlFor="password">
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
                    placeholder="Enter your password"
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
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() =>
                      setShowPassword(
                        !showPassword
                      )
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Login Button */}

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}

                Sign in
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