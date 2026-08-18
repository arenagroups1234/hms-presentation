import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '@/api/client';
import { cn } from '@/lib/utils';
import { 
  ArrowRight, Hotel, Utensils, CheckCircle2, Calendar, 
  Activity, CreditCard, ClipboardList, UserCheck, Package, 
  Globe, Phone, Mail, MapPin, Instagram, Facebook, Linkedin,
  Menu, X, ChevronRight, ShieldCheck, BarChart3,
  Sparkles, Play, Cloud, Headphones, Users, ChevronDown, Crown, MessageCircle, User, Send
} from 'lucide-react';
import { ModalForm } from '@/components/common/ModalForm';
import logo from '@/assets/HotelMindLogo.png';
import dashboard1 from '@/assets/dashboard-1.png';
import heroBg from '@/assets/hero-bg.jpg';

const FOOTER_MODAL_DATA: Record<string, { title: string; category: string; subtitle: string; sections: { title: string; text: string }[] }> = {
  integrations: {
    category: 'Product Integration',
    title: 'Integrations & Open API Ecosystem',
    subtitle: 'Connect HotelMind with your favorite payment gateways, accounting software, and OTAs.',
    sections: [
      { title: 'Payment Gateways', text: 'Razorpay, Stripe, PayU, and PhonePe POS integration for instant automatic payment reconciliation.' },
      { title: 'Accounting ERPs', text: 'Auto-sync daily sales, room folios, and GST invoices directly to Tally Prime, Zoho Books, & Quickbooks.' },
      { title: 'OTA Channel Managers', text: '2-Way live inventory and rate sync with Booking.com, Agoda, MakeMyTrip, Goibibo, and Expedia.' },
      { title: 'Guest Messaging', text: 'Automated WhatsApp Business notifications, SMS booking confirmations, and digital invoice links.' }
    ]
  },
  updates: {
    category: 'Product Changelog',
    title: 'HotelMind v2.4 Product Release Notes',
    subtitle: 'Explore the latest features, MID POS enhancements, and system performance upgrades.',
    sections: [
      { title: 'v2.4 Unified MID POS Engine', text: 'Auto-activation rules for restaurant management, table reservations, and digital menu ordering.' },
      { title: 'Instant Invoice Export', text: 'Export monthly disbursement reports and fiscal invoices in CSV & high-res PDF format.' },
      { title: 'Mobile Responsiveness', text: 'Ultra-fast mobile UI for front desk check-in and room status audit on Android & iOS devices.' }
    ]
  },
  forHotels: {
    category: 'Industry Solution',
    title: 'Solutions for Hotels & Luxury Resorts',
    subtitle: 'Complete Property Management System tailored for boutique hotels, resorts, and lodges.',
    sections: [
      { title: 'Smart Room Reservation', text: 'Real-time room availability calendar, rate plan management, and seasonal package builder.' },
      { title: 'Contactless Guest Check-in', text: 'Digital ID scanning, fast folio generation, and instant checkout billing.' },
      { title: 'Housekeeping Audit', text: 'Track clean/dirty room status live, assign tasks to staff, and monitor completion times.' }
    ]
  },
  forRestaurants: {
    category: 'Industry Solution',
    title: 'Solutions for Restaurants, Cafes & Bars',
    subtitle: 'High-speed POS, KOT kitchen displays, table management, and menu engineering.',
    sections: [
      { title: 'Kitchen Order Tickets (KOT)', text: 'Send orders instantly to Kitchen Display Systems (KDS) or bluetooth thermal receipt printers.' },
      { title: 'Table Floorplan & Booking', text: 'Interactive table reservation layout with live vacant, occupied, and billing indicators.' },
      { title: 'Menu Modifiers & Add-ons', text: 'Custom toppings, spice levels, combo pricing, and seasonal menu category controls.' }
    ]
  },
  forChains: {
    category: 'Enterprise Solution',
    title: 'Solutions for Multi-Property Chains',
    subtitle: 'Centralized control and group-wide analytics for hotel and restaurant groups.',
    sections: [
      { title: 'Group-Wide Dashboard', text: 'Cross-property revenue comparison, group occupancy audit, and master financial reporting.' },
      { title: 'Granular Role Control', text: 'Manage staff access rights across multiple branches with centralized audit logs.' }
    ]
  },
  forBanquets: {
    category: 'Specialized Solution',
    title: 'Solutions for Banquets & Event Venues',
    subtitle: 'Manage hall reservations, catering menus, event contracts, and advance payments.',
    sections: [
      { title: 'Event Booking Calendar', text: 'Visual banquet booking schedule with hall availability and conflict prevention.' },
      { title: 'Catering & Per-Plate Pricing', text: 'Customize banquet food packages, manage advance deposits, and issue event invoices.' }
    ]
  },
  forCloudKitchens: {
    category: 'Delivery Solution',
    title: 'Solutions for Cloud Kitchens & Delivery Brands',
    subtitle: 'Multi-brand order aggregation, raw material inventory, and recipe costing.',
    sections: [
      { title: 'Order Aggregation', text: 'Consolidate orders from Swiggy, Zomato, and direct web orders onto a single kitchen screen.' },
      { title: 'Ingredient Recipe Costing', text: 'Automatic stock deduction of raw materials per dish prepared with low-stock alerts.' }
    ]
  },
  careers: {
    category: 'Company',
    title: 'Careers at HotelMind Solutions',
    subtitle: 'Join our passionate team building the future of global hospitality technology.',
    sections: [
      { title: 'Engineering & Product', text: 'Senior React/TypeScript Engineers, Python Backend Developers, and UI/UX Product Designers.' },
      { title: 'Sales & Customer Success', text: 'Account Executives, Partner Managers, and 24/7 Technical Support Specialists.' },
      { title: 'Why Join Us', text: 'Competitive compensation, remote-first flexibility, health coverage, and annual team summits.' }
    ]
  },
  blog: {
    category: 'Hospitality Insights',
    title: 'HotelMind Blog & Industry News',
    subtitle: 'Actionable strategies to boost RevPAR, occupancy, and guest satisfaction.',
    sections: [
      { title: 'Featured: Dynamic Pricing Guide', text: 'How dynamic rate management increases hotel RevPAR by up to 28% during peak season.' },
      { title: 'Featured: KOT Efficiency Playbook', text: '5 ways digital Kitchen Display Systems eliminate order delays and reduce food waste by 35%.' }
    ]
  },
  partners: {
    category: 'Ecosystem',
    title: 'HotelMind Partner & Reseller Program',
    subtitle: 'Earn recurring revenue by empowering hotels and restaurants in your region.',
    sections: [
      { title: 'Certified Resellers', text: 'Earn up to 30% recurring monthly commission on every active subscription referred.' },
      { title: 'Solution Partners', text: 'Build custom plugins, PMS hardware integrations, and white-label hospitality add-ons.' }
    ]
  },
  helpCenter: {
    category: 'Customer Support',
    title: 'Help Center & Knowledge Base',
    subtitle: 'Step-by-step setup guides, video walk-throughs, and instant troubleshooting.',
    sections: [
      { title: 'Quick-Start Guide', text: 'Learn how to configure your hotel rooms, rate cards, and staff logins in under 10 minutes.' },
      { title: '24/7 Priority Support', text: 'Connect with our dedicated support team via live chat, email, or priority hotline.' }
    ]
  },
  documentation: {
    category: 'Developer Center',
    title: 'API & Developer Documentation',
    subtitle: 'Complete REST API endpoints, Webhook triggers, and authentication guides.',
    sections: [
      { title: 'REST API v2', text: 'Query room status, guest folios, bookings, and POS orders securely using Bearer Tokens.' },
      { title: 'Real-Time Webhooks', text: 'Receive HTTP POST events for new bookings, cancellations, and guest check-ins instantly.' }
    ]
  },
  guides: {
    category: 'Resources',
    title: 'Hospitality Operational Guides',
    subtitle: 'Free downloadable SOPs, night audit checklists, and staff onboarding playbooks.',
    sections: [
      { title: 'Front-Desk SOP Manual', text: 'Standard operating procedures for guest greeting, ID verification, and swift checkout.' },
      { title: 'Night Audit Checklist', text: 'Daily end-of-day revenue balancing, ledger verification, and room revenue posting.' }
    ]
  },
  caseStudies: {
    category: 'Success Stories',
    title: 'Customer Case Studies & Testimonials',
    subtitle: 'Real stories from 5,000+ properties scaling operations with HotelMind.',
    sections: [
      { title: 'Taj Heritage Resort (Udaipur)', text: 'Increased direct website bookings by 38% while cutting front-desk check-in time to under 1 minute.' },
      { title: 'Urban Spice Bistro (Delhi)', text: 'Processed over 12,000 KOTs monthly with zero billing discrepancies using HotelMind POS.' }
    ]
  },
  webinars: {
    category: 'Learning',
    title: 'Live Product Masterclasses & Webinars',
    subtitle: 'Interactive weekly sessions led by hospitality technology experts.',
    sections: [
      { title: 'Weekly Masterclass (Every Thursday at 4 PM)', text: 'Mastering MID POS & Restaurant Inventory Controls for Maximum Margin Protection.' }
    ]
  },
  privacy: {
    category: 'Legal & Security',
    title: 'Privacy Policy & Data Rights',
    subtitle: 'Our commitment to protecting your hotel property data and guest privacy.',
    sections: [
      { title: 'Data Security & Ownership', text: 'Your property data belongs 100% to you. We enforce strict end-to-end 256-bit SSL encryption.' },
      { title: 'Zero Data Sharing', text: 'We never sell, rent, or trade guest or financial records to third-party advertisers.' }
    ]
  },
  terms: {
    category: 'Legal & Security',
    title: 'Terms of Service & SLA',
    subtitle: 'Platform usage agreement and 99.9% service uptime guarantee.',
    sections: [
      { title: '99.9% Uptime Guarantee', text: 'Enterprise infrastructure backed by redundant cloud backups and 24/7 monitoring.' },
      { title: 'Flexible Terms', text: 'Cancel or adjust your subscription tier anytime with zero lock-in penalty fees.' }
    ]
  },
  refund: {
    category: 'Billing Policy',
    title: 'Refund & Cancellation Policy',
    subtitle: 'Hassle-free 14-day money-back guarantee for all new subscription plans.',
    sections: [
      { title: '14-Day Money-Back Guarantee', text: 'If you are not satisfied with HotelMind within 14 days, receive a 100% full refund.' }
    ]
  },
  security: {
    category: 'Compliance',
    title: 'Security Standards & Audits',
    subtitle: 'Enterprise-grade cloud infrastructure and PCI-DSS compliance.',
    sections: [
      { title: 'PCI-DSS & SOC-2 Compliance', text: 'Rigorous annual security audits, automated threat detection, and encrypted backups.' }
    ]
  }
};

