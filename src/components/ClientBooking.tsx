import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  CreditCard, 
  Lock, 
  CheckCircle2, 
  Clock, 
  User, 
  Phone, 
  Mail,
  Scissors,
  Sparkles,
  Heart,
  Wind,
  TrendingUp,
  Compass,
  Presentation,
  Activity,
  HeartPulse,
  Baby,
  Clipboard,
  Binary,
  BookOpen,
  Atom,
  FileSpreadsheet,
  Layers,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { BusinessConfig, Service, Staff, Appointment, Payment } from '../types';
import { formatDate, formatTime, generateTimeSlots, triggerIcsDownload, formatPrice } from '../utils';

// Helper to map string to lucide icons
const IconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Scissors, Sparkles, Heart, Wind, TrendingUp, Compass, Presentation, 
  Activity, HeartPulse, Baby, Clipboard, Binary, BookOpen, Atom, 
  FileSpreadsheet, Layers, ShieldAlert
};

const countries = [
  { code: 'GB', dial: '+44', flag: '🇬🇧', name: 'United Kingdom' },
  { code: 'US', dial: '+1', flag: '🇺🇸', name: 'United States' },
  { code: 'CA', dial: '+1', flag: '🇨🇦', name: 'Canada' },
  { code: 'AU', dial: '+61', flag: '🇦🇺', name: 'Australia' },
  { code: 'NZ', dial: '+64', flag: '🇳🇿', name: 'New Zealand' },
  { code: 'FR', dial: '+33', flag: '🇫🇷', name: 'France' },
  { code: 'DE', dial: '+49', flag: '🇩🇪', name: 'Germany' },
  { code: 'IE', dial: '+353', flag: '🇮🇪', name: 'Ireland' },
  { code: 'AE', dial: '+971', flag: '🇦🇪', name: 'United Arab Emirates' },
  { code: 'ZA', dial: '+27', flag: '🇿🇦', name: 'South Africa' },
  { code: 'SG', dial: '+65', flag: '🇸🇬', name: 'Singapore' },
  { code: 'NG', dial: '+234', flag: '🇳🇬', name: 'Nigeria' },
  { code: 'IN', dial: '+91', flag: '🇮🇳', name: 'India' },
  { code: 'ES', dial: '+34', flag: '🇪🇸', name: 'Spain' },
  { code: 'IT', dial: '+39', flag: '🇮🇹', name: 'Italy' },
  { code: 'NL', dial: '+31', flag: '🇳🇱', name: 'Netherlands' },
  { code: 'CH', dial: '+41', flag: '🇨🇭', name: 'Switzerland' },
  { code: 'SE', dial: '+46', flag: '🇸🇪', name: 'Sweden' },
  { code: 'NO', dial: '+47', flag: '🇳🇴', name: 'Norway' },
  { code: 'DK', dial: '+45', flag: '🇩🇰', name: 'Denmark' },
  { code: 'FI', dial: '+358', flag: '🇫🇮', name: 'Finland' },
  { code: 'AT', dial: '+43', flag: '🇦🇹', name: 'Austria' },
  { code: 'BE', dial: '+32', flag: '🇧🇪', name: 'Belgium' },
  { code: 'HK', dial: '+852', flag: '🇭🇰', name: 'Hong Kong' },
  { code: 'JP', dial: '+81', flag: '🇯🇵', name: 'Japan' },
  { code: 'KR', dial: '+82', flag: '🇰🇷', name: 'South Korea' },
  { code: 'CN', dial: '+86', flag: '🇨🇳', name: 'China' },
  { code: 'MY', dial: '+60', flag: '🇲🇾', name: 'Malaysia' },
  { code: 'TH', dial: '+66', flag: '🇹🇭', name: 'Thailand' },
  { code: 'PH', dial: '+63', flag: '🇵🇭', name: 'Philippines' },
  { code: 'ID', dial: '+62', flag: '🇮🇩', name: 'Indonesia' },
  { code: 'MX', dial: '+52', flag: '🇲🇽', name: 'Mexico' },
  { code: 'BR', dial: '+55', flag: '🇧🇷', name: 'Brazil' },
  { code: 'AR', dial: '+54', flag: '🇦🇷', name: 'Argentina' },
  { code: 'CO', dial: '+57', flag: '🇨🇴', name: 'Colombia' },
  { code: 'CL', dial: '+56', flag: '🇨🇱', name: 'Chile' },
  { code: 'PE', dial: '+51', flag: '🇵🇪', name: 'Peru' },
  { code: 'VE', dial: '+58', flag: '🇻🇪', name: 'Venezuela' },
  { code: 'SA', dial: '+966', flag: '🇸🇦', name: 'Saudi Arabia' },
  { code: 'IL', dial: '+972', flag: '🇮🇱', name: 'Israel' },
  { code: 'TR', dial: '+90', flag: '🇹🇷', name: 'Turkey' },
  { code: 'EG', dial: '+20', flag: '🇪🇬', name: 'Egypt' },
  { code: 'KE', dial: '+254', flag: '🇰🇪', name: 'Kenya' },
  { code: 'GH', dial: '+233', flag: '🇬🇭', name: 'Ghana' },
  { code: 'PK', dial: '+92', flag: '🇵🇰', name: 'Pakistan' },
  { code: 'BD', dial: '+880', flag: '🇧🇩', name: 'Bangladesh' },
  { code: 'LK', dial: '+94', flag: '🇱🇰', name: 'Sri Lanka' },
];

interface ClientBookingProps {
  key?: any;
  business: BusinessConfig;
  appointments: Appointment[];
  onAddAppointment: (appointment: Appointment) => void;
  onAddPayment: (payment: Payment) => void;
  activeIndustry: string;
}

