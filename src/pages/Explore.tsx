import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import logo from '@/assets/HotelMindLogo.png';
import { cn } from '@/lib/utils';
import { 
  ArrowLeft, CheckCircle2, Phone, Mail, Sparkles, 
  Globe, ArrowRight, ShieldCheck, Cpu, Code2, 
  HelpCircle, BookOpen, Layers, Users, Building2, Utensils, Zap, FileText, Lock
} from 'lucide-react';

const Explore = () => {
  const [searchParams] = useSearchParams();
  const topicParam = searchParams.get('topic');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleSubscribeNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.trim()) return;
    try {
      const raw = localStorage.getItem('hms-newsletter-subscribers');
      const list = raw ? JSON.parse(raw) : [];
      list.push({ email: newsletterEmail.trim(), date: new Date().toISOString() });
      localStorage.setItem('hms-newsletter-subscribers', JSON.stringify(list));
    } catch (err) {}
    alert('Thank you for subscribing to HotelMind newsletter!');
    setNewsletterEmail('');
  };

  useEffect(() => {
    if (topicParam) {
      setTimeout(() => {
        const el = document.getElementById(topicParam);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [topicParam]);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-purple-500 selection:text-white font-sans">
      {/* Sticky Header Navbar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 group">
              <img src={logo} alt="HotelMind" className="h-9 object-contain" />
            </Link>
            <div className="hidden lg:block w-px h-6 bg-slate-200"></div>
            <nav className="hidden lg:flex items-center gap-6 text-xs font-bold text-slate-600">
              <a href="#integrations" onClick={(e) => scrollToSection(e, 'integrations')} className="hover:text-purple-600 transition-colors">Integrations</a>
              <a href="#solutions" onClick={(e) => scrollToSection(e, 'solutions')} className="hover:text-purple-600 transition-colors">Solutions</a>
              <a href="#updates" onClick={(e) => scrollToSection(e, 'updates')} className="hover:text-purple-600 transition-colors">Updates</a>
              <a href="#resources" onClick={(e) => scrollToSection(e, 'resources')} className="hover:text-purple-600 transition-colors">Resources</a>
              <a href="#company" onClick={(e) => scrollToSection(e, 'company')} className="hover:text-purple-600 transition-colors">Company</a>
              <a href="#legal" onClick={(e) => scrollToSection(e, 'legal')} className="hover:text-purple-600 transition-colors">Legal & Security</a>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-all"
            >
              <ArrowLeft size={16} /> Back to Home
            </Link>
            <Link 
              to="/login" 
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-700 hover:to-orange-600 text-white text-xs font-bold shadow-md shadow-purple-600/20 transition-all"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* Main Hero Header Section */}
      <section className="bg-gradient-to-b from-slate-900 via-purple-950 to-slate-900 text-white py-20 px-4 sm:px-6 relative overflow-hidden text-center">
        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-purple-300 text-xs font-bold uppercase tracking-widest">
            <Sparkles size={14} /> Full Platform & Resource Directory
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight">
            EXPLORE THE <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400">HOTELMIND ECOSYSTEM</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg font-medium leading-relaxed max-w-2xl mx-auto">
            Everything you need to know about our integrations, specialized property management solutions, developer APIs, and security standards.
          </p>

          {/* Quick Jump Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
            {[
              { id: 'integrations', label: 'Integrations & API' },
              { id: 'forHotels', label: 'For Hotels' },
              { id: 'forRestaurants', label: 'For Restaurants' },
              { id: 'forChains', label: 'Multi-Chains' },
              { id: 'forBanquets', label: 'Banquets' },
              { id: 'updates', label: 'v2.4 Updates' },
              { id: 'resources', label: 'Help & Guides' },
              { id: 'legal', label: 'Privacy & Security' },
            ].map((btn) => (
              <a
                key={btn.id}
                href={`#${btn.id}`}
                onClick={(e) => scrollToSection(e, btn.id)}
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-all backdrop-blur-md"
              >
                {btn.label} &darr;
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 1: INTEGRATIONS */}
      <section id="integrations" className="py-24 bg-white border-b border-slate-200/80 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="inline-block px-3.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-extrabold uppercase tracking-widest border border-purple-100 mb-3">
              ECOSYSTEM CONNECTIVITY
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-3">
              Integrations & Open API Ecosystem
            </h2>
            <p className="text-slate-500 text-base max-w-2xl mx-auto font-medium">
              Connect HotelMind seamlessly with your payment gateways, accounting software, OTAs, and messaging channels.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Cpu,
                title: "Payment Gateways",
                desc: "Razorpay, Stripe, PayU, and PhonePe POS integration for instant automatic payment reconciliation.",
                badge: "Financial"
              },
              {
                icon: FileText,
                title: "Accounting ERPs",
                desc: "Auto-sync daily sales, room folios, and GST invoices directly to Tally Prime, Zoho Books, & Quickbooks.",
                badge: "ERP & Tax"
              },
              {
                icon: Globe,
                title: "OTA Channel Managers",
                desc: "2-Way live inventory and rate sync with Booking.com, Agoda, MakeMyTrip, Goibibo, and Expedia.",
                badge: "Live 2-Way Sync"
              },
              {
                icon: Phone,
                title: "Guest Messaging",
                desc: "Automated WhatsApp Business notifications, SMS booking confirmations, and digital invoice links.",
                badge: "WhatsApp & SMS"
              }
            ].map((card, idx) => (
              <div key={idx} className="bg-slate-50 rounded-3xl p-6 border border-slate-200/80 hover:border-purple-300 hover:shadow-lg transition-all space-y-4 group">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold group-hover:scale-110 transition-transform">
                    <card.icon size={24} />
                  </div>
                  <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-white text-slate-600 border border-slate-200 uppercase tracking-wider">{card.badge}</span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">{card.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: INDUSTRY SOLUTIONS */}
      <section id="solutions" className="py-24 bg-slate-100/70 border-b border-slate-200/80 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-20">
          <div className="text-center">
            <span className="inline-block px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-extrabold uppercase tracking-widest border border-blue-100 mb-3">
              TAILORED INDUSTRY SOLUTIONS
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-3">
              Built for Every Type of Hospitality Business
            </h2>
            <p className="text-slate-500 text-base max-w-2xl mx-auto font-medium">
              Explore specialized feature suites crafted specifically for hotels, cafes, multi-chains, banquets, and cloud kitchens.
            </p>
          </div>

          {/* Sub-Solution 1: For Hotels */}
          <div id="forHotels" className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-slate-200/80 scroll-mt-24 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-md">
                  <Building2 size={28} />
                </div>
                <div>
                  <span className="text-xs font-extrabold text-purple-600 uppercase tracking-wider">Hotel Management System</span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Solutions for Hotels & Luxury Resorts</h3>
                </div>
              </div>
              <Link to="/#contact" className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-all shrink-0">
                Book Hotel Demo
              </Link>
            </div>
            <p className="text-slate-600 text-sm font-medium leading-relaxed">
              Complete end-to-end Property Management System for boutique hotels, heritage resorts, motels, and guest houses.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2 text-purple-600">
                  <CheckCircle2 size={18} /> Smart Room Reservation
                </h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">Real-time room availability grid, dynamic seasonal rate plans, and booking engine.</p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2 text-purple-600">
                  <CheckCircle2 size={18} /> Contactless Guest Check-in
                </h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">Digital Govt ID scanning, instant folio creation, and 1-click checkout invoices.</p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2 text-purple-600">
                  <CheckCircle2 size={18} /> Housekeeping Audit
                </h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">Live clean/dirty room status audit, staff assignment, and maintenance logs.</p>
              </div>
            </div>
          </div>

          {/* Sub-Solution 2: For Restaurants */}
          <div id="forRestaurants" className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-slate-200/80 scroll-mt-24 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-orange-500 text-white flex items-center justify-center shadow-md">
                  <Utensils size={28} />
                </div>
                <div>
                  <span className="text-xs font-extrabold text-orange-600 uppercase tracking-wider">Restaurant POS & KOT</span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Solutions for Restaurants, Cafes & Bars</h3>
                </div>
              </div>
              <Link to="/#contact" className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition-all shrink-0">
                Book Restaurant Demo
              </Link>
            </div>
            <p className="text-slate-600 text-sm font-medium leading-relaxed">
              Ultra-fast POS billing, Kitchen Display System (KDS), table floorplans, and digital menu management.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2 text-orange-600">
                  <CheckCircle2 size={18} /> Instant KOT Printing
                </h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">Send orders straight to kitchen screens or bluetooth thermal receipt printers.</p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2 text-orange-600">
                  <CheckCircle2 size={18} /> Table Floorplan Layout
                </h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">Interactive dining table map with vacant, occupied, and billing status colors.</p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2 text-orange-600">
                  <CheckCircle2 size={18} /> Menu Modifiers & Add-ons
                </h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">Custom toppings, spice levels, combo pricing, and seasonal menu category controls.</p>
              </div>
            </div>
          </div>

          {/* Sub-Solution 3: For Multi-Chains */}
          <div id="forChains" className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-slate-200/80 scroll-mt-24 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                  <Layers size={28} />
                </div>
                <div>
                  <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-wider">Enterprise Group Control</span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Solutions for Multi-Property Chains</h3>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2 text-emerald-600">
                  <CheckCircle2 size={18} /> Centralized Group Dashboard
                </h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">Compare revenue, ADR, and occupancy across all branches in a single real-time portal.</p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2 text-emerald-600">
                  <CheckCircle2 size={18} /> Granular Staff Role Permissions
                </h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">Control manager and staff access rights across branches with full audit trail logs.</p>
              </div>
            </div>
          </div>

          {/* Sub-Solution 4: For Banquets & Cloud Kitchens */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div id="forBanquets" className="bg-white rounded-3xl p-8 border border-slate-200/80 scroll-mt-24 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <Building2 size={24} />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Solutions for Banquets & Event Venues</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Manage hall reservations, catering menus, event contracts, and advance payment deposits seamlessly.</p>
            </div>

            <div id="forCloudKitchens" className="bg-white rounded-3xl p-8 border border-slate-200/80 scroll-mt-24 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-pink-50 text-pink-600 flex items-center justify-center font-bold">
                <Utensils size={24} />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Solutions for Cloud Kitchens</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Swiggy & Zomato order consolidation, raw material ingredient recipe costing, and live stock deduction.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: PRODUCT UPDATES */}
      <section id="updates" className="py-24 bg-white border-b border-slate-200/80 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="inline-block px-3.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-extrabold uppercase tracking-widest border border-purple-100 mb-3">
              RELEASE NOTES
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-3">
              HotelMind v2.4 Product Release Notes
            </h2>
            <p className="text-slate-500 text-base max-w-2xl mx-auto font-medium">
              Explore the newest features, unified MID POS engine, and speed optimizations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-3">
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-purple-600 text-white">v2.4 Major</span>
              <h3 className="text-lg font-extrabold text-slate-900">Unified MID POS Engine</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Auto-activation rules for restaurant management, table reservations, and digital menu ordering for eligible plans.</p>
            </div>
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-3">
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-blue-600 text-white">Feature</span>
              <h3 className="text-lg font-extrabold text-slate-900">Instant Invoice Export</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Export monthly disbursement reports, guest folios, and fiscal GST invoices in CSV and high-res PDF formats.</p>
            </div>
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-3">
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-600 text-white">Performance</span>
              <h3 className="text-lg font-extrabold text-slate-900">Mobile Responsiveness</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">3x faster mobile interface for front desk staff, housekeeping room audits, and table billing on smartphones.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: RESOURCES & DOCS */}
      <section id="resources" className="py-24 bg-slate-100/70 border-b border-slate-200/80 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          <div className="text-center">
            <span className="inline-block px-3.5 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-extrabold uppercase tracking-widest border border-orange-100 mb-3">
              KNOWLEDGE & DEVELOPERS
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-3">
              Help Center & Developer Resources
            </h2>
            <p className="text-slate-500 text-base max-w-2xl mx-auto font-medium">
              Everything you need to set up, operate, and build custom applications with HotelMind.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div id="helpCenter" className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-3 scroll-mt-24">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
                <HelpCircle size={24} />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Help Center & Support</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Step-by-step setup guides, video walk-throughs, and 24/7 human technical support via phone and WhatsApp.</p>
            </div>

            <div id="documentation" className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-3 scroll-mt-24">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Code2 size={24} />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">API Documentation</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Complete REST API v2 endpoints, Webhook event triggers, and Bearer token authentication references.</p>
            </div>

            <div id="guides" className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-3 scroll-mt-24">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <BookOpen size={24} />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Operational Guides</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Downloadable front-desk SOP manuals, night audit checklists, and staff onboarding playbooks.</p>
            </div>

            <div id="caseStudies" className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-3 scroll-mt-24">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Building2 size={24} />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Case Studies</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Read how Taj Heritage Resort increased website bookings by 38% and Urban Spice Bistro processed 12,000+ KOTs monthly.</p>
            </div>

            <div id="webinars" className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-3 scroll-mt-24">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <Zap size={24} />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Webinars & Demos</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Weekly interactive masterclasses hosted by hospitality technology engineers every Thursday at 4 PM.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: COMPANY & LEGAL */}
      <section id="company" className="py-24 bg-white border-b border-slate-200/80 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          <div className="text-center">
            <span className="inline-block px-3.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-extrabold uppercase tracking-widest border border-purple-100 mb-3">
              COMPANY & COMPLIANCE
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-3">
              Company, Careers & Security Standards
            </h2>
            <p className="text-slate-500 text-base max-w-2xl mx-auto font-medium">
              Learn about our team, partner programs, and enterprise security commitments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div id="careers" className="bg-slate-50 p-8 rounded-3xl border border-slate-200/80 space-y-3 scroll-mt-24">
              <h3 className="text-xl font-extrabold text-slate-900">Careers</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Join our remote-first engineering and sales team building cutting-edge hospitality software.</p>
            </div>

            <div id="blog" className="bg-slate-50 p-8 rounded-3xl border border-slate-200/80 space-y-3 scroll-mt-24">
              <h3 className="text-xl font-extrabold text-slate-900">Hospitality Blog</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Industry insights on RevPAR optimization, dynamic room pricing, and kitchen waste reduction.</p>
            </div>

            <div id="partners" className="bg-slate-50 p-8 rounded-3xl border border-slate-200/80 space-y-3 scroll-mt-24">
              <h3 className="text-xl font-extrabold text-slate-900">Partner Program</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">Earn 30% recurring monthly commissions by introducing HotelMind to hotels in your region.</p>
            </div>
          </div>

          {/* Legal Grid */}
          <div id="legal" className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 scroll-mt-24 space-y-8">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-6">
              <ShieldCheck className="w-8 h-8 text-emerald-400" />
              <div>
                <h3 className="text-2xl font-extrabold">Data Security & Compliance Policies</h3>
                <p className="text-xs text-slate-400 font-medium">Bank-level 256-bit SSL encryption & 99.9% cloud availability guarantee.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div id="privacy" className="space-y-2 scroll-mt-24">
                <h4 className="font-extrabold text-purple-400 text-sm">Privacy Policy</h4>
                <p className="text-xs text-slate-400 font-medium leading-relaxed">100% data ownership. Zero data selling or sharing with third-party advertisers.</p>
              </div>
              <div id="terms" className="space-y-2 scroll-mt-24">
                <h4 className="font-extrabold text-blue-400 text-sm">Terms of Service</h4>
                <p className="text-xs text-slate-400 font-medium leading-relaxed">Clear SLA with 99.9% uptime and flexible monthly subscription cancellation.</p>
              </div>
              <div id="refund" className="space-y-2 scroll-mt-24">
                <h4 className="font-extrabold text-orange-400 text-sm">Refund Policy</h4>
                <p className="text-xs text-slate-400 font-medium leading-relaxed">14-day hassle-free 100% money-back guarantee for all new subscriptions.</p>
              </div>
              <div id="security" className="space-y-2 scroll-mt-24">
                <h4 className="font-extrabold text-emerald-400 text-sm">Security Standards</h4>
                <p className="text-xs text-slate-400 font-medium leading-relaxed">PCI-DSS payment compliance and automated hourly encrypted cloud backups.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="py-20 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-800 text-white text-center px-4 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-4xl font-black">Ready to Upgrade Your Property?</h2>
          <p className="text-purple-100 text-sm sm:text-base font-medium">Join 5,000+ hotels and restaurants growing revenue with HotelMind.</p>
          <div className="flex items-center justify-center gap-4 pt-2">
            <Link to="/#contact" className="px-8 py-3.5 rounded-xl bg-white text-purple-700 hover:bg-slate-100 font-extrabold text-sm shadow-xl transition-all">
              Get Started Free &rarr;
            </Link>
            <a href="tel:+919119169822" className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 font-bold text-sm text-white transition-all flex items-center gap-2">
              <Phone size={16} /> +91 91191 69822
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#111827] text-slate-300 pt-16 pb-8 px-4 sm:px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-8 border-b border-slate-800 pb-12 mb-8">
          <div className="col-span-2 md:col-span-4 lg:col-span-2">
            <div className="bg-white inline-block px-3 py-1.5 rounded-lg mb-6 shadow-sm">
              <img src={logo} alt="HotelMind" className="h-8 object-contain" />
            </div>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed font-medium">
              Empowering hotels and restaurants with intelligent technology to simplify operations, delight guests, and maximize revenue.
            </p>
          </div>
          
          <div className="col-span-1">
            <h4 className="font-bold text-white mb-4 text-sm">Product</h4>
            <ul className="space-y-3 text-xs font-medium text-slate-400">
              <li><Link to="/#modules" className="hover:text-white transition-colors cursor-pointer">Features</Link></li>
              <li><Link to="/#modules" className="hover:text-white transition-colors cursor-pointer">Modules</Link></li>
              <li><Link to="/#pricing" className="hover:text-white transition-colors cursor-pointer">Pricing</Link></li>
              <li><a href="#integrations" onClick={(e) => scrollToSection(e, 'integrations')} className="hover:text-white transition-colors text-left cursor-pointer">Integrations</a></li>
              <li><a href="#updates" onClick={(e) => scrollToSection(e, 'updates')} className="hover:text-white transition-colors text-left cursor-pointer">Updates</a></li>
            </ul>
          </div>
          
          <div className="col-span-1">
            <h4 className="font-bold text-white mb-4 text-sm">Solutions</h4>
            <ul className="space-y-3 text-xs font-medium text-slate-400">
              <li><a href="#forHotels" onClick={(e) => scrollToSection(e, 'forHotels')} className="hover:text-white transition-colors text-left cursor-pointer">For Hotels</a></li>
              <li><a href="#forRestaurants" onClick={(e) => scrollToSection(e, 'forRestaurants')} className="hover:text-white transition-colors text-left cursor-pointer">For Restaurants</a></li>
              <li><a href="#forChains" onClick={(e) => scrollToSection(e, 'forChains')} className="hover:text-white transition-colors text-left cursor-pointer">For Chains</a></li>
              <li><a href="#forBanquets" onClick={(e) => scrollToSection(e, 'forBanquets')} className="hover:text-white transition-colors text-left cursor-pointer">For Banquets</a></li>
              <li><a href="#forCloudKitchens" onClick={(e) => scrollToSection(e, 'forCloudKitchens')} className="hover:text-white transition-colors text-left cursor-pointer">For Cloud Kitchens</a></li>
            </ul>
          </div>

          <div className="col-span-1">
            <h4 className="font-bold text-white mb-4 text-sm">Company</h4>
            <ul className="space-y-3 text-xs font-medium text-slate-400">
              <li><Link to="/#about" className="hover:text-white transition-colors cursor-pointer">About Us</Link></li>
              <li><a href="#careers" onClick={(e) => scrollToSection(e, 'careers')} className="hover:text-white transition-colors text-left cursor-pointer">Careers</a></li>
              <li><a href="#blog" onClick={(e) => scrollToSection(e, 'blog')} className="hover:text-white transition-colors text-left cursor-pointer">Blog</a></li>
              <li><a href="#partners" onClick={(e) => scrollToSection(e, 'partners')} className="hover:text-white transition-colors text-left cursor-pointer">Partners</a></li>
              <li><Link to="/#contact" className="hover:text-white transition-colors cursor-pointer">Contact Us</Link></li>
            </ul>
          </div>
          
          <div className="col-span-1">
            <h4 className="font-bold text-white mb-4 text-sm">Resources</h4>
            <ul className="space-y-3 text-xs font-medium text-slate-400">
              <li><a href="#helpCenter" onClick={(e) => scrollToSection(e, 'helpCenter')} className="hover:text-white transition-colors text-left cursor-pointer">Help Center</a></li>
              <li><a href="#documentation" onClick={(e) => scrollToSection(e, 'documentation')} className="hover:text-white transition-colors text-left cursor-pointer">Documentation</a></li>
              <li><a href="#guides" onClick={(e) => scrollToSection(e, 'guides')} className="hover:text-white transition-colors text-left cursor-pointer">Guides</a></li>
              <li><a href="#caseStudies" onClick={(e) => scrollToSection(e, 'caseStudies')} className="hover:text-white transition-colors text-left cursor-pointer">Case Studies</a></li>
              <li><a href="#webinars" onClick={(e) => scrollToSection(e, 'webinars')} className="hover:text-white transition-colors text-left cursor-pointer">Webinars</a></li>
            </ul>
          </div>

          <div className="col-span-2 mt-4 md:mt-0">
            <h4 className="font-bold text-white mb-4 text-sm">Stay Updated</h4>
            <p className="text-xs text-slate-400 mb-4 font-medium leading-relaxed">Subscribe to our newsletter for latest updates and offers.</p>
            <form onSubmit={handleSubscribeNewsletter} className="flex bg-[#1f2937] rounded-lg p-1 w-full">
              <input 
                type="email" 
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email" 
                className="bg-transparent border-none text-xs text-white px-3 w-full outline-none flex-1 placeholder:text-slate-500" 
              />
              <button type="submit" className="bg-gradient-to-r from-purple-600 to-orange-500 text-white text-xs font-bold px-5 py-2.5 rounded-md whitespace-nowrap shadow-md hover:opacity-90 transition-opacity">Subscribe</button>
            </form>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 max-w-7xl mx-auto text-[10px] text-slate-500 font-medium">
          <p>&copy; 2024 HotelMind. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            <a href="#privacy" onClick={(e) => scrollToSection(e, 'privacy')} className="hover:text-white transition-colors cursor-pointer">Privacy Policy</a>
            <a href="#terms" onClick={(e) => scrollToSection(e, 'terms')} className="hover:text-white transition-colors cursor-pointer">Terms of Service</a>
            <a href="#refund" onClick={(e) => scrollToSection(e, 'refund')} className="hover:text-white transition-colors cursor-pointer">Refund Policy</a>
            <a href="#security" onClick={(e) => scrollToSection(e, 'security')} className="hover:text-white transition-colors cursor-pointer">Security</a>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Globe size={12} /> English (IN)
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Explore;
