import { BusinessConfig, Appointment } from './types';

export const INDUSTRIES: BusinessConfig[] = [
  {
    id: 'salon',
    name: 'Bloom Hair & Beauty',
    tagline: 'Pamper yourself with premium hair design and botanical skincare treatment.',
    themeColor: 'from-violet-50 via-fuchsia-50/40 to-indigo-50/30 border-violet-100',
    accentColor: 'violet',
    services: [
      {
        id: 'salon-1',
        name: 'Signature Cut & Balayage Styling',
        durationMin: 90,
        price: 165,
        description: 'Complete custom haircut with hand-painted balayage color detailing and deep nourishing wash.',
        icon: 'Scissors'
      },
      {
        id: 'salon-2',
        name: 'Organic HydraFacial Treatment',
        durationMin: 60,
        price: 110,
        description: 'Multi-step skin resurfacing treatment combining cleansing, exfoliation, and intense hydration with botanical extracts.',
        icon: 'Sparkles'
      },
      {
        id: 'salon-3',
        name: 'Classic Gel Mani-Pedi Session',
        durationMin: 45,
        price: 65,
        description: 'Professional cuticle care, hand/foot massage, and premium non-toxic shellac gel overlay.',
        icon: 'Heart'
      },
      {
        id: 'salon-4',
        name: 'Scalp Detox & Styling Blowout',
        durationMin: 45,
        price: 55,
        description: 'Invigorating tea-tree oil head scrub, scalp massage, and custom volume-rich heat blowout.',
        icon: 'Wind'
      },
      {
        id: 'salon-5',
        name: 'Botanical Aromatherapy Massage',
        durationMin: 60,
        price: 95,
        description: 'Deeply relaxing full-body massage utilizing tailored organic essential oils to ease muscular tension.',
        icon: 'Sparkles'
      }
    ],
    staff: [
      {
        id: 'staff-chloe',
        name: 'Chloe Bennett',
        role: 'Master Hairstylist & Colorist',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
        rating: 4.9,
        availableDays: [1, 2, 3, 4, 5], // Mon-Fri
        workHours: { start: '09:00', end: '18:00' }
      },
      {
        id: 'staff-ethan',
        name: 'Ethan Brooks',
        role: 'Senior Esthetician & Nails Artisan',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
        rating: 4.8,
        availableDays: [2, 3, 4, 5, 6], // Tue-Sat
        workHours: { start: '10:00', end: '19:00' }
      }
    ]
  },
  {
    id: 'coach',
    name: 'Zenith Performance Coaching',
    tagline: 'Unlock breakthroughs, overcome strategic blocks, and maximize leadership potential.',
    themeColor: 'from-teal-50 via-cyan-50/50 to-emerald-50/30 border-teal-100',
    accentColor: 'teal',
    services: [
      {
        id: 'coach-1',
        name: 'Executive Leadership Strategy Audit',
        durationMin: 90,
        price: 285,
        description: 'In-depth assessment of your leadership systems, bottleneck analysis, and tailored scale-up roadmap design.',
        icon: 'TrendingUp'
      },
      {
        id: 'coach-2',
        name: 'Weekly Performance Coaching Session',
        durationMin: 60,
        price: 150,
        description: 'One-on-one progress evaluation, strategic accountability challenge, and mental resilience conditioning.',
        icon: 'Compass'
      },
      {
        id: 'coach-3',
        name: 'Startup Pitch & Funding Review',
        durationMin: 75,
        price: 210,
        description: 'Comprehensive review of your investor deck, pitch execution feedback, and financial story refinement.',
        icon: 'Presentation'
      },
      {
        id: 'coach-4',
        name: 'High-Performance Team Workshop',
        durationMin: 120,
        price: 350,
        description: 'Align core values, clarify organizational boundaries, and streamline internal collaborative dynamics.',
        icon: 'TrendingUp'
      },
      {
        id: 'coach-5',
        name: 'Strategic Career Exit & Pivot Session',
        durationMin: 60,
        price: 180,
        description: 'Construct a professional roadmap for your next high-impact career progression or executive exit strategy.',
        icon: 'Compass'
      }
    ],
    staff: [
      {
        id: 'staff-marcus',
        name: 'Coach Marcus Vance',
        role: 'Principal Leadership Advisor',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        rating: 5.0,
        availableDays: [1, 2, 3, 4], // Mon-Thu
        workHours: { start: '08:00', end: '17:00' }
      },
      {
        id: 'staff-sarah',
        name: 'Dr. Sarah Jenkins',
        role: 'Co-Founder & Cognitive Performance Lead',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
        rating: 4.9,
        availableDays: [1, 3, 5], // Mon, Wed, Fri
        workHours: { start: '09:00', end: '16:00' }
      }
    ]
  },
  {
    id: 'nurse',
    name: 'CarePoint Preventive Wellness',
    tagline: 'Expert nurse-practitioner consultations, customized IV infusions, and post-op care.',
    themeColor: 'from-sky-50 via-cyan-50/50 to-blue-50/30 border-sky-100',
    accentColor: 'sky',
    services: [
      {
        id: 'nurse-1',
        name: 'Premium Hydration & Vitamin IV Infusion',
        durationMin: 45,
        price: 180,
        description: 'Client-tailored hydration containing targeted electrolytes, high-dose Vitamin C, and robust B-Complex.',
        icon: 'Activity'
      },
      {
        id: 'nurse-2',
        name: 'Complete Health Risk & Wellness Assessment',
        durationMin: 60,
        price: 140,
        description: 'Deep-dive into metabolic biomarkers, vitals evaluation, cardiovascular screen, and nutrition master plan.',
        icon: 'HeartPulse'
      },
      {
        id: 'nurse-3',
        name: 'Pediatric Growth & Wellness Counseling',
        durationMin: 45,
        price: 110,
        description: 'Non-stress assessment of child development, milestone evaluation, and dietary allergy consulting.',
        icon: 'Baby'
      },
      {
        id: 'nurse-4',
        name: 'Comprehensive Post-Operative Check',
        durationMin: 75,
        price: 195,
        description: 'Surgical recovery examination, physical rehabilitation baseline test, and customized wound-care advisory.',
        icon: 'Clipboard'
      },
      {
        id: 'nurse-5',
        name: 'Therapeutic B12 Booster Shot',
        durationMin: 15,
        price: 45,
        description: 'Fast-absorbed intramuscular injection of pure B12 to stabilize daily energy and supporting metabolic functions.',
        icon: 'Activity'
      }
    ],
    staff: [
      {
        id: 'staff-evelyn',
        name: 'Nurse Evelyn Gray, RN',
        role: 'Advanced Infusionist & Wellness Caretaker',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face',
        rating: 4.95,
        availableDays: [2, 3, 4, 5, 6], // Tue-Sat
        workHours: { start: '08:30', end: '16:30' }
      },
      {
        id: 'staff-david',
        name: 'David Chen, FNP-C',
        role: 'Family Nurse Practitioner',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
        rating: 4.9,
        availableDays: [1, 2, 4, 5], // Mon, Tue, Thu, Fri
        workHours: { start: '09:00', end: '17:30' }
      }
    ]
  },
  {
    id: 'tutor',
    name: 'Apex Academic Academy',
    tagline: 'Unleash understanding with high-scoring specialist tutors for STEM and test preparations.',
    themeColor: 'from-indigo-50 via-blue-50/40 to-violet-50/30 border-indigo-150',
    accentColor: 'indigo',
    services: [
      {
        id: 'tutor-1',
        name: 'Advanced SAT/ACT Mathematics Coaching',
        durationMin: 60,
        price: 85,
        description: 'Intense structural strategy covering calculus concepts, algebra traps, and fast mental timing drills.',
        icon: 'Binary'
      },
      {
        id: 'tutor-2',
        name: 'College Admissions Essay & Personal Statement Coaching',
        durationMin: 60,
        price: 115,
        description: 'Strategic narrative feedback, structural restructuring, and stylistic polish with college admittance benchmarks.',
        icon: 'BookOpen'
      },
      {
        id: 'tutor-3',
        name: 'AP Chemistry & Physics Lab Mastery',
        durationMin: 90,
        price: 125,
        description: 'Complex homework assistance, deep-dive theoretical model reviews, and upcoming test walkthroughs.',
        icon: 'Atom'
      },
      {
        id: 'tutor-4',
        name: 'High School Biology & Genetics Deep-Dive',
        durationMin: 60,
        price: 75,
        description: 'Master cellular cycle mechanics, gene cross patterns, and structural organic chemistry basics.',
        icon: 'Binary'
      },
      {
        id: 'tutor-5',
        name: 'Academic Writing & Rhetoric Coaching',
        durationMin: 60,
        price: 80,
        description: 'Refine essay drafting style, advance critical source analysis, and structure high-scoring papers.',
        icon: 'BookOpen'
      }
    ],
    staff: [
      {
        id: 'staff-alistair',
        name: 'Prof. Alistair Ross',
        role: 'Senior Math & Physics Lead',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        rating: 4.98,
        availableDays: [1, 2, 3, 4, 5], // Mon-Fri
        workHours: { start: '13:00', end: '20:00' } // Late afternoon / evening
      },
      {
        id: 'staff-emily',
        name: 'Emily Ramirez, MFA',
        role: 'College Essay & Humanities Consultant',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
        rating: 4.85,
        availableDays: [1, 2, 4, 6], // Mon, Tue, Thu, Sat
        workHours: { start: '10:00', end: '18:00' }
      }
    ]
  },
  {
    id: 'consultant',
    name: 'Vanguard Elite Advisory',
    tagline: 'High-leverage management consulting, M&A operations, and restructuring diagnostics.',
    themeColor: 'from-slate-50 via-blue-50/40 to-sky-50/30 border-blue-105',
    accentColor: 'blue',
    services: [
      {
        id: 'consult-1',
        name: 'Pre-M&A Due Diligence & Valuation Audit',
        durationMin: 120,
        price: 495,
        description: 'High-end transactional risk sizing, asset cashflow validation, and capital stack modeling.',
        icon: 'FileSpreadsheet'
      },
      {
        id: 'consult-2',
        name: 'Supply Chain & Logistics Flow Optimization',
        durationMin: 60,
        price: 295,
        description: 'Identifying freight bottlenecks, raw materials lead-time decay, and buffer stock improvements.',
        icon: 'Layers'
      },
      {
        id: 'consult-3',
        name: 'Corporate Compliance & Regulatory Stress-Test',
        durationMin: 90,
        price: 350,
        description: 'Deep inspection of internal governance, data privacy alignments, and liability protection limits.',
        icon: 'ShieldAlert'
      },
      {
        id: 'consult-4',
        name: 'Digital Transformation & Cloud Readiness Assessment',
        durationMin: 90,
        price: 420,
        description: 'Review outdated frameworks, align storage infrastructure, and detail digital workflow optimizations.',
        icon: 'Layers'
      },
      {
        id: 'consult-5',
        name: 'Post-Merger Organization Design Blueprint',
        durationMin: 120,
        price: 450,
        description: 'Craft a structured plan to merge work cultures, software workflows, and financial systems seamlessly.',
        icon: 'FileSpreadsheet'
      }
    ],
    staff: [
      {
        id: 'staff-harold',
        name: 'Harold Sterling',
        role: 'Managing Partner - Transactional Practice',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face',
        rating: 5.0,
        availableDays: [1, 2, 3, 4, 5],
        workHours: { start: '08:00', end: '18:30' }
      },
      {
        id: 'staff-victoria',
        name: 'Victoria Hastings',
        role: 'Director of Supply Chain & Ops Strategy',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face',
        rating: 4.91,
        availableDays: [1, 2, 3, 5],
        workHours: { start: '09:00', end: '17:00' }
      }
    ]
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'appt-1',
    clientName: 'Julianne Vance',
    clientEmail: 'julianne@gmail.com',
    clientPhone: '+1 (555) 304-2901',
    serviceId: 'salon-1',
    staffId: 'staff-chloe',
    dateStr: '2026-05-30',
    timeSlot: '11:00',
    status: 'upcoming',
    paid: true,
    pricePaid: 165,
    paymentMethod: 'visa',
    transactionId: 'ch_8a1df82f9c',
    notes: 'Excited for the coloring treatment! Need to leave by 1:00 PM for a flight.',
    createdAt: '2026-05-28T14:22:00Z'
  },
  {
    id: 'appt-2',
    clientName: 'Richard Kovac',
    clientEmail: 'richard.kovac@me.com',
    clientPhone: '+1 (555) 712-4211',
    serviceId: 'coach-1',
    staffId: 'staff-marcus',
    dateStr: '2026-05-29',
    timeSlot: '14:30',
    status: 'completed',
    paid: true,
    pricePaid: 285,
    paymentMethod: 'amex',
    transactionId: 'ch_4d0ea28b12',
    notes: 'Pre-reads sent via email on standard operation budgets.',
    createdAt: '2026-05-25T10:15:00Z'
  },
  {
    id: 'appt-3',
    clientName: 'Olivia Montgomery',
    clientEmail: 'olivia.m@outlook.com',
    clientPhone: '+1 (555) 891-3049',
    serviceId: 'nurse-1',
    staffId: 'staff-evelyn',
    dateStr: '2026-05-30',
    timeSlot: '09:30',
    status: 'upcoming',
    paid: true,
    pricePaid: 180,
    paymentMethod: 'mastercard',
    transactionId: 'ch_102ff93da8',
    notes: 'Please double-dose the B12 capsule in hydration solution if legally approved.',
    createdAt: '2026-05-29T08:12:00Z'
  },
  {
    id: 'appt-4',
    clientName: 'Nate Sterling',
    clientEmail: 'nate.sterling@stanford.edu',
    clientPhone: '+1 (555) 441-2828',
    serviceId: 'tutor-1',
    staffId: 'staff-alistair',
    dateStr: '2026-06-01',
    timeSlot: '15:30',
    status: 'upcoming',
    paid: false,
    pricePaid: 85,
    notes: 'Wants to review Calculus derivatives of logarithmic scales.',
    createdAt: '2026-05-29T11:05:00Z'
  }
];

