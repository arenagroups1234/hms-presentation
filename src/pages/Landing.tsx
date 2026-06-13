import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  Hotel, 
  Utensils, 
  BarChart3, 
  LayoutDashboard,
  Zap,
  CheckCircle2,
  Calendar,
  Layers,
  Settings,
  Activity,
  CreditCard,
  ClipboardList,
  UserCheck,
  Package,
  BadgeDollarSign,
  Globe,
  Plus,
  ArrowUpRight,
  Lock,
  Phone,
  Mail,
  MapPin,
  Instagram,
  Facebook,
  Linkedin,
  MessageCircle,
  Smartphone,
  Server,
  Building2,
  Waves,
  Mountain,
  Castle,
  Key,
  Menu,
  X,
  Star,
  Quote
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import logo from '@/assets/logo.jpeg';

const Landing = () => {
  const { toast } = useToast();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    hotelName: '',
    plan: 'Starter',
    message: ''
  });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Message Sent!",
      description: "We'll get back to you shortly.",
    });
    setContactForm({
      name: '', email: '', phone: '', hotelName: '', plan: 'Starter', message: ''
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { y: 10, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 },
    },
  };

  const handleWhatsAppRedirect = (subject: string) => {
    const phoneNumber = "919119169822";
    const message = encodeURIComponent(`Hello NP Digital Solutions Team, I am interested in ${subject}. Please provide more details.`);
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-orange-100 blueprint-grid overflow-x-hidden relative">

      {/* Global Background Glows - Warm for cream theme */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-orange-100/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] left-[-10%] w-[500px] h-[500px] bg-orange-50/30 rounded-full blur-[100px]" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[100] border-b border-orange-100/50 bg-background/80 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-8 h-8 sm:w-12 sm:h-12 bg-card rounded-full flex items-center justify-center shadow-sm border border-orange-100 overflow-hidden">
              <img src={logo} alt="NP Digital Solutions" className="w-full h-full object-contain p-1" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-bold text-sm sm:text-lg uppercase tracking-tight text-foreground">NP Digital Solutions</span>
              <span className="text-[7px] sm:text-[8px] font-black text-orange-800/60 uppercase tracking-[0.3em]">Enterprise</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-10">
            {['Home', 'How it Works', 'Features', 'Pricing', 'Contact'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase().replace(/ /g, '-')}`} 
                className="text-[11px] font-bold text-slate-600 hover:text-black transition-colors uppercase tracking-[0.2em]"
              >
                {item}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-6">
            <Link to="/login" className="hidden sm:block text-[11px] font-bold text-slate-600 hover:text-black uppercase tracking-[0.2em] transition-colors">Log in</Link>
            <Link 
              to="/login" 
              className="bg-black text-white px-3 sm:px-6 py-2 sm:py-2.5 rounded-sm text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
            >
              Get Started
            </Link>
            
            {/* Mobile Menu Toggle */}
            <button 
              className="lg:hidden text-foreground p-1.5"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {isMenuOpen && (
          <div className="lg:hidden fixed top-16 left-0 right-0 h-[calc(100vh-4rem)] bg-card/95 backdrop-blur-xl z-[90] p-8 flex flex-col items-center justify-start pt-12 gap-8 border-t border-border overflow-y-auto pb-20">
            {['Home', 'How it Works', 'Features', 'Pricing', 'Contact'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase().replace(/ /g, '-')}`} 
                className="text-xl font-bold text-slate-600 hover:text-black uppercase tracking-[0.2em] transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {item}
              </a>
            ))}
            <div className="w-16 h-px bg-slate-200 my-2" />
            <Link 
              to="/login" 
              className="text-lg font-bold text-slate-600 hover:text-black uppercase tracking-[0.2em] transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Log in
            </Link>
            <Link 
              to="/login" 
              className="bg-black text-white px-10 py-4 rounded-sm text-sm font-bold uppercase tracking-[0.3em] hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
              onClick={() => setIsMenuOpen(false)}
            >
              Get Started
            </Link>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="pt-28 sm:pt-48 pb-16 sm:pb-32 px-4 sm:px-6 text-center relative z-10">
        <motion.div 
          className="max-w-4xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div 
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-3 sm:px-4 py-1 rounded-full bg-secondary border border-border text-slate-600 text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] mb-6 sm:mb-12"
          >
            <Zap size={12} className="sm:w-[14px] sm:h-[14px] fill-black text-black" />
            Next-Gen Hotel Operations
          </motion.div>
          
          <motion.h1 
            variants={itemVariants}
            className="text-3xl sm:text-5xl lg:text-7xl font-black mb-6 sm:mb-12 leading-[1.1] tracking-tighter text-foreground uppercase"
          >
            The Complete Hotel & <br />
            <span className="bg-slate-100 px-4 sm:px-6 py-1 sm:py-2 inline-block mt-2 sm:mt-4">Management System</span>
          </motion.h1>
          
          <motion.p 
            variants={itemVariants}
            className="text-sm sm:text-lg lg:text-xl text-slate-600 max-w-2xl mx-auto mb-8 sm:mb-14 leading-relaxed font-medium"
          >
            Manage Hotels, Rooms, Bookings, Restaurant, Staff, Inventory, Billing and Analytics from one platform.
          </motion.p>

          <motion.div 
            variants={itemVariants}
            className="flex flex-row justify-center gap-3 sm:gap-6 px-2"
          >
            <Link 
              to="/login" 
              className="bg-black text-white px-4 sm:px-12 py-3 sm:py-5 rounded-sm font-bold text-[8px] sm:text-[11px] uppercase tracking-[0.15em] sm:tracking-[0.3em] hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200 whitespace-nowrap"
            >
              Get Started Now
            </Link>
            <button 
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-card border border-border text-foreground px-4 sm:px-12 py-3 sm:py-5 rounded-sm font-bold text-[8px] sm:text-[11px] uppercase tracking-[0.15em] sm:tracking-[0.3em] hover:bg-secondary transition-all whitespace-nowrap"
            >
              Book Demo
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* Trusted Partners */}
      <section className="py-10 sm:py-20 border-t border-border bg-card relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <div className="text-[8px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] sm:tracking-[0.4em] mb-8 sm:mb-12">Trusted by Industry Leaders</div>
          <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-12 lg:gap-24 transition-all duration-700">
             {[
               { icon: Hotel, label: "Grand Plaza", color: "text-foreground", bg: "bg-secondary", border: "border-border" },
               { icon: Building2, label: "Ocean View", color: "text-foreground", bg: "bg-secondary", border: "border-border" },
               { icon: Castle, label: "Royal Suites", color: "text-foreground", bg: "bg-secondary", border: "border-border" },
               { icon: Mountain, label: "Alpine Lodge", color: "text-foreground", bg: "bg-secondary", border: "border-border" },
               { icon: Waves, label: "Azure Resort", color: "text-foreground", bg: "bg-secondary", border: "border-border" }
             ].map((brand, i) => (
               <div key={i} className="flex items-center gap-2 group cursor-pointer">
                  <div className={`w-7 h-7 sm:w-10 sm:h-10 ${brand.bg} rounded-full flex items-center justify-center border ${brand.border} group-hover:scale-110 transition-all duration-300`}>
                    <brand.icon size={14} className={`${brand.color} sm:w-5 sm:h-5`} />
                  </div>
                  <span className={`text-[9px] sm:text-sm font-bold tracking-tighter text-slate-600 uppercase group-hover:text-black transition-colors`}>{brand.label}</span>
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-6 sm:py-12 bg-slate-900 border-y border-black relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-2 sm:flex sm:flex-wrap justify-around gap-6 sm:gap-12 text-center">
           {[
             { label: "Hotels Globally", value: "120+" },
             { label: "Rooms Managed", value: "8K+" },
             { label: "Total Bookings", value: "250K+" },
             { label: "System Uptime", value: "99.9%" }
           ].map((stat, i) => (
             <div key={i}>
               <div className="text-[8px] sm:text-[10px] text-muted-foreground uppercase tracking-[0.2em] sm:tracking-[0.3em] font-bold mb-1">{stat.label}</div>
               <div className="text-xl sm:text-3xl font-bold text-white tracking-tight">{stat.value}</div>
             </div>
           ))}
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-16 sm:py-40 px-4 sm:px-6 relative z-10 bg-card">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150px] sm:w-[400px] h-[150px] sm:h-[400px] bg-muted rounded-full blur-[80px] sm:blur-[100px] -z-10" />
        <div className="max-w-6xl mx-auto text-center">
          <div className="text-black font-bold text-[8px] sm:text-[10px] uppercase tracking-[0.4em] sm:tracking-[0.5em] mb-4">Seamless Integration</div>
          <h2 className="text-2xl sm:text-4xl lg:text-6xl font-semibold text-foreground uppercase tracking-tight mb-10 sm:mb-20">How HMS Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { title: "Create Hotel", desc: "Set up your hotel profile and basic information in minutes.", icon: Plus },
              { title: "Configure Rooms", desc: "Define room types, amenities, and dynamic pricing strategies.", icon: Layers },
              { title: "Add Staff", desc: "Assign roles, permissions, and set up department workflows.", icon: Users },
              { title: "Start Bookings", desc: "Begin taking reservations across all channels instantly.", icon: ArrowUpRight }
            ].map((item, i) => (
              <div key={i} className="relative p-5 sm:p-10 bg-card border border-border rounded-sm hover:border-black transition-all group text-left shadow-sm">
                <div className="w-8 h-8 sm:w-12 h-12 bg-secondary rounded-sm flex items-center justify-center mb-6 sm:mb-10 group-hover:bg-black transition-all">
                  <item.icon className="text-foreground group-hover:text-white" size={24} strokeWidth={1.5} />
                </div>
                <h3 className="text-[10px] sm:text-sm font-bold text-foreground mb-2 sm:mb-4 uppercase tracking-[0.15em] sm:tracking-[0.2em]">{item.title}</h3>
                <p className="text-slate-600 text-[9px] sm:text-xs leading-relaxed font-medium">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-16 sm:py-40 px-4 sm:px-6 relative overflow-hidden text-center z-10 bg-secondary/50">
        <div className="absolute bottom-[10%] right-[0%] w-[150px] sm:w-[400px] h-[150px] sm:h-[400px] bg-slate-200/20 rounded-full blur-[80px] sm:blur-[100px] -z-10" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center mb-12 sm:mb-32">
             <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-black text-white text-[7px] sm:text-[9px] font-bold uppercase tracking-[0.25em] sm:tracking-[0.3em] mb-6">
                Enterprise Ecosystem
             </div>
             <h2 className="text-2xl sm:text-4xl lg:text-6xl font-semibold text-foreground uppercase tracking-tight mb-4">12 Premium Modules</h2>
             <p className="text-slate-600 max-w-2xl text-[10px] sm:text-sm font-medium uppercase tracking-widest leading-relaxed px-4 opacity-80">
               A unified suite of specialized tools designed for high-performance hospitality management.
             </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-muted border border-border rounded-sm overflow-hidden shadow-xl">
            {[
              { icon: Hotel, name: "Room Management", image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=600", desc: "Institutional oversight of inventory and allocation systems." },
              { icon: Calendar, name: "Booking Engine", image: "https://images.unsplash.com/photo-1506784365847-bbad939e9335?auto=format&fit=crop&q=80&w=600", desc: "Multi-channel synchronization with real-time processing." },
              { icon: Utensils, name: "Restaurant POS", image: "https://images.unsplash.com/photo-1556742044-3c52d6e88c62?auto=format&fit=crop&q=80&w=600", desc: "Integrated kitchen terminal workflows and fiscal compliance." },
              { icon: UserCheck, name: "Guest CRM", image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=600", desc: "Sophisticated profile auditing and loyalty governance." },
              { icon: ClipboardList, name: "Housekeeping", image: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600", desc: "Real-time task scheduling with status auditing." },
              { icon: Package, name: "Inventory", image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600", desc: "Precision stock monitoring and multi-vendor reconciliation." },
              { icon: Users, name: "HR & Payroll", image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=600", desc: "Unified employee management and tax compliance." },
              { icon: Server, name: "Vendor Management", image: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=600", desc: "Centralized supplier portal and contract oversight." },
              { icon: BadgeDollarSign, name: "Accounting", image: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&q=80&w=600", desc: "GST-compliant ledger system with real-time auditing." },
              { icon: BarChart3, name: "Analytics", image: "https://images.unsplash.com/photo-1543286386-713bdd548da4?auto=format&fit=crop&q=80&w=600", desc: "Predictive occupancy reporting and financial forensics." },
              { icon: Globe, name: "Multi Hotel", image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=600", desc: "Master chain governance across global portfolios." },
              { icon: Smartphone, name: "Mobile App", image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=600", desc: "Encrypted mobile command center for 24/7 oversight." },
            ].map((module, i) => (
              <div key={i} className="bg-card group hover:bg-secondary transition-all relative flex flex-col overflow-hidden text-left">
                <div className="relative h-32 sm:h-48 w-full overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-700">
                  <img src={module.image} alt={module.name} className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
                  <div className="absolute bottom-3 left-4 sm:bottom-4 sm:left-6 w-8 h-8 sm:w-10 sm:h-10 rounded-sm bg-card border border-border flex items-center justify-center shadow-md">
                    <module.icon className="text-muted-foreground group-hover:text-black" size={20} strokeWidth={1.5} />
                  </div>
                </div>
                <div className="p-5 sm:p-8 pt-4 sm:pt-6 flex flex-col flex-1">
                  <div className="absolute top-0 left-0 w-1 h-0 bg-black group-hover:h-full transition-all duration-300" />
                  <h3 className="text-[9px] sm:text-xs font-black text-foreground uppercase tracking-[0.15em] sm:tracking-[0.2em] mb-2 sm:mb-4 group-hover:text-black transition-colors">{module.name}</h3>
                  <p className="text-slate-600 text-[8px] sm:text-[10px] leading-relaxed font-bold uppercase tracking-widest opacity-80 mb-5 sm:mb-8">{module.desc}</p>
                  <button onClick={() => handleWhatsAppRedirect(`${module.name} Module`)} className="mt-auto flex items-center gap-2 text-[8px] sm:text-[9px] font-bold text-black opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all uppercase tracking-widest">
                    DETAILS <ArrowRight size={10} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section id="security" className="py-16 sm:py-40 px-4 sm:px-6 relative blueprint-grid border-y border-border z-10 bg-card">
        <div className="absolute top-[20%] left-[10%] w-[180px] sm:w-[500px] h-[180px] sm:h-[500px] bg-secondary rounded-full blur-[80px] sm:blur-[120px] -z-10" />
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-24">
          <div className="flex flex-col text-left">
            <div className="mb-8 sm:mb-16 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-slate-900 border border-black text-white text-[7px] sm:text-[9px] font-bold uppercase tracking-[0.25em] sm:tracking-[0.3em] mb-4 sm:mb-6">Security Protocol</div>
              <h2 className="text-xl sm:text-4xl lg:text-6xl font-bold text-foreground leading-[1.1] sm:leading-[1.05] tracking-tighter uppercase mb-4">ENTERPRISE GRADE <br className="hidden sm:block" /> HOSPITALITY PLATFORM</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {[
                { icon: UserCheck, name: "Secure Guest Management" },
                { icon: Building2, name: "Multi Property Access" },
                { icon: Key, name: "Staff Role Management" },
                { icon: Activity, name: "Real-Time Booking Sync" },
                { icon: Server, name: "Cloud Based Operations" },
                { icon: CreditCard, name: "Secure Payment Processing" }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 bg-card border border-border p-4 sm:p-6 rounded-sm hover:border-black transition-colors group shadow-sm">
                  <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-sm bg-secondary border border-border flex items-center justify-center shrink-0">
                     <item.icon className="text-muted-foreground group-hover:text-black" size={20} strokeWidth={1.5} />
                  </div>
                  <span className="text-[8px] sm:text-[10px] font-bold text-slate-600 uppercase tracking-widest leading-tight">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-center lg:justify-end">
            <div className="w-full max-w-[550px] aspect-[1.4/1] bg-card relative overflow-hidden flex flex-col justify-between p-6 sm:p-8 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] rounded-md border-4 border-double border-border group transition-all duration-500 hover:shadow-2xl">
               
               {/* Corner Accents - Top Left */}
               <div className="absolute top-0 left-0 w-24 sm:w-32 h-24 sm:h-32">
                 <div className="absolute top-0 left-0 border-t-[80px] sm:border-t-[100px] border-r-[80px] sm:border-r-[100px] border-t-[#1a1a1a] border-r-transparent z-10" />
                 <div className="absolute top-0 left-0 border-t-[70px] sm:border-t-[90px] border-r-[70px] sm:border-r-[90px] border-t-amber-500 border-r-transparent z-0 translate-x-1 sm:translate-x-2 translate-y-1 sm:translate-y-2" />
               </div>

               {/* Corner Accents - Bottom Right */}
               <div className="absolute bottom-0 right-0 w-24 sm:w-32 h-24 sm:h-32">
                 <div className="absolute bottom-0 right-0 border-b-[80px] sm:border-b-[100px] border-l-[80px] sm:border-l-[100px] border-b-[#1a1a1a] border-l-transparent z-10" />
                 <div className="absolute bottom-0 right-0 border-b-[70px] sm:border-b-[90px] border-l-[70px] sm:border-l-[90px] border-b-amber-500 border-l-transparent z-0 -translate-x-1 sm:-translate-x-2 -translate-y-1 sm:-translate-y-2" />
               </div>

               {/* Top Left Label */}
               <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20">
                 <div className="bg-[#2d2d3b] text-white text-[7px] sm:text-[9px] font-bold px-3 py-1 sm:px-4 sm:py-1.5 rounded-full tracking-widest shadow-md">
                   HMS COMPLIANT
                 </div>
               </div>

               {/* Gold Seal (Top Right) */}
               <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 w-16 h-16 sm:w-20 sm:h-20">
                 <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-1 -z-10">
                    <div className="w-2.5 h-8 bg-gradient-to-b from-amber-600 to-amber-800 rotate-[20deg]" />
                    <div className="w-2.5 h-8 bg-gradient-to-b from-amber-600 to-amber-800 -rotate-[20deg]" />
                 </div>
                 <div className="w-full h-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 rounded-full flex items-center justify-center p-0.5 shadow-xl">
                    <div className="w-full h-full bg-[#1a1a1a] rounded-full border-2 border-amber-400 flex flex-col items-center justify-center">
                      <ShieldCheck size={18} className="text-amber-400 sm:w-6 sm:h-6" />
                    </div>
                 </div>
               </div>

               {/* Certificate Content */}
               <div className="relative z-10 flex flex-col items-center text-center mt-6 sm:mt-10 flex-1 justify-center">
                 <h2 className="text-xl sm:text-3xl font-serif text-[#1a1a1a] tracking-[0.3em] uppercase mb-3">Certificate</h2>
                 
                 <div className="bg-[#1a1a1a] text-white px-8 sm:px-12 py-1.5 sm:py-2 relative mb-6 sm:mb-10 shadow-lg">
                   <span className="text-[9px] sm:text-[11px] uppercase tracking-[0.2em] font-medium text-amber-400">Strategic Hospitality Solutions</span>
                   <div className="absolute top-0 -left-3 sm:-left-4 w-0 h-0 border-y-[12px] sm:border-y-[15px] border-y-transparent border-r-[12px] sm:border-r-[16px] border-r-[#1a1a1a]" />
                   <div className="absolute top-0 -right-3 sm:-right-4 w-0 h-0 border-y-[12px] sm:border-y-[15px] border-y-transparent border-l-[12px] sm:border-l-[16px] border-l-[#1a1a1a]" />
                 </div>

                 <p className="text-[8px] sm:text-[10px] text-slate-600 mb-1 sm:mb-2 font-medium">This certificate is presented to</p>
                 <h3 className="text-lg sm:text-2xl font-black text-amber-600 uppercase tracking-[0.1em] sm:tracking-[0.15em] mb-4 sm:mb-6">NP Digital Solutions</h3>
                 
                 <p className="text-[7px] sm:text-[9px] text-muted-foreground italic max-w-[85%] leading-relaxed">
                   This certificate is awarded to <strong>NP DIGITAL SOLUTIONS</strong> for successfully completing a comprehensive compliance audit for Enterprise Hospitality Systems. The platform meets all global security, privacy, and operational standards required for large-scale hotel chains and ensures secure guest data management.
                 </p>
               </div>

               {/* Bottom Section */}
               <div className="relative z-10 flex justify-between items-end mt-4">
                 {/* Signature */}
                 <div className="flex flex-col items-center w-24 sm:w-32 pb-2">
                   {/* Fake SVG Signature */}
                   <svg viewBox="0 0 100 30" className="w-16 sm:w-24 mb-1 opacity-80" stroke="#1a1a1a" fill="none" strokeWidth="1.5" strokeLinecap="round">
                     <path d="M10,20 Q20,5 30,15 T50,15 Q60,5 70,25 T90,10" />
                     <path d="M40,25 Q50,10 60,20" />
                   </svg>
                   <div className="w-full h-px bg-slate-300 mb-1" />
                   <span className="text-[8px] sm:text-[10px] font-bold text-amber-600 tracking-wider">Pratik Barahatte</span>
                   <span className="text-[6px] sm:text-[7px] font-bold text-foreground uppercase">ISO:27001 | Security Analyst</span>
                 </div>

                 {/* Info Table */}
                 <div className="border border-black text-[8px] sm:text-[10px] text-left text-black font-black bg-card shadow-sm mt-2 sm:mt-0">
                   <div className="flex border-b border-black">
                     <div className="border-r border-black p-1.5 sm:p-2 w-20 sm:w-28 bg-slate-100 uppercase tracking-wider">Audit ID</div>
                     <div className="p-1.5 sm:p-2 w-28 sm:w-36 bg-card tracking-widest text-amber-900">HMS-2026-NPD</div>
                   </div>
                   <div className="flex border-b border-black">
                     <div className="border-r border-black p-1.5 sm:p-2 w-20 sm:w-28 bg-slate-100 uppercase tracking-wider">Standard</div>
                     <div className="p-1.5 sm:p-2 w-28 sm:w-36 bg-card tracking-widest">ISO 27001 / PCI</div>
                   </div>
                   <div className="flex border-b border-black">
                     <div className="border-r border-black p-1.5 sm:p-2 w-20 sm:w-28 bg-slate-100 uppercase tracking-wider">Issue Date</div>
                     <div className="p-1.5 sm:p-2 w-28 sm:w-36 bg-card tracking-widest">June 2026</div>
                   </div>
                   <div className="flex">
                     <div className="border-r border-black p-1.5 sm:p-2 w-20 sm:w-28 bg-slate-100 uppercase tracking-wider">Valid Till</div>
                     <div className="p-1.5 sm:p-2 w-28 sm:w-36 bg-card tracking-widest">June 2028</div>
                   </div>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 sm:py-40 px-4 sm:px-6 bg-secondary/30 border-y border-border relative z-10">
        <div className="absolute top-[-10%] right-[10%] w-[180px] sm:w-[400px] h-[180px] sm:h-[400px] bg-muted rounded-full blur-[80px] sm:blur-[100px] -z-10" />
        <div className="max-w-6xl mx-auto text-center">
           <div className="mb-12 sm:mb-32">
             <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-black text-white text-[7px] sm:text-[9px] font-bold uppercase tracking-[0.25em] sm:tracking-[0.3em] mb-6 sm:mb-8">Investment Structure</div>
             <h2 className="text-2xl sm:text-4xl lg:text-6xl font-semibold text-foreground uppercase tracking-tight mb-8">Institutional Plans</h2>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {[
                { name: "Starter", icon: Building2, price: "₹2,999", desc: "Core property management.", features: ["Room Management", "Basic Booking", "Billing", "Support"] },
                { name: "Professional", icon: Hotel, price: "₹6,999", desc: "Suite for full-service establishments.", features: ["Restaurant POS", "Housekeeping", "HR & Payroll", "Inventory"] },
                { name: "Enterprise", icon: Castle, price: "Custom", desc: "Bespoke global hotel chain solutions.", features: ["Unlimited Hotels", "Full API Access", "White Label", "Account Manager"] }
              ].map((plan, i) => (
                <div key={i} className="flex flex-col bg-card border border-border rounded-sm hover:border-black transition-all group text-left shadow-lg">
                  <div className="p-6 sm:p-10 border-b border-border bg-secondary/50">
                    <div className="w-8 h-8 sm:w-10 h-10 rounded-sm bg-card border border-border flex items-center justify-center mb-6 sm:mb-8"><plan.icon className="text-muted-foreground group-hover:text-black" size={20} strokeWidth={1.5} /></div>
                    <h3 className="text-[9px] sm:text-xs font-black text-foreground uppercase mb-1 sm:mb-2">{plan.name}</h3>
                    <div className="text-2xl sm:text-4xl font-bold text-foreground tracking-tighter mb-4">{plan.price}</div>
                  </div>
                  <div className="p-6 sm:p-10 flex-1 flex flex-col">
                    <ul className="space-y-3 sm:space-y-5 mb-8 sm:mb-12 flex-1">
                      {plan.features.map((f, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-[8px] sm:text-[10px] font-bold text-slate-600 uppercase tracking-widest"><CheckCircle2 className="text-black" size={14} /> {f}</li>
                      ))}
                    </ul>
                    <button onClick={() => handleWhatsAppRedirect(`${plan.name} Plan`)} className="w-full py-4 sm:py-5 border border-border text-foreground rounded-sm font-black text-[9px] sm:text-[10px] uppercase tracking-[0.3em] sm:tracking-[0.4em] hover:bg-black hover:text-white hover:border-black transition-all">Authorize Selection</button>
                  </div>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* Testimonials / Reviews Section */}
      <section className="py-20 sm:py-40 px-4 sm:px-6 bg-muted relative z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 sm:mb-24">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-black text-white text-[7px] sm:text-[9px] font-bold uppercase tracking-[0.25em] sm:tracking-[0.3em] mb-6">User Feedback</div>
            <h2 className="text-2xl sm:text-4xl lg:text-6xl font-semibold text-foreground uppercase tracking-tight mb-4">Trusted by Hoteliers</h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-[10px] sm:text-sm font-medium uppercase tracking-widest leading-relaxed opacity-80">
              See how NP Digital Solutions is transforming hospitality operations worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
            {[
              { name: "Rajesh Kumar", role: "GM, Royal Orchid", text: "The most comprehensive HMS we've ever used. The integrated POS and accounting saved us hours of manual work.", rating: 5 },
              { name: "Sarah D'Souza", role: "Owner, Azure Resort", text: "Seamless multi-property management. I can monitor all my hotels from my phone with total peace of mind.", rating: 5 },
              { name: "Amit Sharma", role: "Operations Head, Grand Plaza", text: "Excellent support and very intuitive UI. Our staff was trained and ready in less than 2 days.", rating: 5 }
            ].map((review, i) => (
              <div key={i} className="bg-card p-8 sm:p-12 border border-border rounded-sm shadow-xl relative group hover:border-black transition-all">
                <Quote className="absolute top-6 right-6 text-slate-100 group-hover:text-slate-200 transition-colors" size={40} />
                <div className="flex gap-1 mb-6">
                  {[...Array(review.rating)].map((_, idx) => (
                    <Star key={idx} size={12} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-slate-600 text-[11px] sm:text-sm italic leading-relaxed mb-8 relative z-10">"{review.text}"</p>
                <div className="flex flex-col">
                  <span className="font-bold text-foreground text-[10px] sm:text-xs uppercase tracking-widest">{review.name}</span>
                  <span className="text-muted-foreground text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em]">{review.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-16 sm:py-40 px-4 sm:px-6 bg-card text-left relative z-10 overflow-hidden">
        <div className="absolute bottom-[-10%] left-[20%] w-[200px] sm:w-[600px] h-[200px] sm:h-[600px] bg-secondary rounded-full blur-[100px] sm:blur-[150px] -z-10" />
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 sm:gap-16">
            <div className="lg:col-span-2 space-y-6 sm:space-y-10 text-center lg:text-left">
              <h2 className="text-2xl sm:text-4xl font-semibold text-foreground uppercase tracking-widest leading-tight">Connect</h2>
              <p className="text-slate-600 text-xs sm:text-sm font-medium leading-relaxed">Request a personalized demonstration for your property.</p>
              <div className="space-y-4 sm:space-y-6 text-[8px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-[0.25em] sm:tracking-[0.3em] flex flex-col items-center lg:items-start">
                <div className="flex items-center gap-3"><Phone size={16} className="text-black" /> +91 9119169822</div>
                <div className="flex items-center gap-3"><Mail size={16} className="text-black" /> info@npdigitalsolution.com</div>
              </div>
            </div>
            <div className="lg:col-span-3">
              <form className="space-y-4 sm:space-y-6" onSubmit={handleContactSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <input type="text" placeholder="Full Name" required className="bg-secondary border border-border p-4 rounded-sm text-[9px] sm:text-xs w-full focus:outline-none focus:border-black uppercase tracking-widest font-bold text-foreground" />
                  <input type="text" placeholder="Hotel Name" required className="bg-secondary border border-border p-4 rounded-sm text-[9px] sm:text-xs w-full focus:outline-none focus:border-black uppercase tracking-widest font-bold text-foreground" />
                </div>
                <input type="email" placeholder="Work Email" required className="bg-secondary border border-border p-4 rounded-sm text-[9px] sm:text-xs w-full focus:outline-none focus:border-black uppercase tracking-widest font-bold text-foreground" />
                <textarea placeholder="Requirements" rows={5} required className="bg-secondary border border-border p-4 rounded-sm text-[9px] sm:text-xs w-full focus:outline-none focus:border-black resize-none uppercase tracking-widest font-bold text-foreground"></textarea>
                <button className="bg-black text-white w-full py-4 sm:py-5 rounded-sm font-bold text-[9px] sm:text-xs uppercase tracking-[0.3em] sm:tracking-[0.4em] hover:bg-slate-800 transition-all shadow-lg">Send Message</button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Expanded Footer */}
      <footer className="py-16 sm:py-32 px-4 sm:px-6 border-t border-border bg-card z-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-secondary rounded-full blur-[120px] opacity-30 -z-10" />
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 sm:gap-16 mb-16 sm:mb-24 text-left">
            {/* Brand Column */}
            <div className="space-y-6 sm:space-y-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-14 sm:h-14 bg-card rounded-full flex items-center justify-center shadow-lg border border-orange-50 overflow-hidden">
                  <img src={logo} alt="NP Digital Solutions" className="w-full h-full object-contain p-1.5" />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-base sm:text-xl uppercase tracking-tighter text-foreground">NP Digital Solutions</span>
                  <span className="text-[8px] sm:text-[9px] font-black text-orange-800/60 uppercase tracking-[0.3em]">Strategic Hospitality Solutions</span>
                </div>
              </div>
              <p className="text-slate-600 text-[10px] sm:text-xs font-medium leading-relaxed uppercase tracking-wider opacity-80">
                Revolutionizing global hospitality with a unified, enterprise-grade management ecosystem. Built for performance, scaled for success.
              </p>
              <div className="flex gap-4">
                {[Facebook, Instagram, MessageCircle, Linkedin].map((Icon, i) => (
                  <a key={i} href="#" className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-black hover:border-black transition-all">
                    <Icon size={14} />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-[10px] sm:text-xs font-black uppercase tracking-[0.3em] text-foreground mb-8">Navigation</h4>
              <ul className="space-y-4">
                {['Home', 'Features', 'Pricing', 'Contact', 'Login'].map((link) => (
                  <li key={link}>
                    <a href={link === 'Login' ? '/login' : `#${link.toLowerCase().replace(/ /g, '-')}`} className="text-slate-600 hover:text-black text-[9px] sm:text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center gap-2">
                      <ArrowRight size={10} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Modules */}
            <div>
              <h4 className="text-[10px] sm:text-xs font-black uppercase tracking-[0.3em] text-foreground mb-8">Ecosystem</h4>
              <ul className="space-y-4">
                {['Booking Engine', 'Restaurant POS', 'Inventory Control', 'HR & Payroll', 'Guest CRM'].map((link) => (
                  <li key={link}>
                    <span className="text-slate-600 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest transition-colors cursor-default">
                      {link}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-[10px] sm:text-xs font-black uppercase tracking-[0.3em] text-foreground mb-8">Contact Us</h4>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <MapPin size={16} className="text-black shrink-0" />
                  <p className="text-slate-600 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest leading-relaxed">
                    Corporate Office, Rajasthan, India
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <Phone size={16} className="text-black shrink-0" />
                  <p className="text-slate-600 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest">+91 9119169822</p>
                </div>
                <div className="flex items-center gap-4">
                  <Mail size={16} className="text-black shrink-0" />
                  <p className="text-slate-600 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest break-all">info@npdigitalsolution.com</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-12 sm:pt-16 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-6">
            <p className="text-[8px] sm:text-[10px] text-muted-foreground font-bold uppercase tracking-[0.4em]">
              &copy; 2026 NP DIGITAL SOLUTIONS. ALL RIGHTS RESERVED.
            </p>
            <div className="flex gap-8 text-[8px] sm:text-[10px] text-muted-foreground font-bold uppercase tracking-[0.3em]">
              <a href="#" className="hover:text-black transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-black transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
