import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowRight, 
  Sparkles, 
  Users, 
  CreditCard, 
  CheckCircle2, 
  Check, 
  UserPlus, 
  Smartphone, 
  Bell, 
  Star,
  Quote,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  HelpCircle,
  Search,
  X
} from 'lucide-react';
import ClientBooking from './ClientBooking';

function SlowCounter({ value, duration = 3000 }: { value: number, duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationId: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const progressPercent = Math.min(progress / duration, 1);
      
      // Smooth deceleration
      const easeOutQuad = (t: number) => t * (2 - t);
      const easedProgress = easeOutQuad(progressPercent);
      
      setCount(Math.floor(easedProgress * value));

      if (progress < duration) {
        animationId = requestAnimationFrame(animate);
      } else {
        setCount(value);
      }
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [value, duration]);

  return <span>{count.toLocaleString()}</span>;
}

const PROMO_THEMES = [
  {
    label: 'Bloom Salon Theme',
    slug: 'bloom-hair-spa',
    themeColor: 'from-violet-50 via-fuchsia-50/40 to-indigo-50/30 border-violet-100',
    accentColor: 'violet',
    business_name: 'Genevieve Bloom Salon',
    tagline: 'Pamper yourself with premium hair design and botanical skincare treatment.',
    currency: 'GBP',
    id: 'salon',
    services: [
      { id: 'srv-bloom1', name: 'Deep Tissue Botanical Hair Treatment', durationMin: 60, price: 95, description: 'Deep tissue botanical and natural scalp hydration treatment.', icon: 'Sparkles' },
      { id: 'srv-bloom2', name: 'Artisanal Balayage & Blow Dry', durationMin: 120, price: 185, description: 'Hand-crafted color transition painted by Chloe Bennett.', icon: 'Sparkles' },
      { id: 'srv-bloom3', name: 'Organic HydraFacial Treatment', durationMin: 60, price: 110, description: 'Anti-aging skin exfoliation with organic cucumber infusions.', icon: 'Heart' },
      { id: 'srv-bloom4', name: 'Classic Gel Mani-Pedi Session', durationMin: 45, price: 65, description: 'Cuticle detail and long-lasting premium gel shellac.', icon: 'Wind' },
      { id: 'srv-bloom5', name: 'Botanical Aromatherapy Massage', durationMin: 60, price: 95, description: 'Relaxing full body pressure points with lavender oils.', icon: 'Heart' }
    ],
    staff: [
      { id: 'st-chloe', name: 'Chloe Bennett', role: 'Master Colorist', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face', rating: 4.9, availableDays: [1,2,3,4,5], workHours: { start: '09:00', end: '17:00' } },
      { id: 'st-ethan', name: 'Ethan Brooks', role: 'Nails & Hair Specialist', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face', rating: 4.8, availableDays: [1,2,3,4,5], workHours: { start: '09:00', end: '17:00' } }
    ],
  },
  {
    label: 'Zenith Tutor Skin',
    slug: 'zenith-tutor',
    themeColor: 'from-indigo-50 via-blue-50/40 to-violet-50/30 border-indigo-150',
    accentColor: 'indigo',
    business_name: 'Zenith Academic Academy',
    tagline: 'Unleash understanding with high-scoring specialist tutors for STEM and test preparations.',
    currency: 'GBP',
    id: 'tutor',
    services: [
      { id: 'srv-tutor1', name: 'Advanced SAT/ACT Mathematics Coaching', durationMin: 60, price: 85, description: 'Algebraic manipulation, statistics matrices, and speed response strategy.', icon: 'Binary' },
      { id: 'srv-tutor2', name: 'College Admissions Essay Coaching', durationMin: 60, price: 115, description: 'Rhetorical structure refinement, core narrative, and editorial flow.', icon: 'Sparkles' },
      { id: 'srv-tutor3', name: 'AP Chemistry & Physics Lab Mastery', durationMin: 90, price: 125, description: 'Thermodynamics formulations and mechanical physics diagnostics.', icon: 'Binary' },
      { id: 'srv-tutor4', name: 'High School Biology & Genetics Deep-Dive', durationMin: 60, price: 75, description: 'DNA replication charts and carbon cycle cellular respiration reviews.', icon: 'Activity' },
      { id: 'srv-tutor5', name: 'Academic Writing & Rhetoric Coaching', durationMin: 60, price: 80, description: 'Developing strong thesis statements and structuring critical analyses.', icon: 'Compass' }
    ],
    staff: [
      { id: 'st-alistair', name: 'Prof. Alistair Ross', role: 'Senior Math & Physics Lead', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face', rating: 4.95, availableDays: [1,2,3,4,5], workHours: { start: '09:00', end: '17:00' } },
      { id: 'st-emily', name: 'Emily Ramirez, MFA', role: 'College Essay Consultant', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face', rating: 4.88, availableDays: [1,2,3,4,5], workHours: { start: '09:00', end: '17:00' } }
    ]
  },
  {
    label: 'CarePoint Medical',
    slug: 'carepoint-medical',
    themeColor: 'from-sky-50 via-cyan-50/50 to-blue-50/30 border-sky-100',
    accentColor: 'sky',
    business_name: 'CarePoint Preventive Wellness',
    tagline: 'Expert nurse-practitioner consultations, customized IV infusions, and post-op care.',
    currency: 'GBP',
    id: 'nurse',
    services: [
      { id: 'srv-nurse1', name: 'Premium Hydration & Vitamin IV Infusion', durationMin: 45, price: 180, description: 'Electrolytes enriched with high-dose Vitamin C as well as complex minerals.', icon: 'Activity' },
      { id: 'srv-nurse2', name: 'Complete Health Risk & Wellness Assessment', durationMin: 60, price: 140, description: 'Cardiovascular assessment and clinical vitals screening.', icon: 'Activity' },
      { id: 'srv-nurse3', name: 'Pediatric Growth & Wellness Counseling', durationMin: 45, price: 110, description: 'Milestone tracking and balanced nutrition planning.', icon: 'Heart' },
      { id: 'srv-nurse4', name: 'Comprehensive Post-Operative Check', durationMin: 75, price: 195, description: 'Clinical suture analysis and customized pain management protocols.', icon: 'Activity' },
      { id: 'srv-nurse5', name: 'Therapeutic B12 Booster Shot', durationMin: 15, price: 45, description: 'Intramuscular vitamin booster to support baseline energy reserves.', icon: 'Activity' }
    ],
    staff: [
      { id: 'st-evelyn', name: 'Nurse Evelyn Gray, RN', role: 'Advanced Infusionist & Wellness Caretaker', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face', rating: 4.95, availableDays: [1,2,3,4,5], workHours: { start: '09:00', end: '17:00' } },
      { id: 'st-david', name: 'David Chen, FNP-C', role: 'Family Nurse Practitioner', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face', rating: 4.9, availableDays: [1,2,3,4,5], workHours: { start: '09:00', end: '17:00' } }
    ]
  },
  {
    label: 'Apex Fitness Studio',
    slug: 'apex-fitness-studio',
    themeColor: 'from-teal-50 via-cyan-50/50 to-emerald-50/30 border-teal-100',
    accentColor: 'teal',
    business_name: 'Apex Excellence Clinic',
    tagline: 'High-performance cellular training, targeted metabolic conditioning, and personal design.',
    currency: 'GBP',
    id: 'coach',
    services: [
      { id: 'srv-zenith1', name: 'Elite Personal Fitness Assessment', durationMin: 90, price: 250, description: 'Body composition benchmarks, biomechanical movement tracking, with customized performance mapping.', icon: 'Activity' },
      { id: 'srv-zenith2', name: '1-on-1 High-Performance Coaching', durationMin: 60, price: 150, description: 'Intensive strength conditioning paired with high-lactate endurance reps.', icon: 'Activity' },
      { id: 'srv-zenith3', name: 'Startup Pitch & Funding Review', durationMin: 75, price: 210, description: 'Strategic advisory planning for athletic club owners and franchises.', icon: 'Compass' },
      { id: 'srv-zenith4', name: 'High-Performance Team Workshop', durationMin: 120, price: 350, description: 'Coordinated crew biomechanics and sports psychological team building.', icon: 'Compass' },
      { id: 'srv-zenith5', name: 'Strategic Career Exit & Pivot Session', durationMin: 60, price: 180, description: 'Life design and transition strategy for professional retiring athletes.', icon: 'Compass' }
    ],
    staff: [
      { id: 'st-marcus', name: 'Marcus Vance', role: 'Principal Performance Coach', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face', rating: 4.92, availableDays: [1,2,3,4,5], workHours: { start: '09:00', end: '17:00' } },
      { id: 'st-sarah', name: 'Dr. Sarah Jenkins', role: 'Cognitive Performance Lead', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face', rating: 4.96, availableDays: [1,2,3,4,5], workHours: { start: '09:00', end: '17:00' } }
    ]
  }
];

const FAQ_ITEMS = [
  {
    question: "How long does it take for a new business brand to onboard and accept live payments?",
    answer: "Under 5 minutes. After instant registration, you can customize your business detail defaults, add services and specialists, and deploy a responsive page. You select an industry skin (such as Bloom, Zenith, CarePoint, Apex, or Vanguard) to match your custom feel.",
    category: "Getting Started"
  },
  {
    question: "Do our clients need to create accounts or download an app to book?",
    answer: "No. Your public tenant portal provides a completely frictionless, browser-based booking experience. Customers book directly by selecting virtual sessions, choose a preferred expert, and checkout with synthetic credit cards. No sign-up required.",
    category: "Getting Started"
  },
  {
    question: "Are there any hidden setups or processing fees with Stripe Connect?",
    answer: "None at all. Creating your onboarding portal and interactive booking page is completely free and requires zero initial payment setup. We charge a flat, humble 3% processing fee only on completed customer payments. Directly routed transfers arrive in your Stripe Connect balance in real-time.",
    category: "Payments & Billing"
  },
  {
    question: "How does the synchronized scheduling engine handle concurrent bookings?",
    answer: "Our multi-tenant scheduling engine executes real-time transactional conflict resolution. When a customer confirms a slot, the system locks that specific window across all micro-services, preventing double bookings instantly. Calendar sync updates seamlessly inside your Provider Dashboard so you're always aligned.",
    category: "Scheduling & Reminders"
  },
  {
    question: "How are automated booking confirmations and reminder triggers dispatched?",
    answer: "Every successful payment processes an automated email/SMS receipt to clients immediately. The built-in reminder workspace runs a background cron scheduler that scans and dispatches email/SMS reminders (e.g. 24-hour triggers) so clients never miss appointments.",
    category: "Scheduling & Reminders"
  }
];

interface SaaSLandingPageProps {
  onStartFreeTrial: () => void;
  onSeeLiveDemo: () => void;
}

export default function SaaSLandingPage({ onStartFreeTrial, onSeeLiveDemo }: SaaSLandingPageProps) {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annually'>('monthly');
  const [activeThemeIndex, setActiveThemeIndex] = useState(0);
  const [mockAppointments, setMockAppointments] = useState<any[]>([]);
  const [openFaqQuestion, setOpenFaqQuestion] = useState<string | null>(null);
  const [selectedFaqCategory, setSelectedFaqCategory] = useState<string>('All');
  const [faqSearchQuery, setFaqSearchQuery] = useState('');

  // Pricing Tiers with dynamic monthly/annual price calculators
  const pricingTiers = [
    {
      name: "Starter",
      priceMonthly: 19,
      priceAnnually: 15,
      description: "Ideal for solo professionals & practitioners launched in minutes.",
      features: [
        "1 Staff Specialist Account",
        "3 Core Managed Services",
        "Branded Booking Link Subdomain",
        "Stripe Secure Payments",
        "Standard Email Confirmations",
        "Full Mobile Response UI"
      ],
      popular: false,
      ctaText: "Start Starter Trial"
    },
    {
      name: "Pro",
      priceMonthly: 49,
      priceAnnually: 39,
      description: "Perfect for growing teams, boutiques and local service studios.",
      features: [
        "5 Active Staff Specialist Seats",
        "Unlimited Managed Services",
        "All 5 Premium Vibe Themes",
        "Stripe split payment setup",
        "Instant Email & SMS Dispatchers",
        "Custom domain forwarding rules",
        "Advanced historical payment registers",
        "Automated booking reminder presets"
      ],
      popular: true,
      ctaText: "Start Pro Trial"
    },
    {
      name: "Agency",
      priceMonthly: 99,
      priceAnnually: 79,
      description: "Designed for premium multi-location centers & massive fleets.",
      features: [
        "Unlimited Staff Specialists",
        "Unlimited Managed Services",
        "All 5 Premium Vibe Themes",
        "Direct API Integration tools",
        "Priority Onboarding Specialist",
        "Premium SLA support response",
        "White-labeled booking checkout",
        "Multi-location calendar maps"
      ],
      popular: false,
      ctaText: "Start Agency Trial"
    }
  ];

  // Steps configuration (How it works section)
  const stepsList = [
    {
      step: "01",
      title: "Sign up",
      description: "Create your host account in under 60 seconds. Customize your unique reservation URL link.",
      icon: UserPlus,
      color: "border-blue-500/25 text-blue-400 bg-blue-500/10"
    },
    {
      step: "02",
      title: "Add your services & staff",
      description: "Setup duration details, pricing tiers, and professional staff schedules with simple custom checklists.",
      icon: Sparkles,
      color: "border-amber-500/25 text-amber-400 bg-amber-500/10"
    },
    {
      step: "03",
      title: "Go live and get paid",
      description: "Share your page link across marketing profiles. Start taking secure automatic customer deposits straight into Stripe.",
      icon: CreditCard,
      color: "border-emerald-500/25 text-emerald-400 bg-emerald-500/10"
    }
  ];

  // Features Grid Items
  const featuresList = [
    {
      title: "Branded Booking Page",
      description: "Deliver a polished, presentation-grade booking experience tailored to match your specific corporate identity.",
      icon: Sparkles,
      accent: "blue"
    },
    {
      title: "Staff & Service Management",
      description: "Schedule multiple teammates, manage distinct active timeslots, and cross-map capabilities dynamically.",
      icon: Users,
      accent: "gold"
    },
    {
      title: "Direct Payments via Stripe",
      description: "Process deposits or full invoices directly during the selection timeline. Safe, direct payouts with absolute clarity.",
      icon: CreditCard,
      accent: "emerald"
    },
    {
      title: "5 Beautiful Themes",
      description: "Instantly cycle skins including Bloom, Zenith, CarePoint, Apex, and Vanguard to instantly match your industry feel.",
      icon: Sparkles,
      accent: "gold"
    },
    {
      title: "Instant Confirmation",
      description: "Real-time trigger alerts are sent to users and specialists. Keep schedule adherence clean and eliminate forgotten slots.",
      icon: Clock,
      accent: "blue"
    },
    {
      title: "Works on Mobile",
      description: "Strict touch-first responsiveness optimized for iOS and Android web views so guests can reserve on the go.",
      icon: Smartphone,
      accent: "blue"
    }
  ];

  // Customer Reviews / Testimonials
  const testimonials = [
    {
      name: "Elena Vance",
      role: "Founder & Creative Lead",
      businessName: "Bloom Hair Lounge",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face",
      quote: "Managing 4 stylist desks used to be a logistical nightmare of overlapping calendars and manual reminders. Evergreen Scheduling Hub worked right out of the box. Our clients constantly comment on how beautiful our checkout looks!"
    },
    {
      name: "Dr. Marcus Thorne",
      role: "Physical Therapist & Director",
      businessName: "Thorne Wellness Clinic",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      quote: "Patients expect ultra-simple and professional mobile booking. Being able to choose the CarePoint theme and instantly setup Stripe deposits has revolutionized our rehabilitation studio and reduced scheduling friction entirely."
    },
    {
      name: "Jordan Apex",
      role: "Elite Fitness Coach",
      businessName: "Apex Kinetics",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face",
      quote: "With Vanguard's dark mode scheduling and automated reminder triggers, I have reduced clinic no-shows to flat zero. Paid bookings land directly in my physical bank account. Unbelievably streamlined flow!"
    }
  ];

  // Helper calculation for annual discount display
  const calculatePrice = (tier: typeof pricingTiers[0]) => {
    return billingPeriod === 'monthly' ? tier.priceMonthly : tier.priceAnnually;
  };

  return (
    <div className="bg-[#030712] text-white min-h-screen relative overflow-x-hidden font-sans">
      
      {/* Dynamic Background Glows and Grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(59,130,246,0.06),rgba(0,0,0,0))] pointer-events-none" />
      <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[500px] h-[500px] bg-amber-500/5 rounded-full filter blur-[150px] pointer-events-none" />

      {/* Cyber Grid Lines overlay for premium tech look */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 space-y-32 relative z-10 py-16 sm:py-24">
        
        {/* ==========================================================================
            1. HERO SECTION (Stunning layout, vibrant visual badges & glow)
            ========================================================================== */}
        <section id="hero" className="text-center max-w-4xl mx-auto space-y-12">
          
          {/* Dynamic Entrance Badge */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 text-xs text-blue-300 font-extrabold tracking-wider uppercase shadow-[0_0_15px_rgba(59,130,246,0.15)] mx-auto"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 rotate-12 animate-pulse" />
            <span className="font-mono text-blue-400">NOW GUESTING SERIES V2.0</span>
            <span className="text-blue-500/40">•</span>
            <span className="text-amber-400 font-sans tracking-wide">Multi-Theme Sandbox Ready</span>
          </motion.div>

          <div className="space-y-6">
            {/* Headline with dynamic glowing gold and electric blue accents */}
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-4xl sm:text-6xl md:text-7xl font-sans tracking-tight leading-none font-bold"
            >
              Your Own Booking System. <br />
              <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-amber-400 bg-clip-text text-transparent filter drop-shadow-[0_2px_15px_rgba(59,130,246,0.25)]">
                Live in 5 Minutes.
              </span>
            </motion.h1>

            {/* Subtext description */}
            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="text-md sm:text-xl text-slate-350 max-w-2xl mx-auto leading-relaxed font-sans text-neutral-350"
            >
              Branded booking pages, staff management and direct payments — all in one platform.
            </motion.p>
          </div>

          {/* Combined primary CTA trigger actions */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="flex flex-col sm:flex-row justify-center items-center gap-4.5 pt-4 max-w-md mx-auto"
          >
            <button
              onClick={onStartFreeTrial}
              className="w-full sm:w-auto px-8 py-4.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm rounded-2xl shadow-[0_0_25px_rgba(59,130,246,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer border border-blue-400 hover:translate-y-[-2px] uppercase tracking-wider"
              id="hero-cta-trial"
            >
              Start Free Trial <ArrowRight className="w-4 h-4 text-amber-300 stroke-[3]" />
            </button>

            <button
              onClick={onSeeLiveDemo}
              className="w-full sm:w-auto px-8 py-4.5 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer border border-white/15 hover:border-blue-400/50 hover:translate-y-[-2px]"
              id="hero-cta-demo"
            >
              <span>See Live Demo</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
            </button>
          </motion.div>

          {/* Animated Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-10 max-w-2xl mx-auto p-5 rounded-2xl bg-[#0a1628] border border-blue-500/20 shadow-lg flex flex-col sm:flex-row justify-around items-center gap-4 text-center"
          >
            <div className="flex flex-col items-center">
              <span className="text-[#f0a500] font-black text-2xl tracking-tight">
                <SlowCounter value={1247} />
              </span>
              <span className="text-slate-200 font-bold text-[11px] uppercase tracking-wider mt-1">Businesses Active</span>
            </div>
            
            <div className="hidden sm:block w-[1px] h-8 bg-blue-500/20" />

            <div className="flex flex-col items-center">
              <span className="text-[#f0a500] font-black text-2xl tracking-tight">
                <SlowCounter value={24891} />
              </span>
              <span className="text-slate-200 font-bold text-[11px] uppercase tracking-wider mt-1">Bookings Made</span>
            </div>

            <div className="hidden sm:block w-[1px] h-8 bg-blue-500/20" />

            <div className="flex flex-col items-center">
              <span className="text-[#f0a500] font-black text-2xl tracking-tight">
                £<SlowCounter value={0} />
              </span>
              <span className="text-slate-200 font-bold text-[11px] uppercase tracking-wider mt-1">to Get Started</span>
            </div>
          </motion.div>

          {/* Interactive UI Mockup Showcase of Evergreen Scheduling Hub */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="pt-10 max-w-5xl mx-auto"
          >
            <div className="relative rounded-3xl border border-white/10 bg-slate-900/60 p-2.5 shadow-[0_0_50px_rgba(59,130,246,0.12)] backdrop-blur-md">
              <div className="absolute top-[-1px] left-[15%] right-[15%] h-[1.5px] bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
              <div className="absolute top-[-1px] left-[60%] right-[30%] h-[1.5px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
              
              {/* Fake Chrome window chrome accents */}
              <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 text-[10px] text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400/80 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/80 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400/80 inline-block" />
                </div>
                <div className="bg-black/45 rounded-md px-6 py-1 select-none font-mono tracking-wide text-blue-400 max-w-xs truncate text-[11px]">
                  {PROMO_THEMES[activeThemeIndex].slug}.bookinghub.com
                </div>
                <div className="w-10" />
              </div>

              {/* Mockup screen mockup container */}
              <div className="bg-[#0b1329] rounded-2xl overflow-hidden p-6 text-left grid grid-cols-1 md:grid-cols-4 gap-6 text-xs text-neutral-300">
                
                {/* Left Mini Panel */}
                <div className="space-y-4 bg-neutral-900/40 p-4 rounded-xl border border-white/5 col-span-1">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block font-mono text-center md:text-left">Theme Swapper</span>
                  <div className="grid grid-cols-2 md:grid-cols-1 gap-2 font-semibold">
                    <div className="p-2 bg-blue-500/10 border border-blue-400/20 rounded-lg text-blue-300 flex items-center justify-between col-span-2 md:col-span-1">
                      <span className="font-mono text-[10px]">PREVIEW SANDBOX</span>
                      <span className="text-[9px] bg-blue-500 text-white px-1.5 py-0.5 rounded font-bold animate-pulse">LIVE</span>
                    </div>
                    {PROMO_THEMES.map((themeItem, idx) => {
                      const isActive = activeThemeIndex === idx;
                      return (
                        <button
                          key={idx}
                          id={`theme-btn-${idx}`}
                          onClick={() => {
                            setActiveThemeIndex(idx);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl text-xs transition-all cursor-pointer block font-sans tracking-wide pointer-events-auto z-20 ${
                            isActive 
                              ? 'bg-blue-600/30 border border-blue-500/40 text-blue-200 font-bold shadow-[0_0_15px_rgba(59,130,246,0.15)] scale-[1.02]' 
                              : 'bg-white/5 border border-transparent text-slate-400 hover:text-white hover:bg-white/10 hover:translate-x-0.5'
                          }`}
                        >
                          {themeItem.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Interactive Mock details - embeds functional preview */}
                <div className="col-span-1 md:col-span-3 space-y-5 bg-black/20 p-5 rounded-2xl border border-white/5 max-h-[600px] overflow-y-auto custom-scrollbar relative">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/5 pb-3">
                    <div>
                      <h4 className="text-sm font-sans font-extrabold text-white tracking-tight flex items-center gap-1.5 leading-none">
                        <span>{PROMO_THEMES[activeThemeIndex].business_name}</span>
                        <span className="px-2 py-0.5 rounded-full text-[9px] bg-amber-400/15 text-amber-300 border border-amber-400/25 uppercase font-mono tracking-wider font-extrabold">Active Skin Profile</span>
                      </h4>
                      <p className="text-[10px] text-slate-450 text-neutral-400 mt-1 uppercase tracking-wide font-mono">
                        Theme Mode: {PROMO_THEMES[activeThemeIndex].id.toUpperCase()} • Connect Status: Linked
                      </p>
                    </div>
                    <button 
                      onClick={() => {
                        window.open(`/book/${PROMO_THEMES[activeThemeIndex].slug}`, '_blank');
                      }}
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider select-none shadow-[0_2px_10px_rgba(59,130,246,0.25)] pointer-events-auto flex items-center gap-1 hover:translate-y-[-1px] transition-all"
                    >
                      Open Demo Page <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Fully playable embedded scheduling deck! */}
                  <div className="pointer-events-auto p-1 bg-neutral-900/40 rounded-2xl border border-white/5 overflow-hidden">
                    <ClientBooking
                      key={PROMO_THEMES[activeThemeIndex].id}
                      business={{
                        id: PROMO_THEMES[activeThemeIndex].id as any,
                        name: PROMO_THEMES[activeThemeIndex].business_name,
                        tagline: PROMO_THEMES[activeThemeIndex].tagline,
                        themeColor: PROMO_THEMES[activeThemeIndex].themeColor,
                        accentColor: PROMO_THEMES[activeThemeIndex].accentColor,
                        currency: PROMO_THEMES[activeThemeIndex].currency,
                        services: PROMO_THEMES[activeThemeIndex].services,
                        staff: PROMO_THEMES[activeThemeIndex].staff
                      }}
                      appointments={mockAppointments}
                      onAddAppointment={(appt) => {
                        setMockAppointments(prev => [...prev, appt]);
                      }}
                      onAddPayment={(payment) => {
                        console.log("Mock reservation secure checkout simulation received:", payment);
                      }}
                      activeIndustry={PROMO_THEMES[activeThemeIndex].id}
                    />
                  </div>
                </div>

              </div>
            </div>
          </motion.div>

        </section>

        {/* ==========================================================================
            2. HOW IT WORKS (Modern flow, customized numerical icons & vectors)
            ========================================================================== */}
        <section id="how-it-works" className="space-y-16 scroll-mt-24">
          <div className="text-center space-y-4">
            <span className="text-[11px] font-mono text-amber-400 font-bold uppercase tracking-widest bg-amber-400/15 px-3 py-1 rounded-md border border-amber-400/25">
              Launch Sequence
            </span>
            <h2 className="text-3xl sm:text-5xl font-sans font-black tracking-tight text-white leading-none">
              Setup Your System in 3 Direct Steps
            </h2>
            <p className="text-sm sm:text-md text-slate-400 max-w-xl mx-auto leading-relaxed">
              No technical expertise, setup scripts, or complex infrastructure deployments needed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            
            {/* Connection wire helper vectors for desktop screens */}
            <div className="absolute top-[25%] left-[25%] right-[25%] h-[1px] border-t border-dashed border-white/10 hidden md:block z-0" />

            {stepsList.map((stepItem, idx) => {
              const StepIcon = stepItem.icon;
              return (
                <div 
                  key={idx} 
                  className="bg-[#0b1329]/65 rounded-3xl border border-white/10 p-8 space-y-6 shadow-md hover:border-blue-500/40 hover:bg-slate-900/60 transition-all duration-300 relative group z-10"
                >
                  <div className="flex justify-between items-start">
                    <div className={`p-4 rounded-2xl border ${stepItem.color} transition-all duration-300 group-hover:scale-110`}>
                      <StepIcon className="w-6 h-6" />
                    </div>
                    <span className="text-4xl font-mono font-black tracking-tighter text-white/10 group-hover:text-blue-500/25 transition-colors">
                      {stepItem.step}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-white font-sans group-hover:text-blue-400 transition-colors">
                      {stepItem.title}
                    </h3>
                    <p className="text-xs text-slate-420 text-neutral-400 leading-relaxed font-sans">
                      {stepItem.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ==========================================================================
            3. FEATURES SECTION (6 Cards, subtle glowing color outlines & lift effect)
            ========================================================================== */}
        <section id="features" className="space-y-16 scroll-mt-24">
          <div className="text-center space-y-4">
            <span className="text-[11px] font-mono text-blue-400 bg-blue-500/10 border border-blue-400/20 px-3.5 py-1.5 rounded-full uppercase tracking-wider font-extrabold shadow-[0_0_15px_rgba(59,130,246,0.1)]">
              Core Capabilities
            </span>
            <h2 className="text-3xl sm:text-5xl font-sans font-black text-white tracking-tight leading-none">
              Supercharged SaaS Features Pack
            </h2>
            <p className="text-sm sm:text-md text-slate-400 max-w-xl mx-auto leading-relaxed">
              Every checkout module is optimized to drive client conversion rates while keeping your schedule clean.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6.5">
            {featuresList.map((feat, idx) => {
              const FeatIcon = feat.icon;
              return (
                <div 
                  key={idx}
                  className="bg-[#0b1329]/65 rounded-3xl border border-white/5 p-6.5 space-y-4.5 hover:bg-slate-900/60 hover:border-white/15 transition-all duration-300 group shadow-sm hover:scale-[1.02] hover:shadow-[0_10px_30px_rgba(59,130,246,0.06)]"
                >
                  <div className={`p-3.5 rounded-2xl w-fit transition-colors duration-300 ${
                    feat.accent === 'blue' 
                      ? 'bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20' 
                      : feat.accent === 'gold' 
                      ? 'bg-amber-500/10 text-amber-400 group-hover:bg-amber-500/20' 
                      : 'bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20'
                  }`}>
                    <FeatIcon className="w-5 h-5" />
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-md font-bold text-white font-sans tracking-tight group-hover:text-blue-300 transition-colors">
                      {feat.title}
                    </h3>
                    <p className="text-[12px] text-slate-400 leading-relaxed font-sans">
                      {feat.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>



        {/* ==========================================================================
            5. SOCIAL PROOF (3 Fake testimonials with high contrast stars)
            ========================================================================== */}
        <section id="social-proof" className="space-y-16 scroll-mt-24">
          <div className="text-center space-y-4">
            <span className="text-[11px] font-mono text-blue-400 bg-blue-500/10 border border-blue-400/25 px-3 px-1 rounded-md">
              Industry Commendations
            </span>
            <h2 className="text-3xl sm:text-5xl font-sans font-black tracking-tight text-white leading-none">
              Subscribed Studio Appraisals
            </h2>
            <p className="text-sm sm:text-md text-slate-400 max-w-xl mx-auto leading-relaxed">
              Discover how operators, fitness consultants, and clinical therapists manage schedules with extreme precision.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div 
                key={idx}
                className="bg-[#0b1329]/65 rounded-3xl border border-white/5 p-8 flex flex-col justify-between space-y-8 relative hover:border-white/15 transition-all duration-300"
              >
                <div className="space-y-4">
                  
                  {/* Star configurations */}
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: t.rating }).map((_, sIdx) => (
                      <Star key={sIdx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>

                  <p className="text-xs text-slate-300 font-sans leading-relaxed italic relative">
                    <Quote className="w-10 h-10 text-blue-500/10 absolute top-[-15px] left-[-15px] pointer-events-none" />
                    "{t.quote}"
                  </p>
                </div>

                {/* Sender card detail */}
                <div className="flex items-center gap-3.5 border-t border-white/5 pt-4">
                  <img 
                    src={t.avatar} 
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover border border-white/10"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h5 className="font-bold text-white text-xs tracking-tight">{t.name}</h5>
                    <p className="text-[10px] text-slate-450 text-neutral-400 font-mono">
                      {t.role} • <span className="text-amber-400">{t.businessName}</span>
                    </p>
                  </div>
                </div>

              </div>
            ))}
          </div>
        </section>

        {/* ==========================================================================
            5.5 FREQUENTLY ASKED QUESTIONS (Interactive Accordion list)
            ========================================================================== */}
        <section id="faq-section" className="space-y-12 scroll-mt-24 py-8 border-t border-white/5">
          {/* JSON-LD Schema Markup for Search Engine FAQ Discoverability */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": FAQ_ITEMS.map((item) => ({
                  "@type": "Question",
                  "name": item.question,
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": item.answer
                  }
                }))
              })
            }}
          />

          <div className="text-center space-y-4">
            <span className="text-[11px] font-mono text-blue-400 bg-blue-500/10 border border-blue-400/25 px-3 py-1 rounded-md">
              Answers & Insights
            </span>
            <h2 className="text-3xl sm:text-5xl font-sans font-black tracking-tight text-white leading-none">
              Frequently Asked Questions
            </h2>
            <p className="text-sm sm:text-md text-slate-400 max-w-xl mx-auto leading-relaxed">
              Find instant support regarding smart scheduling conflict resolution, transaction processing fees, and our rapid onboarding layout.
            </p>
          </div>

          {/* Category Quick Filter Pills */}
          <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto px-4">
            {['All', 'Getting Started', 'Payments & Billing', 'Scheduling & Reminders'].map((cat) => {
              const isActive = selectedFaqCategory === cat;
              const count = cat === 'All' 
                ? FAQ_ITEMS.length 
                : FAQ_ITEMS.filter(item => item.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedFaqCategory(cat);
                    setOpenFaqQuestion(null);
                  }}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-bold tracking-tight transition-all cursor-pointer pointer-events-auto border duration-200 flex items-center gap-1.5 ${
                    isActive 
                      ? 'bg-blue-600/20 border-blue-500/40 text-blue-300 shadow-[0_0_12px_rgba(59,130,246,0.15)]' 
                      : 'bg-[#0b1329]/40 border-white/5 text-slate-400 hover:text-white hover:border-white/10'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isActive ? 'bg-blue-500/30 text-blue-200' : 'bg-white/5 text-slate-500'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Search Bar */}
          <div className="max-w-xl mx-auto relative px-4 sm:px-0">
            <div className="relative flex items-center">
              <span className="absolute left-4 text-slate-400">
                <Search className="w-5 h-5 animate-pulse" />
              </span>
              <input
                type="text"
                placeholder="Search FAQs (e.g., Stripe, concurrency, pricing)..."
                value={faqSearchQuery}
                onChange={(e) => {
                  setFaqSearchQuery(e.target.value);
                  setOpenFaqQuestion(null);
                }}
                className="w-full pl-12 pr-12 py-3.5 bg-[#0b1329]/65 border border-white/5 rounded-2xl text-white placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all text-sm font-sans shadow-inner pointer-events-auto"
                id="faq-search-input"
              />
              {faqSearchQuery && (
                <button
                  onClick={() => {
                    setFaqSearchQuery('');
                    setOpenFaqQuestion(null);
                  }}
                  className="absolute right-4 p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer pointer-events-auto"
                  id="faq-search-clear"
                  title="Clear search"
                  aria-label="Clear search query"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {faqSearchQuery && (
              <div className="mt-3 text-xs text-slate-400 text-center font-mono">
                Found {FAQ_ITEMS.filter(item => {
                  const matchesCategory = selectedFaqCategory === 'All' || item.category === selectedFaqCategory;
                  const matchesSearch = item.question.toLowerCase().includes(faqSearchQuery.toLowerCase()) || 
                                        item.answer.toLowerCase().includes(faqSearchQuery.toLowerCase());
                  return matchesCategory && matchesSearch;
                }).length} results in current filter
              </div>
            )}
          </div>

          {(() => {
            const filteredFaqs = FAQ_ITEMS.filter(item => {
              const matchesCategory = selectedFaqCategory === 'All' || item.category === selectedFaqCategory;
              const matchesSearch = item.question.toLowerCase().includes(faqSearchQuery.toLowerCase()) || 
                                    item.answer.toLowerCase().includes(faqSearchQuery.toLowerCase());
              return matchesCategory && matchesSearch;
            });

            if (filteredFaqs.length === 0) {
              return (
                <div className="text-center py-12 px-6 rounded-2xl bg-[#0b1329]/30 border border-white/5 max-w-3xl mx-auto space-y-4">
                  <span className="inline-flex p-4 rounded-2xl bg-white/5 text-slate-500 border border-white/5 mx-auto">
                    <HelpCircle className="w-6 h-6" />
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="text-md font-bold text-white tracking-tight">No FAQs match your search</h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      No results for "{faqSearchQuery}" {selectedFaqCategory !== 'All' ? `in "${selectedFaqCategory}"` : ''}.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setFaqSearchQuery('');
                      setSelectedFaqCategory('All');
                      setOpenFaqQuestion(null);
                    }}
                    className="px-4 py-2 text-xs font-bold bg-white/5 hover:bg-white/10 text-blue-400 hover:text-blue-300 border border-white/5 rounded-xl transition-all cursor-pointer pointer-events-auto"
                  >
                    Reset Filters & View All
                  </button>
                </div>
              );
            }

            return (
              <div className="max-w-3xl mx-auto space-y-4">
                {filteredFaqs.map((item, idx) => {
                  const isOpen = openFaqQuestion === item.question;
                  return (
                    <div 
                      key={idx}
                      className="bg-[#0b1329]/65 rounded-2xl border border-white/5 overflow-hidden transition-all duration-300"
                    >
                      <button
                        onClick={() => setOpenFaqQuestion(isOpen ? null : item.question)}
                        className="w-full text-left p-5 sm:p-6 flex justify-between items-center gap-4 text-white hover:text-blue-300 transition-colors pointer-events-auto cursor-pointer"
                        aria-expanded={isOpen}
                        id={`faq-btn-${idx}`}
                      >
                        <div className="space-y-2 text-left">
                          <span className="inline-block text-[10px] font-mono tracking-wider bg-blue-500/10 border border-blue-400/20 px-2 py-0.5 rounded-md text-blue-400 font-bold">
                            {item.category}
                          </span>
                          <span className="block font-bold text-sm sm:text-base tracking-tight leading-snug">{item.question}</span>
                        </div>
                        <span className={`p-2 rounded-xl bg-white/5 border border-white/5 text-slate-400 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180 text-blue-400 border-blue-500/20' : ''}`}>
                          <ChevronDown className="w-4 h-4" />
                        </span>
                      </button>
                      
                      <div 
                        className={`transition-all duration-300 ease-in-out overflow-hidden ${
                          isOpen ? 'max-h-[300px] border-t border-white/5 opacity-100' : 'max-h-0 opacity-0'
                        }`}
                      >
                        <div className="p-5 sm:p-6 text-xs sm:text-sm text-slate-350 leading-relaxed font-sans bg-slate-950/20">
                          {item.answer}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </section>

        {/* ==========================================================================
            6. FINAL CTA BANNER (Vibrant Electric blue button & gold elements)
            ========================================================================== */}
        <section id="final-cta" className="relative rounded-3xl border border-blue-500/20 bg-linear-to-b from-[#0e1d3b] to-[#040813] p-12 text-center overflow-hidden">
          
          {/* Cybernetic circle overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.1)_0%,transparent_70%)] pointer-events-none" />
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />

          <div className="max-w-xl mx-auto space-y-8 relative z-10">
            <div className="space-y-4">
              <h2 className="text-3xl sm:text-5xl font-sans font-black tracking-tight text-white leading-none">
                Start your free 14 day trial.
              </h2>
              <p className="text-md sm:text-lg text-blue-300 font-medium">
                No card required. Cancel with an absolute click inside active portals.
              </p>
            </div>

            <div className="flex flex-col justify-center items-center gap-3 pt-2">
              <button
                onClick={onStartFreeTrial}
                className="px-10 py-5 bg-amber-400 hover:bg-amber-300 text-black font-black text-sm rounded-2xl shadow-[0_4px_25px_rgba(240,165,0,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-300 hover:translate-y-[-2px] uppercase tracking-widest text-[#0a1628] font-sans"
                id="final-cta-btn"
              >
                Start Free Trial Now <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
              
              <p className="text-[10px] text-slate-500 font-mono">
                ✓ Full sandbox availability. Instant simulation setup of automatic reminders.
              </p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
