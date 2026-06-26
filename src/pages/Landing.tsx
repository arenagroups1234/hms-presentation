import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Hotel, 
  Utensils, 
  LayoutDashboard,
  Zap,
  CheckCircle2,
  Calendar,
  Layers,
  Activity,
  CreditCard,
  ClipboardList,
  UserCheck,
  Package,
  Globe,
  Phone,
  Mail,
  MapPin,
  Instagram,
  Facebook,
  Linkedin,
  MessageCircle,
  Smartphone,
  Menu,
  X,
  Star,
  Quote,
  Clock,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  BarChart3,
  Bell,
  Cpu,
  HelpCircle,
  Plus,
  Send
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import apiClient from '@/api/client';
import logo from '@/assets/logo.jpeg';
import dashboard1 from '@/assets/dashboard-1.png';
import dashboard2 from '@/assets/dashboard-2.png';
import posDashboard from '@/assets/pos-dashboard-new.jpeg';
import inventoryDashboard from '@/assets/inventory-dashboard-new.jpeg';
import eventsDashboard from '@/assets/events-dashboard.png';
import supportDashboard from '@/assets/support-dashboard.png';

const Landing = () => {
  const { toast } = useToast();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDashboard, setActiveDashboard] = useState('pms');

  useEffect(() => {
    const rootEl = document.getElementById('root');
    
    // Save original styles
    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlHeight = document.documentElement.style.height;
    const originalBodyHeight = document.body.style.height;
    
    const originalRootOverflow = rootEl ? rootEl.style.overflow : '';
    const originalRootHeight = rootEl ? rootEl.style.height : '';

    // Set scrollable styles
    document.documentElement.style.overflow = 'unset';
    document.body.style.overflow = 'unset';
    document.documentElement.style.height = 'auto';
    document.body.style.height = 'auto';
    
    if (rootEl) {
      rootEl.style.overflow = 'unset';
      rootEl.style.height = 'auto';
    }

    return () => {
      // Revert styles on unmount
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.height = originalHtmlHeight;
      document.body.style.height = originalBodyHeight;
      
      if (rootEl) {
        rootEl.style.overflow = originalRootOverflow;
        rootEl.style.height = originalRootHeight;
      }
    };
  }, []);

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const fullName = formData.get('fullName') as string;
    const hotelName = formData.get('hotelName') as string;
    const email = formData.get('email') as string;
    const message = formData.get('message') as string;

    try {
      // Use plain fetch so no auth headers are attached (public endpoint)
      const BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
      const res = await fetch(`${BASE}/api/support/inquiries/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, hotelName, email, message }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(JSON.stringify(errData) || `HTTP ${res.status}`);
      }

      toast({
        title: "Inquiry Submitted!",
        description: "Thank you! Our team will contact you shortly.",
      });
      e.currentTarget.reset();
    } catch (error: any) {
      console.error("Inquiry submit error:", error);
      toast({
        title: "Inquiry Submission Failed",
        description: error?.message || "Something went wrong. Please try again later.",
        variant: "destructive"
      });
    }
  };

  const handleWhatsAppRedirect = (subject: string) => {
    const phoneNumber = "919119169822";
    const message = encodeURIComponent(`Hello Team, I am interested in ${subject}. Please share more details.`);
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  const dashboards = {
    pms: {
      title: "Hotel PMS",
      image: dashboard1,
      features: ["Live Occupancy Map", "Express Check-in", "Room Availability Grid"]
    },
    pos: {
      title: "Restaurant POS",
      image: posDashboard,
      features: ["Table Management", "Kitchen Order Tickets", "Split Billing"]
    },
    inventory: {
      title: "Inventory Control",
      image: inventoryDashboard,
      features: ["Stock Alerts", "Vendor Portal", "Cost Analytics"]
    },
    analytics: {
      title: "Insights Hub",
      image: dashboard2,
      features: ["Revenue Tracking", "RevPAR Reports", "Sales Forecasting"]
    }
  };

  const enterpriseModules = [
    { icon: Hotel, name: "Room Management", desc: "Manage rooms & live status", features: ["Live Status", "Housekeeping Sync"], image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=400" },
    { icon: Calendar, name: "Booking System", desc: "Check-in/out & reservations", features: ["OTA Sync", "Direct Booking"], image: "https://images.unsplash.com/photo-1506784365847-bbad939e9335?auto=format&fit=crop&q=80&w=400" },
    { icon: Utensils, name: "Restaurant POS", desc: "Billing & KOT generation", features: ["Table Side Ordering", "Digital Menu"], image: "https://images.unsplash.com/photo-1556742044-3c52d6e88c62?auto=format&fit=crop&q=80&w=400" },
    { icon: UserCheck, name: "Staff Management", desc: "Attendance & shifts", features: ["Payroll Integration", "Task Tracking"], image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=400" },
    { icon: Activity, name: "Analytics", desc: "Reports & revenue metrics", features: ["Daily Reports", "RevPAR Insights"], image: "https://images.unsplash.com/photo-1543286386-713bdd548da4?auto=format&fit=crop&q=80&w=400" },
    { icon: Package, name: "Inventory Control", desc: "Stock tracking & reordering", features: ["Waste Tracking", "Auto-PO"], image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400" },
    { icon: ClipboardList, name: "Housekeeping", desc: "Live room cleaning status", features: ["Mobile App", "Staff Assignment"], image: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=400" },
    { icon: CreditCard, name: "Financial Billing", desc: "GST & multi-currency", features: ["Invoicing", "Tax Mgmt"], image: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&q=80&w=400" },
    { icon: Smartphone, name: "Staff Portal", desc: "Mobile attendance & tasks", features: ["Check-in/out", "Leave Mgmt"], image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=800" },
    { icon: Globe, name: "Channel Manager", desc: "OTA & GDS synchronization", features: ["Rate Parity", "Inventory Sync"], image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=400" },
    { icon: ShieldCheck, name: "Vendor Management", desc: "Supplier portal & tracking", features: ["Price Comparison", "Payment Sync"], image: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=400" },
    { icon: Layers, name: "Multi-Property", desc: "Centralized chain control", features: ["Master Dashboard", "Group Reporting"], image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=800" },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans overflow-x-hidden">
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-white/90 backdrop-blur-lg border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-xl flex items-center justify-center shadow-md border border-slate-100 overflow-hidden">
              <img src={logo} alt="HMS Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 leading-none">NP DIGITAL SOLUTIONS</span>
              <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest mt-1">SaaS Hospitality Suite</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-8">
            {['Home', 'Modules', 'Showcase', 'Contact'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                className="text-sm font-semibold text-slate-600 hover:text-orange-600 transition-colors"
              >
                {item}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <Link to="/login" className="hidden sm:block text-sm font-bold text-slate-700 hover:text-orange-600 transition-colors">Log in</Link>
            <Link 
              to="/login" 
              className="bg-orange-600 text-white px-5 sm:px-8 py-2.5 sm:py-3 rounded-full text-sm font-bold hover:bg-orange-700 transition-all shadow-lg shadow-orange-200"
            >
              Get Started
            </Link>
            <button className="lg:hidden text-slate-900" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[90] bg-white pt-20 px-6 lg:hidden"
          >
            <div className="flex flex-col gap-6 items-center pt-10">
              {['Home', 'Modules', 'Showcase', 'Contact'].map((item) => (
                <a 
                  key={item} 
                  href={`#${item.toLowerCase()}`} 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-2xl font-black text-slate-900 uppercase tracking-tighter"
                >
                  {item}
                </a>
              ))}
              <Link 
                to="/login" 
                onClick={() => setIsMenuOpen(false)}
                className="mt-6 bg-orange-600 text-white w-full py-4 rounded-2xl text-center font-black uppercase text-sm"
              >
                Get Started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section id="home" className="pt-28 sm:pt-40 pb-16 px-4 sm:px-6 relative bg-gradient-to-b from-orange-50/50 to-white overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-extrabold uppercase tracking-widest mb-6">
              <Zap size={14} className="fill-orange-600" />
              Unified Hotel + Restaurant + Staff + Booking SaaS
            </div>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-900 leading-[1.1] mb-6">
              Modern Software for <span className="text-orange-600">Hotels & Restaurants</span>
            </h1>
            <p className="text-base sm:text-xl text-slate-600 mb-8 leading-relaxed max-w-xl font-medium">
              A powerful cloud-based ecosystem for Hotels and Restaurants. Manage bookings, staff attendance, and kitchen operations anywhere, anytime.
            </p>
            <div className="flex flex-row gap-3 sm:gap-4 mt-8">
              <Link 
                to="/login" 
                className="bg-slate-900 text-white px-4 sm:px-8 py-3 sm:py-4 rounded-full font-bold text-[10px] sm:text-sm hover:bg-slate-800 transition-all shadow-xl flex items-center gap-2 uppercase tracking-wider whitespace-nowrap"
              >
                Start Trial <ArrowRight size={16} className="hidden sm:block" />
              </Link>
              <button 
                onClick={() => document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-white border-2 border-slate-200 text-slate-900 px-4 sm:px-8 py-3 sm:py-4 rounded-full font-bold text-[10px] sm:text-sm hover:border-orange-600 hover:text-orange-600 transition-all shadow-sm uppercase tracking-wider whitespace-nowrap"
              >
                Watch Demo
              </button>
            </div>
          </motion.div>
          
          <motion.div 
            className="relative flex justify-center lg:justify-end"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="relative z-10 w-full max-w-[600px] h-[300px] sm:h-[450px] rounded-3xl overflow-hidden shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] border-[8px] border-white/50 backdrop-blur-sm">
              <img 
                src="https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&q=80&w=1000" 
                alt="HMS Dashboard" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-slate-900/20 to-transparent" />
            </div>

            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-6 -right-6 bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-xl z-20 border border-white/20 hidden sm:flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                <TrendingUp size={20} />
              </div>
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Revenue UP</div>
                <div className="text-sm font-black text-slate-900">+24.8%</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Trusted Partners Marquee */}
      <section className="py-12 border-y border-slate-100 bg-white overflow-hidden relative">
        <div className="relative flex overflow-x-hidden">
          <div className="animate-marquee flex whitespace-nowrap items-center gap-12 sm:gap-24 px-12">
            {[
              { icon: Hotel, label: "GRAND PLAZA", color: "text-blue-600" },
              { icon: Utensils, label: "ROYAL DINE", color: "text-orange-600" },
              { icon: Globe, label: "OCEAN VIEW", color: "text-cyan-600" },
              { icon: ShieldCheck, label: "ELITE STAYS", color: "text-emerald-600" },
              { icon: Smartphone, label: "AZURE RESORT", color: "text-indigo-600" },
              { icon: Hotel, label: "REGENCY INN", color: "text-rose-600" },
              { icon: Utensils, label: "SPICE GARDEN", color: "text-amber-600" },
              { icon: Globe, label: "METRO SUITES", color: "text-violet-600" },
            ].map((brand, i) => (
              <div key={i} className="flex items-center gap-4 group">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center shadow-sm group-hover:bg-white transition-all">
                  <brand.icon size={24} className={brand.color} />
                </div>
                <span className="font-black text-xl tracking-tighter text-slate-900 uppercase">{brand.label}</span>
              </div>
            ))}
          </div>
          <div className="absolute top-0 animate-marquee2 flex whitespace-nowrap items-center gap-12 sm:gap-24 px-12">
            {[
              { icon: Hotel, label: "GRAND PLAZA", color: "text-blue-600" },
              { icon: Utensils, label: "ROYAL DINE", color: "text-orange-600" },
              { icon: Globe, label: "OCEAN VIEW", color: "text-cyan-600" },
              { icon: ShieldCheck, label: "ELITE STAYS", color: "text-emerald-600" },
              { icon: Smartphone, label: "AZURE RESORT", color: "text-indigo-600" },
              { icon: Hotel, label: "REGENCY INN", color: "text-rose-600" },
              { icon: Utensils, label: "SPICE GARDEN", color: "text-amber-600" },
              { icon: Globe, label: "METRO SUITES", color: "text-violet-600" },
            ].map((brand, i) => (
              <div key={i} className="flex items-center gap-4 group">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center shadow-sm group-hover:bg-white transition-all">
                  <brand.icon size={24} className={brand.color} />
                </div>
                <span className="font-black text-xl tracking-tighter text-slate-900 uppercase">{brand.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Showcase */}
      <section id="showcase" className="py-24 px-4 sm:px-6 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#1e293b_0%,#0f172a_100%)] z-0" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-6xl font-black mb-6 tracking-tight uppercase">Dashboard <span className="text-orange-500">Showcase</span></h2>
            <p className="text-slate-400 text-sm sm:text-lg max-w-2xl mx-auto font-medium">Industry-leading UI designed for operational speed.</p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">
              {Object.keys(dashboards).map((key) => (
                <button
                  key={key}
                  onClick={() => setActiveDashboard(key)}
                  className={`w-full text-left p-4 sm:p-6 rounded-2xl transition-all border ${
                    activeDashboard === key 
                    ? 'bg-orange-600 border-orange-500 shadow-[0_20px_40px_-10px_rgba(234,88,12,0.4)] lg:translate-x-4' 
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <h4 className="font-black uppercase tracking-widest text-[10px] sm:text-sm mb-2">{dashboards[key as keyof typeof dashboards].title}</h4>
                  <div className="hidden sm:flex flex-wrap gap-2">
                    {dashboards[key as keyof typeof dashboards].features.map((f, i) => (
                      <span key={i} className="text-[10px] font-bold bg-black/20 px-2 py-0.5 rounded-full">{f}</span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
            
            <div className="lg:col-span-8 relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDashboard}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.5 }}
                  className="rounded-[1.5rem] sm:rounded-[2.5rem] overflow-hidden border-4 sm:border-[12px] border-white/5 shadow-2xl relative group min-h-[200px] sm:min-h-[400px]"
                >
                  <img 
                    src={dashboards[activeDashboard as keyof typeof dashboards].image} 
                    alt="Dashboard" 
                    className="w-full aspect-video object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Module Showcase Section */}
      <section id="modules" className="py-24 px-4 sm:px-6 bg-white relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="text-orange-600 font-black text-[10px] uppercase tracking-[0.4em] mb-4">Enterprise Architecture</div>
            <h2 className="text-3xl sm:text-6xl font-black text-slate-900 mb-4 tracking-tight uppercase">Core <span className="text-orange-600">Modules</span></h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {enterpriseModules.map((module, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -10 }}
                className="group rounded-[2.5rem] bg-slate-50 border border-slate-100 hover:bg-white hover:border-orange-500 hover:shadow-[0_40px_80px_-20px_rgba(234,88,12,0.15)] transition-all duration-300 overflow-hidden flex flex-col"
              >
                <div className="h-40 w-full overflow-hidden relative grayscale group-hover:grayscale-0 transition-all duration-700">
                  <img src={module.image} alt={module.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                </div>
                <div className="p-8 flex flex-col flex-1">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-orange-600 shadow-md mb-6 transition-all border border-slate-100">
                    <module.icon size={28} />
                  </div>
                  <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2 group-hover:text-orange-600 transition-colors">{module.name}</h4>
                  <p className="text-sm text-slate-500 font-bold leading-relaxed mb-6">{module.desc}</p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {module.features.map((f, idx) => (
                      <span key={idx} className="text-[10px] font-bold text-slate-400 border border-slate-200 px-2 py-0.5 rounded-lg group-hover:border-orange-200 group-hover:text-orange-600 transition-all">{f}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Analytics Section */}
      <section id="analytics" className="py-24 px-4 sm:px-6 bg-slate-50 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <div className="text-orange-600 font-black text-[10px] uppercase tracking-[0.4em] mb-4">Real-time Insights</div>
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 mb-8 leading-tight uppercase">Data Driven <br /> Decisions</h2>
            <p className="text-slate-600 text-lg mb-10 font-medium">Get deep insights into your property's performance with beautiful, real-time charts.</p>
            
            <div className="space-y-6">
              {[
                { title: "Occupancy Trends", desc: "Track daily, weekly, and monthly room occupancy percentages.", val: "84%" },
                { title: "Revenue Leakage", desc: "Identify and stop revenue loss with automated audit tools.", val: "0.2%" },
                { title: "Sales Channels", desc: "See which OTAs are bringing the most business.", val: "Direct 60%" }
              ].map((item, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center group hover:border-orange-500 transition-all">
                  <div>
                    <h4 className="font-black text-slate-900 uppercase tracking-tight mb-1">{item.title}</h4>
                    <p className="text-xs text-slate-500 font-bold">{item.desc}</p>
                  </div>
                  <div className="text-2xl font-black text-orange-600">{item.val}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
             <div className="relative z-10 rounded-[3rem] overflow-hidden shadow-2xl border-[10px] border-white group min-h-[400px] bg-slate-200">
              <img 
                src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1000" 
                alt="Analytics Dashboard" 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white shadow-lg"><BarChart3 size={24} /></div>
                  <div>
                    <div className="text-[10px] font-black text-white/70 uppercase tracking-widest leading-none mb-1">Live Tracking</div>
                    <div className="text-xl font-black text-white">₹24,85,000.00</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile App Section */}
      <section id="mobile" className="py-24 px-4 sm:px-6 bg-slate-900 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
          <div className="order-2 lg:order-1 flex justify-center lg:justify-start">
             <div className="relative w-full max-w-[400px] rounded-[3rem] overflow-hidden shadow-2xl border-[10px] border-slate-800">
                <img 
                  src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=800" 
                  alt="Mobile App" 
                  className="w-full h-full object-cover"
                />
             </div>
          </div>
          <div className="order-1 lg:order-2">
            <div className="text-orange-600 font-black text-[10px] uppercase tracking-[0.4em] mb-4">Mobile Ready</div>
            <h2 className="text-3xl sm:text-5xl font-black text-white mb-8 leading-tight uppercase">Your Hotel <br /> In Your Pocket</h2>
            <p className="text-slate-400 text-lg mb-10 font-medium">Manage check-ins, approve inventory requests, and monitor POS sales from anywhere in the world.</p>
            <div className="flex gap-4">
               <div className="bg-white text-slate-900 px-6 py-3 rounded-xl flex items-center gap-3 cursor-pointer hover:bg-slate-100 transition-all font-black uppercase text-xs">
                 <Smartphone size={20} /> App Store
               </div>
               <div className="bg-white/10 text-white px-6 py-3 rounded-xl flex items-center gap-3 cursor-pointer hover:bg-white/20 transition-all font-black uppercase text-xs border border-white/10">
                 <Smartphone size={20} /> Play Store
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Automation Section */}
      <section id="automation" className="py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 uppercase tracking-tight">Built for <span className="text-orange-600">Automation</span></h2>
        </div>
        <div className="grid md:grid-cols-4 gap-8">
          {[
            { title: "Automatic Billing", desc: "No manual errors in check-out.", icon: CreditCard, img: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&q=80&w=400" },
            { title: "Smart Booking", desc: "Predictive room allocation.", icon: Calendar, img: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=400" },
            { title: "Inventory Alerts", desc: "Never run out of essential stock.", icon: Bell, img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400" },
            { title: "Live Room Tracking", desc: "Instant occupancy updates.", icon: Activity, img: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=400" }
          ].map((item, i) => (
            <div key={i} className="rounded-[2.5rem] bg-slate-50 border border-slate-100 overflow-hidden hover:shadow-xl transition-all group">
              <div className="h-32 w-full overflow-hidden">
                <img src={item.img} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              </div>
              <div className="p-8">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-orange-600 mb-6 shadow-sm border border-slate-100"><item.icon size={20} /></div>
                <h4 className="font-black text-slate-900 uppercase text-sm mb-3">{item.title}</h4>
                <p className="text-xs text-slate-500 font-bold leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Security & Certificate */}
      <section id="security" className="py-24 px-4 sm:px-6 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="flex flex-col text-left">
            <div className="mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest mb-6">
                <ShieldCheck size={14} className="text-orange-500" />
                Enterprise Security Protocol
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-slate-900 leading-tight uppercase mb-6">
                SECURE & COMPLIANT <br /> HOSPITALITY PLATFORM
              </h2>
              <p className="text-slate-600 text-lg font-medium leading-relaxed max-w-lg">
                Your data security is our top priority. Our platform is built on enterprise-grade infrastructure.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { icon: UserCheck, name: "Secure Guest Management" },
                { icon: Hotel, name: "Multi Property Access" },
                { icon: ShieldCheck, name: "Staff Role Management" },
                { icon: Activity, name: "Real-Time Booking Sync" }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 bg-slate-50 border border-slate-100 p-5 rounded-2xl hover:border-orange-500 transition-all">
                  <item.icon className="text-orange-600" size={20} />
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Restored ISO Style Certificate */}
          <div className="flex items-center justify-center">
            <div className="w-full max-w-[550px] aspect-[1.4/1] bg-white relative overflow-hidden flex flex-col justify-between p-6 sm:p-10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] rounded-3xl border-8 border-white">
               <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] opacity-20" />
               <div className="absolute top-0 left-0 w-32 h-32 border-t-4 border-l-4 border-orange-500 rounded-tl-3xl z-10" />
               <div className="absolute bottom-0 right-0 w-32 h-32 border-b-4 border-r-4 border-orange-500 rounded-br-3xl z-10" />

               <div className="absolute top-6 left-6 z-20">
                 <div className="bg-slate-900 text-white text-[9px] font-bold px-4 py-1.5 rounded-full tracking-widest shadow-lg">HMS COMPLIANT</div>
               </div>

               <div className="absolute top-6 right-6 z-20 w-20 h-20">
                 <div className="w-full h-full bg-gradient-to-br from-orange-400 via-orange-500 to-orange-700 rounded-full flex items-center justify-center p-1 shadow-xl ring-4 ring-orange-100">
                    <div className="w-full h-full bg-slate-900 rounded-full border-2 border-orange-400 flex flex-col items-center justify-center">
                      <ShieldCheck size={24} className="text-orange-400" />
                    </div>
                 </div>
               </div>

               <div className="relative z-10 flex flex-col items-center text-center mt-8">
                 <h2 className="text-2xl sm:text-4xl font-serif text-slate-900 tracking-[0.2em] uppercase mb-4">Certificate</h2>
                 <div className="bg-slate-900 text-white px-10 py-2.5 relative mb-6">
                   <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-orange-400">Strategic Hospitality Solutions</span>
                 </div>
                 <p className="text-[10px] text-slate-500 mb-2 font-bold uppercase">This certificate is presented to</p>
                 <h3 className="text-xl sm:text-3xl font-black text-slate-900 uppercase">NP Digital Solutions</h3>
               </div>

               <div className="relative z-10 flex justify-between items-end mt-6">
                 <div className="border border-slate-200 text-[9px] text-left text-slate-900 font-bold bg-slate-50 rounded-lg overflow-hidden">
                   <div className="flex border-b border-slate-200"><div className="p-2 w-24 bg-slate-100">Audit ID</div><div className="p-2 w-28">HMS-2026-NPD</div></div>
                   <div className="flex"><div className="p-2 w-24 bg-slate-100">Valid Till</div><div className="p-2 w-28 text-orange-600">JUNE 2028</div></div>
                 </div>
                 <div className="flex flex-col items-center pb-2">
                   <div className="h-px w-24 bg-slate-300 mb-2" />
                   <span className="text-[8px] font-black uppercase text-slate-400">Security Analyst</span>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integrations Section */}
      <section id="integrations" className="py-24 px-4 sm:px-6 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 uppercase tracking-tight">Seamless <span className="text-orange-600">Integrations</span></h2>
            <p className="text-slate-500 font-bold mt-4 uppercase tracking-widest text-xs">Connect your favorite tools with our platform</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {[
              { name: "Razorpay", desc: "Payment Gateway", icon: CreditCard, color: "text-blue-600", bg: "bg-blue-50" },
              { name: "WhatsApp", desc: "Guest Alerts", icon: MessageCircle, color: "text-green-600", bg: "bg-green-50" },
              { name: "OTA Sync", desc: "Channel Manager", icon: Globe, color: "text-purple-600", bg: "bg-purple-50" },
              { name: "Smart POS", desc: "Restaurant Billing", icon: Utensils, color: "text-orange-600", bg: "bg-orange-50" },
              { name: "Analytics", desc: "Insights Hub", icon: BarChart3, color: "text-cyan-600", bg: "bg-cyan-50" }
            ].map((item, i) => (
              <div key={i} className="group p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 hover:bg-white hover:border-orange-500 hover:shadow-xl transition-all text-center">
                <div className={`w-16 h-16 ${item.bg} rounded-2xl flex items-center justify-center ${item.color} mx-auto mb-6 group-hover:scale-110 transition-transform shadow-sm`}>
                  <item.icon size={32} />
                </div>
                <h4 className="font-black text-slate-900 uppercase text-sm mb-2">{item.name}</h4>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      {/* 
      <section id="pricing" className="py-24 px-4 sm:px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl sm:text-6xl font-black text-slate-900 mb-16 tracking-tight uppercase">SaaS <span className="text-orange-600">Investment</span></h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Starter", price: "₹2,999", features: ["Room Management", "Basic POS", "Staff Attendance"] },
              { name: "Professional", price: "₹6,999", featured: true, features: ["Advanced PMS", "KOT System", "Inventory Alerts", "24/7 Support"] },
              { name: "Enterprise", price: "Custom", features: ["Multi-property Chain", "Open API", "Master Analytics"] }
            ].map((plan, i) => (
              <div key={i} className={`p-10 rounded-[3rem] border transition-all ${plan.featured ? 'bg-slate-900 text-white border-slate-800 shadow-2xl scale-105 z-10' : 'bg-white border-slate-100 shadow-lg'} text-left`}>
                <h3 className="text-xl font-black mb-10 uppercase">{plan.name}</h3>
                <div className="text-5xl font-black mb-10">{plan.price}</div>
                <ul className="space-y-4 mb-12">
                  {plan.features.map((f, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-sm font-bold">
                      <CheckCircle2 size={18} className="text-orange-500" /> {f}
                    </li>
                  ))}
                </ul>
                <button onClick={() => handleWhatsAppRedirect(`${plan.name} Plan`)} className={`w-full py-5 rounded-2xl font-black uppercase text-xs ${plan.featured ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-900'}`}>Get Started</button>
              </div>
            ))}
          </div>
        </div>
      </section>
      */}

      {/* Testimonials - Upgraded with Logos and Spacing */}
      <section id="testimonials" className="py-32 px-4 sm:px-6 bg-slate-900 text-white relative overflow-hidden">
        {/* Background Decorative Element */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-orange-600/5 rounded-full blur-[120px] -mr-64 -mt-64" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-24">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 text-orange-400 text-[10px] font-black uppercase tracking-[0.3em] mb-6 border border-white/10">
              Verified User Stories
            </div>
            <h2 className="text-4xl sm:text-7xl font-black mb-8 leading-none tracking-tighter uppercase">Trusted by <br /><span className="text-orange-600">Property Owners</span></h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto font-medium">Hear from small to medium hotel owners who transformed their operations with our SaaS.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 lg:gap-16">
            {[
              { 
                name: "Vikram Malhotra", 
                role: "Proprietor, Blue Waves Resort", 
                text: "Managing my resort across 2 locations was a nightmare. This HMS simplified everything. The staff attendance and POS integration is flawless.", 
                img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
                hotelLogo: Hotel,
                brand: "BLUE WAVES"
              },
              { 
                name: "Anjali Kulkarni", 
                role: "Owner, Heritage Comfort Stay", 
                text: "The restaurant POS integration with room billing changed our operations. No more manual errors at check-out. My staff learned it in 1 hour!", 
                img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
                hotelLogo: Utensils,
                brand: "HERITAGE INN"
              },
              { 
                name: "Suresh Pillai", 
                role: "Manager, Highway Greens Inn", 
                text: "Finally, a SaaS that handles multiple properties without making it complicated. The live occupancy tracking on mobile is a game changer.", 
                img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
                hotelLogo: Globe,
                brand: "HIGHWAY GREENS"
              }
            ].map((review, i) => (
              <motion.div 
                key={i} 
                whileHover={{ y: -15 }}
                className="bg-white/5 p-12 rounded-[4rem] border border-white/10 relative group hover:bg-white/[0.08] transition-all duration-500"
              >
                <Quote className="absolute top-10 right-10 text-orange-600/20 group-hover:text-orange-600 transition-colors" size={64} />
                
                {/* Brand / Hotel Logo */}
                <div className="flex items-center gap-2 mb-8 opacity-40 group-hover:opacity-100 transition-opacity">
                  <review.hotelLogo size={18} className="text-orange-500" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">{review.brand}</span>
                </div>

                <div className="flex gap-1 mb-8">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} size={18} className="fill-orange-500 text-orange-500" />
                  ))}
                </div>

                <p className="text-slate-300 italic leading-relaxed font-medium text-lg mb-12">"{review.text}"</p>
                
                <div className="flex items-center gap-6 mt-auto border-t border-white/10 pt-8">
                  <img src={review.img} alt={review.name} className="w-16 h-16 rounded-3xl object-cover border-2 border-orange-500 p-0.5" />
                  <div>
                    <span className="font-black text-white uppercase text-base block tracking-tight">{review.name}</span>
                    <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest mt-1">{review.role}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-32 px-4 sm:px-6 bg-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
             <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-black uppercase tracking-widest mb-6">
                <Send size={14} /> Contact Our Experts
             </div>
             <h2 className="text-4xl sm:text-6xl font-black text-slate-900 uppercase tracking-tight mb-4">Let's <span className="text-orange-600">Talk</span></h2>
             <p className="text-slate-500 font-bold text-lg uppercase tracking-tight">Scale your business with NP Digital Solutions</p>
          </div>
          
          <div className="bg-slate-900 rounded-[1.5rem] sm:rounded-[3rem] p-6 sm:p-16 shadow-2xl relative">
            <form className="grid sm:grid-cols-2 gap-6 sm:gap-8" onSubmit={handleContactSubmit}>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-4">Full Name</label>
                <input type="text" name="fullName" placeholder="ENTER YOUR NAME" required className="w-full bg-white/5 border border-white/10 p-4 sm:p-5 rounded-xl sm:rounded-2xl focus:border-orange-500 text-white outline-none font-black text-[10px] sm:text-xs transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-4">Hotel Name</label>
                <input type="text" name="hotelName" placeholder="YOUR PROPERTY NAME" required className="w-full bg-white/5 border border-white/10 p-4 sm:p-5 rounded-xl sm:rounded-2xl focus:border-orange-500 text-white outline-none font-black text-[10px] sm:text-xs transition-all" />
              </div>
              <div className="sm:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-4">Email Address</label>
                <input type="email" name="email" placeholder="EMAIL@EXAMPLE.COM" required className="w-full bg-white/5 border border-white/10 p-4 sm:p-5 rounded-xl sm:rounded-2xl focus:border-orange-500 text-white outline-none font-black text-[10px] sm:text-xs transition-all" />
              </div>
              <div className="sm:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-4">Your Message</label>
                <textarea name="message" placeholder="HOW CAN WE HELP YOU?" rows={4} required className="w-full bg-white/5 border border-white/10 p-4 sm:p-5 rounded-xl sm:rounded-2xl focus:border-orange-500 text-white outline-none font-black text-[10px] sm:text-xs resize-none transition-all"></textarea>
              </div>
              <div className="sm:col-span-2">
                <button className="w-full bg-orange-600 text-white py-5 sm:py-6 rounded-xl sm:rounded-2xl font-black uppercase text-[10px] sm:text-xs hover:bg-orange-700 transition-all shadow-xl shadow-orange-600/20 flex items-center justify-center gap-3">
                  Send Inquiry Now <ArrowRight size={18} />
                </button>
              </div>
            </form>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 mt-12">
             <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-100 flex items-center gap-4 sm:gap-6">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-xl flex items-center justify-center text-orange-600 shadow-sm border border-slate-100"><Phone size={24} /></div>
                <div>
                   <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Call Support</div>
                   <div className="text-sm sm:text-lg font-black text-slate-900">+91 9119169822</div>
                </div>
             </div>
             <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-100 flex items-center gap-4 sm:gap-6">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-xl flex items-center justify-center text-orange-600 shadow-sm border border-slate-100"><Mail size={24} /></div>
                <div>
                   <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Write Email</div>
                   <div className="text-xs sm:text-lg font-black text-slate-900 break-all sm:break-normal">info@npdigitalsolution.com</div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 px-4 sm:px-6 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-24">
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg border border-slate-100 overflow-hidden"><img src={logo} alt="HMS Logo" className="w-full h-full object-contain" /></div>
                <span className="font-black text-2xl text-slate-900 uppercase leading-none">NP DIGITAL <br /> SOLUTIONS</span>
              </div>
              <p className="text-slate-500 text-xs font-bold leading-relaxed mb-10 uppercase tracking-tight">Strategic software solutions for the modern hospitality industry.</p>
              <div className="flex gap-4">
                {[Facebook, Instagram, Linkedin, MessageCircle].map((Icon, i) => (
                  <a key={i} href="#" className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-orange-600 transition-all"><Icon size={20} /></a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-black text-slate-900 mb-10 uppercase tracking-[0.3em] text-xs">SaaS Modules</h4>
              <ul className="space-y-4 text-xs font-black text-slate-500 uppercase tracking-widest">
                {['Hotel PMS', 'Restaurant POS', 'Staff Manager', 'Inventory Cloud', 'Booking Engine'].map(item => (
                  <li key={item}><a href="#modules" className="hover:text-orange-600 transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-black text-slate-900 mb-10 uppercase tracking-[0.3em] text-xs">Quick Links</h4>
              <ul className="space-y-4 text-xs font-black text-slate-500 uppercase tracking-widest">
                <li><a href="#home" className="hover:text-orange-600 transition-colors">About Company</a></li>
                <li><a href="#testimonials" className="hover:text-orange-600 transition-colors">Testimonials</a></li>
                <li><a href="#security" className="hover:text-orange-600 transition-colors">Security Policy</a></li>
                {/* <li><a href="#pricing" className="hover:text-orange-600 transition-colors">Investment</a></li> */}
                <li><a href="#contact" className="hover:text-orange-600 transition-colors">Contact Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-black text-slate-900 mb-10 uppercase tracking-[0.3em] text-xs">Mobile Support</h4>
              <div className="space-y-4">
                <div className="bg-slate-900 text-white p-4 rounded-2xl flex items-center gap-4 cursor-pointer hover:bg-orange-600 transition-all">
                  <Smartphone size={24} className="text-orange-500" />
                  <div className="flex flex-col"><span className="text-[8px] font-black uppercase opacity-60">Available on</span><span className="text-xs font-black">App Store</span></div>
                </div>
                <div className="bg-slate-900 text-white p-4 rounded-2xl flex items-center gap-4 cursor-pointer hover:bg-orange-600 transition-all">
                  <Smartphone size={24} className="text-orange-500" />
                  <div className="flex flex-col"><span className="text-[8px] font-black uppercase opacity-60">Get it on</span><span className="text-xs font-black">Google Play</span></div>
                </div>
              </div>
            </div>
          </div>
          <div className="pt-12 border-t border-slate-200 text-center">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">&copy; 2026 NP DIGITAL SOLUTIONS. ALL RIGHTS RESERVED.</p>
          </div>
        </div>
      </footer>

      {/* Floating Contact Widget */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-4">
        {/* WhatsApp Button */}
        <a
          href="https://wa.me/919119169822?text=Hello%20Team%2C%20I%20am%20interested%20in%20HMS.%20Please%20share%20more%20details."
          target="_blank"
          rel="noopener noreferrer"
          className="group relative flex items-center justify-center w-14 h-14 bg-emerald-500 text-white rounded-full shadow-[0_8px_30px_rgba(16,185,129,0.4)] hover:shadow-[0_8px_30px_rgba(16,185,129,0.6)] hover:bg-emerald-600 transition-all duration-300 hover:scale-110 active:scale-95"
          title="Chat on WhatsApp"
        >
          <span className="absolute right-16 bg-slate-900 text-white text-[10px] font-black tracking-wider uppercase py-2 px-4 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap shadow-md border border-white/10">
            Chat on WhatsApp
          </span>
          <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.528 2.006 14.058.98 11.43.98c-5.437 0-9.863 4.371-9.867 9.8.001 1.97.517 3.888 1.498 5.618l-.991 3.62 3.733-.969zm10.702-7.467c-.29-.145-1.716-.848-1.976-.942-.26-.096-.45-.144-.64.145-.19.288-.73.94-.895 1.13-.166.187-.332.21-.622.065-.29-.145-1.228-.453-2.338-1.446-.864-.771-1.447-1.724-1.617-2.014-.17-.29-.018-.447.127-.592.13-.13.29-.34.435-.508.145-.168.193-.288.29-.48.097-.193.048-.36-.024-.505-.072-.145-.64-1.54-.877-2.112-.23-.553-.464-.477-.64-.486-.164-.008-.352-.01-.54-.01-.19 0-.498.07-.76.36-.26.29-1 .978-1 2.387 0 1.41 1.024 2.77 1.168 2.964.145.19 2.015 3.077 4.883 4.316.682.295 1.214.47 1.63.602.686.218 1.312.187 1.807.114.55-.082 1.716-.7 1.958-1.378.24-.678.24-1.26.17-1.378-.073-.118-.26-.19-.55-.335z" />
          </svg>
        </a>

        {/* Calling Button */}
        <a
          href="tel:+919119169822"
          className="group relative flex items-center justify-center w-14 h-14 bg-orange-600 text-white rounded-full shadow-[0_8px_30px_rgba(234,88,12,0.4)] hover:shadow-[0_8px_30px_rgba(234,88,12,0.6)] hover:bg-orange-700 transition-all duration-300 hover:scale-110 active:scale-95"
          title="Call Us"
        >
          <span className="absolute right-16 bg-slate-900 text-white text-[10px] font-black tracking-wider uppercase py-2 px-4 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap shadow-md border border-white/10">
            Call Support
          </span>
          <Phone size={24} />
        </a>
      </div>
    </div>
  );
};

export default Landing;
