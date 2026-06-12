import React, { useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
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
  TrendingUp, 
  Users, 
  Hotel, 
  Utensils, 
  BarChart3, 
  LayoutDashboard,
  ShieldCheck,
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
  MessageCircle,
  Clock,
  Briefcase,
  Headphones,
  FileText
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import logo from '../assets/NP1full.png';

const Landing = () => {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.05], [1, 0]);
  const { toast } = useToast();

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
    <div className="min-h-screen bg-white text-[#001f3f] selection:bg-[#001f3f] selection:text-white font-sans overflow-x-hidden">
      {/* Animated Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[1000px] h-[1000px] bg-blue-600/5 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[1000px] h-[1000px] bg-blue-800/5 rounded-full blur-[150px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-400/5 rounded-full blur-[180px]" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none mix-blend-overlay" />
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-[100] border-b border-[#001f3f]/10 backdrop-blur-2xl bg-white/80">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <img src={logo} alt="HMS Cloud" className="h-10 w-auto object-contain" />
            <span className="font-heading font-black text-2xl tracking-tight text-[#001f3f] hidden sm:block">
              HMS<span className="text-blue-600">Cloud</span>
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-8">
            {['Home', 'Features', 'Solutions', 'Pricing', 'Contact'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                className="text-sm font-bold text-[#001f3f]/70 hover:text-[#001f3f] transition-all relative group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#001f3f] transition-all group-hover:w-full" />
              </a>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-bold text-[#001f3f]/70 hover:text-[#001f3f] transition-colors">Login</Link>
            <Link 
              to="/login" 
              className="bg-[#001f3f] text-white px-6 py-2.5 rounded-full font-bold text-sm hover:shadow-[0_0_30px_rgba(0,31,63,0.3)] hover:scale-105 active:scale-95 transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative pt-48 pb-24 lg:pt-60 lg:pb-40 px-6 overflow-hidden">
        <div className="container mx-auto flex flex-col lg:flex-row items-center gap-16">
          <motion.div 
            className="flex-1 text-center lg:text-left"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div 
              variants={itemVariants}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#001f3f]/5 border border-[#001f3f]/10 text-[#001f3f] text-[10px] font-black uppercase tracking-[0.2em] mb-8"
            >
              <Zap size={14} className="animate-pulse" />
              Revolutionizing Hospitality 2026
            </motion.div>
            
            <motion.h1 
              variants={itemVariants}
              className="text-5xl lg:text-8xl font-black tracking-tight mb-8 text-[#001f3f] leading-[0.9]"
            >
              One Platform <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#001f3f] via-blue-700 to-blue-500">
                Manage All Your Hotels
              </span>
            </motion.h1>
            
            <motion.p 
              variants={itemVariants}
              className="text-lg lg:text-xl text-[#001f3f]/70 max-w-2xl mb-12 leading-relaxed font-medium"
            >
              Manage Multiple Hotels, Branches, Staff, Bookings, Revenue and Operations from a Single Smart Dashboard. Built for the next decade.
            </motion.p>

            <motion.div 
              variants={itemVariants}
              className="flex flex-wrap justify-center lg:justify-start gap-6"
            >
              <Link 
                to="/login" 
                className="group bg-[#001f3f] text-white px-10 py-5 rounded-2xl font-black text-lg flex items-center gap-3 shadow-2xl hover:scale-105 active:scale-95 transition-all"
              >
                Start Free
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <Link 
                to="/login" 
                className="bg-white border border-[#001f3f]/20 px-10 py-5 rounded-2xl font-black text-lg flex items-center gap-3 hover:bg-slate-50 transition-all text-[#001f3f]"
              >
                Login
                <LayoutDashboard size={20} className="text-[#001f3f]" />
              </Link>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              className="mt-16 flex items-center gap-8 justify-center lg:justify-start opacity-70"
            >
              <div className="flex flex-col">
                <span className="text-3xl font-black text-[#001f3f] tracking-tighter">250+</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Hotels</span>
              </div>
              <div className="h-10 w-px bg-[#001f3f]/10" />
              <div className="flex flex-col">
                <span className="text-3xl font-black text-[#001f3f] tracking-tighter">15k+</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Bookings</span>
              </div>
              <div className="h-10 w-px bg-[#001f3f]/10" />
              <div className="flex flex-col">
                <span className="text-3xl font-black text-[#001f3f] tracking-tighter">5k+</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Staff</span>
              </div>
              <div className="h-10 w-px bg-[#001f3f]/10" />
              <div className="flex flex-col">
                <span className="text-3xl font-black text-[#001f3f] tracking-tighter">99.9%</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Uptime</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Side 3D Dashboard Preview */}
          <motion.div 
            className="flex-1 relative perspective-1000 hidden lg:block"
            initial={{ opacity: 0, x: 100, rotateY: -20 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative z-10 bg-white border border-[#001f3f]/10 rounded-[40px] p-8 shadow-2xl aspect-[4/3] overflow-hidden">
               {/* Dashboard Mockup Content */}
               <div className="flex gap-6 h-full">
                  <div className="w-16 flex flex-col gap-6 py-4 items-center border-r border-[#001f3f]/5">
                    <div className="w-10 h-10 bg-[#001f3f]/5 rounded-xl flex items-center justify-center"><LayoutDashboard size={20} className="text-[#001f3f]" /></div>
                    <div className="w-10 h-10 hover:bg-[#001f3f]/5 rounded-xl flex items-center justify-center transition-all"><Hotel size={20} className="text-[#001f3f]/40" /></div>
                    <div className="w-10 h-10 hover:bg-[#001f3f]/5 rounded-xl flex items-center justify-center transition-all"><Users size={20} className="text-[#001f3f]/40" /></div>
                    <div className="w-10 h-10 hover:bg-[#001f3f]/5 rounded-xl flex items-center justify-center transition-all"><BarChart3 size={20} className="text-[#001f3f]/40" /></div>
                  </div>
                  <div className="flex-1 space-y-8">
                    <div className="flex justify-between items-center">
                      <div className="h-6 w-40 bg-[#001f3f]/5 rounded-full" />
                      <div className="h-10 w-10 bg-[#001f3f]/5 rounded-full" />
                    </div>
                    <div className="grid grid-cols-3 gap-6">
                      {[1,2,3].map(i => <div key={i} className="h-24 bg-[#001f3f]/5 rounded-2xl p-4 border border-[#001f3f]/5">
                        <div className="h-2 w-10 bg-[#001f3f]/10 rounded-full mb-3" />
                        <div className="h-6 w-20 bg-[#001f3f]/20 rounded-full" />
                      </div>)}
                    </div>
                    <div className="h-40 bg-[#001f3f]/5 rounded-3xl border border-[#001f3f]/5 p-6">
                       <div className="flex justify-between mb-8">
                         <div className="h-4 w-32 bg-[#001f3f]/10 rounded-full" />
                         <div className="flex gap-2">
                           <div className="h-2 w-8 bg-[#001f3f]/5 rounded-full" />
                           <div className="h-2 w-8 bg-[#001f3f]/50 rounded-full" />
                         </div>
                       </div>
                       <div className="flex items-end gap-4 h-16">
                          {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
                            <motion.div 
                              key={i} 
                              initial={{ height: 0 }} 
                              animate={{ height: `${h}%` }} 
                              transition={{ duration: 1, delay: i * 0.1 }}
                              className="flex-1 bg-gradient-to-t from-[#001f3f]/50 to-blue-700/50 rounded-t-sm" 
                            />
                          ))}
                       </div>
                    </div>
                  </div>
               </div>
            </div>

            {/* Floating Cards */}
            <motion.div custom={0} variants={floatingVariants} initial="initial" animate="animate" className="absolute -top-10 -right-10 z-20">
               <div className="bg-white border border-[#001f3f]/10 p-6 rounded-3xl shadow-2xl w-60">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black uppercase text-slate-500">Occupancy</span>
                    <TrendingUp size={16} className="text-emerald-600" />
                  </div>
                  <div className="text-3xl font-black text-[#001f3f] tracking-tighter">94.8%</div>
                  <div className="w-full h-1.5 bg-[#001f3f]/5 rounded-full mt-4 overflow-hidden">
                    <div className="h-full bg-emerald-600 w-[94.8%]" />
                  </div>
               </div>
            </motion.div>

            <motion.div custom={2} variants={floatingVariants} initial="initial" animate="animate" className="absolute top-1/2 -left-20 z-20">
               <div className="bg-white border border-[#001f3f]/10 p-6 rounded-3xl shadow-2xl w-60">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black uppercase text-slate-500">Net Revenue</span>
                    <CreditCard size={16} className="text-[#001f3f]" />
                  </div>
                  <div className="text-3xl font-black text-[#001f3f] tracking-tighter">₹1,28,450</div>
                  <div className="text-[10px] font-bold text-[#001f3f] mt-2">+24% from last month</div>
               </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-20 border-y border-[#001f3f]/5 bg-[#001f3f]/5">
        <div className="container mx-auto px-6 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-[#001f3f]/40 mb-12">Trusted by Global Hospitality Giants</p>
          <div className="flex flex-wrap justify-center gap-12 lg:gap-24 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-1000">
             {['MARRIOTT', 'HYATT', 'HILTON', 'RADISSON', 'ITC HOTELS', 'TAJ HOTELS'].map(brand => (
               <span key={brand} className="text-xl lg:text-3xl font-black tracking-widest text-[#001f3f] cursor-default">{brand}</span>
             ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-40 px-6 relative z-10 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-24">
             <h2 className="text-sm font-black text-[#001f3f] uppercase tracking-[0.3em] mb-4">Core Capabilities</h2>
             <h3 className="text-4xl lg:text-6xl font-black text-[#001f3f] tracking-tight mb-6">Built for Modern Operations</h3>
             <p className="text-[#001f3f]/60 max-w-2xl mx-auto text-lg">Every module is designed to solve real-world hospitality challenges with enterprise-grade precision.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Globe, title: "Multi Hotel Management", desc: "Manage an entire chain of hotels across different cities from one central dashboard." },
              { icon: Layers, title: "Branch Management", desc: "Easily handle multiple branches with independent operations and global oversight." },
              { icon: LayoutDashboard, title: "Super Admin Control", desc: "Top-level management with full visibility into every hotel, user, and subscription." },
              { icon: ShieldCheck, title: "Role Based Access", desc: "Granular permissions for Managers, Receptionists, Staff, and Vendors." },
              { icon: Users, title: "Staff Management", desc: "Integrated HRMS with attendance, leave tracking, and automated payroll systems." },
              { icon: Hotel, title: "Room Management", desc: "Dynamic room allocation, real-time status updates, and automated maintenance tasks." },
              { icon: Calendar, title: "Booking Engine", desc: "Seamless reservation system with real-time inventory sync across all channels." },
              { icon: BarChart3, title: "Revenue Analytics", desc: "Deep financial insights, predictive analytics, and automated GST-compliant reporting." },
              { icon: Utensils, title: "Restaurant & POS", desc: "Fully integrated F&B management with KDS, inventory tracking, and billing." },
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -10 }}
                className="bg-white border border-[#001f3f]/10 p-10 rounded-[40px] hover:border-[#001f3f] transition-all group shadow-sm hover:shadow-xl"
              >
                <div className="w-16 h-16 bg-[#001f3f]/5 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-[#001f3f] transition-all">
                  <feature.icon className="text-[#001f3f] group-hover:text-white transition-colors" size={32} />
                </div>
                <h4 className="text-2xl font-black text-[#001f3f] mb-4">{feature.title}</h4>
                <p className="text-[#001f3f]/60 font-medium leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Preview Detailed Section */}
      <section className="py-40 bg-white relative overflow-hidden">
        <div className="container mx-auto px-6">
           <div className="flex flex-col lg:flex-row items-center gap-24">
              <div className="lg:w-1/2">
                 <h2 className="text-4xl lg:text-7xl font-black text-[#001f3f] tracking-tight mb-10 leading-[0.9]">Intelligence <br />at your fingertips</h2>
                 <div className="space-y-8">
                    {[
                      { icon: Activity, title: "Real-time Occupancy Tracking", desc: "Instant visibility into room statuses across all your properties." },
                      { icon: TrendingUp, title: "Predictive Revenue Analysis", desc: "Advanced AI models to predict future demand and optimize pricing." },
                      { icon: Users, title: "Centralized Staff Performance", desc: "Monitor efficiency and attendance of thousands of employees globally." }
                    ].map((item, i) => (
                      <div key={i} className="flex gap-6">
                        <div className="w-12 h-12 bg-[#001f3f]/5 rounded-2xl flex items-center justify-center shrink-0"><item.icon className="text-[#001f3f]" size={24} /></div>
                        <div>
                          <h5 className="text-xl font-black text-[#001f3f] mb-2">{item.title}</h5>
                          <p className="text-[#001f3f]/60 font-medium">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                 </div>
              </div>
              <div className="lg:w-1/2 relative">
                 <div className="bg-gradient-to-br from-[#001f3f] to-blue-700 rounded-[60px] p-1 shadow-2xl overflow-hidden">
                    <div className="bg-white rounded-[59px] p-12 aspect-square flex flex-col items-center justify-center text-center">
                       <div className="w-40 h-40 rounded-full border-[15px] border-[#001f3f]/5 border-t-[#001f3f] animate-spin-slow flex items-center justify-center mb-10">
                          <span className="text-4xl font-black text-[#001f3f]">84%</span>
                       </div>
                       <h6 className="text-2xl font-black text-[#001f3f] mb-4">Overall Performance</h6>
                       <p className="text-slate-500 max-w-xs">Aggregated efficiency across all connected hotel networks.</p>
                       <div className="grid grid-cols-2 gap-4 w-full mt-12">
                          <div className="bg-[#001f3f]/5 p-4 rounded-2xl border border-[#001f3f]/5">
                            <div className="text-2xl font-black text-[#001f3f]">12.4k</div>
                            <div className="text-[10px] uppercase font-bold text-[#001f3f]/40">Check-ins</div>
                          </div>
                          <div className="bg-[#001f3f]/5 p-4 rounded-2xl border border-[#001f3f]/5">
                            <div className="text-2xl font-black text-[#001f3f]">₹8.2M</div>
                            <div className="text-[10px] uppercase font-bold text-[#001f3f]/40">Revenue</div>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="py-40 px-6 bg-slate-50/50">
        <div className="container mx-auto">
          <div className="text-center mb-24">
             <h2 className="text-sm font-black text-blue-600 uppercase tracking-[0.3em] mb-4">Operations</h2>
             <h3 className="text-4xl lg:text-6xl font-black text-[#001f3f] tracking-tight">The HMS Workflow</h3>
          </div>

          <div className="relative max-w-5xl mx-auto">
            <div className="absolute top-0 bottom-0 left-1/2 w-px bg-[#001f3f]/10 hidden md:block" />
            <div className="space-y-24">
               {[
                 { step: "Landing Page", desc: "Discover the power of futuristic hotel management." },
                 { step: "Login & Auth", desc: "Secure multi-factor authentication for all users." },
                 { step: "Role Authentication", desc: "Instant redirect to your specific operation dashboard." },
                 { step: "Dashboard Access", desc: "Full control based on your organization level." }
               ].map((item, i) => (
                 <motion.div 
                   key={i} 
                   initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
                   whileInView={{ opacity: 1, x: 0 }}
                   viewport={{ once: true }}
                   className={`flex flex-col md:flex-row items-center gap-12 ${i % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}
                 >
                    <div className="flex-1 text-center md:text-right">
                       <h5 className="text-3xl font-black text-[#001f3f] mb-4">{item.step}</h5>
                       <p className="text-[#001f3f]/60 text-lg font-medium">{item.desc}</p>
                    </div>
                    <div className="w-12 h-12 bg-[#001f3f] rounded-full flex items-center justify-center relative z-10 shadow-[0_0_30px_rgba(0,31,63,0.3)]">
                       <span className="text-white font-black">{i + 1}</span>
                    </div>
                    <div className="flex-1" />
                 </motion.div>
               ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose HMS */}
      <section className="py-40 bg-white">
        <div className="container mx-auto px-6">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
              {[
                { icon: ShieldCheck, title: "Cloud Based", desc: "Access your data securely from any device, anywhere in the world." },
                { icon: Lock, title: "Ultra Secure", desc: "Bank-grade encryption and regular security audits for maximum safety." },
                { icon: Users, title: "Multi Tenant", desc: "Modern architecture designed to scale with your growing business." },
                { icon: Zap, title: "Blazing Fast", desc: "Built with cutting-edge tech for millisecond response times." },
                { icon: Layers, title: "Modern UI", desc: "Apple-inspired interface that your staff will love using every day." },
                { icon: Server, title: "Scalable", desc: "From single boutiques to global chains, HMS grows with you." }
              ].map((item, i) => (
                <div key={i} className="space-y-6">
                  <div className="w-14 h-14 bg-[#001f3f]/5 rounded-2xl flex items-center justify-center"><item.icon className="text-blue-700" size={28} /></div>
                  <h5 className="text-2xl font-black text-[#001f3f] tracking-tight">{item.title}</h5>
                  <p className="text-[#001f3f]/60 leading-relaxed font-medium">{item.desc}</p>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-40 px-6 bg-slate-50/50">
        <div className="container mx-auto">
          <div className="text-center mb-24">
             <h2 className="text-sm font-black text-blue-600 uppercase tracking-[0.3em] mb-4">Investment</h2>
             <h3 className="text-4xl lg:text-6xl font-black text-[#001f3f] tracking-tight">Flexible Plans</h3>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
             {[
               { name: "Starter", price: "₹2,999", features: ["Single Hotel", "Up to 50 Rooms", "Reception Dashboard", "Basic Reports", "Standard Support"] },
               { name: "Business", price: "₹6,999", features: ["Multi-branch", "Unlimited Rooms", "HRMS & Payroll", "Inventory Control", "Priority Support"], popular: true },
               { name: "Enterprise", price: "Custom", features: ["Unlimited Hotels", "Full Customization", "White Labeling", "Dedicated Manager", "24/7 Phone Support"] },
             ].map((plan, i) => (
               <motion.div 
                 key={i}
                 initial={{ opacity: 0, y: 30 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 transition={{ delay: i * 0.1 }}
                 className={`relative bg-white border ${plan.popular ? 'border-[#001f3f] shadow-[0_0_50px_rgba(0,31,63,0.1)]' : 'border-[#001f3f]/10'} p-12 rounded-[50px] flex flex-col`}
               >
                 {plan.popular && <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#001f3f] text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Most Popular</div>}
                 <div className="text-slate-500 font-black uppercase tracking-widest mb-4 text-xs">{plan.name}</div>
                 <div className="text-4xl lg:text-5xl font-black text-[#001f3f] mb-10 tracking-tighter">
                    {plan.price}<span className="text-lg text-slate-500">{plan.price !== 'Custom' ? '/mo' : ''}</span>
                 </div>
                 <ul className="space-y-6 mb-12 flex-1">
                    {plan.features.map((f, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-[#001f3f]/70 font-bold text-sm">
                        <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                        {f}
                      </li>
                    ))}
                 </ul>
                 <button className={`w-full py-5 rounded-2xl font-black text-lg transition-all ${plan.popular ? 'bg-[#001f3f] text-white shadow-xl hover:scale-105' : 'bg-[#001f3f]/5 text-[#001f3f] hover:bg-[#001f3f]/10'}`}>
                    Choose Plan
                 </button>
               </motion.div>
             ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-40 bg-white">
        <div className="container mx-auto px-6">
           <div className="flex flex-col lg:flex-row items-center gap-24">
              <div className="lg:w-1/3">
                 <h2 className="text-4xl font-black text-[#001f3f] tracking-tight mb-8">What hospitality leaders say</h2>
                 <p className="text-slate-500 font-medium">Join thousands of hotels that have already transformed their operations with HMS Cloud.</p>
              </div>
              <div className="lg:w-2/3 grid md:grid-cols-2 gap-8">
                 {[
                   { name: "Rajesh Kumar", role: "CEO, Grand Stays", text: "The most intuitive platform we've ever used. Our staff was trained in less than 2 days." },
                   { name: "Anita Sharma", role: "Operations Head, Royal Palace", text: "The multi-hotel dashboard is a game changer for our management team." }
                 ].map((t, i) => (
                   <div key={i} className="bg-slate-50/50 p-10 rounded-[40px] border border-[#001f3f]/5">
                      <div className="flex gap-1 text-[#001f3f] mb-6">
                        {[1,2,3,4,5].map(s => <Star key={s} size={16} fill="currentColor" />)}
                      </div>
                      <p className="text-xl font-bold text-[#001f3f] mb-8 italic">"{t.text}"</p>
                      <div>
                        <div className="font-black text-[#001f3f]">{t.name}</div>
                        <div className="text-sm text-slate-500">{t.role}</div>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-40 px-6">
        <div className="container mx-auto">
           <div className="bg-gradient-to-r from-[#001f3f] via-blue-700 to-blue-500 rounded-[60px] p-24 text-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-white opacity-5" />
              <div className="relative z-10">
                 <h2 className="text-5xl lg:text-8xl font-black text-white tracking-tighter mb-10 leading-[0.9]">Ready to Digitize Your <br />Hotel Business?</h2>
                 <p className="text-white/80 text-xl font-medium max-w-2xl mx-auto mb-16">Start your journey today and see why top-tier hotels trust HMS Cloud for their daily operations.</p>
                 <div className="flex flex-wrap justify-center gap-8">
                   <Link to="/login" className="bg-white text-[#001f3f] px-12 py-6 rounded-2xl font-black text-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all">Get Started</Link>
                   <Link to="/login" className="bg-[#001f3f]/20 backdrop-blur-xl text-white px-12 py-6 rounded-2xl font-black text-2xl hover:bg-[#001f3f]/30 transition-all border border-white/20">Login</Link>
                 </div>
              </div>
              <motion.div 
                animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }} 
                transition={{ duration: 10, repeat: Infinity }}
                className="absolute -top-40 -right-40 w-96 h-96 bg-white rounded-full blur-[150px]" 
              />
           </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 border-t border-[#001f3f]/5 bg-white">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-12 mb-20">
             <div className="col-span-2 space-y-8">
                <img src={logo} alt="HMS Cloud" className="h-10 w-auto" />
                <p className="text-[#001f3f]/60 font-medium max-w-sm">Defining the next era of hospitality management. Built for speed, scale, and guest satisfaction.</p>
                <div className="flex gap-4">
                  {[Instagram, Facebook, Linkedin, MessageCircle].map((Icon, idx) => (
                    <a key={idx} href="#" className="w-10 h-10 rounded-xl bg-[#001f3f]/5 flex items-center justify-center hover:bg-[#001f3f] transition-all group">
                      <Icon size={20} className="text-[#001f3f]/60 group-hover:text-white" />
                    </a>
                  ))}
                </div>
             </div>
             <div>
                <h6 className="text-[#001f3f] font-black uppercase tracking-widest text-xs mb-8">Company</h6>
                <ul className="space-y-4 text-[#001f3f]/60 text-sm font-bold">
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">About Us</li>
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Careers</li>
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Blog</li>
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Press</li>
                </ul>
             </div>
             <div>
                <h6 className="text-[#001f3f] font-black uppercase tracking-widest text-xs mb-8">Product</h6>
                <ul className="space-y-4 text-[#001f3f]/60 text-sm font-bold">
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Features</li>
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Solutions</li>
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Pricing</li>
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Security</li>
                </ul>
             </div>
             <div>
                <h6 className="text-[#001f3f] font-black uppercase tracking-widest text-xs mb-8">Support</h6>
                <ul className="space-y-4 text-[#001f3f]/60 text-sm font-bold">
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Documentation</li>
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Help Center</li>
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Contact</li>
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Status</li>
                </ul>
             </div>
             <div>
                <h6 className="text-[#001f3f] font-black uppercase tracking-widest text-xs mb-8">Legal</h6>
                <ul className="space-y-4 text-[#001f3f]/60 text-sm font-bold">
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Privacy Policy</li>
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Terms of Service</li>
                  <li className="hover:text-[#001f3f] cursor-pointer transition-colors">Cookie Policy</li>
                </ul>
             </div>
          </div>
          <div className="pt-10 border-t border-[#001f3f]/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[#001f3f]/40 font-bold text-[10px] tracking-widest">
             <p className="uppercase">&copy; 2026 HMS CLOUD BY NP DIGITAL SOLUTION. ALL RIGHTS RESERVED.</p>
             <div className="flex gap-8 uppercase">
                <span className="flex items-center gap-2"><Globe size={12} /> Global</span>
                <span>v3.0.0</span>
             </div>
          </div>
        </div>
      </footer>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .animate-spin-slow { animation: spin 8s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Landing;