const TRUSTED_HOTELS = [
  { name: 'TAJ HOTELS', subtitle: 'PALACES RESORTS SAFARIS', style: 'font-serif tracking-widest text-lg font-black' },
  { name: 'THE LEELA', subtitle: 'PALACES HOTELS RESORTS', style: 'font-serif tracking-widest text-base font-bold italic' },
  { name: 'Radisson', subtitle: 'HOTELS & RESORTS', style: 'font-serif tracking-tight text-xl font-bold italic' },
  { name: 'HYATT', subtitle: 'REGENCY', style: 'font-sans font-light tracking-[0.25em] text-lg' },
  { name: 'ITC HOTELS', subtitle: 'RESPONSIBLE LUXURY', style: 'font-serif tracking-widest text-base font-black' },
  { name: 'RAMADA', subtitle: 'BY WYNDHAM', style: 'font-serif tracking-wider text-base font-bold' },
  { name: 'MARRIOTT', subtitle: 'INTERNATIONAL', style: 'font-sans font-black tracking-widest text-base' },
  { name: 'THE OBEROI', subtitle: 'HOTELS & RESORTS', style: 'font-serif tracking-widest text-base font-bold' },
  { name: 'HILTON', subtitle: 'HOTELS & RESORTS', style: 'font-sans font-bold tracking-[0.2em] text-base' },
  { name: 'NOVOTEL', subtitle: 'HOTELS & SUITES', style: 'font-sans font-extrabold tracking-wider text-base' },
  { name: 'SHERATON', subtitle: 'HOTELS & RESORTS', style: 'font-serif tracking-widest text-base font-bold' },
  { name: 'HOLIDAY INN', subtitle: 'HOTELS & RESORTS', style: 'font-sans font-bold tracking-wider text-base' },
  { name: 'FAIRMONT', subtitle: 'HOTELS & RESORTS', style: 'font-serif tracking-widest text-base font-bold' },
  { name: 'WESTIN', subtitle: 'HOTELS & RESORTS', style: 'font-sans font-semibold tracking-[0.25em] text-base' },
  { name: 'JW MARRIOTT', subtitle: 'LUXURY HOTELS', style: 'font-serif tracking-widest text-base font-bold' },
];