export default function ClientBooking({ 
  business, 
  appointments, 
  onAddAppointment, 
  onAddPayment,
  activeIndustry
}: ClientBookingProps) {
  // Booking flow states
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(''); // YYYY-MM-DD
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  
  // Client details
  const [name, setName] = useState(() => {
    const saved = localStorage.getItem('saas_client_user');
    if (saved) {
      try { return JSON.parse(saved).name || ''; } catch { return ''; }
    }
    return '';
  });
  const [email, setEmail] = useState(() => {
    const saved = localStorage.getItem('saas_client_user');
    if (saved) {
      try { return JSON.parse(saved).email || ''; } catch { return ''; }
    }
    return '';
  });
  const [phone, setPhone] = useState(() => {
    const saved = localStorage.getItem('saas_client_user');
    if (saved) {
      try { return JSON.parse(saved).phone || ''; } catch { return ''; }
    }
    return '';
  });
  const [notes, setNotes] = useState('');

  const [phoneCountry, setPhoneCountry] = useState(() => countries[0]); // GB +44 by default
  const [phoneLocal, setPhoneLocal] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  // Sync phoneLocal on load if stored phone has a prefix
  useEffect(() => {
    if (phone && phoneLocal === '') {
      const found = countries.find(c => phone.startsWith(c.dial));
      if (found) {
        setPhoneCountry(found);
        setPhoneLocal(phone.replace(found.dial, '').trim());
      } else {
        setPhoneLocal(phone);
      }
    }
  }, []);

  // Sync back to standard telephone string
  useEffect(() => {
    setPhone(`${phoneCountry.dial} ${phoneLocal}`);
  }, [phoneCountry, phoneLocal]);

  // Synchronize client context on mount / active session
  useEffect(() => {
    const saved = localStorage.getItem('saas_client_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.name) setName(parsed.name);
        if (parsed.email) setEmail(parsed.email);
        if (parsed.phone) setPhone(parsed.phone);
      } catch (e) {
        console.error("Failed to parse social client session data", e);
      }
    }
  }, []);

  // Payment states
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [cardName, setCardName] = useState('');

  // App processing flow states
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // 1: Service & Staff, 2: Date & Time, 3: Review & Pay, 4: Confirmed
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [newlyCreatedAppointment, setNewlyCreatedAppointment] = useState<Appointment | null>(null);

  // Calendar render state
  const [currentCalendarMonth, setCurrentCalendarMonth] = useState(() => new Date());

  // Setup industry color theme helpers
  const themeAccentBg = useMemo(() => {
    switch (activeIndustry) {
      case 'salon': return 'bg-violet-600 hover:bg-violet-700 focus:ring-violet-200 text-white';
      case 'coach': return 'bg-teal-600 hover:bg-teal-700 focus:ring-teal-200 text-white';
      case 'nurse': return 'bg-sky-600 hover:bg-sky-700 focus:ring-sky-200 text-white';
      case 'tutor': return 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-200 text-white';
      case 'consultant': return 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-200 text-white';
      default: return 'bg-indigo-600 hover:bg-indigo-700 text-white';
    }
  }, [activeIndustry]);

  const themeAccentTextColor = useMemo(() => {
    switch (activeIndustry) {
      case 'salon': return 'text-violet-600';
      case 'coach': return 'text-teal-600';
      case 'nurse': return 'text-sky-600';
      case 'tutor': return 'text-indigo-600';
      case 'consultant': return 'text-blue-600';
      default: return 'text-indigo-600';
    }
  }, [activeIndustry]);

  const themeAccentBorderColor = useMemo(() => {
    switch (activeIndustry) {
      case 'salon': return 'border-violet-500 ring-violet-500';
      case 'coach': return 'border-teal-500 ring-teal-500';
      case 'nurse': return 'border-sky-500 ring-sky-500';
      case 'tutor': return 'border-indigo-500 ring-indigo-500';
      case 'consultant': return 'border-blue-500 ring-blue-500';
      default: return 'border-indigo-500 ring-indigo-500';
    }
  }, [activeIndustry]);

  const currentTheme = useMemo(() => {
    const key = (activeIndustry || '').toLowerCase();
    const map = {
      salon: {
        headerBg: "bg-gradient-to-br from-fuchsia-950 via-purple-950 to-pink-950",
        headerBorder: "border-pink-500/40",
        headerBadge: "bg-pink-500/10 text-pink-300 border-pink-500/30 shadow-3xs",
        headerAccentText: "text-pink-400",
        successBadgeBg: "bg-pink-600",
        successCardBg: "bg-gradient-to-br from-purple-950 to-[#22002e]",
        successCardBorder: "border-pink-500/45",
        timeActiveBg: "bg-pink-600 text-white font-bold border-pink-400 shadow-sm shadow-pink-500/20 scale-102",
        timeInactiveBg: "bg-[#1f112c] text-pink-100/90 border-pink-900/40 hover:bg-pink-900/30 hover:border-pink-500/30",
        primaryButton: "bg-gradient-to-r from-pink-500 via-purple-600 to-fuchsia-600 hover:opacity-90 text-white shadow-md shadow-pink-500/20 hover:scale-[1.01]",
        subHeaderBadge: "bg-pink-600 border border-pink-500/30",
        accentGla: "text-pink-400",
        calendarActiveBg: "bg-[#3e0b4a]"
      },
      coach: {
        headerBg: "bg-gradient-to-br from-teal-950 via-emerald-950 to-slate-950",
        headerBorder: "border-teal-500/40",
        headerBadge: "bg-teal-500/10 text-teal-300 border-teal-500/30 shadow-3xs",
        headerAccentText: "text-teal-400",
        successBadgeBg: "bg-teal-600",
        successCardBg: "bg-gradient-to-br from-slate-900 to-teal-950",
        successCardBorder: "border-teal-500/45",
        timeActiveBg: "bg-teal-600 text-white font-bold border-teal-400 shadow-sm shadow-teal-500/20 scale-102",
        timeInactiveBg: "bg-[#021f18] text-teal-100/90 border-teal-900/40 hover:bg-teal-900/30 hover:border-teal-500/30",
        primaryButton: "bg-gradient-to-r from-teal-500 to-emerald-600 hover:opacity-90 text-white shadow-md shadow-teal-500/20 hover:scale-[1.01]",
        subHeaderBadge: "bg-teal-600 border border-teal-500/30",
        accentGla: "text-teal-400",
        calendarActiveBg: "bg-[#05382a]"
      },
      nurse: {
        headerBg: "bg-gradient-to-br from-sky-950 via-sky-900 to-slate-950",
        headerBorder: "border-sky-500/40",
        headerBadge: "bg-sky-500/10 text-sky-300 border-sky-500/30 shadow-3xs",
        headerAccentText: "text-sky-400",
        successBadgeBg: "bg-sky-600",
        successCardBg: "bg-gradient-to-br from-sky-950 to-[#0c1e33]",
        successCardBorder: "border-sky-500/45",
        timeActiveBg: "bg-sky-600 text-white font-bold border-sky-450 shadow-sm shadow-sky-500/20 scale-102",
        timeInactiveBg: "bg-[#051c2f] text-sky-100/90 border-sky-900/40 hover:bg-sky-900/30 hover:border-sky-500/30",
        primaryButton: "bg-gradient-to-r from-sky-500 to-blue-600 hover:opacity-90 text-white shadow-md shadow-sky-500/20 hover:scale-[1.01]",
        subHeaderBadge: "bg-sky-650 border border-sky-500/30",
        accentGla: "text-sky-400",
        calendarActiveBg: "bg-[#0f2e4c]"
      },
      tutor: {
        headerBg: "bg-gradient-to-br from-indigo-950 via-slate-900 to-zinc-950",
        headerBorder: "border-indigo-400/40",
        headerBadge: "bg-indigo-500/10 text-indigo-300 border-indigo-500/30 shadow-3xs",
        headerAccentText: "text-indigo-400",
        successBadgeBg: "bg-indigo-600",
        successCardBg: "bg-gradient-to-br from-indigo-955 to-slate-950",
        successCardBorder: "border-indigo-500/45",
        timeActiveBg: "bg-indigo-600 text-white font-bold border-indigo-400 shadow-sm shadow-indigo-500/20 scale-102",
        timeInactiveBg: "bg-[#0d1024] text-indigo-100/90 border-indigo-900/40 hover:bg-indigo-900/30 hover:border-indigo-500/30",
        primaryButton: "bg-gradient-to-r from-indigo-500 to-violet-600 hover:opacity-90 text-white shadow-md shadow-indigo-500/20 hover:scale-[1.01]",
        subHeaderBadge: "bg-indigo-600 border border-indigo-505/30",
        accentGla: "text-indigo-400",
        calendarActiveBg: "bg-[#1a144c]"
      },
      consultant: {
        headerBg: "bg-gradient-to-br from-stone-900 via-neutral-900 to-amber-950",
        headerBorder: "border-amber-500/40",
        headerBadge: "bg-amber-500/10 text-amber-300 border-amber-500/30 shadow-3xs",
        headerAccentText: "text-amber-400",
        successBadgeBg: "bg-amber-600",
        successCardBg: "bg-gradient-to-br from-[#1c1917] to-neutral-950",
        successCardBorder: "border-amber-500/45",
        timeActiveBg: "bg-amber-500 text-neutral-950 font-black border-amber-400 shadow-sm shadow-amber-500/20 scale-102",
        timeInactiveBg: "bg-[#1e1a16] text-amber-100/90 border-amber-900/45 hover:bg-amber-900/20 hover:border-amber-500/30",
        primaryButton: "bg-gradient-to-r from-amber-500 to-amber-700 hover:opacity-90 text-white shadow-md shadow-amber-500/20 hover:scale-[1.01]",
        subHeaderBadge: "bg-amber-600 border border-amber-500/30",
        accentGla: "text-amber-400",
        calendarActiveBg: "bg-[#291e0a]"
      }
    };
    return map[key as keyof typeof map] || map.salon;
  }, [activeIndustry]);

  // Calendar math
  const daysInMonthList = useMemo(() => {
    const year = currentCalendarMonth.getFullYear();
    const month = currentCalendarMonth.getMonth();
    const days: Date[] = [];
    
    // First day index (0 = Sunday, 1 = Monday...)
    const firstDayIndex = new Date(year, month, 1).getDay();
    const numDays = new Date(year, month + 1, 0).getDate();

    // Populate empty spaces for start padding
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(new Date(year, month, -firstDayIndex + i + 1));
    }

    // Populate active month days
    for (let d = 1; d <= numDays; d++) {
      days.push(new Date(year, month, d));
    }

    return days;
  }, [currentCalendarMonth]);

  const changeMonth = (offset: number) => {
    setCurrentCalendarMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
  };

  // Filter dynamic slots for selected date & staff
  const availableTimeSlots = useMemo(() => {
    if (!selectedStaff || !selectedDate || !selectedService) return [];
    
    // 1. Generate normal slots
    const allSlots = generateTimeSlots(
      selectedStaff.workHours.start,
      selectedStaff.workHours.end,
      selectedService.durationMin
    );

    // 2. Filter out slots that are already booked for this specific date and provider
    const bookedTimeSlotsForDay = appointments
      .filter(appt => appt.staffId === selectedStaff.id && appt.dateStr === selectedDate && appt.status !== 'cancelled')
      .map(appt => appt.timeSlot);

    return allSlots.filter(slot => !bookedTimeSlotsForDay.includes(slot));
  }, [selectedStaff, selectedDate, selectedService, appointments]);

  // Handle slot reservation logic
  const handleDateSelection = (date: Date) => {
    // Basic guard: Cannot book in past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    
    if (date < today) return;

    // Check if staff works on this day of week
    // All 7 days of the week are available and clickable as requested

    const yearStr = date.getFullYear();
    const monthStr = (date.getMonth() + 1).toString().padStart(2, '0');
    const dayStr = date.getDate().toString().padStart(2, '0');
    
    const formatted = `${yearStr}-${monthStr}-${dayStr}`;
    setSelectedDate(formatted);
    setSelectedTimeSlot(''); // reset slot
  };

  // Submit payment & complete appointment
  const handleProcessBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !selectedService || !selectedStaff || !selectedDate || !selectedTimeSlot) {
      alert("Please complete all fields before continuing.");
      return;
    }

    // Begin fancy validation & loading simulation
    setIsProcessing(true);
    setProcessingStatus('Verifying secure pipeline...');
    
    await new Promise(r => setTimeout(r, 600));
    setProcessingStatus('Securing card network authorization...');
    
    await new Promise(r => setTimeout(r, 700));
    setProcessingStatus('Generating dynamic invoicing logs...');
    
    await new Promise(r => setTimeout(r, 500));

    // Success data models
    const apptId = 'appt-' + Math.random().toString(36).substr(2, 9);
    const mockTransactionId = 'ch_' + Math.random().toString(36).substr(2, 10);
    const hasPaid = true;

    const newAppt: Appointment = {
      id: apptId,
      clientName: name,
      clientEmail: email,
      clientPhone: phone,
      serviceId: selectedService.id,
      staffId: selectedStaff.id,
      dateStr: selectedDate,
      timeSlot: selectedTimeSlot,
      status: 'upcoming',
      notes: notes,
      paid: hasPaid,
      pricePaid: selectedService.price,
      paymentMethod: cardNumber ? 'visa' : 'unpaid',
      transactionId: mockTransactionId,
      createdAt: new Date().toISOString()
    };

    onAddAppointment(newAppt);

    if (hasPaid) {
      const newPayment: Payment = {
        id: 'pay-' + Math.random().toString(36).substr(2, 9),
        appointmentId: apptId,
        clientName: name,
        serviceName: selectedService.name,
        amount: selectedService.price,
        status: 'succeeded',
        date: new Date().toISOString().split('T')[0],
        cardBrand: 'visa',
        cardLast4: cardNumber ? cardNumber.replace(/\s/g, '').slice(-4) : '4242'
      };
      onAddPayment(newPayment);
    }

    setNewlyCreatedAppointment(newAppt);
    setIsProcessing(false);
    setStep(4);
  };

  const handleReset = () => {
    setSelectedService(null);
    setSelectedStaff(null);
    setSelectedDate('');
    setSelectedTimeSlot('');
    setName('');
    setEmail('');
    setPhone('');
    setNotes('');
    setCardNumber('');
    setExpiry('');
    setCvc('');
    setCardName('');
    setNewlyCreatedAppointment(null);
    setStep(1);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-4 px-4">
      {/* SaaS Custom Header Display for the Business */}
      <div className={`p-8 rounded-3xl ${currentTheme.headerBg} border ${currentTheme.headerBorder} mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xs`}>
        <div className="space-y-2">
          <span className={`text-[10px] uppercase font-mono tracking-widest px-3 py-1 rounded-full ${currentTheme.headerBadge}`}>
            Online Booking Portal
          </span>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">{business.name}</h1>
          <p className="text-sm text-neutral-300 max-w-xl">{business.tagline}</p>
        </div>
        <div className="space-y-1 text-right text-xs text-neutral-400 font-medium">
          <p>📍 Location: Infinite Virtual cloud</p>
          <p>📞 Phone support: Available live</p>
          <p>⏲️ Booking confirmation: Immediate</p>
        </div>
      </div>

      {/* Progress Stepper */}
      {step < 4 && (
        <div className="flex justify-between items-center mb-8 px-4">
          <div className="flex items-center gap-3">
            <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-2xs ${step >= 1 ? themeAccentBg : 'bg-neutral-100 text-neutral-500'}`}>1</span>
            <span className="hidden sm:inline font-semibold text-xs text-neutral-700">Choose Service</span>
          </div>
          <div className="h-[2px] bg-neutral-200 flex-1 mx-4">
            <div className={`h-full transition-all duration-300 ${step >= 2 ? themeAccentBg : 'w-0'}`} style={{ width: step > 1 ? '100%' : '0%' }}></div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-2xs ${step >= 2 ? themeAccentBg : 'bg-neutral-100 text-neutral-500'}`}>2</span>
            <span className="hidden sm:inline font-semibold text-xs text-neutral-700">Select Date & Time</span>
          </div>
          <div className="h-[2px] bg-neutral-200 flex-1 mx-4">
            <div className={`h-full transition-all duration-300 ${step >= 3 ? themeAccentBg : 'w-0'}`} style={{ width: step > 2 ? '100%' : '0%' }}></div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-2xs ${step >= 3 ? themeAccentBg : 'bg-neutral-100 text-neutral-500'}`}>3</span>
            <span className="hidden sm:inline font-semibold text-xs text-neutral-700">Details & Checkout</span>
          </div>
        </div>
      )}

      {/* STEP 1: SERVICE & STAFF */}
      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Select a Premium Service
            </h2>
            <div className="space-y-4 h-auto min-h-0 overflow-visible max-h-none">
              {business.services.map((service) => {
                const SpecificIcon = IconMap[service.icon] || Sparkles;
                const isSelected = selectedService?.id === service.id;
                return (
                  <button
                    key={service.id}
                    id={`service-select-${service.id}`}
                    onClick={() => setSelectedService(service)}
                    className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 hover:shadow-xs flex items-start gap-4 focus:outline-none pointer-events-auto ${
                      isSelected 
                        ? `border-2 bg-white ring-2 ${themeAccentBorderColor} shadow-xs` 
                        : 'border-slate-200 bg-white/80 hover:bg-white'
                    }`}
                  >
                    <div className={`p-3 rounded-xl ${isSelected ? 'bg-neutral-900 text-white' : 'bg-neutral-50 text-neutral-700'} transition-all`}>
                      <SpecificIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-bold text-neutral-900">{service.name}</span>
                        <span className="font-mono text-xs font-black text-white bg-slate-900 border border-slate-700/65 px-2.5 py-1.5 rounded-xl shadow-xs shrink-0 select-none">{formatPrice(service.price, business.currency)}</span>
                      </div>
                      <p className="text-xs text-neutral-500 line-clamp-2">{service.description}</p>
                      <div className="flex items-center gap-3 pt-2 text-xs text-neutral-500">
                        <span className="flex items-center gap-1 font-medium bg-neutral-100 text-neutral-700 px-2.5 py-0.5 rounded-md">
                          <Clock className="w-3.5 h-3.5" /> {service.durationMin} minutes
                        </span>
                        <span className={`text-white font-bold px-2.5 py-0.5 rounded-md text-[10px] ${currentTheme.subHeaderBadge}`}>
                          Instant Confirmation
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-bold text-white">Select Staff / Specialist</h2>
            <div className="space-y-4">
              {business.staff.map((profile) => {
                const isSelected = selectedStaff?.id === profile.id;
                return (
                  <button
                    key={profile.id}
                    id={`staff-select-${profile.id}`}
                    onClick={() => setSelectedStaff(profile)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 focus:outline-none pointer-events-auto ${
                      isSelected 
                        ? `border-2 bg-white ring-2 ${themeAccentBorderColor} shadow-xs` 
                        : 'border-slate-200 bg-white/80 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <img 
                        src={profile.avatar} 
                        alt={profile.name} 
                        className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-xs"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-neutral-900 truncate">{profile.name}</h4>
                        <p className="text-xs text-neutral-500 truncate">{profile.role}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-amber-500 text-xs">★</span>
                          <span className="text-xs font-bold text-neutral-700">{profile.rating}</span>
                          <span className="text-[10px] text-neutral-400">({Math.floor(profile.rating * 18)} reviews)</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selection indicator & Next Step Trigger */}
            <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 space-y-4 mt-4">
              <div className="text-xs space-y-1 text-neutral-600">
                <p>Service Selected: <span className="font-bold text-neutral-900 dark:text-white">{selectedService ? selectedService.name : 'None'}</span></p>
                <p>Staff Selected: <span className="font-bold text-neutral-900 dark:text-white">{selectedStaff ? selectedStaff.name : 'None'}</span></p>
              </div>

              <button
                id="booking-step-1-next"
                disabled={!selectedService || !selectedStaff}
                onClick={() => setStep(2)}
                className={`w-full py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all shadow-xs flex items-center justify-center gap-2 pointer-events-auto ${
                  selectedService && selectedStaff 
                    ? themeAccentBg
                    : 'bg-neutral-250 text-neutral-400 cursor-not-allowed border'
                }`}
              >
                Proceed to Schedule <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: DATE & TIME */}
      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Custom Calendar Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Choose Booking Date
              </h2>
              <div className="flex gap-1.5">
                <button 
                  onClick={() => changeMonth(-1)}
                  className="p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 transition-colors pointer-events-auto"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => changeMonth(1)}
                  className="p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 transition-colors pointer-events-auto"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="bg-linear-to-br from-white/95 to-slate-50/90 rounded-3xl border border-sky-100 p-6 shadow-sm">
              <h3 className="text-center font-bold text-neutral-900 mb-4 uppercase tracking-wider text-sm">
                {currentCalendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-neutral-400 mb-2">
                <span>SU</span><span>MO</span><span>TU</span><span>WE</span><span>TH</span><span>FR</span><span>SA</span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {daysInMonthList.map((dateObj, idx) => {
                  const dateStr = `${dateObj.getFullYear()}-${(dateObj.getMonth() + 1).toString().padStart(2, '0')}-${dateObj.getDate().toString().padStart(2, '0')}`;
                  const isCurrentMonth = dateObj.getMonth() === currentCalendarMonth.getMonth();
                  const isSelected = selectedDate === dateStr;
                  
                  // Enable weekends fully as requested
                  const worksThisDay = true;
                  
                  const isPast = (() => {
                    const t = new Date();
                    t.setHours(0,0,0,0);
                    return dateObj < t;
                  })();

                  const isSelectable = isCurrentMonth && !isPast && worksThisDay;

                  const isToday = (() => {
                    const todayDate = new Date();
                    return dateObj.getDate() === todayDate.getDate() &&
                           dateObj.getMonth() === todayDate.getMonth() &&
                           dateObj.getFullYear() === todayDate.getFullYear();
                  })();

                  const isHighlit = isSelected || (isToday && isCurrentMonth);

                  return (
                    <button
                      key={idx}
                      id={`date-cell-${dateStr}`}
                      disabled={!isSelectable}
                      onClick={() => handleDateSelection(dateObj)}
                      className={`relative aspect-square rounded-xl text-sm font-semibold flex flex-col items-center justify-center transition-all focus:outline-none pointer-events-auto border ${
                        isSelected
                          ? currentTheme.timeActiveBg
                          : isToday && isCurrentMonth
                            ? `${currentTheme.calendarActiveBg} border-2 ${currentTheme.headerBorder}`
                            : `${currentTheme.timeInactiveBg}`
                      } ${
                        !isCurrentMonth ? 'opacity-20 cursor-not-allowed' : ''
                      } ${
                        isPast ? 'line-through opacity-30 cursor-not-allowed' : ''
                      }`}
                    >
                      <span>{dateObj.getDate()}</span>
                      {isSelectable && !isSelected && (
                        <span className="w-1 h-1 rounded-full bg-neutral-400 mt-1 absolute bottom-1.5"></span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-bold text-white">Select Available Time</h2>
            
            <div className="bg-linear-to-br from-white/95 to-slate-50/90 rounded-3xl border border-sky-100 p-5 space-y-4 shadow-sm">
              <div className="text-xs text-neutral-500 flex items-center gap-2 mb-2 p-2 bg-neutral-50 rounded-lg">
                <Clock className="w-4 h-4 text-neutral-400" />
                <span>Times based in your local client timezone</span>
              </div>

              {!selectedDate ? (
                <div className="text-center py-10 space-y-2 border-2 border-dashed border-neutral-200 rounded-2xl">
                  <span className="text-2xl">📅</span>
                  <p className="text-xs text-neutral-500 font-semibold">Please select a schedule date first</p>
                </div>
              ) : availableTimeSlots.length === 0 ? (
                <div className="text-center py-10 space-y-2 border-2 border-dashed border-neutral-250 rounded-2xl">
                  <span className="text-2xl">🚫</span>
                  <p className="text-xs text-neutral-500 font-semibold">No slots left or provider away on this date.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {availableTimeSlots.map(slot => {
                    const isSelected = selectedTimeSlot === slot;
                    return (
                      <button
                        key={slot}
                        id={`time-slot-${slot}`}
                        onClick={() => setSelectedTimeSlot(slot)}
                        className={`py-3 rounded-xl font-bold font-mono text-xs text-center border transition-all focus:outline-none pointer-events-auto ${
                          isSelected 
                            ? currentTheme.timeActiveBg
                            : currentTheme.timeInactiveBg
                        }`}
                      >
                        {formatTime(slot)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Actions Footer */}
            <div className="bg-neutral-50 p-4 rounded-3xl border border-neutral-100 space-y-4">
              <div className="text-xs text-neutral-600 space-y-1">
                <p>Date: <span className="font-bold text-neutral-900 dark:text-white">{selectedDate ? formatDate(selectedDate) : 'Not chosen'}</span></p>
                <p>Time: <span className="font-bold text-neutral-900 dark:text-white">{selectedTimeSlot ? formatTime(selectedTimeSlot) : 'Not chosen'}</span></p>
              </div>

              <div className="flex gap-2">
                <button
                  id="booking-step-2-back"
                  onClick={() => setStep(1)}
                  className="w-1/3 py-3 border border-neutral-300 rounded-xl font-bold text-xs hover:bg-neutral-100 transition-all pointer-events-auto"
                >
                  Back
                </button>
                <button
                  id="booking-step-2-next"
                  disabled={!selectedDate || !selectedTimeSlot}
                  onClick={() => setStep(3)}
                  className={`w-2/3 py-3 rounded-xl font-bold text-xs tracking-wide transition-all shadow-xs pointer-events-auto ${
                    selectedDate && selectedTimeSlot 
                      ? themeAccentBg
                      : 'bg-neutral-250 text-neutral-400 cursor-not-allowed border'
                  }`}
                >
                  Confirm Slot
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: DETAILS & CHECKOUT */}
      {step === 3 && (
        <form onSubmit={handleProcessBooking} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Client Details Section */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-linear-to-br from-white/95 to-slate-50/95 rounded-3xl border border-indigo-100 p-6 space-y-5 shadow-sm">
              <h3 className="text-lg font-bold text-neutral-900 border-b pb-3 mb-2">1. Your Contact Information</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                      <input
                        type="email"
                        required
                        placeholder="jane.doe@gmail.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 mb-1">Phone Number</label>
                    <div className="flex gap-2 relative">
                      {/* Searchable Flag/Dial Selector Dropdown */}
                      <div className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => setIsOpen(!isOpen)}
                          className="flex items-center gap-1.5 px-3 py-2 bg-white border border-neutral-300 rounded-xl hover:bg-neutral-50 transition-colors cursor-pointer text-sm font-semibold h-[38px]"
                        >
                          <span className="text-base select-none">{phoneCountry.flag}</span>
                          <span className="text-xs text-neutral-700 font-mono">{phoneCountry.dial}</span>
                          <span className="text-[8px] text-neutral-400 select-none">▼</span>
                        </button>

                        {/* Searchable Dropdown List */}
                        {isOpen && (
                          <>
                            <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setIsOpen(false)} />
                            <div className="absolute left-0 mt-1 w-64 max-h-60 bg-white border border-neutral-200 rounded-2xl shadow-xl overflow-hidden z-50 animate-fadeIn flex flex-col">
                              <div className="p-2 border-b border-neutral-100 bg-neutral-50 sticky top-0">
                                <input
                                  type="text"
                                  placeholder="Search country or code..."
                                  value={searchTerm}
                                  onChange={(e) => setSearchTerm(e.target.value)}
                                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-neutral-300 focus:outline-none focus:border-indigo-500 bg-white font-sans shrink-0 pointer-events-auto"
                                  autoFocus
                                />
                              </div>
                              <div className="overflow-y-auto flex-1 max-h-48 divide-y divide-neutral-50">
                                {countries
                                  .filter(c =>
                                    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    c.dial.includes(searchTerm) ||
                                    c.code.toLowerCase().includes(searchTerm.toLowerCase())
                                  )
                                  .map(c => (
                                    <button
                                      key={c.code + c.dial}
                                      type="button"
                                      onClick={() => {
                                        setPhoneCountry(c);
                                        setIsOpen(false);
                                        setSearchTerm('');
                                      }}
                                      className="w-full px-4 py-2 hover:bg-slate-50 text-left flex items-center justify-between text-xs font-semibold pointer-events-auto cursor-pointer"
                                    >
                                      <div className="flex items-center gap-2">
                                        <span className="text-base">{c.flag}</span>
                                        <span className="truncate max-w-[130px] font-medium text-neutral-800">{c.name}</span>
                                      </div>
                                      <span className="text-neutral-500 font-mono text-[10px] shrink-0">{c.dial}</span>
                                    </button>
                                  ))}
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      <div className="relative flex-1">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                        <input
                          type="tel"
                          required
                          placeholder="555-000-0000"
                          value={phoneLocal}
                          onChange={e => setPhoneLocal(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600 h-[38px]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">Special Notes / Requests (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="Provide any instructions, allergy concerns, or background details..."
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    className="w-full px-4 py-3 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600"
                  />
                </div>
              </div>
            </div>

            {/* Secure Payments Block */}
            <div className="bg-linear-to-br from-white/95 to-slate-50/95 rounded-3xl border border-indigo-100 p-6 space-y-4 shadow-sm">
              <div className="flex justify-between items-center border-b pb-3 mb-2">
                <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-neutral-500" /> 2. Secure Billing Checkout
                </h3>
                <span className="flex items-center gap-1 text-[10px] uppercase tracking-wide font-extrabold text-green-700 bg-green-50 border border-green-100 px-2 py-0.5 rounded-md">
                  <Lock className="w-3 h-3" /> Stripe Sandbox
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">Card Nameholder</label>
                  <input
                    type="text"
                    required
                    placeholder="JANE DOE"
                    value={cardName}
                    onChange={e => setCardName(e.target.value.toUpperCase())}
                    className="w-full px-4 py-2 text-sm rounded-xl border border-neutral-300 uppercase focus:outline-none focus:border-neutral-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">Credit Card Number</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="4242 4242 4242 4242"
                      maxLength={19}
                      value={cardNumber}
                      onChange={e => {
                        const v = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                        setCardNumber(v);
                      }}
                      className="w-full pl-4 pr-10 py-2.5 text-sm rounded-xl border border-neutral-300 font-mono focus:outline-none focus:border-neutral-600"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-300 text-lg">💳</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 mb-1">Expiry Date</label>
                    <input
                      type="text"
                      required
                      placeholder="MM/YY"
                      maxLength={5}
                      value={expiry}
                      onChange={e => {
                        let v = e.target.value.replace(/\D/g, '');
                        if (v.length > 2) {
                          v = v.slice(0, 2) + '/' + v.slice(2, 4);
                        }
                        setExpiry(v);
                      }}
                      className="w-full px-4 py-2 text-sm rounded-xl border border-neutral-300 font-mono text-center focus:outline-none focus:border-neutral-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 mb-1">CVC Code</label>
                    <input
                      type="password"
                      required
                      placeholder="•••"
                      maxLength={3}
                      value={cvc}
                      onChange={e => setCvc(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-4 py-2 text-sm rounded-xl border border-neutral-300 font-mono text-center focus:outline-none focus:border-neutral-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Summary Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-neutral-900 text-white rounded-3xl p-6 space-y-6 shadow-md relative overflow-hidden">
              <div className="absolute right-0 top-0 w-36 h-36 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
              
              <h3 className="text-md uppercase font-bold tracking-widest text-neutral-450 border-b border-neutral-800 pb-3">
                Booking Summary
              </h3>

              <div className="space-y-4 text-sm font-medium">
                {/* Service row */}
                <div>
                  <span className="text-xs text-neutral-400 block mb-1">SERVICE</span>
                  <p className="font-bold text-white text-md">{selectedService?.name}</p>
                  <p className="text-xs text-neutral-400">{selectedService?.durationMin} min • Instant dispatch</p>
                </div>

                {/* Professional row */}
                <div>
                  <span className="text-xs text-neutral-400 block mb-1">PROVIDER</span>
                  <div className="flex items-center gap-3">
                    <img 
                      src={selectedStaff?.avatar} 
                      alt="" 
                      className="w-8 h-8 rounded-full object-cover border border-neutral-700"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className="font-bold text-white text-xs">{selectedStaff?.name}</p>
                      <p className="text-[10px] text-neutral-400">{selectedStaff?.role}</p>
                    </div>
                  </div>
                </div>

                {/* Time row */}
                <div>
                  <span className="text-xs text-neutral-400 block mb-1">DATE & TIME</span>
                  <p className="font-bold text-white text-xs">{selectedDate ? formatDate(selectedDate) : ''}</p>
                  <p className="font-bold font-mono text-emerald-400 text-xs mt-0.5">{selectedTimeSlot ? formatTime(selectedTimeSlot) : ''}</p>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="border-t border-neutral-800 pt-4 space-y-2 text-xs text-white">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Regular booking fee</span>
                  <span className="text-white font-bold font-mono">{formatPrice(selectedService?.price || 0, business.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Taxes & SaaS fee</span>
                  <span className="text-emerald-400 font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-base font-bold pt-2 border-t border-neutral-800 text-white">
                  <span>Grand Total</span>
                  <span className="font-mono text-lg font-black text-white bg-blue-600 px-2.5 py-1 rounded-lg">{formatPrice(selectedService?.price || 0, business.currency)}</span>
                </div>
              </div>

              <div className="space-y-3">
                {isProcessing ? (
                  <div className="w-full bg-neutral-800 border border-neutral-700 text-white pt-4 pb-5 rounded-2xl flex flex-col items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-neutral-400 border-t-white rounded-full animate-spin"></div>
                    <span className="text-[10px] font-mono tracking-widest text-neutral-400 animate-pulse uppercase mt-1">
                      {processingStatus}
                    </span>
                  </div>
                ) : (
                  <button
                    type="submit"
                    id="submit-payment"
                    className={`w-full py-4 rounded-xl font-bold text-sm tracking-wide transition-all shadow-md flex items-center justify-center gap-2 pointer-events-auto ${themeAccentBg}`}
                  >
                    Confirm & Complete Checkout
                  </button>
                )}

                <button
                  type="button"
                  id="checkout-cancel"
                  disabled={isProcessing}
                  onClick={() => setStep(2)}
                  className="w-full py-2.5 bg-transparent text-neutral-400 text-xs hover:text-white transition-colors duration-200 pointer-events-auto"
                >
                  Edit Appointment Details
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* STEP 4: CONFIRMED */}
      {step === 4 && newlyCreatedAppointment && (
        <div className={`rounded-3xl border p-8 text-center max-w-2xl mx-auto space-y-6 shadow-md animate-fadeIn ${currentTheme.successCardBg} ${currentTheme.successCardBorder}`}>
          <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${currentTheme.headerBadge}`}>
            <CheckCircle2 className={`w-8 h-8 ${currentTheme.headerAccentText}`} />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-white">Your Appointment is Booked!</h2>
            <p className="text-xs text-neutral-350 max-w-md mx-auto">
              We have processed your card secured via Stripe and generated your live subscription receipt invoice.
            </p>
          </div>

          <div className="bg-[#030712] p-6 rounded-2xl border border-white/10 space-y-4 text-left">
            <h4 className={`text-xs uppercase tracking-wider font-extrabold border-b border-white/5 pb-2 ${currentTheme.headerAccentText}`}>Receipt & Itinerary</h4>
            
            <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs text-neutral-300">
              <div>
                <span className="text-neutral-400 block text-[10px]">ID Reference</span>
                <span className="font-semibold font-mono text-white">{newlyCreatedAppointment.id}</span>
              </div>
              <div>
                <span className="text-neutral-400 block text-[10px]">Amount Paid</span>
                <span className={`font-extrabold text-[#ffffff] font-mono px-2 py-0.5 rounded-md text-[11px] ${currentTheme.subHeaderBadge}`}>{formatPrice(newlyCreatedAppointment.pricePaid, business.currency)}</span>
              </div>
              <div>
                <span className="text-neutral-400 block text-[10px]">Service Selected</span>
                <span className="font-semibold text-white">{selectedService?.name}</span>
              </div>
              <div>
                <span className="text-neutral-400 block text-[10px]">Assigned Staff</span>
                <span className="font-semibold text-white">{selectedStaff?.name}</span>
              </div>
              <div className="col-span-2">
                <span className="text-neutral-400 block text-[10px]">Reserved Slot</span>
                <span className="font-bold text-white">{formatDate(newlyCreatedAppointment.dateStr)} at <span className={`font-mono text-white px-2 py-0.5 rounded-md ${currentTheme.subHeaderBadge}`}>{formatTime(newlyCreatedAppointment.timeSlot)}</span></span>
              </div>
            </div>
          </div>

          {/* Live Reminder Auto-Dispatched notification simulation */}
          <div className={`p-4 rounded-2xl text-left flex gap-3 ${currentTheme.headerBadge}`}>
            <span className="text-xl">✉️</span>
            <div className="space-y-1">
              <span className={`text-xs font-bold uppercase tracking-wide ${currentTheme.headerAccentText}`}>Automated SMS & Email Scheduled</span>
              <p className="text-[11px] text-neutral-300">
                A 24-hour itinerary summary has been queued for dispatch to <span className="font-bold">{newlyCreatedAppointment.clientEmail}</span>, and a final 1-hour nudge is scheduled for phone lookup <span className="font-bold">{newlyCreatedAppointment.clientPhone}</span>.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => {
                if (newlyCreatedAppointment && selectedService && selectedStaff) {
                  triggerIcsDownload(
                    newlyCreatedAppointment,
                    selectedService.name,
                    selectedStaff.name,
                    business.name
                  );
                }
              }}
              className="flex-1 py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 pointer-events-auto"
            >
              📥 Download Calendar Invite (.ics)
            </button>
            
            <button
              onClick={handleReset}
              className={`flex-1 py-3 rounded-xl font-bold text-xs transition-all pointer-events-auto ${themeAccentBg}`}
            >
              Book Another Session
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
