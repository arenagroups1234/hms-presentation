import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowRight, Hotel, Utensils, CheckCircle2, Calendar,
    Activity, CreditCard, ClipboardList, UserCheck, Package,
    Globe, Phone, Mail, MapPin, Instagram, Facebook, Linkedin,
    Menu, X, ChevronRight, ShieldCheck, BarChart3,
    Sparkles, Play, Cloud, Headphones, Users, ChevronDown, Crown, MessageCircle, User
} from 'lucide-react';
import logo from '@/assets/HotelMindLogo.png';
import dashboard1 from '@/assets/dashboard-1.png';
import loginBg from '@/assets/loginBg.png';

const Landing = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-purple-200 overflow-x-hidden">

            {/* Navbar */}
            <nav className="absolute top-0 w-full z-[100] bg-white py-5 px-4 sm:px-10 flex items-center justify-between shadow-sm">
                {/* Logo */}
                <a href="#home" className="flex items-center flex-shrink-0 cursor-pointer">
                    <img src={logo} alt="HotelMind Logo" className="h-10 object-contain" />
                </a>

                {/* Links - Perfectly Centered */}
                <div className="hidden lg:flex items-center gap-10 absolute left-1/2 -translate-x-1/2">
                    <a href="#home" className="text-[15px] font-bold text-purple-600 border-b-2 border-purple-600 pb-1">Home</a>
                    <div className="group relative">
                        <a href="#modules" className="text-[15px] font-semibold text-slate-700 hover:text-purple-600 transition-colors flex items-center gap-1">
                            Modules <ChevronDown size={14} className="group-hover:rotate-180 transition-transform" />
                        </a>
                    </div>
                    <a href="#pricing" className="text-[15px] font-semibold text-slate-700 hover:text-purple-600 transition-colors">Pricing</a>
                    <a href="#about" className="text-[15px] font-semibold text-slate-700 hover:text-purple-600 transition-colors">About Us</a>
                    <a href="#contact" className="text-[15px] font-semibold text-slate-700 hover:text-purple-600 transition-colors">Contact</a>
                </div>

                {/* Action Buttons */}
                <div className="hidden lg:flex items-center gap-5 flex-shrink-0">
                    <Link to="/login" className="flex items-center gap-2 text-[15px] font-bold text-slate-700 border border-slate-200 px-5 py-2.5 rounded-full hover:bg-slate-50 transition-all shadow-sm">
                        <User size={18} /> Log in
                    </Link>
                    <a href="#contact" className="bg-gradient-to-r from-purple-600 to-orange-400 text-white pl-6 pr-2 py-2.5 rounded-full text-[15px] font-bold flex items-center gap-3 shadow-[0_8px_20px_rgba(147,51,234,0.3)] hover:shadow-[0_10px_25px_rgba(147,51,234,0.4)] transition-all">
                        Let's Talk <div className="bg-white text-orange-500 rounded-full p-1.5"><ArrowRight size={16} strokeWidth={3} /></div>
                    </a>
                </div>

                {/* Mobile Menu Toggle */}
                <button 
                    className="lg:hidden p-2 text-slate-600 hover:text-purple-600"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </nav>

            {/* Mobile Menu Dropdown */}
            {isMenuOpen && (
                <div className="lg:hidden fixed top-[80px] left-0 w-full bg-white shadow-xl z-[90] flex flex-col items-center py-6 gap-5 border-t border-slate-100 animate-in slide-in-from-top-2">
                    <a href="#home" onClick={() => setIsMenuOpen(false)} className="text-[16px] font-bold text-slate-700 hover:text-purple-600">Home</a>
                    <a href="#modules" onClick={() => setIsMenuOpen(false)} className="text-[16px] font-bold text-slate-700 hover:text-purple-600">Modules</a>
                    <a href="#pricing" onClick={() => setIsMenuOpen(false)} className="text-[16px] font-bold text-slate-700 hover:text-purple-600">Pricing</a>
                    <a href="#about" onClick={() => setIsMenuOpen(false)} className="text-[16px] font-bold text-slate-700 hover:text-purple-600">About Us</a>
                    <a href="#contact" onClick={() => setIsMenuOpen(false)} className="text-[16px] font-bold text-slate-700 hover:text-purple-600">Contact</a>
                    <Link to="/login" onClick={() => setIsMenuOpen(false)} className="mt-4 text-[16px] font-bold text-slate-700 border border-slate-200 px-10 py-3 rounded-full hover:bg-slate-50 flex items-center gap-2 shadow-sm">
                        <User size={18} /> Log in
                    </Link>
                    <a href="#contact" onClick={() => setIsMenuOpen(false)} className="bg-gradient-to-r from-purple-600 to-orange-400 text-white pl-8 pr-4 py-3 rounded-full text-[16px] font-bold flex items-center gap-3 shadow-[0_8px_20px_rgba(147,51,234,0.3)]">
                        Let's Talk <div className="bg-white text-orange-500 rounded-full p-1.5"><ArrowRight size={16} strokeWidth={3} /></div>
                    </a>
                </div>
            )}

            {/* Hero Section Container (Full Bleed Edge-to-Edge Background) */}
            <section id="home" className="relative pt-[104px] pb-6 w-full bg-[#fdfdfd]">

                {/* Background Image Area - Full width, no borders, stops slightly above the bottom */}
                <div className="absolute top-0 left-0 right-0 bottom-12 overflow-hidden z-0">
                    <img src={loginBg} alt="Resort Background" className="w-full h-full object-cover object-center" />
                    <div className="absolute inset-0 bg-gradient-to-r from-white via-white/95 to-transparent w-[70%]" />
                </div>

                {/* Hero Content Grid (Constrained max-width) */}
                <div className="relative z-10 max-w-[1550px] mx-auto grid lg:grid-cols-[1.05fr_0.95fr] gap-4 items-center pt-16 pb-20 px-6 sm:px-12 lg:px-16">

                    {/* Left Column */}
                    <div className="flex flex-col items-start pt-6 lg:pr-4">

                        {/* Forced whitespace-nowrap with manual breaks to exactly match typography */}
                        <h1 className="text-[3.2rem] sm:text-[4.2rem] lg:text-[4.7rem] font-bold text-[#1e293b] leading-[1.08] mb-6 font-serif tracking-tight whitespace-nowrap">
                            Smarter Operations.<br />
                            Happier Guests.<br />
                            <span className="text-purple-600">Higher Profits.</span>
                        </h1>

                        <p className="text-[17px] text-slate-700 mb-10 max-w-[480px] leading-relaxed font-medium">
                            All-in-one cloud platform to manage bookings, staff, kitchen, and every part of your hotel or restaurant business—effortlessly.
                        </p>

                        {/* Action Buttons - forced flex-nowrap so they never go "up and down" */}
                        <div className="flex flex-row flex-nowrap items-center gap-5 mb-14">
                            <a href="#contact" className="bg-gradient-to-r from-purple-600 to-orange-400 text-white pl-7 pr-2.5 py-3 rounded-full font-bold flex flex-row flex-nowrap items-center gap-4 shadow-[0_10px_30px_rgba(147,51,234,0.3)] hover:shadow-[0_15px_40px_rgba(147,51,234,0.4)] transition-all text-[15px] whitespace-nowrap">
                                Book a Demo <div className="bg-white text-orange-500 rounded-full p-2 flex-shrink-0"><ArrowRight size={18} strokeWidth={3} /></div>
                            </a>
                            <a href="#modules" className="bg-white text-slate-800 pl-4 pr-7 py-3 rounded-full font-bold flex flex-row flex-nowrap items-center gap-3 shadow-[0_5px_15px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.12)] transition-all text-[15px] whitespace-nowrap cursor-pointer">
                                <div className="bg-slate-900 text-white rounded-full p-2.5 flex-shrink-0"><Play size={16} fill="currentColor" /></div> Watch Video
                            </a>
                        </div>

                        {/* Features Badges - forced flex-nowrap */}
                        <div className="bg-white rounded-full px-8 py-5 flex flex-row flex-nowrap items-center gap-6 shadow-[0_10px_40px_rgba(0,0,0,0.08)]">
                            <div className="flex items-center gap-2.5 text-[13px] font-bold text-slate-700 whitespace-nowrap">
                                <Cloud size={22} strokeWidth={1.5} className="text-purple-600" /> Cloud Based
                            </div>
                            <div className="w-px h-6 bg-slate-100 flex-shrink-0"></div>
                            <div className="flex items-center gap-2.5 text-[13px] font-bold text-slate-700 whitespace-nowrap">
                                <ShieldCheck size={22} strokeWidth={1.5} className="text-purple-600" /> Secure & Reliable
                            </div>
                            <div className="w-px h-6 bg-slate-100 flex-shrink-0"></div>
                            <div className="flex items-center gap-2.5 text-[13px] font-bold text-slate-700 whitespace-nowrap">
                                <Headphones size={22} strokeWidth={1.5} className="text-purple-600" /> 24/7 Support
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Dashboard Image hanging over slightly */}
                    <div className="relative w-full h-full flex items-center justify-end">
                        <img src={dashboard1} alt="Dashboard" className="relative z-20 w-[112%] max-w-[950px] h-auto object-contain rounded-[1.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.25)] mr-[-6%] mt-12" />
                    </div>
                </div>
            </section>

            {/* Floating Action Buttons */}
            <div className="fixed bottom-12 right-8 z-[99] flex flex-col gap-4">
                <a
                    href="https://wa.me/919119169822"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-14 h-14 bg-green-500 text-white rounded-full shadow-[0_10px_20px_rgba(0,0,0,0.15)] flex items-center justify-center hover:scale-110 transition-transform"
                >
                    <MessageCircle size={24} fill="currentColor" className="text-white" />
                </a>
                <a
                    href="tel:+919119169822"
                    className="w-14 h-14 bg-orange-500 text-white rounded-full shadow-[0_10px_20px_rgba(0,0,0,0.15)] flex items-center justify-center hover:scale-110 transition-transform"
                >
                    <Phone size={22} fill="currentColor" className="text-white" />
                </a>
            </div>

            {/* Four Features Section */}
            <section className="relative z-20 max-w-[1450px] mx-auto px-4 sm:px-8 mt-2 mb-14">
                <div className="bg-white rounded-[1.5rem] shadow-[0_15px_40px_rgba(0,0,0,0.06)] p-6 sm:p-8 flex flex-col lg:flex-row gap-8 justify-between items-center border border-slate-50">

                    <div className="flex items-center gap-4 flex-1">
                        <div className="w-14 h-14 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                            <Calendar size={28} strokeWidth={1.5} />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 mb-1 text-sm">Smart Reservations</h4>
                            <p className="text-xs text-slate-500 leading-relaxed font-medium">Manage bookings seamlessly with real-time availability and instant confirmations.</p>
                        </div>
                    </div>

                    <div className="hidden lg:block w-px h-12 bg-slate-100"></div>

                    <div className="flex items-center gap-4 flex-1">
                        <div className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500 shrink-0">
                            <Users size={28} strokeWidth={1.5} />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 mb-1 text-sm">Employee Management</h4>
                            <p className="text-xs text-slate-500 leading-relaxed font-medium">Track staff attendance, shifts, and performance in one powerful dashboard.</p>
                        </div>
                    </div>

                    <div className="hidden lg:block w-px h-12 bg-slate-100"></div>

                    <div className="flex items-center gap-4 flex-1">
                        <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 shrink-0">
                            <Utensils size={28} strokeWidth={1.5} />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 mb-1 text-sm">Kitchen Operations</h4>
                            <p className="text-xs text-slate-500 leading-relaxed font-medium">Streamline orders, manage inventory, and reduce food wastage efficiently.</p>
                        </div>
                    </div>

                    <div className="hidden lg:block w-px h-12 bg-slate-100"></div>

                    <div className="flex items-center gap-4 flex-1">
                        <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                            <BarChart3 size={28} strokeWidth={1.5} />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 mb-1 text-sm">Analytics & Reports</h4>
                            <p className="text-xs text-slate-500 leading-relaxed font-medium">Get real-time insights and detailed reports to grow your business faster.</p>
                        </div>
                    </div>

                </div>
            </section>

            {/* Brands Row */}
            <section className="py-8 bg-transparent relative z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col items-center justify-center gap-6">
                        <span className="text-sm font-semibold text-slate-700">Trusted by <span className="text-purple-600 font-bold">5000+</span> Hotels & Restaurants Worldwide</span>
                        <div className="flex items-center justify-center flex-wrap gap-8 sm:gap-14 opacity-70 hover:opacity-100 grayscale hover:grayscale-0 transition-all duration-500">
                            <span className="font-serif text-3xl tracking-widest text-slate-700 uppercase">TAJ</span>
                            <div className="flex flex-col items-center leading-none">
                                <span className="font-serif text-2xl tracking-widest text-slate-700 italic">THE LEELA</span>
                                <span className="text-[8px] tracking-[0.3em]">PALACES HOTELS RESORTS</span>
                            </div>
                            <span className="font-serif text-3xl tracking-tight text-slate-700 italic">Radisson</span>
                            <span className="font-sans font-light text-3xl tracking-[0.2em] text-slate-700 uppercase">HYATT</span>
                            <div className="flex flex-col items-center leading-none">
                                <span className="font-serif text-2xl tracking-widest text-slate-700">ITC HOTELS</span>
                                <span className="text-[9px] tracking-[0.3em]">RESPONSIBLE LUXURY</span>
                            </div>
                            <div className="flex flex-col items-center leading-none">
                                <span className="font-serif text-2xl tracking-widest text-slate-700">RAMADA</span>
                                <span className="text-[9px] tracking-[0.2em]">BY WYNDHAM</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Modules Section */}
            <section id="modules" className="py-24 bg-white relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-white border border-orange-200 text-orange-600 text-[10px] font-bold uppercase tracking-widest mb-4 shadow-sm">
                            ALL-IN-ONE PLATFORM
                        </div>
                        <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-4 tracking-tight">
                            POWERFUL <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-orange-500">MODULES</span>
                        </h2>
                        <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium">
                            Everything you need to run and grow your hotel or restaurant business <span className="text-purple-600 font-semibold">in one place.</span>
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                        {[
                            { title: "ROOM MANAGEMENT", desc: "Manage rooms, availability, rates and housekeeping.", tags: ["Real-time", "Housekeeping"], color: "purple", icon: Hotel, img: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=100&w=800" },
                            { title: "BOOKING SYSTEM", desc: "Create, track and manage all bookings efficiently.", tags: ["Online", "Walk-in"], color: "orange", icon: Calendar, img: "https://images.unsplash.com/photo-1506784365847-bbad939e9335?auto=format&fit=crop&q=100&w=800" },
                            { title: "RESTAURANT POS", desc: "Billing, KOT, menu and orders in one system.", tags: ["Fast Billing", "Paperless"], color: "pink", icon: Utensils, img: "https://images.unsplash.com/photo-1556742044-3c52d6e88c62?auto=format&fit=crop&q=100&w=800" },
                            { title: "STAFF MANAGEMENT", desc: "Automate staff roles, shifts and performance.", tags: ["Role-based", "Time Tracking"], color: "green", icon: UserCheck, img: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=100&w=800" },
                            { title: "ANALYTICS", desc: "Get real-time insights and grow your business smarter.", tags: ["Data Reports", "Dashboards"], color: "blue", icon: BarChart3, img: "https://images.unsplash.com/photo-1543286386-713bdd548da4?auto=format&fit=crop&q=100&w=800" },
                            { title: "INVENTORY CONTROL", desc: "Track inventory, set alerts and manage stock usage.", tags: ["Stock Alerts", "Low Stock"], color: "orange", icon: Package, img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=100&w=800" },
                            { title: "HOUSEKEEPING", desc: "Assign tasks, track status and ensure perfect cleanliness.", tags: ["Task List", "In Progress"], color: "teal", icon: ClipboardList, img: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=100&w=800" },
                            { title: "FINANCIAL BILLING", desc: "GST invoicing, payments and financial reports.", tags: ["GST Ready", "Reports"], color: "purple", icon: CreditCard, img: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&q=100&w=800" },
                        ].map((mod, idx) => (
                            <div key={idx} className="bg-white rounded-[1.5rem] overflow-hidden shadow-[0_4px_20px_rgb(0,0,0,0.04)] border border-slate-100 hover:shadow-[0_10px_40px_rgb(0,0,0,0.08)] transition-all group flex flex-col">
                                <div className="h-44 bg-slate-200 relative overflow-hidden m-2 rounded-[1rem]">
                                    <img src={mod.img} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={mod.title} />
                                    <div className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 border-white z-10 text-white
                    ${mod.color === 'purple' ? 'bg-purple-600' : ''}
                    ${mod.color === 'orange' ? 'bg-orange-500' : ''}
                    ${mod.color === 'pink' ? 'bg-pink-500' : ''}
                    ${mod.color === 'green' ? 'bg-green-500' : ''}
                    ${mod.color === 'blue' ? 'bg-blue-600' : ''}
                    ${mod.color === 'teal' ? 'bg-teal-500' : ''}
                  `}>
                                        <mod.icon size={14} />
                                    </div>
                                </div>
                                <div className="p-5 flex-1 flex flex-col">
                                    <h3 className="font-bold text-slate-900 text-sm mb-1 uppercase tracking-tight">{mod.title}</h3>
                                    <p className="text-xs text-slate-500 mb-4 font-medium flex-1">{mod.desc}</p>
                                    <div className="flex gap-2">
                                        {mod.tags.map(tag => (
                                            <span key={tag} className="text-[10px] bg-slate-50 border border-slate-100 text-slate-600 px-3 py-1 rounded-full font-semibold">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Bottom Banner */}
                    <div className="bg-[#f8f9fa] border border-slate-200 rounded-[2rem] p-4 sm:p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 max-w-4xl mx-auto">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white shrink-0"><Sparkles size={20} /></div>
                            <div>
                                <h4 className="font-bold text-slate-900 text-sm">All modules work seamlessly together</h4>
                                <p className="text-xs text-slate-500 font-medium">to automate operations, reduce manual work, and deliver exceptional guest experiences.</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                            <a href="#contact" className="bg-gradient-to-r from-purple-600 to-orange-500 text-white px-6 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 shadow-md hover:shadow-lg transition-all">
                                Book a Demo <ArrowRight size={16} />
                            </a>
                            <a href="#modules" className="text-slate-700 font-semibold text-sm flex items-center gap-2 hover:text-purple-600 transition-colors">
                                <div className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center text-purple-600 bg-white"><Play size={10} fill="currentColor" className="ml-0.5" /></div> See How It Works
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-24 bg-slate-50 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-4 tracking-tight">
                            Simple, Transparent <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-orange-500">Pricing</span>
                        </h2>
                        <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium">
                            Choose the perfect plan for your business size. No hidden fees.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {/* Basic Plan */}
                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 transform flex flex-col reveal-pop-img hover:border-purple-200 group">
                            <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-purple-600 transition-colors">Starter</h3>
                            <p className="text-slate-500 text-sm mb-6">Perfect for small hotels & cafes.</p>
                            <div className="mb-6"><span className="text-4xl font-black text-slate-900">₹999</span><span className="text-slate-500 font-medium">/mo</span></div>
                            <ul className="space-y-4 mb-8 flex-1">
                                <li className="flex items-center gap-3 text-sm text-slate-700 font-medium"><CheckCircle2 size={18} className="text-green-500 shrink-0" /> Basic POS & Billing</li>
                                <li className="flex items-center gap-3 text-sm text-slate-700 font-medium"><CheckCircle2 size={18} className="text-green-500 shrink-0" /> Up to 10 Rooms</li>
                                <li className="flex items-center gap-3 text-sm text-slate-700 font-medium"><CheckCircle2 size={18} className="text-green-500 shrink-0" /> Standard Support</li>
                            </ul>
                            <Link to="/login" className="w-full py-3 rounded-full border-2 border-purple-100 text-purple-600 font-bold hover:bg-purple-600 hover:text-white transition-all duration-300 text-center block shadow-sm hover:shadow-md">Get Started</Link>
                        </div>

                        {/* Pro Plan */}
                        <div className="bg-purple-600 rounded-[2rem] p-8 shadow-xl relative transform md:-translate-y-4 hover:-translate-y-6 hover:shadow-2xl hover:scale-[1.03] transition-all duration-300 flex flex-col text-white reveal-pop-img group">
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-orange-400 to-orange-500 text-white text-[10px] font-black tracking-widest uppercase px-4 py-1.5 rounded-full shadow-lg animate-pulse">Most Popular</div>
                            <h3 className="text-xl font-bold mb-2">Professional</h3>
                            <p className="text-purple-200 text-sm mb-6">For growing hospitality businesses.</p>
                            <div className="mb-6"><span className="text-4xl font-black">₹2,499</span><span className="text-purple-200 font-medium">/mo</span></div>
                            <ul className="space-y-4 mb-8 flex-1">
                                <li className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 size={18} className="text-orange-400 shrink-0" /> Advanced POS & KOT</li>
                                <li className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 size={18} className="text-orange-400 shrink-0" /> Unlimited Rooms</li>
                                <li className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 size={18} className="text-orange-400 shrink-0" /> Inventory Management</li>
                                <li className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 size={18} className="text-orange-400 shrink-0" /> Priority 24/7 Support</li>
                            </ul>
                            <Link to="/login" className="w-full py-3 rounded-full bg-white text-purple-600 font-bold hover:bg-orange-400 hover:text-white transition-all duration-300 shadow-lg text-center block">Get Started</Link>
                        </div>

                        {/* Enterprise Plan */}
                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 transform flex flex-col reveal-pop-img hover:border-purple-200 group">
                            <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-purple-600 transition-colors">Enterprise</h3>
                            <p className="text-slate-500 text-sm mb-6">For hotel chains and large resorts.</p>
                            <div className="mb-6"><span className="text-4xl font-black text-slate-900">Custom</span></div>
                            <ul className="space-y-4 mb-8 flex-1">
                                <li className="flex items-center gap-3 text-sm text-slate-700 font-medium"><CheckCircle2 size={18} className="text-green-500 shrink-0" /> Multi-property Management</li>
                                <li className="flex items-center gap-3 text-sm text-slate-700 font-medium"><CheckCircle2 size={18} className="text-green-500 shrink-0" /> Custom API Integrations</li>
                                <li className="flex items-center gap-3 text-sm text-slate-700 font-medium"><CheckCircle2 size={18} className="text-green-500 shrink-0" /> Dedicated Account Manager</li>
                            </ul>
                            <a href="#contact" className="w-full py-3 rounded-full border-2 border-purple-100 text-purple-600 font-bold hover:bg-purple-600 hover:text-white transition-all duration-300 text-center block shadow-sm hover:shadow-md">Contact Sales</a>
                        </div>
                    </div>
                </div>
            </section>

            {/* About Us Section */}
            <section id="about" className="py-24 bg-white relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-center gap-16">
                    <div className="flex-1 relative w-full">
                        <div className="aspect-square max-w-[500px] mx-auto bg-gradient-to-tr from-purple-100 to-orange-50 rounded-[3rem] overflow-hidden p-12 relative flex items-center justify-center">
                            <img src={logo} alt="HotelMind About" className="w-full h-auto object-contain filter drop-shadow-2xl" />
                        </div>
                    </div>
                    <div className="flex-1">
                        <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-6 tracking-tight">
                            Revolutionizing <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-orange-500">Hospitality Tech</span>
                        </h2>
                        <p className="text-slate-600 text-lg mb-6 leading-relaxed font-medium">
                            We started HotelMind with a simple mission: to empower hotels and restaurants with technology that is as powerful as it is easy to use.
                        </p>
                        <p className="text-slate-600 text-lg mb-8 leading-relaxed font-medium">
                            Today, thousands of properties worldwide rely on our all-in-one platform to streamline operations, delight their guests, and grow their revenue.
                        </p>
                        <div className="flex flex-wrap gap-8">
                            <div>
                                <div className="text-3xl font-black text-slate-900 mb-1">5000+</div>
                                <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Properties</div>
                            </div>
                            <div>
                                <div className="text-3xl font-black text-slate-900 mb-1">1M+</div>
                                <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Bookings</div>
                            </div>
                            <div>
                                <div className="text-3xl font-black text-slate-900 mb-1">24/7</div>
                                <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Support</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer id="contact" className="bg-[#111827] text-slate-300 pt-16 pb-8 px-4 sm:px-6">
                <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-8 border-b border-slate-800 pb-12 mb-8">
                    <div className="col-span-2 md:col-span-4 lg:col-span-2">
                        <div className="bg-white inline-block px-3 py-1.5 rounded-lg mb-6 shadow-sm">
                            <img src={logo} alt="HotelMind" className="h-8 object-contain" />
                        </div>
                        <p className="text-xs text-slate-400 mb-6 leading-relaxed font-medium">Empowering hotels and restaurants with intelligent technology to simplify operations, delight guests, and maximize revenue.</p>
                        <div className="flex gap-3">
                            <a href="#" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-purple-600 hover:text-white transition-colors text-slate-400"><Facebook size={14} /></a>
                            <a href="#" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-purple-600 hover:text-white transition-colors text-slate-400"><Instagram size={14} /></a>
                            <a href="#" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-purple-600 hover:text-white transition-colors text-slate-400"><Linkedin size={14} /></a>
                            <a href="#" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-purple-600 hover:text-white transition-colors text-slate-400"><Play size={14} /></a>
                        </div>
                    </div>

                    <div className="col-span-1">
                        <h4 className="font-bold text-white mb-4 text-sm">Product</h4>
                        <ul className="space-y-3 text-xs font-medium text-slate-400">
                            <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Modules</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Updates</a></li>
                        </ul>
                    </div>

                    <div className="col-span-1">
                        <h4 className="font-bold text-white mb-4 text-sm">Solutions</h4>
                        <ul className="space-y-3 text-xs font-medium text-slate-400">
                            <li><a href="#" className="hover:text-white transition-colors">For Hotels</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">For Restaurants</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">For Chains</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">For Banquets</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">For Cloud Kitchens</a></li>
                        </ul>
                    </div>

                    <div className="col-span-1">
                        <h4 className="font-bold text-white mb-4 text-sm">Company</h4>
                        <ul className="space-y-3 text-xs font-medium text-slate-400">
                            <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Partners</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                        </ul>
                    </div>

                    <div className="col-span-1">
                        <h4 className="font-bold text-white mb-4 text-sm">Resources</h4>
                        <ul className="space-y-3 text-xs font-medium text-slate-400">
                            <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Guides</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Case Studies</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Webinars</a></li>
                        </ul>
                    </div>

                    <div className="col-span-2 mt-4 md:mt-0">
                        <h4 className="font-bold text-white mb-4 text-sm">Stay Updated</h4>
                        <p className="text-xs text-slate-400 mb-4 font-medium leading-relaxed">Subscribe to our newsletter for latest updates and offers.</p>
                        <div className="flex bg-[#1f2937] rounded-lg p-1 w-full">
                            <input type="email" placeholder="Enter your email" className="bg-transparent border-none text-xs text-white px-3 w-full outline-none flex-1 placeholder:text-slate-500" />
                            <button onClick={() => alert('Subscribed successfully!')} className="bg-gradient-to-r from-purple-600 to-orange-500 text-white text-xs font-bold px-5 py-2.5 rounded-md whitespace-nowrap shadow-md hover:opacity-90 transition-opacity">Subscribe</button>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center gap-4 max-w-7xl mx-auto text-[10px] text-slate-500 font-medium">
                    <p>&copy; 2024 HotelMind. All rights reserved.</p>
                    <div className="flex gap-4">
                        <a href="#" className="hover:text-white">Privacy Policy</a>
                        <a href="#" className="hover:text-white">Terms of Service</a>
                        <a href="#" className="hover:text-white">Refund Policy</a>
                        <a href="#" className="hover:text-white">Security</a>
                    </div>
                    <div className="flex items-center gap-2">
                        <Globe size={12} /> English (IN)
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