export const INITIAL_REMINDER_TEMPLATES = [
  {
    id: 't-instant',
    trigger: 'instant' as const,
    channel: 'email' as const,
    subject: 'Booking Confirmed: {{business_name}}',
    body: 'Hi {{client_name}},\n\nYour appointment with {{provider_name}} at {{business_name}} is confirmed!\n\n📅 Date: {{date}}\n⏰ Time: {{time}}\n💼 Service: {{service_name}}\n💳 Payment Status: {{payment_status}}\n\nNeed to update or reschedule? Log into our scheduling portal. See you soon!'
  },
  {
    id: 't-24h-email',
    trigger: '24h_before' as const,
    channel: 'email' as const,
    subject: 'Reminder: Booking tomorrow at {{business_name}}',
    body: 'Dear {{client_name}},\n\nThis is a friendly reminder that you have an upcoming appointment tomorrow!\n\n📅 Date: {{date}}\n⏰ Time: {{time}}\n👤 Professional: {{provider_name}}\n\nPlease arrive 10 minutes prior to your slots. Safe travels!'
  },
  {
    id: 't-1h-sms',
    trigger: '1h_before' as const,
    channel: 'sms' as const,
    body: 'Hello {{client_name}}! Friendly reminder that your slot for "{{service_name}}" starts in 1 hour ({{time}}) with {{provider_name}} at {{business_name}}.'
  }
];
