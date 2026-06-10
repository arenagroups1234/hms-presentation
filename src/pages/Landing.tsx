import React, { useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Play, 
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
  Clock,
  Settings,
  Activity,
  CreditCard,
  ClipboardList,
  UserCheck,
  Package,
  BadgeDollarSign,
  Star,
  Phone,
  Mail,
  MapPin,
  Lock,
  Database,
  Smartphone,
  Globe,
  Plus,
  ArrowUpRight,
  ShieldAlert,
  Server,
  Key,
  Instagram,
  Facebook,
  Linkedin,
  MessageCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Landing = () => {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.1], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.1], [1, 0.95]);
  const { toast } = useToast();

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
      name: '',
      email: '',
      phone: '',
      hotelName: '',
      plan: 'Starter',
      message: ''
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const floatingVariants = {
    initial: { y: 0 },
    animate: (i: number) => ({
      y: [0, -20, 0],
      rotateZ: [0, i % 2 === 0 ? 1 : -1, 0],
      transition: {
        duration: 5 + i,
        repeat: Infinity,
        ease: "easeInOut",
      },
    }),
  };

  return (
    <div className="min-h-screen bg-slate-600 text-slate-900 selection:bg-primary selection:text-primary-foreground font-sans overflow-x-hidden">
      {/* Premium Gradient Backgrounds */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0  ">
        <div className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[900px] h-[900px] bg-secondary/5 rounded-full blur-[150px]" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[100] border-b border-white backdrop-blur-xl bg-background/60">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between pl-20">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(217,255,0,0.3)] group-hover:scale-110 transition-transform">
              <Hotel className="text-background" size={24} />
            </div>
            <span className="font-heading font-extrabold text-2xl tracking-tighter text-slate-200">Hotel  <span className="text-primary"> Restaurant</span><span className="text-slate-200"> Hub</span></span>
          </div>

          <div className="hidden lg:flex items-center gap-10">
            {['Home', 'How it Works', 'Features', 'Pricing', 'Reviews', 'Contact'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase().replace(/ /g, '-')}`} 
                className="text-xl font-semibold text-slate-200 hover:text-primary transition-all relative group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
              </a>
            ))}
          </div>

          <div className="flex items-center gap-6 pr-20">
            <Link to="/login" className="text-sm font-bold text-slate-200 hover:text-primary transition-colors">Log in</Link>
            <Link 
              to="/login" 
              className="bg-primary text-background px-8 py-3 rounded-full font-black text-sm hover:shadow-[0_0_30px_rgba(217,255,0,0.5)] hover:scale-105 active:scale-95 transition-all"
            >
              Download App
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative pt-48 pb-24 lg:pt-60 lg:pb-40 px-6 overflow-hidden">
        <motion.div 
          style={{ opacity, scale }}
          className="container mx-auto"
        >
          <motion.div 
            className="flex flex-col items-center text-center mb-28"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div 
              variants={itemVariants}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-[0.2em] mb-10 shadow-sm"
            >
              <Zap className="animate-pulse" size={14} />
              Hospitality Intelligence Reimagined
            </motion.div>
            
            <motion.h1 
              variants={itemVariants}
              className="text-5xl lg:text-7xl font-black uppercase tracking-tight mb-10 text-slate-900"
            >
              The Complete Hotel &  <br />
              <span className="text-primary drop-shadow-[0_0_40px_rgba(217,255,0,0.2)]">Restaurant Management</span>
            </motion.h1>
            
            <motion.p 
              variants={itemVariants}
              className="text-xl lg:text-2xl text-slate-600 max-w-4xl mb-16 leading-relaxed font-medium"
            >
              Manage Hotels, Rooms, Bookings, Restaurant, Staff, Inventory, Billing and Analytics from one intelligent platform.
            </motion.p>

            <motion.div 
              variants={itemVariants}
              className="flex flex-wrap justify-center gap-8"
            >
              <Link 
                to="/login" 
                className="group relative bg-primary text-background px-12 py-6 rounded-2xl font-black text-xl flex items-center gap-4 overflow-hidden shadow-[0_20px_50px_rgba(217,255,0,0.2)] transition-all hover:scale-105 active:scale-95"
              >
                Start Free Trial
                <ArrowRight className="group-hover:translate-x-2 transition-transform" size={28} />
                <div className="absolute inset-0 bg-white/30 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
              </Link>
              
              <button 
                onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-white border border-slate-200 px-12 py-6 rounded-2xl font-black text-xl flex items-center gap-4 hover:bg-slate-50 transition-all group shadow-xl text-slate-900"
              >
                Book Demo
                <Calendar className="text-secondary group-hover:rotate-12 transition-transform" size={28} />
              </button>
            </motion.div>
          </motion.div>

          {/* Dashboard Preview Section */}
          <div className="relative max-w-7xl mx-auto mt-32 perspective-2000">
            <motion.div 
              initial={{ y: 150, opacity: 0, rotateX: 25 }}
              animate={{ y: 0, opacity: 1, rotateX: 0 }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative bg-white border border-slate-200 rounded-[60px] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] overflow-hidden aspect-[16/9]"
            >
              <div className="flex gap-10 h-full">
                <div className="hidden lg:flex flex-col gap-10 w-24 items-center py-6 border-r border-slate-100">
                   <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center shadow-lg"><LayoutDashboard className="text-primary" size={28} /></div>
                   {['Hotel', 'Utensils', 'Users', 'BarChart3', 'CreditCard'].map((icon, idx) => (
                     <div key={idx} className="w-14 h-14 hover:bg-slate-50 rounded-2xl flex items-center justify-center transition-all cursor-pointer hover:scale-110">
                        {idx === 0 && <Hotel size={28} className="text-slate-400 hover:text-primary" />}
                        {idx === 1 && <Utensils size={28} className="text-slate-400 hover:text-primary" />}
                        {idx === 2 && <Users size={28} className="text-slate-400 hover:text-primary" />}
                        {idx === 3 && <BarChart3 size={28} className="text-slate-400 hover:text-primary" />}
                        {idx === 4 && <CreditCard size={28} className="text-slate-400 hover:text-primary" />}
                     </div>
                   ))}
                   <div className="mt-auto w-14 h-14 hover:bg-slate-50 rounded-2xl flex items-center justify-center transition-all cursor-pointer"><Settings size={28} className="text-slate-400" /></div>
                </div>
                
                <div className="flex-1 space-y-12 text-left">
                  <div className="flex justify-between items-center">
                    <div className="space-y-3">
                      <div className="h-8 w-64 bg-slate-100 rounded-full animate-pulse" />
                      <div className="h-5 w-40 bg-slate-50 rounded-full" />
                    </div>
                    <div className="flex gap-6">
                      <div className="h-14 w-14 bg-slate-50 rounded-2xl border border-slate-100" />
                      <div className="h-14 w-60 bg-slate-100 rounded-2xl border border-slate-100" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-8">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-32 bg-slate-50 border border-slate-100 rounded-[32px] p-6 space-y-3">
                         <div className="h-3 w-16 bg-slate-200 rounded-full" />
                         <div className="h-8 w-24 bg-slate-300 rounded-full" />
                      </div>
                    ))}
                  </div>
                  
                  <div className="grid grid-cols-3 gap-10 h-full">
                    <div className="col-span-2 bg-slate-50 border border-slate-100 rounded-[48px] p-10 relative overflow-hidden">
                       <div className="flex justify-between mb-12">
                         <div className="h-6 w-32 bg-slate-200 rounded-full" />
                         <div className="flex gap-4">
                           <div className="h-4 w-12 bg-slate-200 rounded-full" />
                           <div className="h-4 w-12 bg-slate-100 rounded-full" />
                         </div>
                       </div>
                       <div className="space-y-6">
                          {[1,2,3,4,5].map(i => (
                            <div key={i} className="flex gap-6 items-center">
                              <div className="w-12 h-12 rounded-2xl bg-slate-200" />
                              <div className="h-3 flex-1 bg-slate-100 rounded-full" />
                              <div className="w-20 h-3 bg-slate-200 rounded-full" />
                            </div>
                          ))}
                       </div>
                       <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-primary/5 to-transparent" />
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-[48px] p-10">
                       <div className="h-6 w-24 bg-slate-200 rounded-full mb-10" />
                       <div className="flex flex-col items-center justify-center h-48">
                          <div className="w-32 h-32 rounded-full border-[12px] border-primary/10 border-t-primary shadow-[0_0_40px_rgba(217,255,0,0.1)]" />
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Floating Cards */}
            <motion.div custom={0} variants={floatingVariants} initial="initial" animate="animate" className="absolute -top-20 -left-24 hidden lg:block z-10">
              <div className="bg-white border border-slate-200 rounded-[40px] p-8 shadow-[0_30px_60px_rgba(0,0,0,0.1)] w-80 group hover:border-primary/50 transition-all duration-500 cursor-pointer">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Revenue Analytics</span>
                  <div className="p-3 bg-primary/10 rounded-2xl"><TrendingUp size={24} className="text-primary" /></div>
                </div>
                <div className="font-mono text-4xl font-black mb-2 tracking-tighter text-slate-900">$128,450.00</div>
                <div className="text-sm text-emerald-600 font-black flex items-center gap-2">
                  <Activity size={16} /> +24.5% TRENDING
                </div>
              </div>
            </motion.div>

            <motion.div custom={2} variants={floatingVariants} initial="initial" animate="animate" className="absolute top-1/4 -right-32 hidden lg:block z-10">
              <div className="bg-white border border-slate-200 rounded-[40px] p-8 shadow-[0_30px_60px_rgba(0,0,0,0.1)] w-80 group hover:border-secondary/50 transition-all duration-500 cursor-pointer">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Room Occupancy</span>
                  <div className="p-3 bg-secondary/10 rounded-2xl"><Hotel size={24} className="text-secondary" /></div>
                </div>
                <div className="font-mono text-4xl font-black mb-2 tracking-tighter text-slate-900">94.8%</div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mt-5">
                  <motion.div initial={{ width: 0 }} animate={{ width: "94.8%" }} transition={{ duration: 3, delay: 1 }} className="bg-secondary h-full shadow-[0_0_20px_rgba(0,212,255,0.3)]" />
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* 2. Hotel Statistics */}
      <section className="py-32 relative z-10">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-slate-900">
             {[
               { label: "Hotels Globally", value: "50+", icon: Globe, color: "primary" },
               { label: "Rooms Managed", value: "5K+", icon: Hotel, color: "secondary" },
               { label: "Total Bookings", value: "10k+", icon: Calendar, color: "accent" },
               { label: "System Uptime", value: "99.99%", icon: Activity, color: "emerald-500" }
             ].map((stat, i) => (
               <motion.div 
                 key={i}
                 initial={{ opacity: 0, y: 30 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 transition={{ delay: i * 0.1 }}
                 className="flex flex-col items-center text-center group"
               >
                 <div className={`w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <stat.icon className={`${stat.color === 'emerald-500' ? 'text-emerald-500' : 'text-' + stat.color}`} size={32} />
                 </div>
                 <div className="font-mono text-5xl font-black mb-2 tracking-tighter">{stat.value}</div>
                 <div className="text-slate-500 font-bold uppercase tracking-widest text-xs">{stat.label}</div>
               </motion.div>
             ))}
          </div>
        </div>
      </section>

      {/* 3. How HMS Works */}
      <section id="how-it-works" className="py-40 relative z-10 overflow-hidden bg-white">
        <div className="container mx-auto px-6">
          <div className="flex flex-col items-center text-center mb-28">
             <div className="text-primary font-black text-sm uppercase tracking-[0.3em] mb-6">Seamless Integration</div>
             <h2 className="font-heading text-5xl lg:text-7xl font-black mb-8 tracking-tight text-slate-900">How HMS Works</h2>
             <p className="text-slate-600 max-w-2xl text-xl font-medium leading-relaxed">Get your entire hospitality operation online in four simple steps.</p>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Create Hotel", desc: "Set up your hotel profile and basic information in minutes.", icon: Plus },
              { step: "02", title: "Configure Rooms", desc: "Define room types, amenities, and dynamic pricing strategies.", icon: Layers },
              { step: "03", title: "Add Staff", desc: "Assign roles, permissions, and set up department workflows.", icon: Users },
              { step: "04", title: "Start Bookings", desc: "Begin taking reservations across all channels instantly.", icon: ArrowUpRight }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.1 }}
                className="relative p-10 bg-slate-50 border border-slate-100 rounded-[40px] hover:border-primary/30 transition-all group"
              >
                <div className="text-8xl font-black text-slate-100 absolute -top-4 -right-4 group-hover:text-primary/10 transition-colors">{item.step}</div>
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-8 group-hover:bg-primary group-hover:shadow-[0_0_30px_rgba(217,255,0,0.3)] transition-all shadow-sm">
                  <item.icon className="text-slate-900 group-hover:text-background transition-colors" size={32} />
                </div>
                <h3 className="font-heading text-2xl font-black mb-4 text-slate-900">{item.title}</h3>
                <p className="text-slate-600 leading-relaxed font-medium">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Trusted Partners */}
      <section className="py-24 border-y border-slate-100 bg-white relative z-10">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-sm font-black text-slate-400 uppercase tracking-[0.5em] mb-16">Trusted by Hospitality Leaders</h2>
          <div className="flex flex-wrap justify-center gap-16 lg:gap-32 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-1000">
             {['MARRIOTT', 'HYATT', 'HILTON', 'RADISSON', 'ITC HOTELS', 'TAJ HOTELS'].map(brand => (
               <div key={brand} className="text-3xl font-black tracking-widest text-slate-900 cursor-default hover:text-primary transition-colors">{brand}</div>
             ))}
          </div>
        </div>
      </section>

      {/* 5. HMS Features Grid */}
      <section id="features" className="py-40 px-6 relative z-10 bg-slate-50">
        <div className="container mx-auto">
          <div className="flex flex-col items-center text-center mb-28">
             <div className="text-primary font-black text-sm uppercase tracking-[0.3em] mb-6">Enterprise Modules</div>
             <h2 className="font-heading text-5xl lg:text-7xl font-black mb-8 tracking-tight text-slate-900">12 Premium Modules</h2>
             <p className="text-slate-600 max-w-3xl text-xl font-medium leading-relaxed">Every tool you need to manage luxury hotels and high-performance restaurants.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Hotel, name: "Room Management", desc: "Automated room allocation and digital key management." },
              { icon: Calendar, name: "Booking Engine", desc: "Seamless real-time reservations across all platforms." },
              { icon: Utensils, name: "Restaurant POS", desc: "Lightning fast billing and integrated kitchen workflows." },
              { icon: UserCheck, name: "Guest CRM", desc: "Advanced guest profiles and personalized loyalty systems." },
              { icon: ClipboardList, name: "Housekeeping", desc: "Real-time task scheduling and room status updates." },
              { icon: Package, name: "Inventory", desc: "Smart stock tracking with automated procurement alerts." },
              { icon: Users, name: "HR & Payroll", desc: "Integrated employee management and automated payroll." },
              { icon: Server, name: "Vendor Management", desc: "Centralized supplier portal and bidding management." },
              { icon: BadgeDollarSign, name: "Accounting", desc: "GST compliant billing and advanced financial reporting." },
              { icon: BarChart3, name: "Analytics", desc: "Deep financial insights and predictive occupancy reports." },
              { icon: Globe, name: "Multi Hotel", desc: "Manage entire chains from a single master dashboard." },
              { icon: Smartphone, name: "Mobile App", desc: "Complete operational control from any device, anywhere." },
            ].map((module, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                whileHover={{ y: -15, scale: 1.02 }}
                className="bg-white border border-slate-100 p-10 rounded-[40px] hover:border-primary/30 hover:shadow-2xl transition-all group relative overflow-hidden"
              >
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-primary group-hover:shadow-[0_0_40px_rgba(217,255,0,0.3)] transition-all duration-500">
                  <module.icon className="text-slate-900 group-hover:text-background transition-colors" size={32} />
                </div>
                <h3 className="font-heading text-2xl font-black mb-4 group-hover:text-primary transition-colors text-slate-900">{module.name}</h3>
                <p className="text-slate-600 text-base leading-relaxed font-medium">{module.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Enterprise Security */}
      <section className="py-40 px-6 relative z-10 overflow-hidden bg-white">
        <div className="container mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="lg:w-1/2"
            >
              <div className="text-primary font-black text-sm uppercase tracking-[0.3em] mb-6">Data Sovereignty</div>
              <h2 className="font-heading text-5xl lg:text-7xl font-black mb-10 leading-tight text-slate-900">Enterprise Grade <br />Security</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                 {[
                   { icon: Lock, label: "End-to-End Encryption" },
                   { icon: Key, label: "Role Based Access" },
                   { icon: Database, label: "Daily Cloud Backup" },
                   { icon: ShieldAlert, label: "Multi Layer Auth" },
                   { icon: Server, label: "Private Cloud Storage" },
                   { icon: CreditCard, label: "Secure Payment Gateway" }
                 ].map((item, i) => (
                   <div key={i} className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <item.icon className="text-primary" size={20} />
                      <span className="font-bold text-sm text-slate-700">{item.label}</span>
                   </div>
                 ))}
              </div>

              <button 
                onClick={() => toast({ title: "Security Overview", description: "Downloading security whitepaper..." })}
                className="bg-primary text-background px-10 py-5 rounded-2xl font-black text-lg shadow-[0_20px_40px_rgba(217,255,0,0.2)] hover:scale-105 active:scale-95 transition-all"
              >
                View Security Certificate
              </button>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="lg:w-1/2 relative"
            >
              <div className="bg-slate-50 border border-slate-200 rounded-[60px] p-12 shadow-2xl">
                 <div className="flex flex-col items-center text-center">
                    <div className="w-32 h-32 bg-primary/20 rounded-full flex items-center justify-center mb-8">
                       <ShieldCheck className="text-primary" size={64} />
                    </div>
                    <div className="font-heading text-3xl font-black mb-4 italic tracking-tighter text-slate-900">HMS CERTIFIED</div>
                    <div className="h-px w-full bg-slate-200 mb-8" />
                    <div className="space-y-4 w-full">
                       <div className="h-4 w-full bg-slate-200 rounded-full" />
                       <div className="h-4 w-3/4 bg-slate-200 rounded-full" />
                       <div className="h-4 w-full bg-slate-200 rounded-full" />
                    </div>
                 </div>
              </div>
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-[80px]" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. Pricing Plans */}
      <section id="pricing" className="py-40 px-6 relative z-10 bg-slate-50">
        <div className="container mx-auto">
           <div className="flex flex-col items-center text-center mb-28">
             <div className="text-secondary font-black text-sm uppercase tracking-[0.3em] mb-6 text-slate-900">Investment</div>
             <h2 className="font-heading text-5xl lg:text-7xl font-black mb-8 tracking-tight text-slate-900">Flexible Pricing Plans</h2>
             <p className="text-slate-600 max-w-2xl text-xl font-medium">Scale your hospitality business with predictable pricing models.</p>
           </div>

           <div className="grid lg:grid-cols-3 gap-8">
              {[
                { 
                  name: "Starter", price: "₹2,999", 
                  features: ["Room Management", "Basic Booking Engine", "Integrated Billing", "Operational Dashboard", "24/7 Support"],
                  popular: false
                },
                { 
                  name: "Professional", price: "₹6,999", 
                  features: ["All Starter Features", "Restaurant POS & Inventory", "Advanced Housekeeping", "HR & Payroll Management", "Vendor Portal"],
                  popular: true
                },
                { 
                  name: "Enterprise", price: "Custom", 
                  features: ["Unlimited Hotels & Users", "Full API Access", "White Label Solution", "Dedicated Account Manager", "Custom Integrations"],
                  popular: false
                }
              ].map((plan, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className={`relative bg-white border ${plan.popular ? 'border-primary shadow-2xl' : 'border-slate-100'} p-12 rounded-[50px] group overflow-hidden`}
                >
                  {plan.popular && (
                    <div className="absolute top-8 right-8 bg-primary text-background px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Most Popular</div>
                  )}
                  <div className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">{plan.name}</div>
                  <div className="font-mono text-5xl font-black mb-10 tracking-tighter text-slate-900">
                    {plan.price}{plan.price !== 'Custom' && <span className="text-lg text-slate-400">/month</span>}
                  </div>
                  
                  <ul className="space-y-6 mb-12">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-4 font-medium text-slate-600 text-sm">
                        <CheckCircle2 className="text-primary shrink-0" size={18} />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button 
                    onClick={() => {
                        if (plan.name === 'Enterprise') {
                            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                        } else {
                            toast({ title: "Redirecting...", description: "Loading subscription portal..." });
                        }
                    }}
                    className={`w-full py-5 rounded-2xl font-black text-lg transition-all ${plan.popular ? 'bg-primary text-background shadow-primary/20 shadow-2xl hover:scale-105' : 'bg-slate-50 text-slate-900 hover:bg-slate-100'}`}
                  >
                    {plan.name === 'Enterprise' ? 'Contact Sales' : 'Get Started'}
                  </button>
                </motion.div>
              ))}
           </div>
        </div>
      </section>

      {/* 8. Customer Reviews */}
      <section id="testimonials" className="py-40 relative z-10 bg-white">
        <div className="container mx-auto px-6">
           <div className="flex flex-col items-center text-center mb-28">
             <div className="text-accent font-black text-sm uppercase tracking-[0.3em] mb-6">Success Stories</div>
             <h2 className="font-heading text-5xl lg:text-7xl font-black mb-8 tracking-tight text-slate-900">Global Feedback</h2>
           </div>

           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
             {[
               { text: "HMS transformed our hotel operations. Everything is automated now.", hotel: "Grand Palace Hotel", city: "Jaipur" },
               { text: "Restaurant billing and room booking work perfectly together.", hotel: "Royal Stay", city: "Delhi" },
               { text: "The best ROI we've seen in years. The analytics are game changing.", hotel: "Ocean View", city: "Goa" },
               { text: "Incredibly intuitive for my staff. Training time reduced by 70%.", hotel: "Heritage Inn", city: "Udaipur" },
               { text: "The mobile app allows me to manage my chain from anywhere.", hotel: "Metro Heights", city: "Mumbai" },
               { text: "Security and compliance features give us peace of mind.", hotel: "Zenith Boutique", city: "Bangalore" }
             ].map((review, i) => (
               <motion.div 
                 key={i}
                 initial={{ opacity: 0, scale: 0.9 }}
                 whileInView={{ opacity: 1, scale: 1 }}
                 viewport={{ once: true }}
                 className="bg-slate-50 border border-slate-100 p-10 rounded-[40px] relative hover:shadow-xl transition-all"
               >
                 <div className="flex gap-1 text-primary mb-8">
                   {[1,2,3,4,5].map(star => <Star key={star} size={16} fill="currentColor" />)}
                 </div>
                 <p className="text-xl font-medium mb-10 leading-relaxed italic text-slate-700">"{review.text}"</p>
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                       <Hotel size={24} className="text-primary" />
                    </div>
                    <div>
                      <div className="font-black text-sm text-slate-900">{review.hotel}</div>
                      <div className="text-xs text-slate-400 font-bold uppercase tracking-widest">{review.city}</div>
                    </div>
                 </div>
               </motion.div>
             ))}
           </div>
        </div>
      </section>

      {/* 9. Contact Form */}
      <section id="contact" className="py-40 px-6 relative z-10 overflow-hidden bg-slate-50">
        <div className="container mx-auto">
          <div className="bg-white border border-slate-200 rounded-[60px] p-12 lg:p-24 shadow-2xl">
             <div className="flex flex-col lg:flex-row gap-24">
                <div className="lg:w-1/2 space-y-12">
                   <h2 className="font-heading text-5xl lg:text-7xl font-black tracking-tight leading-tight text-slate-900">Let's Build Your <br /><span className="text-primary">Smart Hotel</span></h2>
                   
                   <div className="space-y-8">
                      <a href="tel:+918002030123" className="flex items-center gap-6 group">
                         <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-primary/20 transition-all shadow-sm">
                            <Phone className="text-primary" size={28} />
                         </div>
                         <div>
                            <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Call Support</div>
                            <div className="text-2xl font-black text-slate-900">+91 800-2030-123</div>
                         </div>
                      </a>

                      <a href="mailto:hello@hms2030.com" className="flex items-center gap-6 group">
                         <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-primary/20 transition-all shadow-sm">
                            <Mail className="text-primary" size={28} />
                         </div>
                         <div>
                            <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Email Us</div>
                            <div className="text-2xl font-black text-slate-900">hello@hms2030.com</div>
                         </div>
                      </a>

                      <div className="flex items-center gap-6 group">
                         <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-primary/20 transition-all shadow-sm">
                            <MapPin className="text-primary" size={28} />
                         </div>
                         <div>
                            <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Global HQ</div>
                            <div className="text-2xl font-black text-slate-900">Cyber Hub, 2030 Tech Way</div>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="lg:w-1/2">
                   <form className="space-y-6" onSubmit={handleContactSubmit}>
                      <div className="grid md:grid-cols-2 gap-6">
                         <input 
                           type="text" placeholder="Full Name" 
                           required
                           value={contactForm.name}
                           onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                           className="bg-slate-50 border border-slate-200 p-6 rounded-2xl w-full focus:outline-none focus:border-primary transition-colors font-bold text-slate-900"
                         />
                         <input 
                           type="email" placeholder="Work Email" 
                           required
                           value={contactForm.email}
                           onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                           className="bg-slate-50 border border-slate-200 p-6 rounded-2xl w-full focus:outline-none focus:border-primary transition-colors font-bold text-slate-900"
                         />
                      </div>
                      <div className="grid md:grid-cols-2 gap-6">
                         <input 
                           type="text" placeholder="Phone Number" 
                           required
                           value={contactForm.phone}
                           onChange={(e) => setContactForm({...contactForm, phone: e.target.value})}
                           className="bg-slate-50 border border-slate-200 p-6 rounded-2xl w-full focus:outline-none focus:border-primary transition-colors font-bold text-slate-900"
                         />
                         <input 
                           type="text" placeholder="Hotel Name" 
                           required
                           value={contactForm.hotelName}
                           onChange={(e) => setContactForm({...contactForm, hotelName: e.target.value})}
                           className="bg-slate-50 border border-slate-200 p-6 rounded-2xl w-full focus:outline-none focus:border-primary transition-colors font-bold text-slate-900"
                         />
                      </div>
                      <select 
                        value={contactForm.plan}
                        onChange={(e) => setContactForm({...contactForm, plan: e.target.value})}
                        className="bg-slate-50 border border-slate-200 p-6 rounded-2xl w-full focus:outline-none focus:border-primary transition-colors font-bold appearance-none text-slate-900"
                      >
                         <option>Starter Plan</option>
                         <option>Professional Plan</option>
                         <option>Enterprise Plan</option>
                      </select>
                      <textarea 
                        placeholder="Tell us about your requirements" rows={4}
                        required
                        value={contactForm.message}
                        onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                        className="bg-slate-50 border border-slate-200 p-6 rounded-2xl w-full focus:outline-none focus:border-primary transition-colors font-bold resize-none text-slate-900"
                      ></textarea>
                      <button className="bg-primary text-background w-full py-6 rounded-2xl font-black text-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all">
                        Send Message
                      </button>
                   </form>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* 10. Premium Footer */}
      <footer className="pt-40 pb-16 px-6 border-t border-white/5 relative z-10">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-4 gap-24 mb-32">
             <div className="col-span-2 space-y-12">
               <div className="flex items-center gap-4 group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-2xl">
                  <Hotel className="text-background" size={28} />
                </div>
                <span className="font-heading font-extrabold text-3xl tracking-tighter">Hotel<span className="text-primary">Restaurant</span> Hub</span>
              </div>
              <p className="text-muted text-xl font-medium max-w-md leading-relaxed">Defining the next era of hospitality management. Built for speed, scale, and guest satisfaction.</p>
              
              <div className="flex gap-6">
                {[
                  { icon: Instagram, href: "https://instagram.com", label: "Instagram" },
                  { icon: Facebook, href: "https://facebook.com", label: "Facebook" },
                  { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
                  { icon: MessageCircle, href: "https://wa.me/918002030123", label: "WhatsApp" }
                ].map((social, idx) => (
                  <a 
                    key={idx} 
                    href={social.href} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-14 h-14 rounded-2xl border border-white/5 flex items-center justify-center hover:bg-white/5 hover:border-primary/30 transition-all cursor-pointer group shadow-xl"
                  >
                    <social.icon className="text-muted group-hover:text-primary transition-colors" size={24} />
                  </a>
                ))}
              </div>
             </div>

             <div className="grid grid-cols-2 gap-12 col-span-2">
                <div className="space-y-10">
                  <h4 className="font-heading font-black text-xl uppercase tracking-widest text-white">Product</h4>
                  <ul className="space-y-6 text-muted text-lg font-medium">
                    {['Home', 'How it Works', 'Features', 'Pricing', 'Reviews', 'Contact'].map(item => (
                      <li key={item}>
                        <a 
                          href={`#${item.toLowerCase().replace(/ /g, '-')}`} 
                          className="hover:text-primary transition-colors"
                        >
                          {item}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-10">
                  <h4 className="font-heading font-black text-xl uppercase tracking-widest text-white">Legal</h4>
                  <ul className="space-y-6 text-muted text-lg font-medium">
                    {['Privacy', 'Terms', 'Refund'].map(item => (
                      <li key={item} className="hover:text-primary transition-colors cursor-pointer">{item}</li>
                    ))}
                  </ul>
                </div>
             </div>
          </div>
          
          <div className="pt-16 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 text-muted font-bold text-sm tracking-widest">
             <p className="uppercase">&copy; 2026 HMS PLATFORM. ALL RIGHTS RESERVED.</p>
             <div className="flex gap-12 uppercase">
               <a href="mailto:hello@hms2030.com" className="hover:text-white cursor-pointer transition-colors flex items-center gap-2">
                 <Mail size={14} /> hello@hms2030.com
               </a>
               <a href="tel:+918002030123" className="hover:text-white cursor-pointer transition-colors flex items-center gap-2">
                 <Phone size={14} /> Support
               </a>
               <span className="hover:text-white transition-colors">v2.8.0</span>
             </div>
          </div>
        </div>
      </footer>

      <style>{`
        .perspective-2000 {
          perspective: 2000px;
        }
        .text-gradient {
          background: linear-gradient(180deg, #FFFFFF 0%, rgba(255, 255, 255, 0.7) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}</style>
    </div>
  );
};

export default Landing;

