 import { useState } from 'react';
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
   Hotel, 
   Menu, 
   X, 
   ArrowRight, 
   Facebook, 
   Instagram, 
   MessageCircle, 
   Linkedin, 
   MapPin, 
   Phone, 
   Mail,
   Zap
 } from 'lucide-react';
 import { useToast } from '@/hooks/use-toast';

 import logo from '@/assets/logo.jpeg';

 export default function Login() {
   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [showPassword, setShowPassword] = useState(false);
   const [isMenuOpen, setIsMenuOpen] = useState(false);

   const { login, isLoading } = useAuthStore();
   const navigate = useNavigate();
   const { toast } = useToast();

   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     const success = await login(email.toLowerCase(), password);

     if (success) {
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
     } else {
       toast({
         title: 'Login Failed',
         description: 'Invalid email or password.',
         variant: 'destructive',
       });
     }
   };

   return (
     <div className="min-h-screen bg-background text-foreground font-sans selection:bg-orange-100 blueprint-grid overflow-x-hidden relative">

       {/* Global Background Glows */}
       <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
         <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-orange-100/20 rounded-full blur-[120px]" />
         <div className="absolute bottom-[20%] left-[-10%] w-[500px] h-[500px] bg-orange-50/30 rounded-full blur-[100px]" />
       </div>

       {/* Navigation */}
       <nav className="fixed top-0 left-0 right-0 z-[100] border-b border-orange-100/50 bg-background/80 backdrop-blur-md shadow-sm">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
           <Link to="/" className="flex items-center gap-2 sm:gap-3 cursor-pointer">
             <div className="w-8 h-8 sm:w-12 sm:h-12 bg-card rounded-full flex items-center justify-center shadow-sm border border-orange-100 overflow-hidden">
               <img src={logo} alt="NP Digital Solutions" className="w-full h-full object-contain p-1" />
             </div>
             <div className="flex flex-col leading-tight text-left">
               <span className="font-bold text-sm sm:text-lg uppercase tracking-tight text-foreground">NP Digital Solutions</span>
               <span className="text-[7px] sm:text-[8px] font-black text-orange-800/60 uppercase tracking-[0.3em]">Enterprise</span>
             </div>
           </Link>

           <div className="hidden lg:flex items-center gap-10">
             {['Home', 'Features', 'Pricing', 'Contact'].map((item) => (
               <Link 
                 key={item} 
                 to={`/#${item.toLowerCase().replace(/ /g, '-')}`} 
                 className="text-[11px] font-bold text-slate-600 hover:text-black transition-colors uppercase tracking-[0.2em]"
               >
                 {item}
               </Link>
             ))}
           </div>

           <div className="flex items-center gap-2 sm:gap-6">
             <button 
               className="lg:hidden text-foreground p-1.5"
               onClick={() => setIsMenuOpen(!isMenuOpen)}
             >
               {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
             </button>
           </div>
         </div>
       </nav>

       {/* Login Content */}
       <div className="pt-32 pb-20 px-4 sm:px-6 flex items-center justify-center relative z-10 min-h-[calc(100vh-80px)]">
         <div className="w-full max-w-[420px] space-y-8">
           <div className="text-center space-y-6">
             <div className="w-24 h-24 bg-card rounded-2xl flex items-center justify-center mx-auto shadow-xl border border-border overflow-hidden">
               <img src={logo} alt="NP Digital Solutions" className="w-full h-full object-contain p-3" />
             </div>
             <div className="space-y-2">
               <h1 className="text-2xl font-bold tracking-tight text-foreground uppercase tracking-widest">Login Portal</h1>
               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">ENTERPRISE HOSPITALITY SYSTEM</p>
             </div>
           </div>

           <Card className="bg-card border-border rounded-sm shadow-2xl p-2 overflow-hidden relative">
             {/* Card Internal Watermark */}
             <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-10 mix-blend-multiply overflow-hidden">
                <img src={logo} alt="Watermark" className="w-[80%] max-w-[300px] object-contain blur-[1px] select-none" />
             </div>

             <CardHeader className="space-y-1 text-center border-b border-slate-50 pb-8 mb-6 relative z-10">
               <CardTitle className="text-xl font-bold text-foreground tracking-tighter uppercase tracking-[0.1em]">Welcome Back</CardTitle>
               <CardDescription className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Enter your credentials to access the HMS</CardDescription>
             </CardHeader>

             <CardContent className="pt-2 px-6 pb-8 relative z-10">
               <form onSubmit={handleSubmit} className="space-y-6">
                 <div className="space-y-2">
                   <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-foreground ml-1">Email Address</Label>
                   <Input
                     id="email" type="email" placeholder="ADMIN@NPDS.COM"
                     className="bg-secondary border-border h-12 rounded-sm text-foreground placeholder:text-slate-300 focus:border-black transition-all text-xs font-bold uppercase tracking-widest"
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

                 <div className="pt-4">
                   <Button
                     type="submit"
                     className="w-full h-12 rounded-sm bg-black text-white font-black uppercase tracking-[0.3em] text-[10px] hover:bg-slate-800 transition-all shadow-lg"
                     disabled={isLoading}
                   >
                     {isLoading ? <Loader2 className="animate-spin" size={18} /> : 'Authorize Login'}
                   </Button>
                 </div>
               </form>
             </CardContent>
           </Card>

           <div className="text-center">
              <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                Enterprise Secure Protocol Active
              </p>
           </div>
         </div>
       </div>

       {/* Expanded Footer */}
       <footer className="py-16 sm:py-32 px-4 sm:px-6 border-t border-border bg-card z-10 relative overflow-hidden">
         <div className="max-w-7xl mx-auto">
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 sm:gap-16 mb-16 sm:mb-24 text-left">
             <div className="space-y-6">
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-card rounded-full flex items-center justify-center shadow-lg border border-orange-50 overflow-hidden">
                   <img src={logo} alt="NP Digital Solutions" className="w-full h-full object-contain p-1.5" />
                 </div>
                 <div className="flex flex-col">
                   <span className="font-bold text-sm uppercase tracking-tighter text-foreground">NP Digital Solutions</span>
                   <span className="text-[8px] font-black text-orange-800/60 uppercase tracking-[0.3em]">Strategic Hospitality Solutions</span>
                 </div>
               </div>
               <p className="text-slate-600 text-[10px] font-medium leading-relaxed uppercase tracking-wider opacity-80">
                 Revolutionizing global hospitality with a unified, enterprise-grade management ecosystem.
               </p>
               <div className="flex gap-4">
                 {[Facebook, Instagram, MessageCircle, Linkedin].map((Icon, i) => (
                   <a key={i} href="#" className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-black transition-all">
                     <Icon size={14} />
                   </a>
                 ))}
               </div>
             </div>

             <div>
               <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground mb-8">Navigation</h4>
               <ul className="space-y-4">
                 {['Home', 'Features', 'Pricing', 'Contact'].map((link) => (
                   <li key={link}>
                     <Link to={`/#${link.toLowerCase()}`} className="text-slate-600 hover:text-black text-[9px] font-bold uppercase tracking-widest transition-colors">
                       {link}
                     </Link>
                   </li>
                 ))}
               </ul>
             </div>

             <div>
               <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground mb-8">Contact Us</h4>
               <div className="space-y-6">
                 <div className="flex items-center gap-4">
                   <Phone size={16} className="text-black" />
                   <p className="text-slate-600 text-[9px] font-bold uppercase tracking-widest">+91 9119169822</p>
                 </div>
                 <div className="flex items-center gap-4">
                   <Mail size={16} className="text-black" />
                   <p className="text-slate-600 text-[9px] font-bold uppercase tracking-widest break-all">info@npdigitalsolution.com</p>
                 </div>
               </div>
             </div>
           </div>
           <div className="pt-12 border-t border-border text-center">
             <p className="text-[8px] text-muted-foreground font-bold uppercase tracking-[0.4em]">
               &copy; 2026 NP DIGITAL SOLUTIONS. ALL RIGHTS RESERVED.
             </p>
           </div>
         </div>
       </footer>
     </div>
   );
 }