const Landing = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [aboutTab, setAboutTab] = useState<'mission' | 'vision' | 'values'>('mission');

  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    email: '',
    businessType: 'hotel',
    message: ''
  });
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    phone?: string;
    email?: string;
    message?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const navigate = useNavigate();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const selectExploreTopic = (key: string) => {
    navigate(`/explore?topic=${key}`);
  };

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

  // Smooth scroll handler with offset for navbar
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    setIsMenuOpen(false);
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      const navbarOffset = 80;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navbarOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const validateContactForm = () => {
    const errors: { name?: string; phone?: string; email?: string; message?: string } = {};

    const trimmedName = contactForm.name.trim();
    if (!trimmedName) {
      errors.name = "Your name is required";
    } else if (!/^[a-zA-Z\s]+$/.test(trimmedName)) {
      errors.name = "Name can only contain letters and spaces (no numbers/special characters)";
    } else if (trimmedName.length < 2) {
      errors.name = "Name must be at least 2 characters";
    }

    const trimmedPhone = contactForm.phone.trim();
    if (!trimmedPhone) {
      errors.phone = "Phone number is required";
    } else if (!/^\d{10}$/.test(trimmedPhone)) {
      errors.phone = "Phone number must be exactly 10 digits";
    }

    const trimmedEmail = contactForm.email.trim();
    if (!trimmedEmail) {
      errors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateContactForm()) {
      return;
    }

    setIsSubmitting(true);

    const businessLabels: Record<string, string> = {
      hotel: 'Hotel / Resort',
      restaurant: 'Restaurant / Cafe',
      chain: 'Multi-Property Chain',
      other: 'Other Hospitality'
    };

    const hotelNameLabel = businessLabels[contactForm.businessType] || 'Hotel / Resort';

    const payload = {
      fullName: contactForm.name.trim(),
      hotelName: hotelNameLabel,
      email: contactForm.email.trim(),
      phone: contactForm.phone.trim(),
      message: contactForm.message.trim() || 'Interested in HotelMind demo'
    };

    const newInquiry = {
      id: 'INQ-' + Math.floor(1000 + Math.random() * 9000),
      full_name: contactForm.name.trim(),
      fullName: contactForm.name.trim(),
      hotel_name: hotelNameLabel,
      hotelName: hotelNameLabel,
      email: contactForm.email.trim(),
      phone: contactForm.phone.trim(),
      message: contactForm.message.trim() || 'Interested in HotelMind demo',
      created_at: new Date().toISOString()
    };

    // 1. Store in localStorage so it appears in SuperAdmin inquiries list immediately
    try {
      const existing = localStorage.getItem('hms-landing-inquiries');
      const list = existing ? JSON.parse(existing) : [];
      list.unshift(newInquiry);
      localStorage.setItem('hms-landing-inquiries', JSON.stringify(list));
    } catch (err) {
      console.warn("Could not save inquiry to local storage", err);
    }

    // 2. Post to API backend
    try {
      await apiClient.post('/support/inquiries/', payload);
    } catch (err) {
      console.warn("API post to /support/inquiries/ failed, saved to local storage.", err);
    }

    setIsSubmitting(false);
    setFormSubmitted(true);
    setFormErrors({});
    setContactForm({ name: '', phone: '', email: '', businessType: 'hotel', message: '' });
  };

  // Scroll listener & reveal observer
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const sections = ['home', 'modules', 'pricing', 'about', 'contact'];
      const scrollPos = window.scrollY + 120;

      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    // Intersection observer for image pop & scroll reveal
    const observerCallback: IntersectionObserverCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    const revealElements = document.querySelectorAll('.reveal-on-scroll, .reveal-pop-img');
    revealElements.forEach((el) => observer.observe(el));

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-purple-200 overflow-x-hidden">
      
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-md shadow-md py-3.5 px-4 sm:px-10' : 'bg-white py-5 px-4 sm:px-10 shadow-sm'}`}>
        <div className="w-full max-w-[1550px] mx-auto flex items-center justify-between relative">
          {/* Logo - Far Left */}
          <a href="#home" onClick={(e) => scrollToSection(e, 'home')} className="flex items-center flex-shrink-0 cursor-pointer z-10">
            <img src={logo} alt="HotelMind Logo" className="h-10 object-contain hover:scale-105 transition-transform" />
          </a>

          {/* Links - Perfectly Centered */}
          <div className="hidden lg:flex items-center gap-10 absolute left-1/2 -translate-x-1/2 z-10">
            <a 
              href="#home" 
              onClick={(e) => scrollToSection(e, 'home')} 
              className={`text-[15px] transition-all ${activeSection === 'home' ? 'text-purple-600 font-bold border-b-2 border-purple-600 pb-1' : 'font-semibold text-slate-700 hover:text-purple-600'}`}
            >
              Home
            </a>
            <div className="group relative">
              <a 
                href="#modules" 
                onClick={(e) => scrollToSection(e, 'modules')} 
                className={`text-[15px] transition-all flex items-center gap-1 ${activeSection === 'modules' ? 'text-purple-600 font-bold border-b-2 border-purple-600 pb-1' : 'font-semibold text-slate-700 hover:text-purple-600'}`}
              >
                Modules <ChevronDown size={14} className="group-hover:rotate-180 transition-transform" />
              </a>
            </div>
            <a 
              href="#pricing" 
              onClick={(e) => scrollToSection(e, 'pricing')} 
              className={`text-[15px] transition-all ${activeSection === 'pricing' ? 'text-purple-600 font-bold border-b-2 border-purple-600 pb-1' : 'font-semibold text-slate-700 hover:text-purple-600'}`}
            >
              Pricing
            </a>
            <a 
              href="#about" 
              onClick={(e) => scrollToSection(e, 'about')} 
              className={`text-[15px] transition-all ${activeSection === 'about' ? 'text-purple-600 font-bold border-b-2 border-purple-600 pb-1' : 'font-semibold text-slate-700 hover:text-purple-600'}`}
            >
              About Us
            </a>
            <a 
              href="#contact" 
              onClick={(e) => scrollToSection(e, 'contact')} 
              className={`text-[15px] transition-all ${activeSection === 'contact' ? 'text-purple-600 font-bold border-b-2 border-purple-600 pb-1' : 'font-semibold text-slate-700 hover:text-purple-600'}`}
            >
              Contact
            </a>
          </div>

          {/* Action Buttons - Far Right */}
          <div className="hidden lg:flex items-center gap-5 flex-shrink-0 ml-auto z-10">
            <Link to="/login" className="flex items-center gap-2 text-[15px] font-bold text-slate-700 border border-slate-200 px-5 py-2.5 rounded-full hover:bg-slate-50 transition-all shadow-sm">
              <User size={18} /> Log in
            </Link>
            <a href="#contact" onClick={(e) => scrollToSection(e, 'contact')} className="bg-gradient-to-r from-purple-600 to-orange-400 text-white pl-6 pr-2 py-2.5 rounded-full text-[15px] font-bold flex items-center gap-3 shadow-[0_8px_20px_rgba(147,51,234,0.3)] hover:shadow-[0_10px_25px_rgba(147,51,234,0.4)] hover:scale-105 transition-all">
              Let's Talk <div className="bg-white text-orange-500 rounded-full p-1.5"><ArrowRight size={16} strokeWidth={3} /></div>
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="lg:hidden p-2 text-slate-600 hover:text-purple-600 ml-auto z-10"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {isMenuOpen && (
        <div className="lg:hidden fixed top-[75px] left-0 w-full bg-white shadow-2xl z-[90] flex flex-col items-center py-6 gap-5 border-t border-slate-100 animate-in slide-in-from-top-2">
          <a href="#home" onClick={(e) => scrollToSection(e, 'home')} className="text-[16px] font-bold text-slate-700 hover:text-purple-600">Home</a>
          <a href="#modules" onClick={(e) => scrollToSection(e, 'modules')} className="text-[16px] font-bold text-slate-700 hover:text-purple-600">Modules</a>
          <a href="#pricing" onClick={(e) => scrollToSection(e, 'pricing')} className="text-[16px] font-bold text-slate-700 hover:text-purple-600">Pricing</a>
          <a href="#about" onClick={(e) => scrollToSection(e, 'about')} className="text-[16px] font-bold text-slate-700 hover:text-purple-600">About Us</a>
          <a href="#contact" onClick={(e) => scrollToSection(e, 'contact')} className="text-[16px] font-bold text-slate-700 hover:text-purple-600">Contact</a>
          <Link to="/login" onClick={() => setIsMenuOpen(false)} className="mt-4 text-[16px] font-bold text-slate-700 border border-slate-200 px-10 py-3 rounded-full hover:bg-slate-50 flex items-center gap-2 shadow-sm">
            <User size={18} /> Log in
          </Link>
          <a href="#contact" onClick={(e) => scrollToSection(e, 'contact')} className="bg-gradient-to-r from-purple-600 to-orange-400 text-white pl-8 pr-4 py-3 rounded-full text-[16px] font-bold flex items-center gap-3 shadow-[0_8px_20px_rgba(147,51,234,0.3)]">
            Let's Talk <div className="bg-white text-orange-500 rounded-full p-1.5"><ArrowRight size={16} strokeWidth={3} /></div>
          </a>
        </div>
      )}

      {/* Hero Section Container (Full Bleed Edge-to-Edge Background) */}
      <section id="home" className="relative pt-[104px] pb-6 w-full bg-[#fdfdfd] scroll-mt-24">
          
        {/* Background Image Area - Full width, no borders, stops slightly above the bottom */}
        <div className="absolute top-0 left-0 right-0 bottom-12 overflow-hidden z-0">
          <img src={heroBg} alt="Resort Background" className="w-full h-full object-cover object-center" />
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
          
          {/* Right Column - Dashboard Image with Pop Entrance */}
          <div className="relative w-full h-full flex items-center justify-end reveal-pop-img">
             <img src={dashboard1} alt="Dashboard" className="relative z-20 w-[112%] max-w-[950px] h-auto object-contain rounded-[1.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.25)] mr-[-6%] mt-12 animate-float hover:scale-[1.02] transition-transform duration-500 cursor-pointer" />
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
      <section className="relative z-20 max-w-[1450px] mx-auto px-4 sm:px-8 mt-2 mb-14 reveal-on-scroll">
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

      {/* Brands Row - Animated Infinite Marquee */}
      <section className="py-10 bg-gradient-to-r from-purple-50/40 via-slate-50 to-orange-50/30 relative z-20 overflow-hidden border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-5 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-purple-100 shadow-xs text-xs font-bold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Trusted by <span className="text-purple-600 font-extrabold">5,000+</span> Premium Hotels & Restaurants Worldwide
          </div>
        </div>

        {/* Marquee Wrapper with Side Gradient Fades */}
        <div className="relative w-full overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-r from-slate-50 via-slate-50/80 to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-l from-slate-50 via-slate-50/80 to-transparent z-10 pointer-events-none" />

          <div className="flex animate-marquee-infinite gap-6 sm:gap-10 items-center py-2">
            {[...TRUSTED_HOTELS, ...TRUSTED_HOTELS].map((hotel, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center justify-center px-6 py-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-purple-300 hover:scale-105 transition-all duration-300 shrink-0 cursor-pointer group"
              >
                <span className={cn("text-slate-800 group-hover:text-purple-700 transition-colors", hotel.style)}>
                  {hotel.name}
                </span>
                {hotel.subtitle && (
                  <span className="text-[9px] tracking-[0.2em] font-semibold text-slate-400 uppercase mt-0.5 group-hover:text-slate-600">
                    {hotel.subtitle}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modules Section */}
      <section id="modules" className="py-24 bg-white relative scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16 reveal-on-scroll">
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
              <div 
                key={idx} 
                className="bg-white rounded-[1.5rem] overflow-hidden shadow-[0_4px_20px_rgb(0,0,0,0.04)] border border-slate-100 hover:shadow-[0_10px_40px_rgb(0,0,0,0.08)] transition-all group flex flex-col reveal-pop-img"
                style={{ transitionDelay: `${idx * 75}ms` }}
              >
                <div className="h-44 bg-slate-200 relative overflow-hidden m-2 rounded-[1rem]">
                  <img src={mod.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={mod.title} />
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
          <div className="bg-[#f8f9fa] border border-slate-200 rounded-[2rem] p-4 sm:p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 max-w-4xl mx-auto reveal-on-scroll">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white shrink-0"><Sparkles size={20} /></div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">All modules work seamlessly together</h4>
                <p className="text-xs text-slate-500 font-medium">to automate operations, reduce manual work, and deliver exceptional guest experiences.</p>
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <a href="#contact" onClick={(e) => scrollToSection(e, 'contact')} className="bg-gradient-to-r from-purple-600 to-orange-500 text-white px-6 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 shadow-md hover:shadow-lg transition-all">
                Book a Demo <ArrowRight size={16} />
              </a>
              <a href="#modules" onClick={(e) => scrollToSection(e, 'modules')} className="text-slate-700 font-semibold text-sm flex items-center gap-2 hover:text-purple-600 transition-colors">
                <div className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center text-purple-600 bg-white"><Play size={10} fill="currentColor" className="ml-0.5" /></div> See How It Works
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-slate-50 relative scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16 reveal-on-scroll">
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
      <section id="about" className="py-24 bg-white relative scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          
          {/* Section Header */}
          <div className="text-center mb-16 reveal-on-scroll">
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-4 tracking-tight">
              Revolutionizing <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-orange-500">Hospitality Tech</span> worldwide
            </h2>
            <p className="text-slate-500 text-lg max-w-3xl mx-auto font-medium leading-relaxed">
              Founded with a passion to replace disjointed legacy software, HotelMind provides a single, intelligent cloud operating system for hoteliers, resort operators, and restaurateurs.
            </p>
          </div>

          {/* Hero Story Banner */}
          <div className="grid lg:grid-cols-12 gap-12 items-center mb-20">
            {/* Left Image Mockup Container */}
            <div className="lg:col-span-5 relative w-full reveal-pop-img">
              <div className="relative mx-auto bg-gradient-to-tr from-purple-600 via-indigo-600 to-orange-400 rounded-[2.5rem] p-1 shadow-[0_20px_50px_rgba(147,51,234,0.25)]">
                <div className="bg-white rounded-[2.4rem] p-8 sm:p-10 flex flex-col items-center justify-center text-center space-y-6">
                  <div className="w-24 h-24 bg-purple-50 rounded-3xl flex items-center justify-center shadow-inner p-4 hover:scale-110 transition-transform">
                    <img src={logo} alt="HotelMind Logo" className="w-full h-auto object-contain" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-purple-600 uppercase tracking-widest bg-purple-50 px-3 py-1 rounded-full">EST. 2022</span>
                    <h3 className="text-2xl font-black text-slate-900 mt-2">Driven by Innovation</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
                    Designed from the ground up to unify front desk bookings, room service, kitchen KOT, inventory, and GST billing into one instant cloud dashboard.
                  </p>
                  
                  {/* Rating / Trust badge inside card */}
                  <div className="pt-4 border-t border-slate-100 w-full flex items-center justify-around text-slate-800">
                    <div className="text-center">
                      <div className="text-xl font-black text-purple-600">4.9 ★</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Rating</div>
                    </div>
                    <div className="w-px h-8 bg-slate-100"></div>
                    <div className="text-center">
                      <div className="text-xl font-black text-orange-500">100%</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Cloud Based</div>
                    </div>
                    <div className="w-px h-8 bg-slate-100"></div>
                    <div className="text-center">
                      <div className="text-xl font-black text-green-600">24/7</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Live Support</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Story Text */}
            <div className="lg:col-span-7 space-y-6 reveal-on-scroll">
              <h3 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
                One Platform to Replace 5 Disjointed Tools
              </h3>
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-medium">
                Traditional hotel software was built decades ago—slow, difficult to use, bound to local desktop servers, and expensive to maintain. At HotelMind, we re-imagined how hospitality properties should operate in the modern cloud era.
              </p>
              <p className="text-slate-600 text-base leading-relaxed font-medium">
                Whether you manage a boutique luxury resort, a 100-room city hotel, or a busy multi-cuisine restaurant, HotelMind eliminates manual spreadsheet work, automates guest communications, prevents billing errors, and gives owners real-time financial transparency anytime, anywhere on phone or desktop.
              </p>

              {/* Tab Switcher for Mission / Vision / Values */}
              <div className="pt-4">
                <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl max-w-md">
                  <button 
                    onClick={() => setAboutTab('mission')}
                    className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${aboutTab === 'mission' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Our Mission
                  </button>
                  <button 
                    onClick={() => setAboutTab('vision')}
                    className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${aboutTab === 'vision' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Our Vision
                  </button>
                  <button 
                    onClick={() => setAboutTab('values')}
                    className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${aboutTab === 'values' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Core Values
                  </button>
                </div>

                <div className="mt-4 p-5 rounded-2xl bg-slate-50 border border-slate-100 min-h-[100px] flex items-center">
                  {aboutTab === 'mission' && (
                    <p className="text-sm text-slate-700 font-medium leading-relaxed animate-in fade-in">
                      <strong className="text-purple-600">Mission:</strong> To simplify complex hotel and restaurant operations through intuitive, zero-overhead cloud technology—enabling staff to deliver unforgettable guest experiences while owners grow profits effortlessly.
                    </p>
                  )}
                  {aboutTab === 'vision' && (
                    <p className="text-sm text-slate-700 font-medium leading-relaxed animate-in fade-in">
                      <strong className="text-purple-600">Vision:</strong> To become the global hospitality industry's most relied-upon digital operating system, powering 50,000+ properties with AI-assisted smart automation by 2030.
                    </p>
                  )}
                  {aboutTab === 'values' && (
                    <p className="text-sm text-slate-700 font-medium leading-relaxed animate-in fade-in">
                      <strong className="text-purple-600">Core Values:</strong> Uncompromising Data Security, Zero-Friction User Experience, 24/7 Human Empathy in Support, and Continuous Innovation based on real customer feedback.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 4 Pillars of Excellence Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
            {[
              {
                icon: Cloud,
                title: "100% Cloud Native",
                desc: "Access your hotel operations, room grid, KOT orders, and reports from any device with zero server installation.",
                color: "bg-purple-50 text-purple-600 border-purple-100"
              },
              {
                icon: ShieldCheck,
                title: "Enterprise Grade Security",
                desc: "Bank-level SSL encryption, automatic hourly data backups, strict role permissions, and full GST tax compliance.",
                color: "bg-green-50 text-green-600 border-green-100"
              },
              {
                icon: Headphones,
                title: "24/7 Priority Support",
                desc: "Dedicated account managers and 24-hour live phone/WhatsApp support to assist your staff whenever needed.",
                color: "bg-orange-50 text-orange-500 border-orange-100"
              },
              {
                icon: Sparkles,
                title: "Rapid 10-Min Setup",
                desc: "Import your rooms, menu items, and staff in minutes. Free setup assistance and staff onboarding included.",
                color: "bg-blue-50 text-blue-600 border-blue-100"
              }
            ].map((pillar, idx) => (
              <div 
                key={idx} 
                className="bg-white rounded-[1.8rem] p-6 shadow-[0_4px_25px_rgba(0,0,0,0.04)] border border-slate-100 hover:shadow-[0_12px_35px_rgba(0,0,0,0.08)] transition-all reveal-pop-img group"
                style={{ transitionDelay: `${idx * 100}ms` }}
              >
                <div className={`w-14 h-14 rounded-2xl ${pillar.color} flex items-center justify-center mb-5 border shadow-sm group-hover:scale-110 transition-transform`}>
                  <pillar.icon size={26} strokeWidth={1.8} />
                </div>
                <h4 className="font-bold text-slate-900 text-lg mb-2">{pillar.title}</h4>
                <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>

          {/* Stats Bar */}
          <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 text-white rounded-[2.5rem] p-8 sm:p-12 shadow-2xl reveal-on-scroll">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
              <div className="pt-4 lg:pt-0">
                <div className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-orange-400 mb-2">5,000+</div>
                <div className="text-xs sm:text-sm font-bold text-slate-300 uppercase tracking-wider">Properties Onboarded</div>
                <div className="text-[11px] text-slate-400 mt-1 font-medium">Hotels, Resorts & Cafes</div>
              </div>
              <div className="pt-4 lg:pt-0">
                <div className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-orange-400 mb-2">1M+</div>
                <div className="text-xs sm:text-sm font-bold text-slate-300 uppercase tracking-wider">Monthly Bookings</div>
                <div className="text-[11px] text-slate-400 mt-1 font-medium">Processed Seamlessly</div>
              </div>
              <div className="pt-4 lg:pt-0">
                <div className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-orange-400 mb-2">99.99%</div>
                <div className="text-xs sm:text-sm font-bold text-slate-300 uppercase tracking-wider">Cloud Uptime</div>
                <div className="text-[11px] text-slate-400 mt-1 font-medium">Zero System Downtime</div>
              </div>
              <div className="pt-4 lg:pt-0">
                <div className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-orange-400 mb-2">24/7</div>
                <div className="text-xs sm:text-sm font-bold text-slate-300 uppercase tracking-wider">Human Support</div>
                <div className="text-[11px] text-slate-400 mt-1 font-medium">Phone & WhatsApp Assistance</div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Contact Us Section */}
      <section id="contact" className="py-24 bg-gradient-to-b from-slate-50/50 via-purple-50/20 to-white relative scroll-mt-24 reveal-on-scroll">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-4 tracking-tight">
              Ready to Transform Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-orange-500">Hospitality Business?</span>
            </h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium">
              Have questions or want a personalized demo? Send us a message and our team will get back to you within 24 hours.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-10 max-w-6xl mx-auto items-start">
            {/* Left Column: Contact Details */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-[2rem] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.06)] border border-slate-100 space-y-6">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Contact Information</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">
                  We are here to help you upgrade your hotel and restaurant operations. Reach out directly or drop us a line.
                </p>

                <div className="space-y-4 pt-2">
                  <a href="tel:+919119169822" className="flex items-start gap-4 p-4 rounded-2xl bg-purple-50/50 hover:bg-purple-50 transition-colors group">
                    <div className="w-12 h-12 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                      <Phone size={20} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-purple-600 uppercase tracking-wider mb-0.5">Call Us</div>
                      <div className="text-slate-900 font-bold text-base">+91 91191 69822</div>
                      <div className="text-xs text-slate-500">Mon-Sat from 9am to 8pm</div>
                    </div>
                  </a>

                  <a href="mailto:support@hotelmind.in" className="flex items-start gap-4 p-4 rounded-2xl bg-orange-50/50 hover:bg-orange-50 transition-colors group">
                    <div className="w-12 h-12 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                      <Mail size={20} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-orange-600 uppercase tracking-wider mb-0.5">Email Us</div>
                      <div className="text-slate-900 font-bold text-base">support@hotelmind.in</div>
                      <div className="text-xs text-slate-500">We reply within 24 hours</div>
                    </div>
                  </a>

                  <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-md">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">Head Office</div>
                      <div className="text-slate-900 font-bold text-base">HotelMind Tech Hub</div>
                      <div className="text-xs text-slate-500">Jaipur & New Delhi, India</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Perks Badge */}
              <div className="bg-gradient-to-br from-purple-600 to-indigo-700 text-white rounded-[2rem] p-6 shadow-xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    <Sparkles size={20} />
                  </div>
                  <h4 className="font-bold text-lg">Why choose HotelMind?</h4>
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-purple-100 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-orange-400 shrink-0" /> Free 14-day trial, no credit card required
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-orange-400 shrink-0" /> Free setup & staff training session
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-orange-400 shrink-0" /> Dedicated 24/7 priority customer support
                  </li>
                </ul>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7 bg-white rounded-[2rem] p-8 sm:p-10 shadow-[0_15px_50px_rgba(0,0,0,0.08)] border border-slate-100">
              <h3 className="text-2xl font-bold text-slate-900 mb-2 tracking-tight">Send Us a Message</h3>
              <p className="text-sm text-slate-500 mb-8 font-medium">Fill out the form below and our team will get back to you with custom details.</p>

              {formSubmitted ? (
                <div className="py-12 px-6 text-center bg-green-50 border border-green-200 rounded-2xl space-y-4 animate-in fade-in">
                  <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg">
                    <CheckCircle2 size={36} />
                  </div>
                  <h4 className="text-2xl font-bold text-slate-900">Message Sent Successfully!</h4>
                  <p className="text-slate-600 text-sm max-w-md mx-auto font-medium">
                    Thank you for reaching out to HotelMind. Our team will contact you shortly on your provided phone number / email.
                  </p>
                  <button 
                    onClick={() => setFormSubmitted(false)}
                    className="mt-4 px-6 py-2.5 bg-slate-900 text-white rounded-full text-xs font-bold hover:bg-slate-800 transition-colors"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-5" noValidate>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Your Name *</label>
                      <input 
                        type="text" 
                        value={contactForm.name}
                        onChange={(e) => {
                          const cleanName = e.target.value.replace(/[^a-zA-Z\s]/g, "").slice(0, 50);
                          setContactForm({ ...contactForm, name: cleanName });
                          if (formErrors.name) setFormErrors({ ...formErrors, name: undefined });
                        }}
                        onBlur={() => {
                          const trimmed = contactForm.name.trim();
                          if (!trimmed) {
                            setFormErrors(prev => ({ ...prev, name: "Your name is required" }));
                          } else if (!/^[a-zA-Z\s]+$/.test(trimmed)) {
                            setFormErrors(prev => ({ ...prev, name: "Name cannot contain numbers or special characters" }));
                          } else if (trimmed.length < 2) {
                            setFormErrors(prev => ({ ...prev, name: "Name must be at least 2 characters" }));
                          }
                        }}
                        placeholder="John Doe"
                        className={cn(
                          "w-full px-4 py-3.5 rounded-xl border outline-none text-sm text-slate-900 placeholder:text-slate-400 font-medium transition-all",
                          formErrors.name 
                            ? "border-red-500 ring-2 ring-red-100 bg-red-50/20" 
                            : "border-slate-200 focus:border-purple-600 focus:ring-2 focus:ring-purple-100"
                        )}
                      />
                      {formErrors.name && (
                        <p className="text-xs text-red-500 font-semibold mt-1.5 animate-in fade-in">{formErrors.name}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Phone Number *</label>
                      <input 
                        type="tel" 
                        maxLength={10}
                        value={contactForm.phone}
                        onChange={(e) => {
                          const cleanPhone = e.target.value.replace(/\D/g, "").slice(0, 10);
                          setContactForm({ ...contactForm, phone: cleanPhone });
                          if (formErrors.phone) setFormErrors({ ...formErrors, phone: undefined });
                        }}
                        onBlur={() => {
                          const trimmed = contactForm.phone.trim();
                          if (!trimmed) {
                            setFormErrors(prev => ({ ...prev, phone: "Phone number is required" }));
                          } else if (!/^\d{10}$/.test(trimmed)) {
                            setFormErrors(prev => ({ ...prev, phone: "Phone number must be exactly 10 digits" }));
                          }
                        }}
                        placeholder="9876543210"
                        className={cn(
                          "w-full px-4 py-3.5 rounded-xl border outline-none text-sm text-slate-900 placeholder:text-slate-400 font-medium transition-all",
                          formErrors.phone 
                            ? "border-red-500 ring-2 ring-red-100 bg-red-50/20" 
                            : "border-slate-200 focus:border-purple-600 focus:ring-2 focus:ring-purple-100"
                        )}
                      />
                      {formErrors.phone && (
                        <p className="text-xs text-red-500 font-semibold mt-1.5 animate-in fade-in">{formErrors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Email Address *</label>
                      <input 
                        type="email" 
                        value={contactForm.email}
                        onChange={(e) => {
                          setContactForm({ ...contactForm, email: e.target.value });
                          if (formErrors.email) setFormErrors({ ...formErrors, email: undefined });
                        }}
                        onBlur={() => {
                          const trimmed = contactForm.email.trim();
                          if (!trimmed) {
                            setFormErrors(prev => ({ ...prev, email: "Email address is required" }));
                          } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
                            setFormErrors(prev => ({ ...prev, email: "Please enter a valid email address" }));
                          }
                        }}
                        placeholder="john@example.com"
                        className={cn(
                          "w-full px-4 py-3.5 rounded-xl border outline-none text-sm text-slate-900 placeholder:text-slate-400 font-medium transition-all",
                          formErrors.email 
                            ? "border-red-500 ring-2 ring-red-100 bg-red-50/20" 
                            : "border-slate-200 focus:border-purple-600 focus:ring-2 focus:ring-purple-100"
                        )}
                      />
                      {formErrors.email && (
                        <p className="text-xs text-red-500 font-semibold mt-1.5 animate-in fade-in">{formErrors.email}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Business Type</label>
                      <select 
                        value={contactForm.businessType}
                        onChange={(e) => setContactForm({ ...contactForm, businessType: e.target.value })}
                        className="w-full px-4 py-3.5 rounded-xl border border-slate-200 focus:border-purple-600 focus:ring-2 focus:ring-purple-100 outline-none text-sm text-slate-900 font-medium bg-white transition-all"
                      >
                        <option value="hotel">Hotel / Resort</option>
                        <option value="restaurant">Restaurant / Cafe</option>
                        <option value="chain">Multi-Property Chain</option>
                        <option value="other">Other Hospitality</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Your Message / Requirements</label>
                    <textarea 
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Tell us about your property size, requirements, or any specific questions..."
                      className="w-full px-4 py-3.5 rounded-xl border border-slate-200 focus:border-purple-600 focus:ring-2 focus:ring-purple-100 outline-none text-sm text-slate-900 placeholder:text-slate-400 font-medium transition-all resize-none"
                    ></textarea>
                  </div>

                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-700 hover:to-orange-600 text-white font-bold text-base shadow-[0_10px_25px_rgba(147,51,234,0.3)] hover:shadow-[0_15px_35px_rgba(147,51,234,0.4)] transition-all flex items-center justify-center gap-2 group"
                  >
                    {isSubmitting ? (
                      <span>Sending...</span>
                    ) : (
                      <>
                        <span>Submit Request</span>
                        <Send size={18} className="group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#111827] text-slate-300 pt-16 pb-8 px-4 sm:px-6">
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
              <li><a href="#modules" onClick={(e) => scrollToSection(e, 'modules')} className="hover:text-white transition-colors cursor-pointer">Features</a></li>
              <li><a href="#modules" onClick={(e) => scrollToSection(e, 'modules')} className="hover:text-white transition-colors cursor-pointer">Modules</a></li>
              <li><a href="#pricing" onClick={(e) => scrollToSection(e, 'pricing')} className="hover:text-white transition-colors cursor-pointer">Pricing</a></li>
              <li><button onClick={() => selectExploreTopic('integrations')} className="hover:text-white transition-colors text-left cursor-pointer">Integrations</button></li>
              <li><button onClick={() => selectExploreTopic('updates')} className="hover:text-white transition-colors text-left cursor-pointer">Updates</button></li>
            </ul>
          </div>
          
          <div className="col-span-1">
            <h4 className="font-bold text-white mb-4 text-sm">Solutions</h4>
            <ul className="space-y-3 text-xs font-medium text-slate-400">
              <li><button onClick={() => selectExploreTopic('forHotels')} className="hover:text-white transition-colors text-left cursor-pointer">For Hotels</button></li>
              <li><button onClick={() => selectExploreTopic('forRestaurants')} className="hover:text-white transition-colors text-left cursor-pointer">For Restaurants</button></li>
              <li><button onClick={() => selectExploreTopic('forChains')} className="hover:text-white transition-colors text-left cursor-pointer">For Chains</button></li>
              <li><button onClick={() => selectExploreTopic('forBanquets')} className="hover:text-white transition-colors text-left cursor-pointer">For Banquets</button></li>
              <li><button onClick={() => selectExploreTopic('forCloudKitchens')} className="hover:text-white transition-colors text-left cursor-pointer">For Cloud Kitchens</button></li>
            </ul>
          </div>

          <div className="col-span-1">
            <h4 className="font-bold text-white mb-4 text-sm">Company</h4>
            <ul className="space-y-3 text-xs font-medium text-slate-400">
              <li><a href="#about" onClick={(e) => scrollToSection(e, 'about')} className="hover:text-white transition-colors cursor-pointer">About Us</a></li>
              <li><button onClick={() => selectExploreTopic('careers')} className="hover:text-white transition-colors text-left cursor-pointer">Careers</button></li>
              <li><button onClick={() => selectExploreTopic('blog')} className="hover:text-white transition-colors text-left cursor-pointer">Blog</button></li>
              <li><button onClick={() => selectExploreTopic('partners')} className="hover:text-white transition-colors text-left cursor-pointer">Partners</button></li>
              <li><a href="#contact" onClick={(e) => scrollToSection(e, 'contact')} className="hover:text-white transition-colors cursor-pointer">Contact Us</a></li>
            </ul>
          </div>
          
          <div className="col-span-1">
            <h4 className="font-bold text-white mb-4 text-sm">Resources</h4>
            <ul className="space-y-3 text-xs font-medium text-slate-400">
              <li><button onClick={() => selectExploreTopic('helpCenter')} className="hover:text-white transition-colors text-left cursor-pointer">Help Center</button></li>
              <li><button onClick={() => selectExploreTopic('documentation')} className="hover:text-white transition-colors text-left cursor-pointer">Documentation</button></li>
              <li><button onClick={() => selectExploreTopic('guides')} className="hover:text-white transition-colors text-left cursor-pointer">Guides</button></li>
              <li><button onClick={() => selectExploreTopic('caseStudies')} className="hover:text-white transition-colors text-left cursor-pointer">Case Studies</button></li>
              <li><button onClick={() => selectExploreTopic('webinars')} className="hover:text-white transition-colors text-left cursor-pointer">Webinars</button></li>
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
            <button onClick={() => selectExploreTopic('privacy')} className="hover:text-white transition-colors cursor-pointer">Privacy Policy</button>
            <button onClick={() => selectExploreTopic('terms')} className="hover:text-white transition-colors cursor-pointer">Terms of Service</button>
            <button onClick={() => selectExploreTopic('refund')} className="hover:text-white transition-colors cursor-pointer">Refund Policy</button>
            <button onClick={() => selectExploreTopic('security')} className="hover:text-white transition-colors cursor-pointer">Security</button>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Globe size={12} /> English (IN)
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
